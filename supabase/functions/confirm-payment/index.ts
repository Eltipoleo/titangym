import { cors, json, getUser, admin } from '../_shared/util.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  const user = await getUser(req);
  if (!user) return json({ error: 'No autorizado' }, 401);
  const { session_id } = await req.json().catch(() => ({}));
  if (!session_id) return json({ error: 'Falta session_id' }, 400);

  // Se verifica con Stripe (no se confía en el navegador)
  const r = await fetch(`https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(session_id)}`, {
    headers: { Authorization: `Bearer ${Deno.env.get('STRIPE_SECRET_KEY')}` },
  });
  const s = await r.json();
  if (!r.ok || s.payment_status !== 'paid' || s.client_reference_id !== user.id) return json({ error: 'Pago no válido' }, 400);

  const db = admin();
  const { data: prev } = await db.from('memberships').select('stripe_session_id').eq('user_id', user.id).maybeSingle();
  if (prev?.stripe_session_id === session_id) return json({ ok: true, repeated: true });

  const valid_until = new Date(Date.now() + 30 * 864e5).toISOString();
  await db.from('memberships').upsert({ user_id: user.id, valid_until, stripe_session_id: session_id, updated_at: new Date().toISOString() });

  // Recibo por correo con Resend (si falla, el pago igual queda registrado)
  try {
    await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${Deno.env.get('RESEND_API_KEY')}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: 'TitanGym <onboarding@resend.dev>',
        to: [user.email],
        subject: 'Recibo de pago - Membresía TitanGym',
        html: `<h2>¡Pago recibido!</h2><p>Monto: $${(s.amount_total / 100).toFixed(2)} MXN</p><p>Tu membresía está activa hasta el ${new Date(valid_until).toLocaleDateString('es-MX')}.</p>`,
      }),
    });
  } catch (_) { /* ignorar */ }

  return json({ ok: true });
});
