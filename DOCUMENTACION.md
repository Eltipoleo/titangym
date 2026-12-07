# TitanGym Mobile — Documentación de ajustes del proyecto

**Materia:** Desarrollo móvil integral · **Alumno:** Leonel A. López Hdz · **Grupo:** IDGS 10C

## Objetivo general
Desarrollar una aplicación React (Vite + TypeScript) para TitanGym que controle el acceso por QR en sus 3 sucursales, cobre membresías en línea para reducir el 18% de morosidad y consulte sucursales en mapa, apoyada en mecanismos de seguridad, APIs de terceros y servicios en la nube.

## 1. Mecanismos de seguridad
- **Autenticación con Supabase Auth:** contraseñas con hash y sesiones con JWT.
- **Row Level Security (RLS):** cada usuario solo lee su perfil y su membresía; solo el servidor escribe membresías.
- **QR firmado:** token HMAC-SHA256 generado en una Edge Function, con vigencia de 35 s, que evita copias y capturas de pantalla.
- **Validación en servidor:** el acceso se decide verificando firma, vigencia y membresía activa.
- **Pagos verificados en servidor:** la confirmación se consulta directamente a Stripe.
- **Gestión de secretos:** las claves privadas (Stripe, Resend, QR) viven solo como secretos del servidor; el cliente solo usa la anon key.
- **Consentimiento:** términos y condiciones aceptados con fecha y versión en la base de datos.
- **HTTPS** en toda la comunicación con Supabase, Stripe y Resend.

## 2. APIs de terceros
1. **Stripe Checkout:** cobro de la membresía mensual ($599 MXN) con tarjeta.
2. **Resend:** envío automático del recibo de pago por correo.
3. **OpenStreetMap + Leaflet:** mapa con las 3 sucursales.

## 3. Servicios en la nube
1. **Supabase:** base de datos Postgres, autenticación y Edge Functions.
2. **Vercel:** hosting y despliegue del frontend.

## Arquitectura
Presentación (pantallas React) → Contexto/Hooks (`AuthContext`) → Servicios (Supabase client y Edge Functions) → Datos (Postgres con RLS).
Metodología Scrum en sprints de 2 semanas; control de versiones con GitFlow y SemVer.
