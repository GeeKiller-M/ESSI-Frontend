# `libs/features/`

Cada módulo funcional vive aislado en `libs/features/<feature>/` y se divide en tres sub-capas independientes:

```text
libs/features/<feature>/
├── domain/     # Estado con signals, Signal Forms, reglas de negocio y fachada (platform:shared)
├── web/        # <feature>.routes.ts + pages/ + components/ usando @essi/shared-ui (platform:web)
└── mobile/     # <feature>.routes.ts + pages/ + components/ usando @essi/shared-ui-mobile (platform:mobile)
```

## Flujo TDD obligatorio por módulo
1. Analizar el módulo equivalente en `integracionsapessi-web` (endpoints, DTOs, campos obligatorios, límites min/max, nulabilidad, permisos).
2. Escribir los tests en Vitest **primero (Red)** y verificar que fallen.
3. Implementar `domain`, `data-access`, `routes`, `pages` y `components` pasando **test por test (Green)**.
4. Verificar `bun run check` (`lint` + `test` + `build`) sin superar **350 líneas por archivo** ni **60 líneas por función**.
