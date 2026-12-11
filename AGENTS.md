# AGENTS.md — ESSI-Frontend (v2/v3 Monorepo)

> Contrato de arquitectura, estándares y flujo TDD obligatorio para asistentes IA y desarrolladores en `ESSI-Frontend`.
> El repositorio origen `integracionsapessi-web` es **solo lectura** (referencia funcional para migración incremental).

---

## 0. Principios de Migración, Contenido UI y Control de Alcance

1. **Migración sin tocar el origen:**
   - Todo el trabajo ocurre exclusivamente en `ESSI-Frontend`. Está **prohibido** modificar, crear o eliminar archivos en `integracionsapessi-web`.
2. **Foco exclusivo en consumo de APIs y UI funcional:**
   - Cada módulo migrado se limita a consumir sus APIs reales y entregar una interfaz clínica/administrativa clara para el usuario final de EsSalud.
3. **Prohibido texto técnico o irrelevante en la UI:**
   - **Nunca** mostrar en pantallas o tarjetas detalles técnicos, de versionado o internos: `OAuth 2.0`, `JWT`, `Token`, `v2.0`, nombres de frameworks/librerías, rutas internas (`/admission`, `/outpatient-consultation`), ni copy genérico de relleno/marketing.
   - Evitar logos duplicados en una misma vista y evitar badges o etiquetas de bajo contraste encima de ilustraciones o imágenes.
4. **Inspección visual previa de assets:**
   - Antes de maquetar cualquier pantalla que use imágenes (`.webp`, logos, fondos), revisar visualmente los archivos gráficos y las capturas de referencia para respetar su proporción, protagonismo y contraste.
5. **Alcance estricto por módulo y cambios pequeños aislados:**
   - Trabajar **un único módulo o pantalla específica por vez** (nunca abordar migraciones generales o multimódulo en bloque).
   - Una vez aprobado el diseño base de un módulo, las iteraciones posteriores deben ser **cambios pequeños, aislados y puntuales**. Si el usuario solicita múltiples cambios grandes o reescrituras simultáneas sobre un módulo ya definido, **detenerse**, señalar el riesgo y proponer dividirlo en ajustes pequeños verificables uno por uno.

---

## 1. Stack y Estructura del Monorepo

- **Gestor de paquetes:** **Bun** (`bun install`, `bun run`, `bun x`). Prohibido usar `npm`, `yarn` o `pnpm` en este repositorio.
- **Monorepo:** Nx integrado con fronteras estrictas (`@nx/enforce-module-boundaries`):
  - `apps/essi-web` (`platform:web`) → Angular 22 zoneless + Tailwind v4 + **Spartan UI**.
  - `apps/essi-mobile` (`platform:mobile`) → **Angular Native (`@ng-native/*`)** + `@ng-native/tailwind` sobre Expo/Metro.
  - `libs/shared/theme` (`@essi/theme`) → Tokens CSS y paleta oficial Essalud compartida Web + Mobile.
  - `libs/shared/env` (`@essi/env`) → Variables tipadas generadas desde `.env` (*fail-fast*).
  - `libs/shared/http` (`@essi/http`) → Registro global `API_ROUTES`, `provideEssiHttp`, `provideEssiQuery`, normalizador de errores y `ESSI_NOTIFIER`.
  - `libs/shared/auth` (`@essi/auth`) → `AuthStore` con signals, `authInterceptor`, `sessionGuard`, `menuPermissionGuard`.
  - `libs/shared/ui-web` (`@essi/shared-ui`) → Primitivos Spartan Helm + wrappers estructurales Web.
  - `libs/shared/ui-mobile` (`@essi/shared-ui-mobile`) → Primitivos nativos reutilizables Mobile.
  - `libs/data-access/<microservicio>` (`@essi/data-access/*`) → DTOs y `queryOptions`/`mutationOptions` por microservicio.
  - `libs/features/<modulo>/{domain,web,mobile}` (`@essi/feature-*`) → Dominio compartido + vistas separadas Web/Mobile.

---

## 2. Límites Duros y Nulabilidad (ESLint + TypeScript)

1. **Tamaño y complejidad:**
   - Máximo **350 líneas por archivo** (límite duro; nunca acercarse a 400). Si crece, dividir en subcomponentes, helpers puros o archivos de dominio.
   - Máximo **60 líneas por función** y **complejidad ciclomática ≤ 10**.
2. **Tipado estricto y anti-`null`:**
   - **Prohibido `any`** (`@typescript-eslint/no-explicit-any: error`). Usar `unknown` + type guards.
   - **Prohibido `!` (non-null assertion)**.
   - Validar siempre `null` y `undefined` de forma explícita (`strictNullChecks`, `noUncheckedIndexedAccess`, `strict-boolean-expressions`). Preferir `??` y `?.`.
3. **Rutas e imports globales:**
   - **Prohibido** usar rutas relativas profundas entre librerías (`../../../*`). Importar siempre con alias globales (`@essi/*`, `@spartan-ng/helm/*`).
   - **Prohibido** hardcodear o concatenar URLs HTTP dentro de features. Toda ruta HTTP se registra en `API_ROUTES` dentro de `@essi/http` y se consume vía `@essi/data-access/*`.
   - **Prohibido** cruzar `platform:web` con `platform:mobile`. Toda lógica compartible va en `platform:shared`.

---

## 3. Estándares Obligatorios de Angular 22 y TanStack Query

1. **TanStack Query primero (`@tanstack/angular-query`):**
   - Todo *server state* (consultas y mutaciones HTTP) usa `injectQuery`, `injectMutation`, `createEssiQueryOptions` y `createEssiMutationOptions`.
   - El manejo de errores y toasts ocurre globalmente en `QueryCache` / `MutationCache` de `@essi/http` (`ESSI_NOTIFIER`). **Prohibido** repetir bloques `catchError` + `toast.error` en cada componente o servicio.
   - Usar `meta: { silentError: true }` únicamente cuando una pantalla maneje su propio banner de error inline.
2. **Signal Forms (`@angular/forms/signals`) primero:**
   - Todo formulario nuevo usa Signal Forms con esquemas tipados y validación reactiva basada en señales (en Mobile `<text-input [formField]="..." />` se conecta directo).
3. **Sintaxis moderna `@` y señales:**
   - Control flow nativo obligatorio: `@if`, `@for` (con `track`), `@switch`, `@defer`, `@let`. Nunca `*ngIf`, `*ngFor`, `*ngSwitch`, `ngClass` o `ngStyle`.
   - Servicios singleton con `@Service()` (Angular 22) e inyección funcional con `inject()`.
   - Entradas/salidas con `input()`, `input.required()`, `output()` y `model()`. Estado derivado con `computed()` y `linkedSignal()`.
   - **Prohibido** escribir `standalone: true` o `ChangeDetectionStrategy.OnPush` explícitos (ya son el valor por defecto en Angular 22).
   - **Prohibido** `@HostBinding` y `@HostListener`; usar la propiedad `host` del decorador.

---

## 4. UI Reutilizable, Arquitectura `Feature → Routes → Page` y Paleta Compartida

1. **Cero HTML crudo como contenedores o controles sueltos:**
   - En **Web**, construir siempre sobre `@essi/shared-ui` (**Spartan UI** + `EssiPageShell`, `EssiSectionCard`, `EssiFormField`, `EssiEmptyState`). Si falta un patrón visual repetido, crear/extender un componente reutilizable en `@essi/shared-ui` antes de apilar `<div>`/`<button>`/`<input>` sueltos.
   - En **Mobile**, construir siempre sobre `@essi/shared-ui-mobile` (`@ng-native/components` + `@ng-native/tailwind`). Recordar que los tags nativos son en minúsculas (`<view>`, `<text>`, `<pressable>`, `<text-input>`).
2. **Paleta única `@essi/theme`:**
   - Web y Mobile comparten los tokens de `libs/shared/theme/src/styles/tokens.css` y `ESSI_PALETTE`.
   - **Prohibido** hardcodear colores hexadecimales (`#...`) en componentes o páginas. Usar tokens semánticos (`bg-primary`, `text-foreground`, `var(--app-color-*)`).
3. **Arquitectura por Feature:**
   - Cada feature expone su archivo `<feature>.routes.ts` con carga diferida (`loadComponent` / `loadChildren`), páginas delgadas `*.page.ts` (solo orquestación y layout) y subcomponentes enfocados (<350 líneas).

---

## 5. Variables de Entorno `.env` (Fail-Fast)

- Toda configuración de entorno (URLs de microservicios, proxy local, tiempos de token) vive en `.env` (**ignorado por Git**).
- Antes de ejecutar `serve`, `build` o `test` integral, `bun run env:sync` (`tools/scripts/sync-env.ts`) valida que `.env` exista y no tenga claves vacías; si falta algo, falla inmediatamente.
- **Prohibido** commitear `.env`, `env.generated.ts`, `proxy.conf.local.*` o credenciales de prueba en código fuente.

---

## 6. Protocolo Obligatorio por Módulo (Diseño Previo → TDD → Revisión Visual)

Antes de escribir tests o código funcional de cualquier módulo nuevo o migrado:

### 0. Alineación y Diseño Previo (obligatorio antes de TDD)
1. **Aislar el módulo:** confirmar que la solicitud corresponde a **un único módulo o pantalla específica**. Si es una petición general o abarca varios módulos, detenerse y acordar cuál se trabajará primero.
2. **Solicitar referencia antigua:** si el usuario aún no compartió capturas de la pantalla equivalente en `integracionsapessi-web`, pedirlas antes de diseñar.
3. **Preguntas de mejora:** preguntar explícitamente **qué se quiere conservar** de la versión actual y **qué se busca mejorar** (flujo, densidad de datos, claridad, adaptación móvil).
4. **Plantear 2 a 3 alternativas de diseño:** presentar propuestas claras de layout, jerarquía visual y textos orientados al usuario final (sin jerga técnica ni rutas). Esperar la **elección del usuario** antes de pasar a código.
5. **Control de iteraciones:** tras construir la opción elegida, si surgen múltiples ajustes grandes sobre el mismo módulo, detenerse y dividirlos en cambios pequeños aislados.

### 1. Auditoría Técnica del Módulo Origen
- Leer la implementación equivalente en `integracionsapessi-web` e inventariar endpoints, DTOs, campos obligatorios, longitudes mínimas/máximas de caracteres, formatos (DNI, RUC, fechas, códigos CIE-10), casos límite de `null`/`undefined` y permisos de ruta.

### 2. Fase Red (Tests primero)
- Crear la suite de pruebas Vitest cubriendo todos esos escenarios (campos vacíos, límites min/max de caracteres, respuestas `null`/vacías, errores HTTP 400/401/403/500, estados loading/empty/success, permisos).
- Ejecutar `bun x nx test <proyecto>` y confirmar que los tests **fallen** inicialmente.

### 3. Fase Green (Test por test)
- Implementar `data-access`, `domain`, `routes`, `page` y subcomponentes de la alternativa aprobada avanzando hasta hacer pasar cada test uno por uno.

### 4. Fase Refactor y Gates
- Ejecutar `bun run check` (`env:sync` + `lint` + `test` + `build:web` + `typecheck` móvil) y verificar que ningún archivo exceda las 350 líneas.

### 5. Verificación Visual Post-Implementación
- **Automática (si la herramienta de navegador integrado está disponible):** levantar `essi-web` en local, inspeccionar visualmente la pantalla renderizada en escritorio (`1366×768`) y móvil (`390×844`) y compararla con la captura de referencia antigua (jerarquía, tamaño/protagonismo de imágenes, contraste, ausencia de jerga técnica y single-viewport) antes de dar por cerrado el módulo.
- **Recomendación manual (si el navegador integrado no está disponible o el flujo depende de red/VPN privada inaccesible):** entregar un checklist puntual para que el usuario valide visualmente la pantalla al ejecutar `bun run dev:web`.

---

## 7. Comandos Principales

```bash
bun run env:sync      # Valida .env y genera env.generated.ts + proxy local
bun run dev:web       # Levanta apps/essi-web con proxy local
bun run dev:mobile    # Inicia Metro/Expo para apps/essi-mobile (ng-native)
bun run build:web     # Build de produccion de apps/essi-web
bun run lint          # ESLint estricto + boundaries en todo el monorepo
bun run test          # Vitest en todo el monorepo
bun run check         # Validacion completa (env + lint + test + build web + typecheck mobile)
```

---

## 8. Reglas de Arquitectura Single-Viewport (App Shell Adaptativo)

### 1. Escritorio (Sin scroll global por defecto)
- El contenedor raíz del App Shell usa `h-dvh w-screen overflow-hidden` como estándar principal.
- Evitar el scroll vertical en el `<body>`. Cuando una tabla o formulario exceda el alto disponible, el scroll debe ser **exclusivamente interno** dentro de su contenedor (`overflow-y-auto`), manteniendo fijos header, filtros y barra de acciones.
- Para cambiar de vista o editar sin salir de la pantalla ni alargar la página:
  - Usar **Master-Detail** (tabla compacta a la izquierda + detalle/formulario a la derecha).
  - Usar **Slide-over Drawers / Sheets** (paneles laterales deslizables) para creación/edición en lugar de empujar contenido hacia abajo.
  - Usar **Segmented Controls / Tabs** dentro del mismo lienzo para alternar entre "Gráficos", "Tabla" y "Formatos".

### 2. Densidad y Elegancia (Anti-cliché)
- Usar tipografía tabular (`font-variant-numeric: tabular-nums` / `tabular-nums`) en todas las tablas, montos, conteos y KPIs para alinear cifras.
- Evitar "tarjetas dentro de tarjetas"; separar paneles con líneas finas de `1px` y contrastes sutiles de fondo en lugar de sombras pesadas.
- Los gráficos deben ocupar espacio proporcional con contenedores responsivos sin provocar saltos de layout al cargar.

### 3. Adaptación real a Móvil (`< 768px` y `apps/essi-mobile`)
- NUNCA comprimir paneles de escritorio lado a lado ni mostrar tablas con scroll horizontal roto.
- Convertir la navegación principal en una **Bottom Navigation Bar** (o selector de pestañas fijo arriba) para alternar limpiamente entre vistas en una sola pantalla (ej. `[Resumen | Registros | Gráficos]`).
- Transformar las filas de tablas en **tarjetas compactas escaneables** (2-3 datos clave por fila + tap para expandir).
- Abrir formularios y filtros complejos en **Bottom Sheets** (hojas deslizables desde abajo) con botones táctiles de al menos `44px` de alto.

### 4. Criterio adaptativo (sin forzar al extremo)
- Single-viewport es la **arquitectura objetivo por defecto**, no una restricción rígida que degrade la usabilidad o accesibilidad clínica.
- Si un módulo o formulario extenso (ej. historia clínica completa, formatos normativos largos o pantallas con resolución muy reducida) no cabe limpiamente en un único viewport sin comprimir controles ni perder legibilidad:
  1. Priorizar primero dividir por **tabs, acordeones colapsables, pasos o drawers/sheets**.
  2. Si aun así el flujo lo requiere, permitir **scroll vertical limpio y controlado dentro del contenedor principal del lienzo** (evitando layouts rotos o contenido recortado).

