# Roadmap — Google Reviews Dashboard

## Alcance y baseline

Aplicación local Chrome-only, un dashboard HTML autónomo por tienda, sin instalación ni servidor. Archivos JSONL/JSON compatibles con Apify; adquisición online opcional y explícita. Licencia de código fuente disponible PolyForm Small Business 1.0.0. Los derechos de los datos de terceros se conservan por separado.

Código v0.1.3, candidato v0.2.0. No se declara release aceptada por un CI verde. Los contratos de [generación](STORE_GENERATOR_CONTRACT.md), [adquisición](REVIEW_ACQUISITION_CONTRACT.md) y [procedencia](NAME_CATALOG_SOURCES.md) contienen los detalles técnicos.

## Estado actual

| Bloque | Estado |
| --- | --- |
| Generador y dashboard offline, configuración portable, KPIs y ranking JPG | Implementado; aceptación real pendiente |
| Capturas, reconciliación incremental, histórico, ausencias conservadoras, enlace individual Google | Implementado; validación de destino real y cobertura pendiente |
| Apify opcional, coste y recuperación, persistencia HTML/JSON/JSONL | Implementado; preflight de siguiente extracción útil y red real pendientes |
| Integridad y límites de recursos | Implementado; revisión de seguridad y pruebas de navegador pendientes |
| UI ES/EN/FR/DE/PT-PT/IT y manuales | Implementado; revisión lingüística y visual pendiente |
| Temas genéricos azul, amarillo, verde, naranja cálido y violeta | Implementado; azul por defecto y fallback de valores desconocidos; aceptación HTML/JPG pendiente |
| Catálogo INE y piloto Berlín | Integrado con procedencia de INE/Berlín reproducida y pruebas; aceptación de detección pendiente; otras fuentes internacionales en evaluación |
| Demo válida y recorrido de aceptación | Implementado; ejecutar [smoke test](SMOKE_TEST.md) |
| CSP por hashes | Activado en ambos HTML autónomos (`script-src` por SHA-256 y `script-src-attr 'none'`); verificador estático y pruebas Node (`npm run js:check`) superados; aceptación en navegador mediante `file://` pendiente (Playwright MCP bloqueó `file:`) |
| Licencia, build reproducible y ZIP/SHA | Implementado; comprobar procedencia y derechos antes de distribución |

## Prioridades para v0.2.0

1. Revisar privacidad, secretos, licencias, árbol, historial, fixtures, XSS, credenciales, importaciones, integridad de KPIs y recursos. Auditar los resultados de las herramientas sin afirmar ausencia de alertas cuando no hay acceso. No versionar datos reales.
2. Alinear CI, Renovate, permisos y protección de ramas/tags. Incorporar Gitleaks, Semgrep, Dependabot y secret scanning/push protection según disponibilidad y licencia. CodeRabbit para revisión de PRs; CodeQL sólo si se confirma elegibilidad con la licencia no OSI. Evitar controles redundantes y dependencias runtime.
3. Completar la auditoría de código muerto, helpers y duplicidades verificadas (#14), con pruebas de regresión y revisión independiente antes de la aceptación final.
4. Ejecutar aceptación conjunta en Chrome `file://` con la demo: seis idiomas, temas, configuración, capturas, actualización, histórico, JPG y copia restaurable. Completar casos de rechazo, recuperación, consola/red y revisión lingüística. Validar CSP por hashes en Chrome `file://` junto con la aceptación de la demo.
5. Comprobar esquema y precio de Apify, preflight y siguiente extracción útil autorizada, sin ejecutar extracciones de pago sólo para probar. Verificar enlace individual de Google cuando exista evidencia compatible. Conservar importación manual.
6. Revisar fuentes de nombres FR/EN/IT/PT pendientes; obtener ediciones exactas y derechos, no importar datos no verificados. Separar idioma UI, idioma de adquisición y de reseña; no inferir nacionalidad, apellidos ni identidad. Preservar aliases explícitos y KPIs.
7. Obtener veredicto de auditoría, remediar hallazgos, reproducir ZIP/SHA, comprobar licencia y aceptación. Publicación beta y página de descargas sólo tras aprobación; donaciones opcionales sujetas a decisión y configuración separadas.

## Backlog próximo

- Accesibilidad: limpieza de id/name y semántica de etiquetas de formularios, foco y feedback.
- Afinar catálogos y aliases genéricos, mensajes de error y onboarding.
- CSV robusto si aporta utilidad; lote multi-tienda y ZIP opcional manteniendo dashboard/configuración independientes; paquete de configuración multi-tienda.
- Mejoras de informes, exportación y presentación de rankings.
- v0.2.x–v0.3.0 orientativo: comparación avanzada de capturas, cobertura y procedencia verificables, conciliación de ausencias, histórico largo y snapshots persistentes con modo avanzado Python/SQLite separado.

## Backlog futuro

- Estado persistente de alertas.
- v0.4.0 orientativo: proveedor/scraper propio separado, revisar términos y protección de datos, preferir API oficial Business Profile para tiendas autorizadas, salida compatible JSONL y alternativa Apify/manual. Docker/TrueNAS opcional; detener ante bloqueos, no eludir controles.
- Valencià (`ca-ES-valencia`), Català (`ca-ES`), Euskara (`eu-ES`), Galego (`gl-ES`): ampliación posterior, verificar Intl y traducciones. Aranés y otras lenguas regionales fuera del alcance actual.
- Android, Power BI, Excel/macros.
- Backend/SaaS sólo si existe necesidad real.

## Fuera del núcleo actual

No requerir SQLite, servidor, login, Node/Python en el equipo usuario, File System Access API, almacenamiento de navegador, YAML, scraper dentro del HTML ni estados comerciales adicionales. No eliminar reseñas por mera ausencia de una captura. Mantener datos locales, licencias y revisión de seguridad en todo el ciclo.
