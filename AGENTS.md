# AGENTS.md

## Objetivo

Mantener un generador Chrome-only que importa JSONL/JSON compatible con Apify y genera un dashboard HTML autónomo por tienda.

## Fase actual: mantenimiento posterior a v0.2.0

Seguir [roadmap](docs/ROADMAP.md) y [contrato de adquisición](docs/REVIEW_ACQUISITION_CONTRACT.md). El flujo manual es offline; Apify es opcional y sólo por acción explícita. No introducir red fuera del adaptador autorizado, persistir secretos ni alterar las reglas comerciales al añadir proveedores. La reconciliación incremental conserva observaciones anteriores y su elegibilidad; las ausencias dudosas no descuentan datos. La primera estable v0.2.0 está publicada y aceptada (#2/#10/#12). #66 y #13 completadas. #52 integrada; v0.2.5 y v0.2.6 publicadas. El bloque P1 v0.3.0 (#88/#89/#87) está integrado; aceptación focalizada AGY PASS en r60; ajustes r61/r62 integrados, CI/Chrome y dry-run r62 verdes, capturas finales revisadas. Pendiente integración documental, CI del main exacto y autorización del titular para preparar/publicar release. No reabrir v0.2.0.

## Contrato estable

- Privacidad: payload mínimo (`reviewId`, fecha, estrellas, texto, respuesta y lengua); nunca versionar datos reales.
- Captura = archivo/importación + tienda. Diferentes `scrapedAt` dentro del archivo no dividen la captura.
- Dedupe por `reviewId` original. Las importaciones nuevas omiten filas sin ID original o con identidad local derivada, cuentan las omisiones y no acreditan cobertura; una captura sin IDs válidos no puede aplicarse. La restauración de copias completas conserva las identidades legacy, su elegibilidad y exclusiones previas, con aviso de identidad no verificada. Rechazar reconciliación ambigua sin mutar datos; huella de observaciones por fuente y rechazo conservador de reimportación incompatible o no verificable.
- Un dashboard por tienda/captura; nunca mezclar capturas ni rankings de tiendas.
- Persistencia mediante HTML autónomo actualizado y `config_tienda_<store_id>.json` exportado; copia JSONL de observaciones separada y copia completa JSON restaurable. Sin escritura automática del archivo original.
- Temas: preferencia opcional `theme_id` validada en ConfigCodec; paleta decorativa compartida por HTML/JPG, sin cambios semánticos de semáforo. Azul neutro por defecto y fallback para cualquier tema ausente o desconocido. Conservar preferencias compatibles. Sin caducidad. PolyForm Noncommercial 1.0.0; conservar licencia, atribuciones y derechos de terceros.
- Trazabilidad: mantener versión de paquete y `releaseMetadata.js` sincronizadas. Actualizar revisión humana y cambios destacados de `releaseMetadata.js` en cambios de producto distribuidos; el build calcula automáticamente una huella reproducible del código ensamblado. No confundir con SHA de Git, fecha de captura o aceptación de release.
- Sin servidor, CDN, scripts externos, almacenamiento de navegador ni File System Access API.
- Descargas mediante Blob + enlace `download`.
- Defaults: objetivo tienda 200; comercial 20.
- Estados válidos: `active`, `ignored`. `show_in_ranking` solo en active.
- `ignored` es bloqueo fuerte; nunca se reactiva por autodetección.
- Una fusión nueva apunta a `active`; un grupo existente puede ignorarse/reactivarse como unidad conservando `merged_into`. Sin ciclos, self-merge ni cadenas; ningún alias del grupo ignorado computa o reaparece por fallback.
- Multi-mención computa solo para tienda.
- Comerciales configurados aparecen a cero.
- Periodo por defecto: últimos 30 días. Objetivos mensuales no prorrateados.
- No afirmar que una reseña es editada si la entrada no contiene un indicador canónico fiable.

## Autodetección fallback

- Catálogo mantenible en `app/assets/spanishNameCatalog.js`, embebido durante el build.
- Coincidencias por tokens completos; compuestos primero y sin solapamientos.
- Una reseña con contexto comercial fuerte activa un nombre del catálogo histórico. Sin contexto necesita dos reseñas distintas, salvo homógrafos restringidos.
- El piloto internacional sólo admite los nombres seleccionados con contexto de servicio explícito, sin promoción por repetición o mero agradecimiento.
- Nombre fuera del catálogo: solo con contexto fuerte y forma inequívoca de nombre de pila simple; no persistir nombres completos ambiguos. Compuestos de pila del catálogo o excepción lingüística explícitamente documentada; suprimir coincidencias parciales dentro de tramos ambiguos. Corrección manual conserva prioridad.
- Filtrar palabras genéricas, evaluaciones y adverbios que parezcan nombres por mayúsculas; cortar nombres desconocidos antes de conectores/calificativos y evitar que los compuestos creen identidades simples duplicadas. Los nombres del catálogo que también son palabras comunes requieren contexto nominativo explícito.
- El filtro solo afecta al fallback, jamás borra ni modifica identidades/aliases de `config_tienda.json`.
- Todo nuevo comercial se crea `active + show_in_ranking:true`.
- Config importada manda; aliases active/ignored/merged no se duplican.

## Stack y archivos

- Generador: `app/generator/generar_dashboard.template.html`.
- Dashboard final: `app/templates/storeDashboard.template.html`.
- Núcleos JS: `app/assets/`.
- Artefacto ensamblado: `generar_dashboard.html`.
- Node.js solo para Biome, tests, build, checker y html-validate.

## Terminología

Usar: “En ranking”, “Fuera de ranking”, “Incluir en ranking”, “Excluir del ranking”, “Ignorar”, “Ignorados”, “Reactivar”, “Fusionar dentro de”, “Fusionar”.

No usar “Ocultar”, “Mostrar”, “Visible”, “Oculto” o “Visibilidad” como acciones sobre comerciales.

## Verificación

Antes de crear/subir un commit de código, ejecutar el formateador Biome fijado en el lockfile mediante `npm run js:fix`, revisar el diff, regenerar el HTML después de formatear las fuentes y ejecutar `npm run js:check` y `git diff --check`. No utilizar el CI como sustituto habitual del formateo previo. Si el entorno del agente no dispone del tooling o acceso a npm, declarar la limitación y preferir ejecutar las comprobaciones en el entorno local de Codex antes de subir nuevas entregas de código. Excepción autorizada por el titular (16/12/2026): si Node/tooling o acceso local no están disponibles, se puede preparar una rama/PR borrador, revisar el diff y regenerar el artefacto de manera reproducible; delegar las comprobaciones faltantes a GitHub Actions, corregir todos los fallos y exigir CI/seguridad/Chrome verdes en el HEAD exacto antes de solicitar CodeRabbit o fusionar. No declarar validación local que no se haya ejecutado; no desactivar reglas, pruebas ni checks para conseguir un CI verde.

```bash
npm ci
npm run js:fix
npm run generator:build
npm run js:check
git diff --check
```

- Node 26: `js:test` descubre automáticamente los `*.test.js` y `js:syntax` recorre todos los `.js`, `.mjs` y `.cjs` de `app/assets/`, `scripts/` y `tests/`.
- `npm run js:coverage` imprime cobertura de `app/assets/` (informativa, sin umbral); `npm run js:fix` aplica únicamente arreglos seguros de Biome, siempre revisar el diff.

Para inspección dev puede usarse `localhost`. La aceptación final debe realizarse con ambos HTML abiertos mediante `file://` en Chrome, siguiendo `docs/SMOKE_TEST.md`.

## Apertura y revisión de seguridad

- Seguir [roadmap](docs/ROADMAP.md). Revisar árbol, historial, issues, PRs, metadatos y artefactos antes de exposición o distribución; la apertura del código en desarrollo no implica una release aceptada. No publicar datos reales, secretos o archivos locales.
- Catálogos genéricos de nombres de pila y compuestos legítimos; no incluir nombres+apellidos de personas reales, datos de producción ni ejemplos identificables. Configuración explícita y datos de usuario se mantienen locales. No volcar PII/tokens en logs ni comentarios de revisión.
- Mantener workflows y AGENTS.md coherentes con las convenciones de desarrollo y seguridad, adaptar al runtime HTML offline. CodeRabbit para cambios funcionales o de riesgo y revisión integral independiente; para PR exclusivamente documental o actualización rutinaria de dependencias basta revisión del diff y CI, salvo riesgo justificado. No aprobar notas sin verificar. CodeQL sujeto a compatibilidad de licencia; no activar por mera visibilidad pública. Gitleaks/Opengrep y controles públicos después de apertura autorizada.

- Mantener el texto oficial de LICENSE.md sin modificaciones y la referencia de licencia en ambos HTML autónomos. No cambiar la licencia ni ofrecer permisos adicionales sin decisión del titular; `private: true` impide publicación npm accidental. No introducir dependencias de runtime ni retirar avisos de terceros.
