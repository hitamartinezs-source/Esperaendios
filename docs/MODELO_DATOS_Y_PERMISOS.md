# Modelo de datos y permisos — Espera en Dios

Este documento describe una propuesta lógica, no una base de datos desplegada. Ninguna tabla debe crearse en producción hasta validar el proveedor gratuito, el modelo de autenticación y las obligaciones de privacidad aplicables.

## Principios

- Separar datos de cuenta, contenido comunitario y datos personales privados.
- Aplicar autorización en servidor en cada lectura y escritura.
- Denegar por defecto.
- No confiar en controles de interfaz para proteger datos.
- No permitir que el administrador lea diarios privados ni reflexiones íntimas.
- No guardar información sobre conductas sexuales, diagnósticos ni detalles íntimos.
- Minimizar registros técnicos y definir plazos de conservación.

## Entidades propuestas

### members
- id: identificador aleatorio interno.
- display_name: nombre visible elegido por el miembro.
- avatar_key: referencia a avatar o imagen privada, no URL pública.
- bio: descripción opcional.
- favorite_verse: referencia bíblica opcional.
- role: admin o member.
- status: active, suspended, deactivated.
- joined_at, updated_at.

No incluir correo, fecha de nacimiento exacta, dirección, teléfono ni datos sensibles.

### devices
- id, member_id, device_label opcional y no identificativo.
- session_hash: hash de un token aleatorio de sesión.
- created_at, last_seen_at, revoked_at.
- Nunca guardar tokens de sesión en texto legible.

### invitations
- id, token_hash, created_by.
- expires_at, used_at, revoked_at.
- bound_member_id opcional para invitación ya asignada.
- El código en claro se muestra una sola vez al administrador y no se conserva.
- Código aleatorio de alta entropía, de un solo uso, caducidad breve y límites de intentos.

### recovery_codes
- id, member_id, token_hash, expires_at, used_at, revoked_at.
- Un solo uso; nunca mostrar ni almacenar el código en claro después de su emisión.
- El procedimiento de recuperación no debe revelar diarios ni contenido privado al administrador.

### community_posts
- id, author_member_id, kind, body, media_key.
- status: pending, approved, rejected, withdrawn.
- created_at, updated_at, reviewed_at, reviewed_by.
- El muro solo devuelve publicaciones approved.
- Una edición de autor cambia el estado a pending hasta una nueva revisión.

### post_reports
- id, post_id, reporter_member_id, reason, details, created_at, status.
- Visible solo para el administrador.
- No revelar la identidad del denunciante al autor.
- Conservar solo lo necesario y definir eliminación.

### announcements
- id, created_by, title, body, published_at, status.
- Solo el administrador crea, edita y publica comunicados.

### daily_content
- id, content_type, title, body, scripture_reference, scheduled_at, published_at, status.
- Solo el administrador gestiona el contenido editorial.
- Comprobar licencias antes de alojar textos bíblicos, imágenes o música.

### progress_shared
- member_id, date, prayer_minutes, bible_reading_done, spiritual_activity_done, goals_done.
- Visible para los miembros según la decisión del grupo.
- Los días sin registro se muestran como “sin registrar”, nunca como fracaso.
- No almacenar estado de ánimo ni reflexiones en esta tabla.

### private_reflections
- id, member_id, reflection_date, encrypted_content, created_at, updated_at.
- Solo el propietario puede leer, editar o eliminar.
- Ni el administrador ni otros miembros pueden leer el contenido.
- Si no se puede implementar cifrado y control de acceso adecuados, no habilitar esta función en servidor.

### private_preferences
- member_id, theme, reminder_preferences, selected_home_art.
- Solo el propietario y procesos estrictamente necesarios acceden a preferencias privadas.

### notifications
- id, recipient_member_id, kind, generic_title, read_at, created_at, expires_at.
- Las notificaciones push no deben incluir contenido sensible.
- El aviso de “Necesito ayuda” es genérico y no identifica al solicitante.

### help_signals
- No guardar identidad del solicitante ni historial asociado.
- Si se implementa, generar aviso genérico temporal para los demás miembros.
- Aplicar límites antiabuso y caducidad automática.
- No incluir motivo, texto libre ni metadatos identificativos en la notificación.

## Matriz de permisos

| Recurso | Miembro | Administrador |
|---|---|---|
| Perfil propio | Leer y editar | Gestionar estado de cuenta; no editar en nombre del miembro salvo proceso explícito |
| Perfil público básico | Leer | Leer |
| Sesiones y dispositivos propios | Consultar/revocar | Revocar por seguridad con auditoría |
| Invitaciones | No | Crear, revocar, consultar uso |
| Publicaciones propias | Crear, editar, retirar | Aprobar, rechazar, retirar |
| Publicaciones aprobadas | Leer | Leer |
| Denuncias | Crear y consultar estado limitado | Gestionar; identidad del denunciante protegida |
| Diario/reflexiones privadas | Solo propietario | Nunca leer |
| Estado de ánimo privado | Solo propietario | Nunca leer |
| Progreso compartido | Leer según reglas del grupo | Consultar resumen, sin convertirlo en ranking |
| Comunicados | Leer | Crear y publicar |
| Contenido editorial | Leer publicado | Crear, editar y programar |

## Decisiones que requieren prueba técnica

1. Cómo vincular de forma segura una invitación a una persona concreta sin correo ni identidad verificada.
2. Cómo permitir varios dispositivos sin facilitar el préstamo o robo de cuentas.
3. Cómo recuperar acceso sin correo y sin dar al administrador acceso al contenido privado.
4. Cómo proteger imágenes de perfil y adjuntos sin enlaces públicos permanentes.
5. Cómo gestionar solicitudes de eliminación, copias de seguridad y borrado real.
6. Qué controles adicionales son necesarios por incluir menores.

**No se debe afirmar que las invitaciones son “individuales” o que la identidad está verificada si el sistema solo comprueba que alguien conoce un código.** La limitación debe explicarse y el flujo debe probarse con los miembros antes de abrir acceso.
