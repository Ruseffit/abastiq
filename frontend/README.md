# Abastiq — Frontend Unificado

Sistema de gestión de abastecimiento de medicamentos para hospitales.
Stack: **Next.js 14 · TypeScript · Tailwind CSS**

## Instalación y desarrollo

```bash
# 1. Instalar dependencias
npm install

# 2. Configurar variables de entorno
cp .env.local.example .env.local
# Editar .env.local con tu URL de API y Power BI

# 3. Iniciar servidor de desarrollo
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000)

## Estructura de módulos

```
app/dashboard/
├── admin/              → Dashboard y gestión (solo ADMIN)
│   ├── page.tsx
│   ├── usuarios/
│   ├── auditoria/
│   └── configuracion/
├── farmaceutico/       → Dashboard farmacéutico
├── medico/             → Dashboard médico
├── proveedor/          → Dashboard proveedor
├── inventario/         → Gestión de stock
├── prediccion/         → Predicción de demanda (ML)
├── alertas/            → Centro de alertas
├── pedidos/            → Gestión de pedidos
├── solicitudes/        → Solicitudes médicas
├── reportes/           → Reportes Power BI
└── perfil/             → Perfil de usuario
```

## Roles y permisos

| Ruta                            | Roles permitidos          |
|---------------------------------|---------------------------|
| `/dashboard/admin/*`            | ADMIN                     |
| `/dashboard/solicitudes/*`      | MEDICO, ADMIN             |
| `/dashboard/pedidos/nuevo`      | FARMACEUTICO, ADMIN       |
| `/dashboard/*`                  | Cualquier autenticado     |
| `/` y `/auth/*`                 | Público                   |

## Variables de entorno

| Variable                  | Descripción                        |
|---------------------------|------------------------------------|
| `NEXT_PUBLIC_API_URL`     | URL base del backend Spring Boot   |
| `NEXT_PUBLIC_POWERBI_URL` | URL del reporte embebido Power BI  |

## Scripts

```bash
npm run dev        # Desarrollo con hot reload
npm run build      # Build de producción
npm run start      # Servidor de producción
npm run type-check # Verificar tipos TypeScript
npm run lint       # ESLint
```
