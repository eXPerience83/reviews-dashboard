# Roadmap — Google Reviews Dashboard

## Alcance y baseline

Aplicación local Chrome-only, un dashboard HTML autónomo por tienda, sin instalación ni servidor. Archivos JSONL/JSON compatibles con Apify; adquisición online opcional y explícita. Licencia del software propio: PolyForm Noncommercial 1.0.0 (r48); conservar los permisos de versiones anteriores. Los derechos de los datos de terceros se conservan por separado.

Código v0.1.3, candidato v0.2.0. Cierre del núcleo funcional r47 (06/12/2026): [PR #35](https://github.com/eXPerience83/reviews-dashboard/pull/35), squash `32fc56fda2d73e5b4fd7a2ab72b0951b24b6072d`, huella del HTML `c6f2f866b8f16763`. [CI postmerge](https://github.com/eXPerience83/reviews-dashboard/actions/runs/47712059961) y [Chrome Windows file://](https://github.com/eXPerience83/reviews-dashboard/actions/runs/47709387789) verdes. No se declara release aceptada por un CI verde. Los contratos de [generación](STORE_GENERATOR_CONTRACT.md), [adquisición](REVIEW_ACQUISITION_CONTRACT.md) y [procedencia](NAME_CATALOG_SOURCES.md) prevalecen para los detalles técnicos.

## Estado actual

| Bloque | Estado y evidencia |
| --- | --- |
| Generador y dashboard offline, configuración portable, KPIs y ranking JPG | Implementados; demo r47 superada en Chrome Windows automatizado; aceptación manual pendiente |
| Capturas, reconciliación incremental, histórico, ausencias conservadoras, enlace individual Google | Implementados; demo r47 con actualización/descartado e histórico; validar IDs y destino real, cobertura y casos de rechazo restantes (#9/#10) |
| Apify opcional, coste y recuperación, persistencia HTML/JSON/JSONL | Implementados; mocks Node y recuperación Chromium anterior r37; repetir recuperación simulada sobre candidato integrado y comprobar proveedor real (#10) |
| Integridad y límites de recursos | Implementados; CI y revisión por PR; auditoría final y prueba focalizada de rendimiento de autodetección pendientes (#2) |
| UI ES/EN/FR/DE/PT-PT/IT y manuales | Implementados; recorrido automatizado de seis idiomas r47; revisión lingüística/visual y documentación pendientes (#10/#12) |
| Temas azul, amarillo, verde, naranja cálido y violeta | Implementados (#20); azul por defecto y fallback desconocido; cinco temas y seis JPG automatizados r47; legibilidad y fallback manual pendientes (#3/#10) |
| Catálogo INE y piloto Berlín | Procedencia reproducida y atribuciones documentadas (#21/#11); autodetección corregida #28; revisión final de cobertura/limitaciones y rendimiento |
| Calendario y comparativas | #29: calendario Madrid y mes parcial frente al anterior completo; #42: comparativas de observaciones disponibles y avisos de cobertura independientes (r49), sin modificar objetivos |
| Limpieza de código y helpers | #22 integrado; regresiones y revisión superadas; no ampliar refactor sin defecto material (#14) |
| CSP por hashes | #30 documentado y #35 integrado; SHA-256, script-src-attr 'none', bloqueo de script no autorizado en ambos HTML, demo r47 Chrome file:// PASS; [evidencia y límites](CSP_CANDIDATE.md) |
| CI, seguridad y gobierno de dependencias | Controles activos descritos en [SECURITY_CHECKS.md](SECURITY_CHECKS.md); revisión final #2, sin relajar controles |
| Licencia y build reproducible | #39 integrado, titularidad declarada y decisión registrada; texto oficial, atribuciones, ZIP/SHA y CI r48 verificados. Aceptación final de distribución pendiente (#12) |

## Cierre v0.2.0 — orden de trabajo

La fase actual es auditoría final acotada (fase 3), no ampliación funcional. Los siguientes bloques son el plan de cierre; pueden adelantarse verificaciones independientes que no obliguen a rehacer artefactos. Las incidencias en GitHub conservan el detalle y la evidencia; no se cierran por mera planificación.

### 1. Documentación, manuales y capturas ficticias (#10/#12)

- [x] Primera alineación de README, seis manuales, guía CSP y checklist: IDs originales, fechas Madrid, comparativas parciales y evidencia r47 (#37).
- [x] Completar revisión de demo, textos de configuración, adquisición opcional, costes, recuperación, cobertura y persistencia; comprobar coherencia de los manuales con el candidato final (r47, huella `c6f2f866b8f16763`).
- [x] Revisar visualmente las seis traducciones y cinco temas en Playwright `file://` (sin desbordamientos ni errores de consola; la revisión lingüística nativa sigue en #10); añadir 7 capturas WebP compartidas exclusivamente de la demo ficticia (`docs/images/`, allowlist exacta en `check_no_real_data.mjs`).
- [x] Documentar limitaciones, instrucciones de descarga y uso local sin servidor, manteniendo v0.1.3 sin declarar una release que todavía no existe.

### 2. Decisión y revisión de licencia (#2/#11/#12)

- [x] Evaluación técnica inicial de PolyForm Noncommercial y distribución: [LICENSING.md](LICENSING.md), 24 entradas npm sólo de desarrollo, datos CC BY separados, derechos anteriores conservados.
- [x] Titular declara que el código propio es suyo y autoriza el cambio; decisión registrada en [#39](https://github.com/eXPerience83/reviews-dashboard/pull/39#issuecomment-7474150331). La revisión técnica no equivale a certificación jurídica independiente.
- [x] Conservar atribuciones y licencias CC BY de las selecciones incorporadas de INE/Berlín sin restricciones adicionales; revisar frontera de distribución y notices en ambos HTML. Sin dependencias runtime declaradas ni obligación concreta de distribuir herramientas de desarrollo con el ZIP.
- [x] #39 fusionado en `f01ea5ed09f16d900335c2a1d088c1a486a4b8fb`; revisión r48, huella `65d82b36e872a8c3`, 356 pruebas en preflight, CodeRabbit APPROVED y [CI postmerge](https://github.com/eXPerience83/reviews-dashboard/actions/runs/47766056820) / [seguridad](https://github.com/eXPerience83/reviews-dashboard/actions/runs/47766056806) verdes. No se autoriza publicación ni se concede permiso comercial a terceros.

### 3. Auditoría final acotada (#2/#9/#11/#14)

- [x] [#41](https://github.com/eXPerience83/reviews-dashboard/issues/41) resuelto por #42 (r49, `d1aad57e732a0469c96f62f45327efc98c84263c`, huella `83ed6633b56cad9f`). Comparativas disponibles tras actualización parcial, cobertura independiente y avisos en resumen/ranking/JPG, sin inventar ceros cuando faltan observaciones anteriores elegibles. 360/360, [Chrome Windows file://](https://github.com/eXPerience83/reviews-dashboard/actions/runs/47918368525) y [CI postmerge](https://github.com/eXPerience83/reviews-dashboard/actions/runs/47920940051) / [seguridad](https://github.com/eXPerience83/reviews-dashboard/actions/runs/47920940074) verdes. Se retoma la prueba focalizada de rendimiento.

- [ ] Revisar árbol, historial, refs, metadatos, issues/PRs, artefactos, fixtures, secretos y privacidad; registrar sólo evidencia saneada. Revisar XSS/CSP, importación de datos hostiles, credenciales, identidad, elegibilidad, límites y reglas comerciales. Los checks verdes no acreditan ausencia total de vulnerabilidades.
- [x] Rendimiento de autodetección validado en candidato integrado r49 (`d1aad57`, huella `83ed6633b56cad9f`), [Chrome Windows file:// PASS](https://github.com/eXPerience83/reviews-dashboard/actions/runs/47930704070): 15 casos sintéticos, 7 mediciones por caso, mediana 5,1 ms para autodetección de lista coordinada sin servicio de 28.807 caracteres (8,3 ms incluyendo análisis); hasta 11,8 ms combinado con atribución coordinada explícita. Todos los cocientes al duplicar longitud <2,4. No se reproduce el riesgo cuadrático histórico en casos probados; aliases, atribución, KPIs y texto conservados. Medición de funciones embebidas, no tiempo completo de importación/render ni garantía universal. Evidencia en [#2](https://github.com/eXPerience83/reviews-dashboard/issues/2#issuecomment-7497686980) y [#11](https://github.com/eXPerience83/reviews-dashboard/issues/11#issuecomment-7497687905). Sin cambio de código ni ampliación de gramática.
- [x] Reconciliar alcance propio de #14 con #22: limpieza aprobada, CI 332/332 y Chrome Windows sintético r35; aceptación final del candidato en #10/#12, sin duplicar ni ampliar refactor.
- [ ] Revisar #9 y #11 sin repetir implementaciones: identidad original de proveedor y fuentes ya verificadas, límites de detección y preservación de aliases explícitos.
- [ ] Comprobar gobierno de dependencias, permisos, protección ramas/tags, alertas accesibles y controles existentes (Gitleaks, Semgrep, Dependabot, secret scanning/push protection según disponibilidad). CodeRabbit cuando proceda, CodeQL sólo si hay elegibilidad confirmada. Remediar únicamente hallazgos materiales verificados y obtener revisión independiente.

### 4. Aceptación final integrada (#3/#9/#10/#11/#12)

- [ ] Recuperación Apify simulada en ambos HTML, con red interceptada, errores/Run ID corregido, vista previa y aplicación sin POST repetido. Aprovechar evidencia r47 y pruebas previas; repetir sólo controles que correspondan a cambios y aceptación final.
- [ ] En un único candidato identificado por SHA/huella, ejecutar [SMOKE_TEST.md](SMOKE_TEST.md) en Chrome Windows real del equipo de destino vía file://: seis idiomas, cinco temas, JPG legible, fallback azul, objetivos, aliases, ignorados/fusiones, rechazos, histórico, copia completa, guardado/reapertura y consola/red. Usar demo para toda evidencia compartida.
- [ ] Comprobar esquema/precio actuales de Apify, preflight/CORS, token y Run ID previo autorizado. Verificar identidad y enlace individual Google con evidencia compatible y autorizada. Siguiente extracción útil sólo con consentimiento y presupuesto explícitos; no provocar gastos para probar. Mantener alternativa manual. Si una comprobación real queda pendiente, declararla y someter su disposición al titular antes de publicación.

### 5. Release v0.2.0 (#12)

- [ ] Cerrar gates aplicables, registrar limitaciones y veredicto independiente; alinear versión, revisión, changelog, manuales y avisos.
- [ ] CI exact-main y build manual de artefactos en GitHub; comprobar HTML, ZIP de un solo HTML, SHA-256, licencias y aceptación del artefacto descargado. No confundir huella del build con SHA de Git.
- [ ] Aprobación expresa del titular antes de cambiar versión para distribución, etiquetar, publicar beta/release o distribuir. Página de descargas y donaciones son decisiones opcionales separadas.

## Issues y alcance

| Issue | Disposición |
| --- | --- |
| [#2](https://github.com/eXPerience83/reviews-dashboard/issues/2) | Gate de seguridad y auditoría final; visibilidad histórica no equivale a autorización de release |
| [#3](https://github.com/eXPerience83/reviews-dashboard/issues/3) | Implementación hecha; aceptación visual residual |
| [#9](https://github.com/eXPerience83/reviews-dashboard/issues/9) | Implementación #19 hecha; verificación de IDs de proveedor pendiente |
| [#10](https://github.com/eXPerience83/reviews-dashboard/issues/10) | Gate de Chrome, proveedor y revisión lingüística |
| [#11](https://github.com/eXPerience83/reviews-dashboard/issues/11) | Procedencia acreditada; detección/limitaciones y aceptación final |
| [#14](https://github.com/eXPerience83/reviews-dashboard/issues/14) | Alcance propio resuelto por #22; aceptación integrada permanece en #10/#12 |
| [#41](https://github.com/eXPerience83/reviews-dashboard/issues/41) | Cerrado: #42 integrado, pruebas automatizadas r49; aceptación manual final en #10/#12 |
| [#12](https://github.com/eXPerience83/reviews-dashboard/issues/12) | Gate coordinador de release; no autorización de publicación |
| [#1](https://github.com/eXPerience83/reviews-dashboard/issues/1) | Renovate, mantenimiento continuo independiente |
| [#13](https://github.com/eXPerience83/reviews-dashboard/issues/13), [#15](https://github.com/eXPerience83/reviews-dashboard/issues/15), [#16](https://github.com/eXPerience83/reviews-dashboard/issues/16) | Backlog posterior; no gates de v0.2.0 salvo defecto material demostrado |

## Backlog próximo

- Accesibilidad (#13): limpieza de id/name y semántica de etiquetas de formularios, foco y feedback.
- Afinar catálogos y aliases genéricos, mensajes de error y onboarding. Fuentes adicionales FR/EN/IT/PT sólo con ediciones exactas, procedencia y derechos comprobados (#11); no son requisito de primera release. Separar idioma UI, adquisición y reseña; no inferir nacionalidad, apellidos ni identidad.
- CSV robusto si aporta utilidad; lote multi-tienda y ZIP opcional manteniendo dashboard/configuración independientes; paquete de configuración multi-tienda.
- Mejoras de informes, exportación y presentación de rankings.
- v0.2.x–v0.3.0 orientativo (#16): comparación avanzada de capturas, cobertura y procedencia verificables, conciliación de ausencias, histórico largo y snapshots persistentes con modo avanzado Python/SQLite separado.

## Backlog futuro

- Estado persistente de alertas.
- v0.4.0 orientativo (#15): proveedor/scraper propio separado, revisar términos y protección de datos, preferir API oficial Business Profile para tiendas autorizadas, salida compatible JSONL y alternativa Apify/manual. Docker/TrueNAS opcional; detener ante bloqueos, no eludir controles.
- Valencià (`ca-ES-valencia`), Català (`ca-ES`), Euskara (`eu-ES`), Galego (`gl-ES`): ampliación posterior, verificar Intl y traducciones. Aranés y otras lenguas regionales fuera del alcance actual.
- Android, Power BI, Excel/macros.
- Backend/SaaS sólo si existe necesidad real.

## Fuera del núcleo actual

No requerir SQLite, servidor, login, Node/Python en el equipo usuario, File System Access API, almacenamiento de navegador, YAML, scraper dentro del HTML ni estados comerciales adicionales. No eliminar reseñas por mera ausencia de una captura. Mantener datos locales, licencias y revisión de seguridad en todo el ciclo.
