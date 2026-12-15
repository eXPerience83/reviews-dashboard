(function exposeReleaseMetadata(root, factory) {
  const metadata = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = metadata;
  }
  if (root) {
    root.ReleaseMetadata = metadata;
  }
})(
  typeof globalThis === "object" ? globalThis : this,
  function createReleaseMetadata() {
    const METADATA = Object.freeze({
      appName: "Dashboard Reseñas Google",
      version: "0.2.5",
      channel: "Versión estable",
      revision: "2026.12.15-r57",
      fingerprint: "__BUILD_FINGERPRINT__",
      changes: Object.freeze([
        "Organización de las licencias y atribuciones en los pies del generador y dashboard.",
        "Interfaz en valenciano, catalán, euskera y gallego, con paridad de catálogo.",
        "Controles de corrección plegables, campos identificados y foco conservado al editar reseñas y comerciales.",
        "Indicadores ordenados por resultados, atribución y contexto Google; mejoras de legibilidad y navegación sin cambios de cálculo.",
        "Limpieza de rutas internas heredadas y validaciones compartidas de identificadores y fechas, sin cambios de comportamiento.",
        "Comparativas de datos disponibles tras actualización parcial, sin ocultar la incertidumbre de cobertura.",
        "Licencia del software PolyForm Noncommercial 1.0.0; licencias de datos independientes conservadas.",
        "Política CSP con hashes SHA-256 para scripts y bloqueo de manejadores inline en ambos HTML autónomos.",
        "Fechas analíticas en Europe/Madrid y aviso al comparar un mes en curso con el anterior completo.",
        "Coincidencia de aliases configurados con sus separadores y atribución conservadora en listas y traducciones.",
        "Autodetección ante atribuciones explícitas mediante atención recibida por parte de una persona.",
        "Autodetección comercial más precisa ante homógrafos, marcas y expresiones comunes.",
        "Procedencia de INE y Berlín verificada de nuevo; fecha de publicación del INE en la atribución.",
        "Identificadores originales obligatorios para nuevas reseñas; conservación de copias antiguas con identidad no verificada.",
        "Piloto de nombres internacionales con contexto explícito y procedencia separada.",
        "Contextos comerciales en seis idiomas con catálogo acreditado y textos separados.",
        "Metadatos de edición de reseñas en seis idiomas; conservar fechas y textos originales.",
        "Minimización de nombres completos inferidos; conservar los aliases configurados.",
        "Límites acumulados del historial y estructura de configuración.",
        "Lectura acotada de respuestas y tamaño acumulado de Apify.",
        "Límites de tamaño y filas en importaciones locales y restauración.",
        "Interfaz en portugués de Portugal e italiano, con paridad de catálogo.",
        "Catálogo extensible preparado para nuevos idiomas, con control de paridad.",
        "Metadatos de versión, atribución y avisos JPG localizados.",
        "Errores parametrizados de configuración e importación localizados.",
        "Diagnósticos conocidos de adquisición, capturas y copias localizados.",
        "Selección, resumen, descargas y restauración del generador localizados.",
        "Mensajes de Apify actualizados al cambiar el idioma en ambos HTML.",
        "Mensajes y resultados Apify del generador localizados.",
        "Mensajes de adquisición Apify del dashboard localizados.",
        "Vistas previas, confirmaciones y exportaciones del dashboard localizadas.",
        "Indicadores de captura y recuentos localizados al cambiar el idioma.",
        "Procedencia del catálogo de nombres documentada; cobertura preservada.",
        "Histórico: la licencia PolyForm Small Business 1.0.0 se usó en una revisión anterior; esta versión usa PolyForm Noncommercial 1.0.0.",
        "Tema azul neutro por defecto en nuevos dashboards; preferencias compatibles preservadas.",
        "Mensajes de configuración, asignación de comerciales y guardado localizados.",
        "Comparativas, fechas visibles y diagnósticos conocidos localizados sin alterar la analítica.",
        "Tablas de reseñas y configuración, alertas y avisos de cobertura localizados.",
        "Ranking HTML y JPG localizados en cuatro idiomas (fase experimental).",
        "Primera fase de idiomas offline: selectores, catálogo, textos estáticos y KPIs (experimental).",
        "Cinco temas visuales reutilizables para el dashboard y el ranking JPG.",
        "Protección frente a identidades de reseña dudosas y snapshots contradictorios.",
        "Información de versión y compilación integrada en el dashboard.",
        "Enlaces individuales a Google y diagnóstico de posibles ausencias.",
        "Actualización incremental por ID sin perder las reseñas anteriores.",
        "Importación múltiple de históricos y copia completa JSON restaurable.",
        "Grupos comerciales fusionados: ignorar y reactivar conservando aliases.",
        "Actualización Apify autorizada, recuperación de capturas y guardado HTML autónomo.",
      ]),
      authorLine: "Roberto Ribes, 2026",
      usageLabel: "Versión estable",
    });

    function formatBuildLabel() {
      return `v${METADATA.version} · ${METADATA.revision}`;
    }

    function formatFingerprint() {
      return /^[a-f0-9]{16}$/.test(METADATA.fingerprint)
        ? METADATA.fingerprint
        : "Sin ensamblar (desarrollo)";
    }

    return Object.freeze({
      METADATA,
      formatBuildLabel,
      formatFingerprint,
    });
  },
);
