import { cors, json, getUser, hmac, admin } from '../_shared/util.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  const { action, token } = await req.json().catch(() => ({}));

  if (action === 'verify') { // lo que consultaría el torniquete / recepción
    const [uid, exp, sig] = String(token ?? '').split('.');
    if (!uid || !exp || !sig || sig !== await hmac(`${uid}.${exp}`)) return json({ ok: false, reason: 'QR inválido' });
    if (Number(exp) < Date.now() / 1000) return json({ ok: false, reason: 'QR expirado' });
    const { data } = await admin().from('memberships').select('valid_until').eq('user_id', uid).maybeSingle();
    const active = !!data && new Date(data.valid_until) > new Date();
    return json({ ok: active, reason: active ? 'Acceso permitido' : 'Membresía vencida o sin pago' });
  }

  const user = await getUser(req);
  if (!user) return json({ error: 'No autorizado' }, 401);
  const exp = Math.floor(Date.now() / 1000) + 35;
  const payload = `${user.id}.${exp}`;
  return json({ token: `${payload}.${await hmac(payload)}`, exp });
});
