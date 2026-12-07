import { cors, json, getUser } from '../_shared/util.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  const user = await getUser(req);
  if (!user) return json({ error: 'No autorizado' }, 401);
  const origin = req.headers.get('origin') ?? 'http://localhost:5173';

  const body = new URLSearchParams({
    mode: 'payment',
    'line_items[0][quantity]': '1',
    'line_items[0][price_data][currency]': 'mxn',
    'line_items[0][price_data][unit_amount]': '59900',
    'line_items[0][price_data][product_data][name]': 'Membresía mensual TitanGym',
    success_url: `${origin}/?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: origin,
    client_reference_id: user.id,
    customer_email: user.email ?? '',
  });
  const r = await fetch('https://api.stripe.com/v1/checkout/sessions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${Deno.env.get('STRIPE_SECRET_KEY')}`, 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });
  const s = await r.json();
  return r.ok ? json({ url: s.url }) : json({ error: s.error?.message }, 400);
});
