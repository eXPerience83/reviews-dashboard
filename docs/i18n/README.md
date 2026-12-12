# Localización regional — #52

Los catálogos de ejecución están en `app/assets/dashboardI18n.js`: catalán compartido, variante valenciana mediante cambios explícitos, euskera y gallego independientes. El borrador intermedio de traducción se conserva en el historial del PR #69, no como una segunda fuente de verdad.

El catálogo integrado tiene 567 claves (566 anteriores más el cambio destacado de #52). Las comprobaciones de paridad validan claves, parámetros y ausencia de fallback de texto. Las traducciones son una primera versión no nativa; revisar especialmente terminología valenciana y euskera, avisos de gasto y privacidad, textos largos en HTML y JPG. Los cuatro manuales están en `docs/manual`.

Chrome Windows 48939121188 verificó que los cuatro tags son canónicos; ca-ES-valencia y ca-ES resuelven formatos ca-ES; eu-ES y gl-ES no tenían soporte Intl de fecha/número en ese runner y resolvían en-US. El código preserva el idioma de la interfaz y usa es-ES explícitamente si falta soporte de formato. La zona analítica Europe/Madrid permanece independiente. No se modifica la adquisición ni el idioma original de la reseña.

No publicar sin CI y aceptación manual conjunta con #13. La revisión lingüística nativa y la inspección visual de los JPG nuevos están pendientes; las pruebas automáticas de archivo no las sustituyen.
