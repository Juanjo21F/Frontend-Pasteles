# Frontend · CakeManager

Interfaz web del sistema de facturación de la pastelería. Consume **AuthCore** (login y usuarios) y el **Domain Service** (productos, clientes, facturas y reportes).

React 18 + TypeScript + Vite · Tailwind CSS · TanStack Query · React Hook Form + Zod · Radix UI · Recharts.

## Desarrollo

```bash
npm install
npm run mock     # API simulada en :8090 (admin/admin123, vendedor/vendedor123)
npm run dev      # http://localhost:5173
```

Contra los servicios reales en AWS:

```bash
AUTH_TARGET=http://IP_AUTHCORE:8080 DOMAIN_TARGET=http://IP_DOMAIN:8082 npm run dev
```

## Producción

`npm run build` genera `dist/`, que Nginx sirve en la EC2 del dominio. Nginx reenvía `/api/auth/` a AuthCore y `/api/` al Domain Service, así el navegador usa una sola dirección y no hace falta CORS.

## Estructura

- `src/app`: rutas, guardas por rol y diseño general.
- `src/shared`: cliente HTTP, sesión (JWT), formatos y componentes base.
- `src/features`: una carpeta por pantalla (login, productos, clientes, ventas, facturas, reportes, usuarios).
- `mock/server.mjs`: API simulada con los mismos DTO y reglas del backend.
