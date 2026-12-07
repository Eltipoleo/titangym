# TitanGym — React + Vite + Supabase + Stripe + Resend + OpenStreetMap

## Requisitos → dónde están
| Requisito | Implementación |
|---|---|
| Seguridad | Supabase Auth (hash + JWT), RLS en `profiles` y `memberships`, QR firmado HMAC-SHA256 con vigencia de 35 s (`functions/qr`), pagos verificados en servidor, claves secretas solo en el servidor |
| API 1 | Stripe Checkout (`create-payment`, `confirm-payment`) |
| API 2 | Resend, recibo por correo (`confirm-payment`) |
| API 3 | OpenStreetMap + Leaflet, mapa de sucursales (`Branches.tsx`) |
| Nube 1 | Supabase (Postgres, Auth, Edge Functions) |
| Nube 2 | Vercel (hosting del frontend) |

## 1. Base de datos
SQL Editor: ejecuta `supabase/schema.sql` y luego `supabase/schema_v2.sql`.
Authentication → Email → desactiva **Confirm email** (pruebas).

## 2. Frontend (el proyecto ya viene completo)
```bash
npm install
```
Crea `.env` copiando `.env.example` y pega tu URL y anon key de Supabase.

## 3. Funciones del servidor (Supabase CLI)
Cuentas gratis: Stripe (modo prueba, clave `sk_test_...`) y Resend (clave `re_...`).
```bash
npx supabase init            # si pregunta por VS Code/IntelliJ, responde n
npx supabase login
npx supabase link --project-ref TU_REF      # el REF está en la URL de tu proyecto
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"   # copia el resultado
npx supabase secrets set QR_SECRET=<lo_copiado> STRIPE_SECRET_KEY=sk_test_xxx RESEND_API_KEY=re_xxx
npx supabase functions deploy qr
npx supabase functions deploy create-payment
npx supabase functions deploy confirm-payment
```
Resend gratis con `onboarding@resend.dev` solo entrega al correo con el que creaste tu cuenta de Resend: regístrate en la app con ese correo para probar el recibo.

## 4. Probar
`npm run dev` → http://localhost:5173
1. Regístrate (términos) → ves tu QR firmado y el mapa.
2. "Pagar membresía" → tarjeta de prueba `4242 4242 4242 4242`, fecha futura, CVC cualquiera.
3. Regresas a la app con membresía activa y recibes el correo.
4. Validar un QR (lo que haría el torniquete), con el token que sale en la consola de red:
```bash
curl -X POST https://TU_REF.supabase.co/functions/v1/qr -H "Authorization: Bearer TU_ANON_KEY" -H "Content-Type: application/json" -d '{"action":"verify","token":"PEGA_TOKEN"}'
```

## 5. Publicar (Nube 2: Vercel)
Sube el proyecto a GitHub → vercel.com → Import → agrega `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` → Deploy.
