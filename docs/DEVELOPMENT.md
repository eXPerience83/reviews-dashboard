# Desarrollo

## Requisitos

- Node.js para tooling de build, lint y tests.
- Un navegador moderno para abrir los HTML generados. Chrome es el entorno de aceptación ya probado; Edge y Firefox son objetivos compatibles mientras soporten las APIs web estándar utilizadas.

El contrato de ejecución es **browser-only + offline**: el PC que usa el Store Generator/dashboard no necesita Node, Python, servidor, CDN, conexión a Internet ni APIs propietarias de Chrome. El nombre histórico `check:chrome-only` se conserva por compatibilidad del tooling, pero el checker protege este contrato más amplio.

```bash
npm ci
```

## Build del generador usable

```bash
npm run generator:build
```

Genera `generar_dashboard.html` en la raíz del repositorio a partir de las plantillas y fuentes en `app/`.

**`generar_dashboard.html` es el archivo usable que se entrega o copia al PC de tienda.** Se abre directamente como archivo local en un navegador compatible y no necesita Node, Python, servidor ni internet.

No editar `generar_dashboard.html` manualmente. Si cambia cualquier fuente embebida, plantilla o `releaseMetadata.js`, regenerarlo con `npm run generator:build`.

Flujo recomendado antes de usar o distribuir un build:

```bash
npm ci
npm run generator:build
npm run js:check
```

Si sólo quieres probar localmente el generador, el resultado a abrir es:

```text
generar_dashboard.html
```

### Build manual desde GitHub Actions

**Actions → Release → Run workflow** es la entrada manual normal de build y distribución (`.github/workflows/release.yml`). Seleccionar `main` y marcar `dry_run` si sólo se desea validar y descargar artefactos; está desactivado por defecto, como en Pollen Levels. CI, Workflow Security y Chrome regression deben haber terminado correctamente para ese SHA exacto de `main`.

El job de validación ejecuta:

```text
npm ci
npm audit --audit-level=moderate
node scripts/check_dependency_licenses.mjs
npm run js:check
npm run release:zip
bash scripts/verify_release_artifacts.sh
```

CI y distribución usan Node 26 y Ubuntu 26.04. La verificación independiente comprueba integridad del ZIP, entrada única, igualdad del HTML extraído, SHA-256 y que el build no haya alterado el generador versionado.

Descargar el artefacto `release-files.zip` del run correcto (retención de 14 días), descomprimirlo y verificar:

- `generar_dashboard.html`.
- `google-reviews-dashboard-v<version>.zip`.
- `google-reviews-dashboard-v<version>.zip.sha256`.
- `manifest.sha256` (huellas de los tres archivos anteriores).

El ZIP exterior es sólo el envoltorio de GitHub Actions; el ZIP interior es el paquete de distribución. No hay tres descargas duplicadas. El modo de validación usa permisos `contents: read` y `actions: read`; checkout no conserva credenciales. No hace commits ni prepara tags o releases. El modo normal (`dry_run: false`) prepara un borrador únicamente tras autorización expresa del mantenedor; el job separado conserva sus controles y permisos. **No sustituye la aceptación manual con el HTML descargado abierto en Chrome (`file://`).**

Los workflows automáticos CI, Workflow Security, PR secret scan y Chrome regression permanecen independientes, con sus nombres, triggers y comprobaciones. Sus ejecuciones manuales de mantenimiento existentes no son una vía de publicación. Se conservan las ejecuciones históricas del antiguo Build Store Generator; no borrar sus artefactos ni reducir la retención.

## Mantenimiento automático de dependencias

Renovate gestiona las actualizaciones de `package.json`, las dependencias transitivas del lockfile y las versiones de Node/Ubuntu de los workflows. La configuración está en `renovate.json`.

El preset oficial `customManagers:biomeVersions` mantiene la URL de `$schema` de `biome.json` sincronizada con la versión del paquete `@biomejs/biome`. Al revisar un PR de Biome, comprobar ambos archivos y la ausencia de avisos por versión de esquema.

El preset `customManagers:githubActionsVersions` permite detectar las variables anotadas de actionlint y zizmor; las Actions, Go y uv se mantienen mediante el gestor nativo. Comprobar el inventario real del Dependency Dashboard después de cada cambio de configuración.

Renovate no fusiona automáticamente y actualiza sus ramas cuando quedan detrás de `main`. Las propuestas ordinarias de versiones npm y PyPI requieren 72 horas de antigüedad y una fecha de publicación verificable. Esta espera no constituye una garantía de seguridad ni limita por sí sola la resolución transitiva de npm. El mantenimiento del lockfile, las actualizaciones sin fecha de publicación y las correcciones urgentes se revisan individualmente (integridad, procedencia, licencias, edad cuando sea verificable y CI). No bloquear correcciones de seguridad urgentes por una espera artificial.

Gitleaks (commit revisado y versión upstream), ShellCheck (tag y SHA-256 del archivo) y Opengrep (binario SHA-256, commit de reglas e imagen fijada por digest) se actualizan manualmente en un PR específico cuando proceda; no cambiar una de las referencias acopladas sin verificar la otra. Revisar estos pins al preparar cada release y ante avisos de seguridad. El producto no requiere Python.

Antes de fusionar, verificar que el PR está al día con `main`, revisar su alcance, cambios de lockfile y resultados exactos de los cinco checks obligatorios. Las acciones de mantenimiento no se deben bloquear por fechas de vigencia del producto.

## Validación de JavaScript y tests

El entorno de desarrollo y GitHub Actions emplean **Node.js 26**. La aplicación distribuida sigue siendo HTML autónomo; el PC de tienda no requiere Node ni Biome.

```bash
npm run js:check
```

Ejecuta en orden: `release:check` (coincidencia de versión), `js:syntax`, `js:lint` (Biome), `js:test`, `check:chrome-only`, `html:validate`.

- **`js:syntax`** recorre automáticamente los archivos `.js`, `.mjs` y `.cjs` bajo `app/assets/`, `scripts/` y `tests/`. No hace falta registrar archivos nuevos manualmente; el generador embebido también se comprueba.
- **`js:test`** usa el descubrimiento nativo de `node --test`: incorpora automáticamente los nuevos `*.test.js`, `*.test.mjs` y patrones soportados por Node. Mantener esos sufijos en los nuevos tests.
- **`js:lint`** ejecuta Biome en modo CI, con las reglas recomendadas y el control adicional de variables no declaradas.
- **`js:coverage`** ejecuta los mismos tests con cobertura de `app/assets/`, incluyendo archivos de fuente no cargados. Es un informe informativo sin porcentaje mínimo: no equivale a una prueba real en navegador. CI publica este informe en el log, sin añadir dependencias ni artefactos privados.
- **`js:fix`** usa `biome check --write` para formato y correcciones seguras; es un comando local que modifica archivos. Revisar `git diff` y volver a pasar `npm run js:check` antes de confirmar cambios.

```bash
npm run js:coverage
npm run js:fix
npm run js:check
```

No activar correcciones inseguras de Biome automáticamente ni imponer umbrales de cobertura hasta disponer de una línea base evaluada.

## Release ZIP

Para crear el paquete descargable de distribución:

```bash
npm run release:zip
```

Este comando **regenera primero `generar_dashboard.html` desde las fuentes actuales** y sólo después crea el ZIP. Así, ejecutar `release:zip` directamente no puede empaquetar deliberadamente un generador obsoleto respecto a las fuentes del checkout.

Genera:

```text
dist/google-reviews-dashboard-v<version>.zip
dist/google-reviews-dashboard-v<version>.zip.sha256
```

El ZIP contiene únicamente `generar_dashboard.html`. La versión del ZIP se lee de `ReleaseMetadata.METADATA.version`. El archivo `.zip.sha256` externo permite verificar la integridad del paquete.

## Versión y metadatos de release

### Fuentes de versión

- `app/assets/releaseMetadata.js` → `METADATA.version`: versión mostrada en el generador, dashboard y JPG.
- `package.json` → `version`: versión de los comandos de desarrollo.
- `package-lock.json` → versión del paquete raíz, sincronizada con `package.json`.
- `scripts/build_release_zip.mjs` → nombre del ZIP derivado de `ReleaseMetadata.METADATA.version`.

El comando `npm run release:check` comprueba la coincidencia entre `ReleaseMetadata.METADATA.version` y `package.json`. El pipeline `npm run js:check` también comprueba sintaxis, lint, tests, el ensamblado del generador, contrato offline, ausencia de datos reales y HTML.

### Footer visible

`DashboardI18n.releaseInfo()` utiliza `DashboardI18n.releaseFooter()` para mostrar nombre de la aplicación, versión, revisión, autor y etiqueta de uso localizada («Versión estable» en español para v0.2.0). Se muestran en `generar_dashboard.html` y `dashboard_tienda_*.html`; el JPG utiliza el mismo helper de atribución. **No incluyen fecha de validez**.

### Política de vigencia desde v0.1.3

Por decisión de producto de 2026-11-21 se elimina el mecanismo de caducidad por fecha: no existen `validUntil`, avisos previos, estados de gracia ni bloqueos operativos de la aplicación. El CI no compara la fecha del reloj con una fecha de expiración. No se comprueba caducidad por fecha.

**Importante:** un `generar_dashboard.html` o `dashboard_tienda_*.html` creado con una versión anterior conserva la lógica antigua embebida. Regenera el generador con una versión actual sin caducidad y vuelve a generar los dashboards con los JSONL y `config_tienda.json` conservados para distribuir archivos sin caducidad. El cambio de código no modifica retrospectivamente archivos antiguos.

### Validación de release

```bash
npm ci
npm run generator:build
npm run js:check
npm run release:zip
git diff --check
```

El workflow de CI también ejecuta el empaquetado ZIP y `scripts/verify_release_artifacts.sh` como comprobación final, además de bloquear vulnerabilidades npm moderadas o superiores. El workflow manual `Release` en modo `dry_run` genera artefactos únicamente desde `main` validado, sin modificarlo.

### Distribución

El código se distribuye bajo una licencia de código fuente disponible, no open source OSI. La aceptación de una release es un gate separado.

#### Publicación de una versión aceptada

1. Obtener autorización explícita del mantenedor para la versión y canal. Un merge o un build verde no autoriza crear tags ni publicar releases. Mantener versión, metadatos, changelog y manuales sincronizados; no incrementar versiones por mantenimiento de CI.
2. Verificar el commit exacto de `main`, los checks de PR y CI posterior al merge, las revisiones de seguridad y licencias/procedencia. Ejecutar la aceptación real en Chrome `file://` de [SMOKE_TEST.md](SMOKE_TEST.md); documentar alcance, evidencias sintéticas y límites, sin publicar datos reales.
3. Ejecutar **Actions → Release → Run workflow** desde `main`, después de CI, Workflow Security y Chrome regression verdes para ese commit. Marcar explícitamente `dry_run` (desactivado por defecto, como en Pollen Levels) para validar y construir sin preparar un borrador. Comparar los tres archivos y sus SHA-256 con el candidato aceptado; realizar la prueba offline del HTML descargado. No reutilizar artefactos incompatibles.
4. Sólo tras autorización, ejecutar **Release** con `dry_run` desactivado. El workflow valida de nuevo el commit exacto y los archivos, obtiene la versión del paquete y prepara un borrador con HTML, ZIP y checksum. No modifica borradores o releases existentes. Si el tag aún no existe, el administrador lo crea al publicar el borrador, apuntando al SHA exacto validado; si GitHub exige crearlo antes, crearlo como administrador sobre ese SHA y repetir el workflow (sin relajar la protección de tags). Revisar notas, evidencias, destino y assets antes de pulsar **Publish release**. Las versiones con sufijo SemVer se marcan como preliminares. Las releases publicadas son inmutables: nunca mover tags ni reemplazar assets publicados.
5. Verificar el tag, commit, canal y archivos publicados, comparando el checksum descargado con el aceptado. Conservar evidencia y referencia a la última versión estable conocida. No declarar una release aceptada hasta completar estos controles.

La licencia PolyForm Noncommercial 1.0.0 del software propio y las atribuciones se conservan; las versiones anteriores mantienen sus términos originales; los derechos de datos de terceros se revisan por separado. El ZIP de producto no incluye herramientas de desarrollo ni SBOM de npm.
