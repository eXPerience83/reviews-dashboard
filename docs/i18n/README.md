# #52 — borradores de traducción (no activar todavía)

El catálogo existente tiene 566 claves. `regional-draft.json` contiene un borrador revisable de 482 claves de interfaz, metadatos y diagnósticos: ca = catalán, eu = euskera, gl = gallego y valencia = variante valenciana cuando difiere del catalán. La ausencia de una variante valenciana en una entrada ya traducida indica texto compartido provisional, no fallback al español. Estos datos no se cargan en el producto.

Para completar #52: traducir todas las claves del catálogo real, contrastar parámetros, avisos y diagnósticos; revisar terminología y traducciones no nativas; integrar en el diccionario existente sin dependencias, activar los cuatro selectores solo con paridad total, actualizar los cuatro manuales y comprobar ambos HTML, persistencia, fechas/números, JPG y todos los idiomas. El preflight de Chrome registra los locales Intl resueltos antes de activar los nuevos idiomas: una variante válida BCP 47 puede compartir los formatos del locale base. Si el navegador no soporta un locale de formato, documentar y probar el fallback explícito. No sustituir los cálculos Europe/Madrid ni los textos originales.

No distribuir este borrador ni considerar #52 completada. No cambiar la versión del paquete hasta que el titular decida la publicación conjunta.

Preflight Chrome Windows 48939121188: los cuatro tags son canónicos; ca-ES-valencia y ca-ES resuelven formatos ca-ES, eu-ES y gl-ES no tienen soporte Intl de fecha/número en ese runner y resuelven en-US. En la integración, mantener el atributo lang y el locale persistido original; separar el locale de formato y utilizar es-ES explícitamente si el solicitado no dispone de soporte Intl. No cambiar la zona analítica Europe/Madrid.
