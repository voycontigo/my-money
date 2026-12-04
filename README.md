# My Money

Gestor personal de flujo de caja: gastos mensuales, ahorro e ingresos de un vistazo.

- **Web/PWA**: Vite · React · TypeScript · Tailwind · shadcn/ui
- **Servidor**: Node + Express (`server/`), datos en tu Postgres
- **Addon de Home Assistant**: carpeta `my-money/`
- **APK Android**: Capacitor (`android/`)

## Addon de Home Assistant

En Home Assistant: Ajustes → Complementos → Tienda → ⋮ → Repositorios → añade
`https://github.com/voycontigo/my-money`, instala **My Money**, rellena los datos de Postgres e inicia.

Cada push a `main` compila la imagen, sube la versión (`my-money/config.yaml`) y aparece como
actualización disponible en el addon. También publica el APK en [Releases](../../releases/latest).

## APK

Descarga `MyMoney.apk` de la última release e instálalo. Al iniciar sesión indica la dirección
del servidor (por ejemplo `http://192.168.1.10:3000`).

## Desarrollo

```sh
npm i && npm run build
cd server && npm i && DB_HOST=... DB_USER=... DB_PASSWORD=... node index.js   # sirve dist/ en :3000
npm run dev      # frontend con recarga (necesita la API en :3000, ver vite.config.ts)
```
