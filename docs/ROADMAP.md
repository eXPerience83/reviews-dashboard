# Roadmap — Google Reviews Dashboard

## Alcance y baseline

Aplicación local Chrome-only, un dashboard HTML autónomo por tienda, sin instalación ni servidor. Archivos JSONL/JSON compatibles con Apify; adquisición online opcional y explícita. Licencia del software propio: PolyForm Noncommercial 1.0.0 (r48); conservar los permisos de versiones anteriores. Los derechos de los datos de terceros se conservan por separado.

[v0.2.0 estable](https://github.com/eXPerience83/reviews-dashboard/releases/tag/v0.2.0) publicada el 11/12/2026, r53, huella `a9b2f796f3b73150`; #12 cerrada con aceptación offline del titular. El candidato r52 (código v0.1.3) fue aceptado en #2 y #10. Cierre del núcleo funcional r47 (06/12/2026): [PR #35](https://github.com/eXPerience83/reviews-dashboard/pull/35), squash `32fc56fda2d73e5b4fd7a2ab72b0951b24b6072d`, huella del HTML `c6f2f866b8f16763`. [CI postmerge](https://github.com/eXPerience83/reviews-dashboard/actions/runs/47712059961) y [Chrome Windows file://](https://github.com/eXPerience83/reviews-dashboard/actions/runs/47709387789) verdes. No se declara release aceptada por un CI verde. Los contratos de [generación](STORE_GENERATOR_CONTRACT.md), [adquisición](REVIEW_ACQUISITION_CONTRACT.md) y [procedencia](NAME_CATALOG_SOURCES.md) prevalecen para los detalles técnicos.

## Estado actual

| Bloque | Estado y evidencia |
| --- | --- |
| Generador y dashboard offline, configuración portable, KPIs y ranking JPG | Implementados; Chrome Windows automatizado y Chromium Linux local aceptados como referencia de v0.2.0; aceptación r53 completada (#12) |
| Capturas, reconciliación incremental, histórico, ausencias conservadoras, enlace individual Google | Implementados; actualización/descartado, histórico, IDs y rechazos verificados en evidencia #10; limitaciones de cobertura conservadas |
| Apify opcional, coste y recuperación, persistencia HTML/JSON/JSONL | Implementados; recuperación simulada y recuperación real previa autorizada r49, esquema/precios/CORS públicos y dos enlaces individuales verificados; inicio/cancelación real diferido por decisión del titular a próxima extracción útil autorizada (#10) |
| Integridad y límites de recursos | Implementados; rendimiento y auditoría focalizada de historial público superados en r49; revisión #2 cerrada para r52 |
| UI ES/EN/FR/DE/PT-PT/IT y manuales | Implementados; capturas completas r51 revisadas y renovadas en #49; 534 claves en cada uno de los seis idiomas, parámetros equivalentes y botones documentados comprobados; limitación de revisión lingüística no nativa y entorno de referencia aceptados (#10); validación final registrada (#12) |
| Temas azul, amarillo, verde, naranja cálido y violeta | #3 cerrado por #20; cinco temas y seis JPG automatizados r47; legibilidad y fallback verificados en entorno de referencia (#10) |
| Catálogo INE y piloto Berlín | #11 cerrado: procedencia #21, autodetección #28 y rendimiento r49; aceptación #2/#10 completada para r52 |
| Calendario y comparativas | #29: calendario Madrid y mes parcial frente al anterior completo; #42: comparativas de observaciones disponibles y avisos de cobertura independientes (r49), sin modificar objetivos |
| Limpieza de código y helpers | #14/#22 y #44 completados; #45/#47 integrados, 150 líneas netas menos, r51 con 361 pruebas y Chrome Windows; no ampliar refactor sin defecto material |
| CSP por hashes | #30 documentado y #35 integrado; SHA-256, script-src-attr 'none', bloqueo de script no autorizado en ambos HTML, demo r47 Chrome file:// PASS; [evidencia y límites](CSP_CANDIDATE.md) |
| CI, seguridad y gobierno de dependencias | Controles activos descritos en [SECURITY_CHECKS.md](SECURITY_CHECKS.md); revisión #2 completada para r52, sin relajar controles |
| Licencia y build reproducible | #39 integrado, titularidad declarada y decisión registrada; texto oficial, atribuciones, ZIP/SHA y CI r48 verificados. Aceptación final de distribución completada (#12) |

## Cierre v0.2.0 — orden de trabajo

v0.2.0 ya está publicada; #2, #10 y #12 cerradas con evidencia y limitaciones registradas. La regresión permanente (#66) y la accesibilidad (#13) están completadas. #52 se integró en #69. El titular confirmó el funcionamiento de r55 el 15/12/2026 y autorizó preparar v0.2.5. El CI de r56 y la publicación efectiva se verifican por separado. Los siguientes bloques conservan el registro histórico del cierre. Las incidencias en GitHub conservan el detalle y la evidencia; no se cierran por mera planificación.

### 1. Documentación, manuales y capturas ficticias (#10/#12)

- [x] Primera alineación de README, seis manuales, guía CSP y checklist: IDs originales, fechas Madrid, comparativas parciales y evidencia r47 (#37).
- [x] Completar revisión de demo, textos de configuración, adquisición opcional, costes, recuperación, cobertura y persistencia; comprobar coherencia de los manuales con el candidato final (r47, huella `c6f2f866b8f16763`).
- [x] Revisar visualmente las seis traducciones y cinco temas en Playwright `file://` (sin desbordamientos ni errores de consola; la limitación de revisión lingüística no nativa se aceptó posteriormente en #10); añadir 7 capturas WebP compartidas exclusivamente de la demo ficticia (`docs/images/`, allowlist exacta en `check_no_real_data.mjs`).
- [x] Documentar limitaciones, instrucciones de descarga y uso local sin servidor, manteniendo v0.1.3 sin declarar una release que todavía no existe.

### 2. Decisión y revisión de licencia (#2/#11/#12)

- [x] Evaluación técnica inicial de PolyForm Noncommercial y distribución: [LICENSING.md](LICENSING.md), 24 entradas npm sólo de desarrollo, datos CC BY separados, derechos anteriores conservados.
- [x] Titular declara que el código propio es suyo y autoriza el cambio; decisión registrada en [#39](https://github.com/eXPerience83/reviews-dashboard/pull/39#issuecomment-7474150331). La revisión técnica no equivale a certificación jurídica independiente.
- [x] Conservar atribuciones y licencias CC BY de las selecciones incorporadas de INE/Berlín sin restricciones adicionales; revisar frontera de distribución y notices en ambos HTML. Sin dependencias runtime declaradas ni obligación concreta de distribuir herramientas de desarrollo con el ZIP.
- [x] #39 fusionado en `f01ea5ed09f16d900335c2a1d088c1a486a4b8fb`; revisión r48, huella `65d82b36e872a8c3`, 356 pruebas en preflight, CodeRabbit APPROVED y [CI postmerge](https://github.com/eXPerience83/reviews-dashboard/actions/runs/47766056820) / [seguridad](https://github.com/eXPerience83/reviews-dashboard/actions/runs/47766056806) verdes. No se autoriza publicación ni se concede permiso comercial a terceros.

### 3. Auditoría final acotada (#2)

- [x] [#44](https://github.com/eXPerience83/reviews-dashboard/issues/44) cerrado tras #45 (r50) y #47 (r51). Candidato integrado actual `3d4de684283743403ca0312487cfdab6eea3cb2e`, huella `f5e0d64634fe24bb`, paquete v0.1.3. 361/361, comparación diferencial sintética, Biome/build/CSP/ZIP, CodeRabbit aprobado, 150 líneas netas menos sin dependencias nuevas. [Preflight r51](https://github.com/eXPerience83/reviews-dashboard/actions/runs/48029422833), [Chrome Windows r51](https://github.com/eXPerience83/reviews-dashboard/actions/runs/48040614740), [CI postmerge](https://github.com/eXPerience83/reviews-dashboard/actions/runs/48073634269) y [seguridad](https://github.com/eXPerience83/reviews-dashboard/actions/runs/48073634257) verdes. No se afirma ausencia universal de código muerto; no más refactor sin beneficio material.

- [x] [#41](https://github.com/eXPerience83/reviews-dashboard/issues/41) resuelto por #42 (r49, `d1aad57e732a0469c96f62f45327efc98c84263c`, huella `83ed6633b56cad9f`). Comparativas disponibles tras actualización parcial, cobertura independiente y avisos en resumen/ranking/JPG, sin inventar ceros cuando faltan observaciones anteriores elegibles. 360/360, [Chrome Windows file://](https://github.com/eXPerience83/reviews-dashboard/actions/runs/47918368525) y [CI postmerge](https://github.com/eXPerience83/reviews-dashboard/actions/runs/47920940051) / [seguridad](https://github.com/eXPerience83/reviews-dashboard/actions/runs/47920940074) verdes. Se completó la comprobación focalizada de rendimiento indicada abajo.

- [x] Auditoría focalizada del historial Git público [PASS](https://github.com/eXPerience83/reviews-dashboard/actions/runs/47931824253): 94 commits, 358 blobs, 8 ramas y 30 refs de PR anunciadas; Gitleaks y patrones ChIJ/CID sin hallazgos. No acredita ausencia universal de secretos ni cubre refs no anunciadas/eliminadas, adjuntos o artefactos.
- [x] Revisión focalizada del código de importación/renderizado, límites, identidad, proveedor y token; ensayo de HTML hostil y exportaciones sin credenciales sintéticas en [r49 PASS](https://github.com/eXPerience83/reviews-dashboard/actions/runs/47938638122). Sin defecto material confirmado en el alcance probado.
- [x] Auditoría focalizada de discusiones y artefactos r49 [PASS](https://github.com/eXPerience83/reviews-dashboard/actions/runs/47953734775): 43 issues/PR, 31 PR, 135 comentarios generales, 88 inline, 14 cuerpos de revisión, 108 SBOM de desarrollo; Gitleaks y patrones comprobados sin hallazgos, sin referencias de adjuntos según patrón. Límites y evidencia en [#2](https://github.com/eXPerience83/reviews-dashboard/issues/2#issuecomment-7500836516); no prueba ausencia universal de PII, adjuntos no enlazados, contenido eliminado ni alertas inaccesibles.
- [x] Reconciliar evidencia de seguridad/privacidad del candidato final (`f3b9c999bce474671e0550401b2236bff9fcfd46`, huella `bfa13c38382dc133`), imágenes definitivas, alertas accesibles y fronteras restantes; dictamen independiente sin hallazgos críticos, altos ni medios (`npm run js:check` 361/361, `npm audit` 0 vulnerabilidades, `verify_release_artifacts.sh` PASS, cadena CI revisada). Observación menor no bloqueante: `app/assets/releaseMetadata.js:48` conserva una referencia histórica a `PolyForm Small Business 1.0.0` dentro de `changes`. Evidencia saneada en [#2](https://github.com/eXPerience83/reviews-dashboard/issues/2#issuecomment-7565253081).
- [x] Rendimiento de autodetección validado en candidato integrado r49 (`d1aad57`, huella `83ed6633b56cad9f`), [Chrome Windows file:// PASS](https://github.com/eXPerience83/reviews-dashboard/actions/runs/47930704070): 15 casos sintéticos, 7 mediciones por caso, mediana 5,1 ms para autodetección de lista coordinada sin servicio de 28.807 caracteres (8,3 ms incluyendo análisis); hasta 11,8 ms combinado con atribución coordinada explícita. Todos los cocientes al duplicar longitud <2,4. No se reproduce el riesgo cuadrático histórico en casos probados; aliases, atribución, KPIs y texto conservados. Medición de funciones embebidas, no tiempo completo de importación/render ni garantía universal. Evidencia en [#2](https://github.com/eXPerience83/reviews-dashboard/issues/2#issuecomment-7497686980) y [#11](https://github.com/eXPerience83/reviews-dashboard/issues/11#issuecomment-7497687905). Sin cambio de código ni ampliación de gramática.
- [x] Reconciliar alcance propio de #14 con #22: limpieza aprobada, CI 332/332 y Chrome Windows sintético r35; aceptación final del candidato en #10/#12, sin duplicar ni ampliar refactor.
- [x] Cerrados #3, #9 y #11 tras revisar evidencias de implementación, fuentes y regresiones. Los requisitos residuales de temas/JPG, IDs originales, atribuciones y autodetección se trasladaron explícitamente a #10, coordinado con #2; no se eliminan requisitos ni se da por aceptada la release.
- [x] Revisión focalizada de protección main/tags, squash, borrado de ramas, auto-merge desactivado y avisos de licencia/catálogos en r49, [evidencia y restricciones en #2](https://github.com/eXPerience83/reviews-dashboard/issues/2#issuecomment-7500925788).
- [x] Confirmar alertas y controles de seguridad disponibles del candidato final mediante `gh api`: `dependabot/alerts` `[]` (0 alertas; `dependabot_security_updates` desactivado, gestionado por Renovate), `secret-scanning/alerts` `[]` (0 alertas; `secret_scanning` y `secret_scanning_push_protection` activos), `code-scanning/alerts` `404 no analysis found` (CodeQL no habilitado bajo PolyForm Noncommercial 1.0.0; el token tampoco tiene `admin:repo_hook`; SAST activo mediante Opengrep 2.1.0). Rulesets `28354333` (`Protect main`, `bypass_actors: []`) y `28356263` (`Protect release tags`, bypass solo admin) activos y verificados. No asumir cero alertas universales; #2 y #10/#12 permanecen abiertos como gates.

#### 3a. Migración SAST (dentro de #2)

- [x] Candidato Opengrep 2.1.0 en paralelo al Semgrep obligatorio, #46 fusionado en `4bffe401816b11a0e10afa5f6d07297783962cee`; binario SHA-256, reglas fijadas por commit y fixtures positivos/negativos.
- [x] Comparación sintética inicial [48085879277](https://github.com/eXPerience83/reviews-dashboard/actions/runs/48085879277): Semgrep 74 reglas vs Opengrep 84 externas + propia; diferencias Express (no utilizado), DOM/HTML, eval y require; sin errores ni hallazgos en negativo. No equivalencia universal.
- [x] [CI exact-head #46](https://github.com/eXPerience83/reviews-dashboard/actions/runs/48086673289): 9 MIT + 75 LGPL-3.0 cabeceras, 21/21 fuentes JS/MJS/CJS incluidas las dos plantillas inline, 0 omisiones/hallazgos/errores, regla propia para Function/eval y DOM, fixtures PASS. CodeRabbit APPROVED sin hilos. URL/tokens cubiertos además por contrato y regresiones Chrome; no afirmar cobertura universal.
- [x] Transición SAST ejecutada por AGY mediante `gh` y registrada en [#50](https://github.com/eXPerience83/reviews-dashboard/pull/50): ruleset 28354333, `opengrep-candidate` obligatorio (integration_id 15368), añadido y verificado antes de retirar `semgrep`. #50 fusionado en `373380c1c3cee2841dc77f8ef3276409430d31a1`, [CI exact-head](https://github.com/eXPerience83/reviews-dashboard/actions/runs/48092106404), [seguridad exact-head](https://github.com/eXPerience83/reviews-dashboard/actions/runs/48092106692), [CI postmerge](https://github.com/eXPerience83/reviews-dashboard/actions/runs/48093202674) y [seguridad postmerge](https://github.com/eXPerience83/reviews-dashboard/actions/runs/48093202611) verdes. Opengrep único job SAST, 21/21 fuentes, 84 cabeceras, fixtures PASS, 0 errores/hallazgos/omisiones. Sin modificación de runtime ni release. Evidencia administrativa según #50, no releída directamente por este conector; comprobar reglas efectivas, strict, bypass y protección de tags en auditoría independiente #2. Conservar nombre exacto del check.

### 4. Aceptación final integrada (#10, coordinado con #2/#12)

- [x] Recuperación Apify simulada en ambos HTML, r49 `e3addb5`, huella `83ed6633b56cad9f`, [Chrome Windows file:// PASS](https://github.com/eXPerience83/reviews-dashboard/actions/runs/47938638122): transporte fetch simulado, consentimiento, POST ambiguo, Run ID incorrecto/corregido, preview/apply, histórico, exportaciones/restore sin sentinelas de credenciales, nueve checkpoints sin errores graves ni HTTP real. No acredita CORS/precio/esquema reales.
- [x] Aceptación pública en entorno local de referencia: el titular acepta la combinación de Chrome Windows automatizado y Chromium Linux local `file://` de la auditoría independiente (#2/#10); no se afirma prueba presencial en otro entorno. Conservar evidencia y ejecutar regresión acotada del artefacto final tras los ajustes visuales.
- [x] Esquema/precio y CORS públicos de Apify verificados en r49: [probe GET/OPTIONS](https://github.com/eXPerience83/reviews-dashboard/actions/runs/47955550477), sin POST ni credenciales. Recuperación real de ejecución previa autorizada en Chromium Linux file:// y comprobación privada de IDs/KPIs/ausencia de token [evidencia](https://github.com/eXPerience83/reviews-dashboard/issues/10#issuecomment-7501165289); dos enlaces Google individuales verificados presencialmente por el titular [evidencia](https://github.com/eXPerience83/reviews-dashboard/issues/10#issuecomment-7501207769). No repetir extracción ni recuperación sin motivo material.
- [x] r51 Chrome Windows automatizado [PASS](https://github.com/eXPerience83/reviews-dashboard/actions/runs/48040614740): selección multi-tienda/captura en seis idiomas, comparativas/guardado/restauración, KPI/ranking invariantes en cinco temas y seis idiomas, cero errores graves y cero HTTP en checkpoints. [Artefacto visual](https://github.com/eXPerience83/reviews-dashboard/actions/runs/48040614740/artifacts/16158596305): 23 PNG y 11 JPG de demo; ZIP descargado e inspeccionado, sin recortes materiales aparentes en JPG. PNG limitados al viewport; evidencia ampliada en el siguiente punto.
- [x] [Aceptación integrada r51](https://github.com/eXPerience83/reviews-dashboard/actions/runs/48079391034) PASS: rechazo de config de otra tienda, actualización/descartado e histórico (5→6→7 computables, 9 filas conservadas), fallback de tema, objetivos, aliases, ranking, ignorar/reactivar/fusión, doble reapertura y restauración (comparación de configuración salvo timestamp validado), 0 errores graves y 0 HTTP en seis checkpoints. [47 imágenes sintéticas](https://github.com/eXPerience83/reviews-dashboard/actions/runs/48079391034/artifacts/16177140304) verificadas e inspeccionadas (42 vistas completas en seis idiomas y cinco adicionales), siete WebP existentes renovadas en #49. No equivale a revisión lingüística nativa, WCAG ni aceptación en equipo de destino.
- [x] Revisión focalizada de localización r51: 534 claves × 6 idiomas (3204 entradas), sin claves vacías, extras ni discrepancias de parámetros `{...}`; los botones destacados de los seis manuales coinciden con sus catálogos y los valores iniciales/límites de adquisición coinciden con ambas plantillas. Revisados avisos de cobertura, identidad, presupuesto, recuperación/cancelación, guardado/restauración y fusiones en los seis idiomas. Se aclara la persistencia de configuración frente al histórico en los manuales. No constituye certificación lingüística nativa ni ejecución adicional de Chrome.
- [x] Titular acepta explícitamente la limitación de revisión lingüística no nativa; paridad, textos críticos, manuales y pruebas visuales/funcionales existentes conservados. Revisar las nuevas cadenas localizadas del ajuste final; no presentar certificación nativa.
- [x] Titular acepta aplazar inicio/cancelación real Apify hasta próxima extracción útil autorizada, consentimiento y presupuesto explícitos. No repetir recuperación real ni generar gastos para probar; mantener alternativa manual offline.

- [x] Revalidar el HTML posterior a #55 (`f3b9c99`, huella `bfa13c38382dc133`): aviso obligatorio de copyright incorporado en ambos HTML, #57 renombra la licencia a `LICENSE.md` sin alterar su texto. Revalidado en Chromium `file://` (demo ficticia, 6 idiomas, 5 temas, JPG, exports/restore, entorno privado saneado sin secretos ni peticiones HTTP) y [Windows Chrome](https://github.com/eXPerience83/reviews-dashboard/actions/runs/48250009206); evaluación visual/UX-UI registrada en [#10](https://github.com/eXPerience83/reviews-dashboard/issues/10#issuecomment-7565253797). Limitaciones de aceptación de entorno y revisión lingüística aceptadas explícitamente por el titular; no repetir extracción real.

### 4a. Ajustes finales de presentación (antes de #12)

- [x] Titular acepta las limitaciones acotadas de #2 y #10: CodeQL no habilitado y code scanning API sin análisis, Opengrep obligatorio (sin equivalencia universal), revisión lingüística no nativa, entorno local de referencia y diferimiento de inicio/cancelación real Apify. No alterar controles ni licencia.
- [x] #60 fusionado: ajustes aprobados en un único PR: KPI en dos filas de cinco: reputación global Google primero (total y puntuación, sin estimarlos si faltan), reseñas/nota/objetivo del periodo, y después identificadas, sin identificar, exclusiones agrupadas, alertas y a revisar. Mismo orden HTML/JPG. Acceso directo desde tarjetas accionables al filtro de reseñas del periodo, con separación de exclusiones por edición, varios comerciales, configuración y otras causas; recuentos coherentes con el filtro, sin modificar la elegibilidad de tienda/ranking ni duplicar filas. Las alertas/auditoría pueden solaparse. Separar botones de actualización e histórico, destacar Aplicar todos los cambios, mostrar seis cambios recientes y plegar el historial de desarrollo, aclarar que Small Business es una licencia histórica y no la vigente.
- [x] #60 aprobado y fusionado en `8ec4de5`; [Chrome Windows PASS](https://github.com/eXPerience83/reviews-dashboard/actions/runs/48409929058), huella `83d1a901ce424500`; [build oficial](https://github.com/eXPerience83/reviews-dashboard/actions/runs/48423517253), 363 pruebas y ZIP/SHA-256 correctos, HTML idéntico al probado y funcionamiento offline confirmado por el titular. #2 y #10 cerrados con limitaciones explícitas. No repetir auditoría general ni pruebas de proveedor de pago sin motivo material.
- [x] #13 / mantenimiento posterior a v0.2.0: plegar los controles de corrección de atribución por fila, conservar foco y semántica accesible; no incluirlo en los ajustes de v0.2.0. No rediseñar los menús completos.

### 5. Release v0.2.0 (#12)

- [x] Cerrar #2/#10 y registrar limitaciones y veredicto del candidato r52.
- [x] Titular autoriza preparar el cambio a v0.2.0 (10/12/2026); versión, revisión r53, changelog, manuales y avisos alineados en este PR. Validación exacta pendiente.
- [ ] CI exact-main y build manual de artefactos en GitHub; comprobar HTML, ZIP de un solo HTML, SHA-256, licencias y aceptación del artefacto descargado. No confundir huella del build con SHA de Git.
- [ ] Aprobación expresa del titular antes de etiquetar, publicar beta/release o distribuir. La página de descargas es una decisión opcional separada. Las donaciones quedan fuera del roadmap por decisión del titular.

## Mantenimiento de seguridad posterior

- [x] #54: Zizmor online, CI y auditoría semanal, sin nuevos workflows; [prueba positiva aislada de SHA vulnerable](https://github.com/eXPerience83/reviews-dashboard/actions/runs/48130409630) PASS. Primera ejecución programada y notificaciones pendientes; evidencia en #2. No implica cobertura universal.
- [x] #55: aviso obligatorio PolyForm en `NOTICE` y ambos HTML; #57: licencia Markdown sin cambio de texto ni términos. #56: html-validate 11.26.0, sólo desarrollo. Las comprobaciones de aceptación de distribución siguen en #2/#10/#12.

## Issues y alcance

| Issue | Disposición |
| --- | --- |
| [#2](https://github.com/eXPerience83/reviews-dashboard/issues/2) | Cerrado: auditoría y delta r52 aceptados; validación del artefacto final en #12 |
| [#3](https://github.com/eXPerience83/reviews-dashboard/issues/3) | Cerrado: temas #20; aceptación visual residual #10 |
| [#9](https://github.com/eXPerience83/reviews-dashboard/issues/9) | Cerrado: implementación #19; IDs de proveedor y aceptación residual #10 |
| [#10](https://github.com/eXPerience83/reviews-dashboard/issues/10) | Cerrado: aceptación integrada r52 con limitaciones expresas; artefacto final en #12 |
| [#11](https://github.com/eXPerience83/reviews-dashboard/issues/11) | Cerrado: procedencia #21, detección #28 y rendimiento r49; aceptación #2/#10 completada para r52 |
| [#14](https://github.com/eXPerience83/reviews-dashboard/issues/14) | Alcance propio resuelto por #22; aceptación integrada permanece en #10/#12 |
| [#41](https://github.com/eXPerience83/reviews-dashboard/issues/41) | Cerrado: #42 integrado, pruebas automatizadas r49; aceptación de referencia y validación final en #10/#12 |
| [#44](https://github.com/eXPerience83/reviews-dashboard/issues/44) | Cerrado: #45/#47 integrados y validados, r51; no más refactor sin defecto material |
| [#12](https://github.com/eXPerience83/reviews-dashboard/issues/12) | Cerrado: publicación inmutable, hashes y aceptación offline r53 |
| [#1](https://github.com/eXPerience83/reviews-dashboard/issues/1) | Renovate, mantenimiento continuo independiente |
| [#13](https://github.com/eXPerience83/reviews-dashboard/issues/13) | Completada y cerrada en #68; aceptación manual conjunta con #52 confirmada por el titular el 15/12/2026 |
| [#15](https://github.com/eXPerience83/reviews-dashboard/issues/15), [#16](https://github.com/eXPerience83/reviews-dashboard/issues/16) | Backlog posterior; no gates de v0.2.0 salvo defecto material demostrado |

## v0.2.5 — lenguas de España

- [#52](https://github.com/eXPerience83/reviews-dashboard/issues/52): incorporar Valencià (`ca-ES-valencia`), Català (`ca-ES`), Euskara (`eu-ES`) y Galego (`gl-ES`) tras estabilizar v0.2.0. Valenciano y catalán seleccionables por separado, con reutilización de textos comunes cuando proceda.
- Traducción completa de generador, dashboard, ranking JPG, mensajes dinámicos, avisos y manuales; paridad de claves/parámetros, formatos Intl en Chrome, persistencia de idioma y fallback. Revisar calidad lingüística y legibilidad con demo ficticia en cinco temas, sin alterar KPIs, identidad, idioma de adquisición ni texto original de reseñas.
- Mantener runtime offline sin dependencias nuevas. Catálogos de nombres y gramática de autodetección adicionales son trabajo separado; no inferir identidad ni nacionalidad. Aranés y otras lenguas quedan como posibles ampliaciones posteriores. Preparación de v0.2.5 autorizada el 15/12/2026; no modifica la publicación anterior de v0.2.0.

## v0.2.6 — mantenimiento de presentación

- [v0.2.5 estable](https://github.com/eXPerience83/reviews-dashboard/releases/tag/v0.2.5) publicada el 15/12/2026, sin modificación del tag ni de sus artefactos.
- [v0.2.6 estable](https://github.com/eXPerience83/reviews-dashboard/releases/tag/v0.2.6) publicada el 16/12/2026, revisión r58, commit `15589a8a1dc95080acfe7188f0830a8b8829129a` (#86). La presentación agrupada de #82/#84 fue aceptada como usable por el titular (#88); no reabrir el tag ni sus artefactos.

## v0.3.0 — cierre del bloque actual (16/12/2026)

El producto sigue siendo HTML autónomo Chrome-only, con licencia PolyForm Noncommercial 1.0.0, importación local JSON/JSONL y adquisición Apify/Compass opcional por acción explícita. Los datos y servicios externos tienen condiciones independientes. No se modifica la licencia ni se autoriza el uso de datos por este roadmap.

| Prioridad / orden | Issue | Alcance y criterio de avance |
| --- | --- | --- |
| P1 — 1 | [#88](https://github.com/eXPerience83/reviews-dashboard/issues/88) | Primer bloque de v0.3.0: footer compacto y desplegable nativo compartido por ambos HTML; conservar Required Notice y URL de licencia visibles, atribuciones completas, servicios Apify/Compass/Google y privacidad esencial. Diez idiomas, offline, accesibilidad y tests. No nuevos servicios, logos externos ni cambio de licencia. |
| P1 — 2 | [#89](https://github.com/eXPerience83/reviews-dashboard/issues/89) | Logo local opcional en generador, dashboard y ranking JPG; añadir, previsualizar, sustituir, quitar o restablecer presentación genérica. Sin logo corporativo empaquetado ni descarga automática. Configuración compatible, persistencia/exportación y validación de imágenes rasterizadas acotadas. Desarrollo separado de #88, reutilizable por distribuciones derivadas. |
| P1 mantenimiento separado | [#87](https://github.com/eXPerience83/reviews-dashboard/issues/87) | Simplificar workflows manuales sin perder validación, trazabilidad ni controles obligatorios; PR independiente. |
| Futuro P2 | [#16](https://github.com/eXPerience83/reviews-dashboard/issues/16) | Históricos, cobertura y retención opcional configurable por usuario: 12 meses es sólo un ejemplo para evaluar, no obligación ni plazo autorizado. Conservar funcionamiento actual sin activar purgas, sujeto a derechos y finalidad aplicables. No añadir limpieza remota de datasets Apify. |
| Futuro P2 | [#15](https://github.com/eXPerience83/reviews-dashboard/issues/15) | Investigar Google Business Profile para perfiles autorizados, OAuth, permisos, integración local viable y derechos de conservación/agregación. API Places descartada como proveedor de reseñas (máximo cinco sin paginación). |
| Futuro P2 | [#91](https://github.com/eXPerience83/reviews-dashboard/issues/91) | Scraper propio separado y opcional, JSON/JSONL compatible, evaluar permisos de origen, viabilidad y coste de mantenimiento. No eludir bloqueos. Decidir posteriormente orden relativo con #15, sin prioridad de implementación fijada. |
| Continuo | [#1](https://github.com/eXPerience83/reviews-dashboard/issues/1) | Renovate y mantenimiento de dependencias según política vigente. |

**Frontera legal:** Google Maps restringe descarga masiva directa o por terceros ([términos](https://www.google.com/help/terms_maps/?hl=es)); usar Apify no concede derechos de origen ([condiciones Apify](https://docs.apify.com/legal/general-terms-and-conditions), [actor](https://apify.com/compass/google-maps-reviews-scraper)). No afirmar ilegalidad penal automática ni ausencia de riesgo contractual, de base de datos o de privacidad. Las condiciones de Business Profile restringen almacenamiento y agregación ([políticas](https://developers.google.com/my-business/content/policies)); confirmar autorización antes de implementar o recomendar un uso incompatible. Mantener pruebas sintéticas y flujo manual con datos autorizados. No modificar código ni iniciar extracción por esta planificación.

**Entrega v0.3.0:** decisión del titular: completar primero todo el bloque P1 (#88, #89, #87), mediante PR independientes; verificar y cerrar administrativamente #82 sin repetir trabajo. Tras integrar el bloque, preparar una única versión v0.3.0 (no v0.2.7 intermedia), actualizar metadatos, changelog, documentación y artefactos reproducibles; Node/toolchain fijados, compilación y comprobaciones locales según AGENTS, CI/seguridad/Chrome exactos, revisión independiente y aceptación del artefacto antes de publicación. Renovate continúa en paralelo. #15, #16, #91 y demás backlog futuro no bloquean v0.3.0; no fijar versión ni orden relativo de esas investigaciones. No comprometer fecha de entrega.

## Backlog próximo

- [x] [#82](https://github.com/eXPerience83/reviews-dashboard/issues/82): reorganización de pies de licencias y atribuciones integrada por [#84](https://github.com/eXPerience83/reviews-dashboard/pull/84), commit `3353d2111d47242cec585ca21379e82bfc3c32af`, 366/366 pruebas, CI, seguridad y Chrome verdes, CodeRabbit aprobado. Conserva avisos, textos, enlaces y procedencia completos. v0.2.6 publicada; #88 continúa el refinamiento de presentación y avisos. Reconciliar cierre administrativo de #82 con la evidencia, sin repetir desarrollo.

- Accesibilidad (#13, cerrada): plegado nativo de la corrección por reseña, id/name únicos, etiquetas, conservación de borradores y recuperación del foco implementados y verificados en #68; atribución y configuración preservadas. Aceptación manual conjunta con #52 confirmada por el titular. Las comprobaciones automatizadas no equivalen a una auditoría exhaustiva de accesibilidad o DevTools; cualquier defecto adicional demostrado se gestionará por separado.
- Afinar catálogos y aliases genéricos, mensajes de error y onboarding. Fuentes adicionales FR/EN/IT/PT sólo con ediciones exactas, procedencia y derechos comprobados (#11); no son requisito de primera release. Separar idioma UI, adquisición y reseña; no inferir nacionalidad, apellidos ni identidad.
- CSV robusto si aporta utilidad; lote multi-tienda y ZIP opcional manteniendo dashboard/configuración independientes; paquete de configuración multi-tienda.
- Mejoras de informes, exportación y presentación de rankings.

## Backlog futuro

- Estado persistente de alertas.
- #15 y #91: evaluar por separado Business Profile para perfiles autorizados y scraper propio opcional; decidir orden en su momento. No implementar sin revisar derechos de origen, ni eludir controles. Si se autoriza un proveedor auxiliar, mantenerlo separado del HTML y con salida JSONL compatible. Places API descartada.
- #16: comparación avanzada de capturas, cobertura y procedencia, conciliación de ausencias, histórico largo y eventual modo Python/SQLite separado. Estudiar retención configurable y opcional (12 meses como ejemplo); sin caducidad automática por defecto ni eliminación del histórico existente por esta decisión. No interpretar ausencia de una obligación universal de 12 meses como permiso ilimitado de conservación.
- Aranés y otras lenguas regionales: valorar más adelante según demanda y disponibilidad de traducción fiable; no forman parte del objetivo v0.2.5.
- Android, Power BI, Excel/macros.
- Backend/SaaS sólo si existe necesidad real.

## Fuera del núcleo actual

No requerir SQLite, servidor, login, Node/Python en el equipo usuario, File System Access API, almacenamiento de navegador, YAML, scraper dentro del HTML ni estados comerciales adicionales. No eliminar reseñas por mera ausencia de una captura. Mantener datos locales, licencias y revisión de seguridad en todo el ciclo.
