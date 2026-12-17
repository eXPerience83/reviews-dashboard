# Demo íntegramente ficticia — flujo local

Esta muestra no procede de Google ni Apify. Tienda, identificadores, fechas, textos y comerciales son ejemplos inventados; no representan a empleados, clientes ni establecimientos reales. No incluye enlaces a tiendas reales, tokens ni perfiles de autor.

1. Descarga [reviews.jsonl](reviews.jsonl) y [config.json](config.json) como archivos sin transformar (Raw).
2. Abre `generar_dashboard.html` en Chrome mediante `file://`. Importa la captura JSONL y la configuración JSON; selecciona la tienda ficticia y descarga el dashboard.
3. Abre el dashboard y selecciona **Todo el rango importado**. Las fechas están fijadas en noviembre de 2026 para que la prueba sea reproducible; el periodo predeterminado de 30 días puede no mostrar filas si se ejecuta posteriormente.
4. Comprueba los resultados, cambia un tema genérico y un idioma, exporta el JPG y la configuración, guarda el dashboard y vuelve a abrirlo sin conexión.

Capturas de página completa v0.3.0 r62 (`2b48fd7501770f34`) con la demo ficticia en español; el software utiliza los términos de [LICENSE](../../LICENSE.md), sin cambios en los datos CC BY. [Regresión Chrome](https://github.com/eXPerience83/reviews-dashboard/actions/runs/50025953575) y [Release dry-run](https://github.com/eXPerience83/reviews-dashboard/actions/runs/50027351181).

![Generador con archivos de la demo ficticia](../images/generator-files.webp)

![Resumen y KPIs de la demo ficticia](../images/dashboard-summary.webp)

![Ranking comercial y exportación JPG de la demo ficticia](../images/dashboard-ranking.webp)

## Resultados esperados (todo el histórico)

| Indicador | Valor |
| --- | ---: |
| Filas de entrada | 7 |
| Reseñas computables de tienda | 5 |
| Media de estrellas | 3,8 |
| Alertas por reseñas computables de hasta 3 estrellas | 2 |
| Reseñas editadas | 1 |
| Reseñas excluidas del cómputo (incluye editada) | 2 |
| Exclusiones agrupadas en el KPI (incluye multimención) | 3 |
| Identificadas individualmente | 2 |
| Multimención | 1 |
| Sin identificar (incluye la mención a Marta, ignorada) | 2 |

Ranking: Ana 1 reseña (5 estrellas), Carlos 1 (4 estrellas), Pablo 0. La reseña con Ana y Carlos cuenta sólo para la tienda; las dos excluidas no modifican el ranking. Marta no debe figurar en el ranking; su mención no se atribuye a ningún comercial. La reseña editada se clasifica como excluida y se contabiliza también en el indicador de editadas. La cobertura temporal es deliberadamente corta y no acredita un histórico completo.

La demo no sustituye la aceptación real de Chrome ni la auditoría de privacidad. No inicia ninguna extracción ni requiere Apify. No modificar fixtures de rechazo para convertirlos en ejemplos válidos. El ZIP de distribución sigue conteniendo sólo el generador; la demo se ofrece separadamente como documentación.

## Continuación: actualización parcial e histórico

Descarga también [update.jsonl](update.jsonl) y [history.jsonl](history.jsonl), sin transformar. No los selecciones junto a la captura inicial. Abre el dashboard inicial, sin modificar todavía su configuración, y conserva **Todo el rango importado**.

1. En Actualizar datos, importa update.jsonl. Es una observación parcial con un ID repetido y uno nuevo. Revisa la vista previa, descarta una vez y verifica que los KPIs iniciales siguen intactos; vuelve a importar y aplica. No debe desaparecer ninguna reseña previa.
2. Importa history.jsonl mediante Ampliar histórico (varios JSON/JSONL), no como actualización vigente. Contiene una observación anterior de una reseña existente con valoración distinta y una reseña histórica nueva. Aplica el lote. La versión actual de Carlos (4 estrellas) no debe pasar a 1 estrella.
3. Descarga la copia completa JSON, guarda el HTML, reabre ambos por sus vías correspondientes y verifica los mismos resultados. La exportación JSONL de observaciones sólo representa la última captura de actualización, no las nueve filas del histórico.

| Indicador (rango completo) | Inicial | Tras actualización | Tras histórico/restauración |
| --- | ---: | ---: | ---: |
| Filas conservadas | 7 | 8 | 9 |
| Reseñas computables | 5 | 6 | 7 |
| Media | 3,8 | 3,83 | 4,0 |
| Excluidas del cómputo de tienda | 2 | 2 | 2 |
| Exclusiones agrupadas en el KPI | 3 | 3 | 3 |
| Ana | 1 | 1 | 2 |
| Carlos | 1 | 1 | 1 |
| Pablo | 0 | 1 | 1 |

Marta permanece ignorada. Las alertas de hasta 3 estrellas siguen siendo 2. No interpretar el histórico de demo como una captura completa ni como datos de Google.
