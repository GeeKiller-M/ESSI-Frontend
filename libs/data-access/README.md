# `libs/data-access/`

Capa de acceso a datos dividida por **microservicio ESSI** (una librería Nx por microservicio: `maestras`, `admision`, `consulta-externa`, `emergencia`, `farmacia`, `hospitalizacion`, `ayuda-dx`, `integracion`).

## Reglas
- Cada librería tiene tags: `["type:data-access", "platform:shared", "scope:<microservicio>"]`.
- Exportar únicamente DTOs tipados (`readonly`), esquemas/validaciones puras y `queryOptions` / `mutationOptions` construidos sobre `@essi/http` (`API_ROUTES`, `createEssiQueryOptions`, `createEssiMutationOptions`).
- **Prohibido** usar `any`, `!` (non-null assertion) o importar librerías `type:ui` o `type:feature`.
- Ningún archivo debe superar las **350 líneas**.
