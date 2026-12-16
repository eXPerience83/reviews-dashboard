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
      version: "0.2.6",
      channel: "Candidato v0.3.0",
      revision: "2026.12.16-r59",
      fingerprint: "__BUILD_FINGERPRINT__",
      changes: Object.freeze([
        "Footer compacto y sección Acerca de con licencias, servicios externos, privacidad y novedades de la versión.",
      ]),
      authorLine: "Roberto Ribes, 2026",
      usageLabel: "Candidato v0.3.0",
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
