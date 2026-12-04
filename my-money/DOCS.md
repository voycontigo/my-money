# My Money

Gestor de flujo de caja personal. Los datos se guardan en tu propio Postgres.

## Configuración

| Opción | Descripción |
| --- | --- |
| `db_host` | Host de tu Postgres (nombre del addon, p. ej. `xxxxxxxx-postgres`, o IP) |
| `db_port` | Puerto (5432 por defecto) |
| `db_name` | Base de datos. Se crea sola si el usuario tiene permiso |
| `db_user` / `db_password` | Credenciales de Postgres |
| `db_ssl` | Conexión SSL a Postgres |
| `allow_registration` | `false`: solo el primer usuario se registra; el resto entra con código de invitación |
| `jwt_secret` | Opcional. Si se deja vacío se genera uno y se guarda en `/data` |

## Uso

Abre `http://<ip-de-home-assistant>:3000`. El primer usuario que se registre crea el hogar.
En la app Android, indica esa misma dirección en el campo "Servidor" al iniciar sesión.

## Actualizaciones

Cada cambio en GitHub publica una nueva versión que aparece como actualización del addon.
