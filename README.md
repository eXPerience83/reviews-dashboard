# Google Reviews Dashboard

Herramienta local Chrome-only para convertir exportaciones JSONL/JSON de reseñas públicas de Google en un dashboard autónomo por tienda.

## Uso

1. Descarga `generar_dashboard.html`.
2. Ábrelo como archivo local en Chrome.
3. Selecciona uno o varios JSONL/JSON Apify-compatible y, opcionalmente, un `config_tienda.json` anterior.
4. Elige tienda y consolida capturas compatibles —modo predeterminado— o usa una captura completa concreta.
5. Descarga `dashboard_tienda_<store_id>.html`.
6. Abre el dashboard, revisa ranking/KPIs/alertas y exporta su configuración para el siguiente uso.

El flujo manual funciona sin conexión, servidor, instalación, Node, Python, CDN ni permisos especiales. Los cambios se conservan en memoria durante la sesión. Guarda el HTML actualizado para conservar reseñas, histórico y configuración; la exportación de configuración JSON conserva sólo comerciales, objetivos y preferencias, no el histórico.

### Actualización autónoma

En el dashboard, abre **Actualizar datos** e importa JSONL/JSON de la misma tienda, o utiliza Apify opcionalmente con conexión a internet, tu token y tu cuenta. Obtener reseñas requiere consentimiento y límite en USD; Recuperar resultados usa un Run ID anterior sin iniciar otra extracción. Revisa la vista previa y pulsa Aplicar actualización, después Guarda el dashboard actualizado. Una captura parcial no confirma desapariciones ni elimina automáticamente las reseñas anteriores. El token no se guarda. Cerrar el HTML no cancela una ejecución remota. Para reemplazar manualmente el archivo anterior, activa la pregunta de ubicación de descarga en Chrome.

El candidato r52 superó las comprobaciones de aceptación de [#2](https://github.com/eXPerience83/reviews-dashboard/issues/2) y [#10](https://github.com/eXPerience83/reviews-dashboard/issues/10). La [versión estable v0.2.0](https://github.com/eXPerience83/reviews-dashboard/releases/tag/v0.2.0) está publicada y aceptada en [#12](https://github.com/eXPerience83/reviews-dashboard/issues/12). La [versión estable v0.2.5](https://github.com/eXPerience83/reviews-dashboard/releases/tag/v0.2.5) se publicó el 15/12/2026. La [versión estable v0.2.6](https://github.com/eXPerience83/reviews-dashboard/releases/tag/v0.2.6) se publicó el 16/12/2026 con los pies de licencias y atribuciones reorganizados (#82/#84). La versión v0.3.0 (r62) está validada técnicamente, con footer compacto, Acerca de y logotipo local opcional; publicación pendiente, según el [roadmap](docs/ROADMAP.md); consultar la [página de releases](https://github.com/eXPerience83/reviews-dashboard/releases) para descargar únicamente versiones efectivamente publicadas.

### Manuales de usuario

- [Español — manual completo](docs/manual/ES.md)
- [English — user guide](docs/manual/EN.md)
- [Français — guide utilisateur](docs/manual/FR.md)
- [Deutsch — Benutzerhandbuch](docs/manual/DE.md)
- [Português (Portugal) — manual do utilizador](docs/manual/PT.md)
- [Italiano — manuale utente](docs/manual/IT.md)
- [Valencià — manual d’usuari](docs/manual/VA.md)
- [Català — manual d’usuari](docs/manual/CA.md)
- [Euskara — erabiltzailearen eskuliburua](docs/manual/EU.md)
- [Galego — manual de usuario](docs/manual/GL.md)

Documentación actualizada para v0.3.0 (r62), con diez idiomas de interfaz. La versión v0.2.5 (r56, #13/#52) está publicada; r57 reorganizó los pies de licencias y atribuciones y r58 corresponde a v0.2.6 estable. Las pruebas de referencia de los seis idiomas originales están registradas en #10; la revisión de los nuevos idiomas se gestiona en #52. No equivalen a revisión lingüística nativa exhaustiva ni a validar todas las instalaciones de Chrome.

### Demo ficticia sin Apify

Prueba el flujo offline con la [demo reproducible y sus resultados esperados](docs/demo/README.md). Descarga el JSONL y la configuración de ejemplo por separado. Selecciona Todo el rango importado para comprobar sus fechas fijas. No contiene datos reales ni requiere una cuenta de Apify.

#### Capturas de la demo ficticia (v0.3.0, r62 · huella `2b48fd7501770f34`)

| Generador y selección | Resumen y KPIs |
| --- | --- |
| ![Generador con archivos de demo](docs/images/generator-files.webp) | ![Resumen y KPIs del dashboard](docs/images/dashboard-summary.webp) |

| Ranking comercial | Exportación JPG |
| --- | --- |
| ![Ranking comercial](docs/images/dashboard-ranking.webp) | ![Exportación JPG del ranking con logotipo ficticio opcional](docs/images/ranking-export-jpg.webp) |

<details>
<summary>Acerca de: versión, licencias, fuentes y privacidad</summary>

![Acerca de del dashboard ficticio](docs/images/dashboard-about.webp)

</details>

## Funcionalidad MVP

- Captura completa agrupada por archivo/importación + tienda, nunca por cada `scrapedAt`.
- Dedupe por `reviewId` original. Las importaciones nuevas omiten filas sin ID original verificable; las copias completas antiguas conservan identidades locales como no verificadas, sin promoverlas automáticamente.
- Un dashboard por tienda, con consolidación segura de capturas solapadas y auditoría conservadora de ausencias.
- Periodo predeterminado de últimos 30 días, meses naturales en Europe/Madrid y rango completo; aviso al comparar un mes en curso con el anterior completo.
- KPIs, comparación con periodo anterior, ranking, objetivos con semáforo, multi-mención y alertas ≤3★.
- Reseñas editadas/excluidas fuera del cómputo y posibles ausencias separadas como auditoría.
- Corrección de reseñas sin identificar mediante aliases/configuración y exportación de ranking JPG.
- Catálogo offline de nombres españoles con aliases probables, integrado en los HTML.
- Configuración editable e importable/exportable en JSON.
- Estados comerciales `active` e `ignored`, exclusión de ranking y fusiones validadas.

CSV, ZIP multi-tienda, histórico avanzado con persistencia externa (separado del histórico ya conservado en el HTML y la copia completa JSON), confirmación fiable de desapariciones, scraper y backend permanecen fuera del MVP.

## Licencia

Titularidad y aviso de redistribución obligatorio: [NOTICE](NOTICE).

El software propio se ofrece bajo [PolyForm Noncommercial License 1.0.0](LICENSE.md), una licencia de código fuente disponible que no es open source OSI. Se permite el uso para los fines previstos en su texto oficial, incluidas las excepciones expresas de organizaciones allí enumeradas. El uso comercial ordinario requiere una autorización independiente del titular de derechos; no se concede por abrir el repositorio ni por descargar el HTML. Las versiones anteriores bajo Small Business conservan sus condiciones originales. Las dependencias de desarrollo y datos de terceros conservan sus propias licencias. Véase [licencias y distribución](docs/LICENSING.md).

El proyecto se mantiene en desarrollo; la preparación de una versión no equivale a su publicación. El HTML autónomo incluye la referencia a la licencia y la atribución del proyecto. No se otorgan derechos sobre datos de terceros, marcas, reseñas ni servicios externos. No confundir el uso de Apify con autorización de adquisición o redistribución de datos.

Los 113 nombres de pila seleccionados y normalizados de las estadísticas del INE (Censos anuales de población, 01/01/2025) se mantienen bajo [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), sin las restricciones PolyForm del software. Los complementos lingüísticos se documentan por separado. El piloto de Berlín 2023 utiliza 60 nombres seleccionados y normalizados, con atribución a BerlinOnline GmbH, auf Basis von Daten des Berliner Landesamtes für Bürger- und Ordnungsangelegenheiten (LABO), [repositorio fuente](https://github.com/berlin/haeufige-vornamen-berlin) y [CC BY 3.0 DE](https://creativecommons.org/licenses/by/3.0/de/), sin restricciones adicionales de PolyForm sobre los datos. Véase [procedencia y condiciones de los datos](docs/NAME_CATALOG_SOURCES.md).

Ver [roadmap](docs/ROADMAP.md) y [condiciones oficiales](https://polyformproject.org/licenses/noncommercial/1.0.0).

## Desarrollo

Requiere Node.js únicamente para tooling.

Para crear el **archivo usable del generador** desde el repositorio:

```bash
npm ci
npm run generator:build
npm run js:check
```

El resultado es:

```text
generar_dashboard.html
```

Ese es el HTML autónomo que se copia o entrega al PC de tienda y se abre directamente en Chrome. No necesita Node, Python, servidor ni internet en el equipo de destino.

No editar `generar_dashboard.html` manualmente: se regenera desde las fuentes de `app/` con `npm run generator:build`.

### Build manual desde GitHub Actions

También puede generarse sin entorno Node local desde **Actions → Release → Run workflow**, seleccionando `main` y marcando `dry_run` para sólo construir y validar (está desactivado por defecto). Requiere CI, Workflow Security y Chrome regression correctos en el commit exacto. Valida fuentes, dependencias, licencias y ZIP.

Descargar y descomprimir el artefacto `release-files.zip`, disponible durante 14 días: contiene `generar_dashboard.html`, el ZIP de distribución, su `.zip.sha256` y `manifest.sha256`. El ZIP interior es el paquete de distribución. En modo `dry_run` no modifica `main`, crea tags ni prepara releases. Las descargas deben aceptarse en Chrome real antes de distribución.

El modo normal (`dry_run` desactivado por defecto, como en Pollen Levels) prepara un borrador oficial únicamente cuando el mantenedor ha autorizado esa versión. Si sólo se quieren descargar artefactos, marcar `dry_run`. La publicación final sigue siendo manual. Véase [procedimiento de release](docs/DEVELOPMENT.md#publicación-de-una-versión-aceptada).

Para empaquetarlo como artefacto de distribución:

```bash
npm run release:zip
```

`release:zip` genera localmente:

```text
dist/google-reviews-dashboard-v<version>.zip
dist/google-reviews-dashboard-v<version>.zip.sha256
```

El ZIP contiene únicamente `generar_dashboard.html`. `dist/` está ignorado y no se versiona. La versión se lee de `ReleaseMetadata.METADATA.version`.

`js:check` ejecuta `release:check`, sintaxis, Biome, tests, sincronización del generador, checker Chrome-only, no-real-data y html-validate.

Desde v0.1.3 no hay fecha de caducidad, aviso de expiración ni bloqueo temporal del generador o los dashboards nuevos. `release:check` verifica únicamente la coincidencia de versiones entre los metadatos y `package.json`. Los HTML de versiones anteriores siguen incorporando las reglas de la versión con que se generaron; para eliminarlas hay que regenerarlos con una versión actual sin caducidad.

- Contrato: [`docs/STORE_GENERATOR_CONTRACT.md`](docs/STORE_GENERATOR_CONTRACT.md)
- Desarrollo y release: [`docs/DEVELOPMENT.md`](docs/DEVELOPMENT.md)
- Smoke test real: [`docs/SMOKE_TEST.md`](docs/SMOKE_TEST.md)
- Seguridad: [`SECURITY.md`](SECURITY.md) y [controles de desarrollo](docs/SECURITY_CHECKS.md)

Los datos reales deben permanecer en carpetas locales ignoradas, nunca en Git. Los ejemplos y fixtures versionados son completamente ficticios.
