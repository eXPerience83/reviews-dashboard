# Changelog

## Unreleased — candidato v0.2.0

- Comparativas de periodos disponibles tras actualización parcial (#41), con aviso de cobertura y sin inferir ceros sin datos computables.

- Licencia del software propio PolyForm Noncommercial 1.0.0; derechos anteriores y licencias CC BY de catálogos conservados. Avisos actualizados en ambos HTML.
- Retirada de rutas heredadas sin consumidores de producto; validación compartida de identificadores y fechas, manteniendo el comportamiento.

- Verificación reproducible de fuentes de nombres del INE y Berlín; fecha de publicación del INE en la atribución de ambos HTML.
- Identificadores originales obligatorios en nuevas observaciones; omisión explícita de filas sin ID, cobertura no verificada y conservación de identidades legacy en copias completas.

- Generación y actualización de dashboards autónomos Chrome-only, un HTML por tienda.
- Importación de JSONL/JSON, selección y consolidación de capturas, actualización incremental e histórico; rechazo de identidades y duplicados contradictorios.
- Adquisición Apify opcional con consentimiento, presupuesto solicitado, recuperación de ejecuciones y vista previa antes de aplicar. Sin credenciales persistentes.
- Copia completa JSON restaurable, exportación de observaciones JSONL, configuración, HTML actualizado y ranking JPG.
- KPIs y comerciales: objetivos, aliases, estados activo/ignorado, fusiones, multimenciones y exclusiones; preservación de datos originales.
- Interfaz y manuales en español, inglés, francés, alemán, portugués de Portugal e italiano. Revisión lingüística y visual pendiente.
- Catálogo de nombres de pila INE CC BY 4.0 y piloto de Berlín CC BY 3.0 DE, procedencia documentada y detección conservadora. Sin inferencia de nacionalidad ni promoción de nombres completos ambiguos.
- Límites explícitos para importaciones locales, respuestas de red, historial acumulado y complejidad de configuración; pruebas y guarda de privacidad.
- Cinco temas visuales reutilizables (azul, amarillo, verde, naranja cálido y violeta); azul por defecto y fallback de preferencias desconocidas. Los colores semánticos de KPI no cambian.
- Metadatos de compilación, versión, revisión y huella reproducible; licencia anterior PolyForm Small Business 1.0.0 y atribuciones de terceros separadas.
- Demo completamente ficticia, con actualización parcial e histórico, pruebas reproducibles y recorrido de aceptación en Chrome.
- CSP por hashes activada en ambos HTML autónomos desde r47.

## Estado de la versión

El código conserva v0.1.3 hasta aceptar el candidato v0.2.0. No implica release estable, cobertura completa de reseñas ni aceptación en todas las instalaciones de Chrome. Véase [roadmap](docs/ROADMAP.md).
