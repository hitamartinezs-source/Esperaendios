# Preparar el despliegue gratuito (sin activar servicios de pago)

Este documento deja preparado el procedimiento, pero **no significa que la aplicación esté desplegada**. La cuenta de Cloudflare, la base D1, los secretos y el despliegue deben configurarse en la cuenta del propietario.

## Regla de coste

- Mantener la cuenta en **Workers Free**.
- No activar Workers Paid (la documentación vigente indica un mínimo de 5 USD/mes).
- No añadir método de pago ni activar facturación.
- No crear recursos de pago como dominios registrados, Workers Paid, R2 de pago u otros complementos.
- Si el panel solicita una tarjeta o propone cambiar a un plan de pago, detenerse y no continuar.
- Si se alcanza un límite del plan gratuito, aceptar que la función quede temporalmente bloqueada; nunca actualizar para recuperar el servicio.

Cloudflare publica que Workers Free incluye 100.000 solicitudes al día y 10 ms de CPU por invocación; D1 incluye 5 millones de filas leídas al día, 100.000 filas escritas al día y 5 GB de almacenamiento total. Los límites gratuitos se aplican sin convertir el proyecto en un plan de pago. Al superar los límites diarios de D1, las consultas pueden fallar hasta el reinicio de cuota.

## Lo que ya está preparado en este repositorio

- `worker/index.js`: API inicial para invitaciones de un solo uso, sesiones, consulta del calendario compartido y modificación de las marcas propias.
- `worker/schema.sql` y `worker/migrations/0001_init.sql`: esquema inicial de D1.
- `wrangler.toml`: configuración de Worker, D1 y archivos estáticos.
- `public/`: copia de los archivos de interfaz y PWA que servirá el Worker.

**Importante:** la interfaz que se ve ahora todavía guarda las marcas en el navegador. La API está preparada como siguiente etapa, pero aún no se ha conectado la interfaz al acceso por invitación ni al calendario compartido.

## Configuración cuando el propietario tenga acceso a un ordenador

Se necesita Node.js instalado y una terminal. No pegar secretos en GitHub ni en mensajes.

1. Clonar el repositorio y entrar en su carpeta.
2. Iniciar sesión en Cloudflare con Wrangler:
   ```bash
   npx wrangler login
   ```
3. Crear la base D1 gratuita:
   ```bash
   npx wrangler d1 create espera-en-dios
   ```
4. Copiar el identificador real que devuelve Cloudflare y sustituir `REEMPLAZAR_CON_EL_ID_REAL_DE_D1` en `wrangler.toml`.
5. Aplicar la migración:
   ```bash
   npx wrangler d1 migrations apply espera-en-dios --remote
   ```
6. Crear una clave de administrador fuerte en el propio ordenador (no usar una contraseña habitual). En macOS/Linux:
   ```bash
   openssl rand -base64 48
   ```
   Guardarla en un gestor de contraseñas y cargarla como secreto:
   ```bash
   npx wrangler secret put ADMIN_KEY
   ```
   Wrangler pedirá el valor. No escribirlo en `wrangler.toml`, archivos del repositorio ni en el navegador.
7. Desplegar:
   ```bash
   npx wrangler deploy
   ```
8. Copiar la dirección `workers.dev` que muestre Wrangler. Sustituir el valor de ejemplo de `APP_ORIGIN` en `wrangler.toml` por esa URL exacta y volver a desplegar.
9. Comprobar `https://TU-WORKER.workers.dev/api/health`: debe responder `{"ok":true}`.
10. Revisar el plan en el panel y confirmar que sigue siendo Free. No introducir tarjeta ni habilitar facturación.

No comprar un dominio. Se utilizará la dirección gratuita `workers.dev`.

## Crear una invitación de prueba

Solo después de configurar el secreto y desplegar, el administrador podrá crear un código de un solo uso con:

```bash
curl -X POST "https://TU-WORKER.workers.dev/api/admin/invitations" \
  -H "Authorization: Bearer $ADMIN_KEY" \
  -H "Origin: https://TU-WORKER.workers.dev" \
  -H "Content-Type: application/json" \
  -d '{"expiresInDays":7}'
```

El código se devuelve una sola vez. El servidor guarda únicamente su hash. No crear ni distribuir invitaciones reales hasta que la interfaz de alta esté conectada y se hayan probado los permisos.

## Estado y límites funcionales

- El backend aún no está desplegado ni conectado a la interfaz.
- La API permite consultar los calendarios a miembros autenticados; cada modificación queda vinculada al miembro de la sesión.
- No hay todavía pantalla de administración para crear invitaciones.
- No está implementado el aviso anónimo de apoyo.
- La recuperación de cuenta y el alta de un segundo dispositivo quedan pendientes.
- Antes de invitar al grupo se deben probar caducidad y uso único de invitaciones, sesiones, aislamiento de marcas, revocación y ausencia de acceso sin sesión.
