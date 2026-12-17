# Changelog

## v0.3.0 — preparación de la versión estable

- Footer compacto y sección Acerca de en ambos HTML, con licencias y atribuciones completas, servicios externos, privacidad y novedades de la versión disponibles offline (#88). El historial completo se consulta en este documento. El footer incluye versión y revisión. Sin cambio de licencia.
- Logotipo local opcional por tienda en generador, dashboard y ranking JPG; PNG/JPEG normalizados, vista previa, reemplazo y eliminación, configuración portable y aislamiento entre tiendas (#89).
- Consolidación del workflow manual Release (#87), con validación optativa mediante `dry_run=true`, colas separadas y publicación manual. Sin cambios de analítica ni nuevas dependencias de ejecución.
- [Notas históricas de desarrollo hasta r58](https://github.com/eXPerience83/reviews-dashboard/blob/1040955b80083ec15275909ef2e8e178150d87b5/app/assets/releaseMetadata.js), conservadas en la revisión anterior del repositorio.

## v0.2.6 — organización de licencias y atribuciones

- Pies del generador y dashboard con secciones separadas de licencia del software y fuentes de datos, encabezados localizados en diez idiomas y disposición adaptable a pantallas estrechas (#82/#84).
- Se conservan todos los avisos obligatorios, atribuciones, enlaces y licencias vigentes. Sin cambios de analítica, datos ni dependencias de ejecución.

## v0.2.5 — idiomas y accesibilidad

- Cuatro idiomas de interfaz adicionales: valenciano, catalán, euskera y gallego; formatos regionales con fallback explícito al español si Chrome no dispone del locale, sin cambiar la analítica (#52).

- Controles de corrección por reseña plegables, identificadores y nombres únicos de campos dinámicos, conservación de borradores y foco (#13).

- Regresión permanente Chrome offline y mantenimiento de controles de seguridad y dependencias de desarrollo. Sin cambios de analítica ni nuevas dependencias de ejecución.

## v0.2.0 — preparación de la primera versión estable

- Diez KPI en dos filas de cinco, datos globales Google independientes del periodo, seis accesos directos a filtros y exclusiones agrupadas por motivo. HTML y JPG coherentes; sin modificar las reglas de cálculo (#60).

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
- Interfaz y manuales en español, inglés, francés, alemán, portugués de Portugal e italiano. Validación funcional y visual de referencia; revisión lingüística no nativa y focalizada, no exhaustiva (limitación aceptada en #10).
- Catálogo de nombres de pila INE CC BY 4.0 y piloto de Berlín CC BY 3.0 DE, procedencia documentada y detección conservadora. Sin inferencia de nacionalidad ni promoción de nombres completos ambiguos.
- Límites explícitos para importaciones locales, respuestas de red, historial acumulado y complejidad de configuración; pruebas y guarda de privacidad.
- Cinco temas visuales reutilizables (azul, amarillo, verde, naranja cálido y violeta); azul por defecto y fallback de preferencias desconocidas. Los colores semánticos de KPI no cambian.
- Metadatos de compilación, versión, revisión y huella reproducible; licencia vigente PolyForm Noncommercial 1.0.0, licencia histórica Small Business diferenciada y atribuciones de terceros separadas.
- Demo completamente ficticia, con actualización parcial e histórico, pruebas reproducibles y recorrido de aceptación en Chrome.
- CSP por hashes activada en ambos HTML autónomos desde r47.

## Estado de la versión

El candidato r52 fue aceptado en #2/#10, con las limitaciones registradas. La preparación de v0.2.0 no constituye publicación: el artefacto definitivo, su validación y la autorización del titular se gestionan en #12. No se garantiza cobertura completa de reseñas ni compatibilidad con todas las instalaciones de Chrome. Véase [roadmap](docs/ROADMAP.md).
