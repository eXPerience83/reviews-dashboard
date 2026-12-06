# Roadmap — Google Reviews Dashboard

## Alcance y baseline

Aplicación local Chrome-only, un dashboard HTML autónomo por tienda, sin instalación ni servidor. Archivos JSONL/JSON compatibles con Apify; adquisición online opcional y explícita. Licencia vigente del software: PolyForm Small Business 1.0.0. Los derechos de los datos de terceros se conservan por separado.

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
| Calendario y comparativas | #29 integrado: fechas analíticas Europe/Madrid y aviso mes en curso frente al anterior completo; no prorratear objetivos |
| Limpieza de código y helpers | #22 integrado; regresiones y revisión superadas; no ampliar refactor sin defecto material (#14) |
| CSP por hashes | #30 documentado y #35 integrado; SHA-256, script-src-attr 'none', bloqueo de script no autorizado en ambos HTML, demo r47 Chrome file:// PASS; [evidencia y límites](CSP_CANDIDATE.md) |
| CI, seguridad y gobierno de dependencias | Controles activos descritos en [SECURITY_CHECKS.md](SECURITY_CHECKS.md); revisión final #2, sin relajar controles |
| Licencia y build reproducible | ZIP/ SHA verificados en CI; licencia vigente Small Business; decisión de licencia alternativa y auditoría de distribución pendientes (#12) |

## Cierre v0.2.0 — orden de trabajo

La fase actual es documentación y validación, no ampliación funcional. Los siguientes bloques son el plan de cierre; pueden adelantarse verificaciones independientes que no obliguen a rehacer artefactos. Las incidencias en GitHub conservan el detalle y la evidencia; no se cierran por mera planificación.

### 1. Documentación, manuales y capturas ficticias (#10/#12)

- [x] Primera alineación de README, seis manuales, guía CSP y checklist: IDs originales, fechas Madrid, comparativas parciales y evidencia r47 (#37).
- [ ] Completar revisión de demo, textos de configuración, adquisición opcional, costes, recuperación, cobertura y persistencia; comprobar coherencia de los manuales con el candidato final.
- [ ] Revisar texto y legibilidad de las seis traducciones; no traducir reseñas ni identidades. Capturas auténticas exclusivamente de la demo ficticia: selección/importación del generador, resumen/KPIs, ranking/JPG, configuración, actualización y guardado/restauración. Identificar revisión y huella; evitar capturas redundantes, datos reales, credenciales y metadatos sensibles.
- [ ] Documentar limitaciones, instrucciones de descarga y uso local sin servidor. No declarar disponible una release que todavía no existe.

### 2. Decisión y revisión de licencia (#2/#11/#12)

- [ ] Evaluar PolyForm Noncommercial 1.0.0 como licencia futura del software propio, con licencias comerciales separadas autorizadas por el titular. Revisar titularidad, contribuciones, permisos previamente concedidos, dependencias de desarrollo y contenido real de ambos HTML distribuidos; el cambio no revoca retroactivamente licencias anteriores.
- [ ] Conservar atribuciones y licencias CC BY de INE/Berlín sin restricciones adicionales; comprobar notices y derechos de cada componente incorporado. No archivar masivamente fuentes de herramientas de desarrollo si no hay obligación concreta de distribución.
- [ ] Obtener decisión expresa del titular antes de sustituir LICENSE; realizar cualquier cambio en PR independiente, coherente en metadatos, HTML, contratos, manuales y condiciones de uso. No modificar la licencia en esta consolidación.

### 3. Auditoría final acotada (#2/#9/#11/#14)

- [ ] Revisar árbol, historial, refs, metadatos, issues/PRs, artefactos, fixtures, secretos y privacidad; registrar sólo evidencia saneada. Revisar XSS/CSP, importación de datos hostiles, credenciales, identidad, elegibilidad, límites y reglas comerciales. Los checks verdes no acreditan ausencia total de vulnerabilidades.
- [ ] Verificar rendimiento de la autodetección de sujetos coordinados en texto largo en Chrome file:// sobre el candidato integrado (#2/#11). Si reproduce impacto material, corrección acotada y regresiones sin truncar texto original ni cambiar atribuciones legítimas. No reabrir la gramática por casos ambiguos aceptados ni refactorizar helpers sin evidencia.
- [ ] Reconciliar #14 con #22 ya integrado; cerrar sólo su alcance propio tras verificar evidencia. Revisar #9 y #11 sin repetir implementaciones: identidad original de proveedor y fuentes ya verificadas, límites de detección y preservación de aliases explícitos.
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
| [#14](https://github.com/eXPerience83/reviews-dashboard/issues/14) | Limpieza #22 hecha; verificar cierre de su alcance sin duplicar #10 |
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
