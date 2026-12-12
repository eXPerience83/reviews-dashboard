# Manual de usuario — Dashboard Reseñas Google

> Versión v0.2.0, preparada para distribución estable. Aceptación técnica del candidato en Chrome de referencia (#10); la revisión lingüística nativa exhaustiva y la validación de instalaciones específicas no se han realizado. Publicación y artefacto definitivo: #12.

## 1. Inicio rápido

Necesitas Google Chrome y el archivo `generar_dashboard.html` de la compilación autorizada. No necesitas instalar Node, Python, extensiones ni servidor. Abre el archivo directamente en Chrome (dirección `file://`). El flujo manual y las exportaciones funcionan sin conexión. Apify es opcional.

Prueba primero con la [demo ficticia](../demo/README.md). Descarga los dos archivos de ejemplo sin transformar. Selecciona JSONL/JSON como origen, importa `reviews.jsonl` y, en Configuración opcional, `config.json`. Pulsa **Generar dashboard**, abre el HTML descargado y selecciona **Todo el rango importado**. Debes ver 5 reseñas computables, media 3,8 y 2 excluidas del cómputo de tienda (3 en el KPI de exclusiones, incluida la multimención). Las fechas de la demo son fijas.

## 2. Generar un dashboard con tus archivos

1. Selecciona uno o varios archivos JSONL o JSON compatibles con Apify. CSV no está soportado.
2. Si hay varias tiendas, elige una. Cada dashboard corresponde a una sola tienda.
3. Opcionalmente, importa el JSON de configuración de esa tienda. Si no coincide la identidad, cambia de tienda o continúa sin configuración. No fuerces una coincidencia.
4. En Uso de capturas, la consolidación es el modo predeterminado; también puedes seleccionar la última captura o una captura completa concreta. Las observaciones duplicadas por ID se reconcilian, y los registros de capturas anteriores no observados en la más reciente pueden quedar en auditoría. Los duplicados contradictorios dentro de una captura se bloquean.
5. Comprueba el resumen y pulsa **Generar dashboard**. Guarda y abre `dashboard_tienda_<store_id>.html`.

Las capturas compartidas muestran r51 (`f5e0d64634fe24bb`) con la demo ficticia en español. Para el software de este candidato, consulta [LICENSE](../../LICENSE.md); los datos CC BY tienen condiciones independientes.

![Generador con archivos de la demo ficticia](../images/generator-files.webp)

Sin configuración se usan los objetivos mensuales de 200 reseñas para la tienda y 20 por comercial. La detección automática de nombres es orientativa: revisa siempre los comerciales y aliases.

Las importaciones nuevas necesitan el `reviewId` original de cada reseña. Las filas sin ID verificable se omiten, se notifican y no acreditan cobertura completa; una captura sin IDs válidos se rechaza. Las copias completas antiguas conservan los IDs locales como no verificados, sin promocionarlos automáticamente.

## 3. Leer el informe

El periodo inicial es Últimos 30 días naturales, incluido hoy. Puedes elegir mes actual, meses de los datos o Todo el rango importado. Los objetivos mensuales no se prorratean; en el rango completo no se muestra la comparación con el objetivo mensual de tienda. El ranking mantiene el objetivo mensual y el porcentaje de cada comercial; las alertas siguen comparando su recuento con ese objetivo. Las fechas ausentes o inválidas pueden aparecer en el rango completo pero no en los periodos acotados.

Las fechas con hora y zona se interpretan en Europe/Madrid para el cálculo de periodos; las fechas civiles sin zona se conservan. Si comparas el mes actual en curso con el anterior, el anterior es un mes completo, no el mismo número de días.

- Resumen: reseñas computables, valoración, distribución y objetivos del periodo. Las métricas globales de Google, si están disponibles, pertenecen a la captura y no equivalen al cálculo del periodo.
- Ranking: exactamente un comercial elegible detectado recibe una reseña individual; si se detectan varios elegibles, cuenta para la tienda pero no se duplica en ranking. Los elegibles a cero siguen visibles.
- Reseñas: filtra las identificadas, sin identificar, multimenciones, fuera de ranking y registros de auditoría. Revisa el texto antes de corregir la atribución. Una coincidencia automática no demuestra identidad ni desempeño individual. Las tarjetas de reseñas del periodo y de seguimiento abren el explorador con su filtro, manteniendo el periodo. Los filtros de exclusión separan edición, varios comerciales, configuración y otras causas; las multimenciones computan para tienda, no para el ranking.
- Alertas: reseñas computables de hasta 3 estrellas y avisos de sesión. Las editadas y otras excluidas permanecen visibles, pero no computan. Una posible ausencia no confirma que Google haya eliminado una reseña. En consolidaciones, las filas antiguas de auditoría no computan; en actualizaciones incrementales una mera ausencia no elimina automáticamente el conteo anterior.
- Comparativas: se calculan con las reseñas computables disponibles, incluido el histórico conservado. Si la cobertura es incierta, el resumen, ranking y JPG lo indican; sin datos anteriores computables no se muestra cero ni diferencia. Una captura parcial no demuestra una caída.

![Resumen y KPIs de la demo ficticia](../images/dashboard-summary.webp)

![Ranking comercial de la demo ficticia](../images/dashboard-ranking.webp)

## 4. Configuración de comerciales

Abre Configuración. Añade un comercial y aliases separados por comas (variantes, apodos o formas acordadas). Ajusta los objetivos de tienda y de comerciales. Usa **Aplicar todos los cambios** antes de comprobar resultados. Puedes corregir atribuciones desde el explorador de reseñas.

- Activo y en ranking: puede recibir crédito individual y aparece incluso a cero.
- Activo fuera de ranking: es identificable, pero no recibe crédito individual.
- Ignorado: no se atribuye a esa identidad ni se recrea automáticamente.
- Fusionar dentro de: reúne aliases en un destino activo, sin duplicar objetivos. Ignorar/reactivar un grupo conserva la fusión; evita fusionar personas distintas sólo por coincidir un nombre.

Los nombres compuestos ambiguos requieren revisión manual; una configuración explícita tiene prioridad sobre el catálogo. No uses el ranking como evaluación laboral definitiva.

Puedes cambiar idioma y tema visual desde Configuración; aplica los cambios. v0.2.0 ofrece seis idiomas de interfaz experimentales. El candidato r55, posterior a v0.2.0 (#52), añade valenciano, catalán, euskera y gallego (diez idiomas en total). En r55, si Chrome carece de soporte Intl para los formatos regionales, se usa el formato es-ES para fechas y números, sin cambiar la preferencia de idioma ni la zona analítica Europe/Madrid. No cambian el idioma original de la reseña ni sus datos. El tema afecta al HTML y al JPG, no a los cálculos. Hay cinco temas: azul (predeterminado), amarillo, verde, naranja cálido y violeta.

![Configuración de comerciales, idioma y tema](../images/dashboard-config.webp)

## 5. Actualizar y ampliar histórico

En **Actualizar datos**, utiliza **Importar JSON/JSONL** para una captura nueva de la misma tienda. Revisa la vista previa y pulsa **Aplicar actualización** o Descartar. No se modifica el informe hasta confirmar. Una actualización por ID conserva observaciones anteriores no recibidas y las exclusiones canónicas; no presupongas cobertura total.

Para archivos anteriores, usa **Ampliar histórico (varios JSON/JSONL)**. Se valida y aplica el lote conjuntamente. Una observación antigua no sustituye otra más reciente, y no cambia las métricas globales del último snapshot. Las fechas e identidades deben ser fiables. Si hay IDs locales ambiguos, conflicto de identidad o duplicados contradictorios, el lote puede rechazarse para proteger los KPIs. No edites IDs para forzar la importación.

![Actualización incremental de datos](../images/dashboard-update.webp)

## 6. Apify opcional (online)

Usa tu cuenta, un token personal y únicamente tiendas/datos para los que tengas autorización y derechos de tratamiento. Revisa los términos de Google y Apify. No compartas tokens ni datos personales. Consulta la [documentación oficial de Apify](https://docs.apify.com/integrations/api) para gestionar el token.

En el generador elige Apify como origen, introduce enlace de Google Maps o Place ID. En el dashboard el destino está ligado a la tienda y no es editable. Los parámetros iniciales son 90 días naturales, máximo 600 reseñas y límite solicitado 0,75 USD; revisa y ajusta según necesidad. Los controles admiten 1–365 días, 1–5000 reseñas y 0,01–10 USD. El idioma de adquisición no equivale al idioma de interfaz; el proveedor actual solicita `es`, sin inferir el idioma real de los textos.

Antes de pulsar **Obtener reseñas**, verifica precios vigentes, cuenta, destino, ventana, máximo y límite solicitado en USD, y marca el consentimiento. Puede haber cargos incluso con pocas o ninguna reseña; el coste final será el informado por el servicio o desconocido. No es una garantía de coste exacto ni de cobertura. Si el preflight no permite verificar condiciones, no fuerces la extracción.

Sigue el progreso. Si falla la conexión después de iniciar, no repitas el POST: verifica el run en tu cuenta. Con un Run ID anterior y el token correspondiente, **Recuperar resultados** descarga resultados de esa ejecución sin iniciar una nueva. Cancelar está limitado a ejecuciones iniciadas/controladas por la sesión; cerrar la pestaña no cancela el run remoto. Gestiona otros runs desde Apify.

En el generador, **Confirmar tienda y usar reseñas** antes de generar. En el dashboard, revisa la vista previa y aplica la actualización. Si falla la API, mantén los datos vigentes y usa la importación manual. No desactives CORS ni uses proxies públicos. El token sólo se usa en memoria y no se guarda en HTML, configuración o copias.

## 7. Guardar, exportar y restaurar

| Archivo | Uso |
| --- | --- |
| Dashboard HTML | Conserva datos y configuración; pulsa Guardar dashboard actualizado y verifica la descarga antes de cerrar. |
| Configuración JSON | Conserva comerciales, aliases, objetivos y preferencias; no contiene el histórico de reseñas. |
| JSONL de reseñas observadas | Exportación de observaciones de la última captura/actualización; no es una copia completa del histórico. |
| Copia completa JSON | Conserva histórico, procedencia, avisos y configuración; restaurar exclusivamente en el generador actualizado. |
| Ranking JPG | Imagen de ranking del periodo/tema; no es una copia de datos ni de configuración. Puede contener nombres y métricas de comerciales: compartir sólo con autorización. |

Exportar la configuración aplica primero los cambios pendientes de configuración. No sustituye a guardar el HTML actualizado ni a la copia completa JSON si necesitas conservar reseñas e histórico.

Tras aplicar cambios, guarda el HTML actualizado. Chrome descarga archivos mediante su diálogo habitual; no se sobrescribe automáticamente. Si quieres reemplazar el anterior, habilita la opción de preguntar dónde guardar y comprueba el nombre. Reabre el archivo descargado antes de borrar una copia anterior. El navegador no conserva los cambios de sesión por sí solo.

Para restaurar, abre el generador actualizado, selecciona Copia JSON del dashboard en Restaurar copia completa y pulsa **Restaurar y generar dashboard**; confirma el resumen y abre el nuevo HTML. No importes el backup como captura JSONL/JSON. Conserva copias privadas y verifica identidad, conteos y configuración.

![Exportación JPG del ranking](../images/ranking-export-jpg.webp)

![Restauración de copia completa JSON en el generador](../images/generator-restore.webp)

## 8. Solución de problemas y privacidad

- Sin filas en el periodo: elige Todo el rango importado y revisa fechas/cobertura.
- Config incompatible o captura rechazada: comprueba tienda, fechas, formato, IDs y límites. No fuerces los datos ni elimines exclusiones para subir cifras.
- Reseña sin identificar o atribución errónea: revisa aliases/estado y aplica cambios; no confundas posibles apellidos con nombres compuestos.
- Error de API, permisos, cuota o CORS: conserva el archivo local, revisa la cuenta y utiliza importación manual. No hagas extracciones de pago únicamente para probar.
- Cambios perdidos: abre el HTML guardado correcto o restaura la copia completa. La configuración sola no recupera las reseñas.
- Enlace individual a Google: sólo aparece si se dispone de identificadores compatibles; es un formato no oficial y puede no resolver. Abrirlo es una acción online voluntaria.
- En Información, anota versión, revisión y huella si notificas un problema. Adjunta sólo conteos y errores saneados; nunca tokens, Run IDs, nombres, direcciones, datos de reseñas o archivos de producción.

Los archivos permanecen locales salvo acciones online explícitas. Protege los HTML, JSONL, JSON y JPG descargados; pueden contener información personal. No subas datos reales a GitHub ni distribuyas archivos de tiendas sin autorización. Consulta [licencia](../../LICENSE.md), [procedencia de nombres](../NAME_CATALOG_SOURCES.md) y [aceptación Chrome](../SMOKE_TEST.md). El código es source-available, no open source OSI; no supone autorización de uso para cualquier empresa.
