# Dashboard Reseñas Google — Contrato del Store Generator Chrome-only v0.2

> Este contrato describe la baseline offline vigente. La evolución aprobada para planificación v0.2.0 se define en [REVIEW_ACQUISITION_CONTRACT.md](REVIEW_ACQUISITION_CONTRACT.md). Las excepciones de red y actualización desde el dashboard solo entran en vigor tras implementación y aceptación; mientras tanto siguen vigentes las restricciones actuales.

## Decisión de producto

El modo MVP es Chrome-only y genera un dashboard por tienda.

El generador puede aceptar varios archivos de reseñas, pero la salida MVP es siempre:

1 tienda seleccionada
→ 1 `dashboard_tienda.html`
→ 1 `config_tienda.json` exportable/reutilizable

Si se detectan varias tiendas, el generador debe mostrar un selector de tienda y generar solo la tienda seleccionada.

Motivo:
Así se mantienen simples y auditables las reseñas, los comerciales, los objetivos, la configuración exportada y la regeneración mensual.

## Archivos MVP

### Entrada principal de reseñas

`.jsonl`

### Entrada secundaria aceptable

`.json`

CSV está en backlog, no en MVP, salvo decisión explícita posterior.

Motivo:

- JSONL compatible con Apify es la entrada principal.
- El array JSON es fácil de soportar.
- El CSV en navegador necesita un análisis robusto de delimitadores, comillas, campos multilínea, fechas y columnas variables; se aplaza.

### Entrada/salida de configuración

`config_tienda.json`

Alias de continuidad:

`config_comerciales.json`

Pero el nombre recomendado es:

`config_tienda_<store_id>.json`

### Salida del dashboard

`dashboard_tienda_<store_id>.html`

## Sin dependencia de carpetas en MVP

Permitido:

`<input type="file" multiple>`

No requerido / no permitido como dependencia MVP:

- `showDirectoryPicker`
- File System Access API
- escritura directa en carpetas
- ZIP obligatorio
- selección de carpeta obligatoria

Solo como conveniencia futura opcional:

`<input webkitdirectory>`

Nunca debe ser la única vía.

## Flujo MVP sin configuración

1. Abrir `generar_dashboard.html` en Chrome.
2. Seleccionar uno o varios archivos JSONL/JSON de reseñas.
3. El generador detecta la(s) tienda(s).
4. Si existe una tienda, continuar.
5. Si existen varias tiendas, mostrar selector de tienda.
6. Si no se carga configuración, usar valores por defecto y detección por fallback:
   - objetivo tienda: 200 reseñas/mes
   - objetivo comercial por defecto: 20 reseñas/mes
   - comerciales detectados por fallback: `active`
   - `show_in_ranking`: `true`
7. Generar `dashboard_tienda_<store_id>.html`.
8. El usuario abre el dashboard final.
9. El usuario ajusta comerciales/aliases/fusiones/objetivos.
10. El usuario exporta `config_tienda_<store_id>.json`.

## Flujo mensual con configuración previa

1. Abrir `generar_dashboard.html`.
2. Seleccionar nuevos archivos JSONL/JSON.
3. Seleccionar el `config_tienda_<store_id>.json` anterior.
4. El generador valida que la configuración pertenece a la tienda seleccionada.
5. Si coincide, aplicar comerciales, fusiones, visibilidad en ranking y objetivos.
6. Generar `dashboard_tienda_<store_id>.html`.
7. El usuario revisa y exporta una nueva configuración si algo cambió.

## Generador vs dashboard final

No usar el mismo HTML para todo en MVP.

### `generar_dashboard.html`

Herramienta.

Responsabilidades:

- leer archivos JSONL/JSON;
- detectar tienda(s);
- pedir selección de tienda si existen varias;
- importar `config_tienda.json`;
- generar payload;
- incrustar payload en `dashboard_tienda.html`;
- descargar `dashboard_tienda.html` mediante Blob + `<a download>`.

No debe ser la fuente de verdad.
No debe conservar cambios definitivos en el navegador.

### `dashboard_tienda.html`

Informe final autónomo por tienda.

Responsabilidades:

- mostrar ranking/KPIs/alertas/reseñas;
- permitir ajustes de comerciales y objetivos en la sesión actual del navegador;
- importar `config_tienda.json` para recalcular;
- exportar `config_tienda.json` actualizado;
- no importar reseñas JSONL en MVP.

Motivo:

- Separar generador e informe reduce la complejidad.
- Evita poner el analizador JSONL dentro de cada dashboard final.
- Mantiene el dashboard final más ligero y auditable.
- El JS compartido puede vivir en módulos reutilizables más adelante.

## Contrato de detección de tienda

Agrupar reseñas por tienda usando esta prioridad:

1. `placeId`
2. `cid`
3. `store.id` normalizado si está disponible
4. `title` + `address` normalizados

Al importar configuración, coincide si:

- `config.store.id` coincide con el store.id generado; o
- `config.store.placeId` coincide con los datos; o
- `config.store.cid` coincide con los datos.

Si no coincide, bloquear la aplicación automática y mostrar una advertencia:

> La configuración cargada parece ser de otra tienda.
> Puedes continuar sin configuración o elegir otra tienda/archivo.

Nunca aplicar una configuración dudosa en silencio.

## `config_tienda.json` v1

```json
{
  "schema_version": 1,
  "config_type": "google_reviews_store_config",
  "store": {
    "id": "store-demo-centro",
    "placeId": "demo-place-id",
    "cid": "demo-cid",
    "title": "Tienda Demo",
    "address": "Calle Ficticia 123"
  },
  "goals": {
    "store_reviews_per_month": 200,
    "salesperson_default_reviews_per_month": 20
  },
  "salespeople": [
    {
      "id": "jose",
      "name": "Jose",
      "status": "active",
      "aliases": ["jose", "jose antonio"],
      "show_in_ranking": true,
      "goal_reviews_per_month": 35
    },
    {
      "id": "paula",
      "name": "Paula",
      "status": "active",
      "aliases": ["paula"],
      "show_in_ranking": false
    },
    {
      "id": "jose-antonio",
      "name": "Jose Antonio",
      "status": "ignored",
      "merged_into": "jose"
    }
  ],
  "metadata": {
    "exported_at": "2026-06-20T12:00:00+02:00",
    "exported_from": "dashboard_tienda.html",
    "app_version": null
  }
}
```

**Importante**: No usar IDs `ChIJ...` con aspecto real ni valores `cid` de 17+ dígitos con aspecto real en los ejemplos, porque el checker de no-real-data debe rechazarlos.

## Reglas de objetivos

Valores por defecto cuando no se carga configuración:

- `store_reviews_per_month` = 200
- `salesperson_default_reviews_per_month` = 20

Reglas:

- Si un comercial activo no tiene `goal_reviews_per_month`, se usa `salesperson_default_reviews_per_month`.
- `goal_reviews_per_month` solo computa si `status = active` y `show_in_ranking` no es false.
- `ignored` no computa un objetivo individual.
- `ignored + merged_into` no computa su propio objetivo.
- `active + show_in_ranking:false` permanece en la configuración, pero queda excluido del ranking/KPIs.

## Reglas de comerciales

Estados válidos:

- `active`
- `ignored`

Estados/términos prohibidos como estados operativos:

- `candidate`
- `deleted`
- `hidden`
- `visible`
- `hide`/`unhide`

Reglas:

- Nuevo comercial detectado por fallback → `active`.
- Los nombres de fallback nunca son un tercer estado ni una cola de candidatos.
- El catálogo español de nombres se mantiene como asset fuente y se incrusta en el generador autónomo y en el dashboard generado.
- Coincidir tokens normalizados completos, procesar nombres compuestos antes que simples, y no contar un nombre simple cubierto por una coincidencia compuesta.
- Una reseña distinta con contexto comercial fuerte es suficiente para añadir un nombre del catálogo.
- Sin contexto fuerte, un nombre del catálogo necesita menciones en al menos dos reseñas distintas.
- Un nombre con mayúscula inicial fuera del catálogo puede añadirse solo cuando está vinculado a un contexto comercial fuerte.
- La identidad de la configuración existente tiene prioridad. Un nombre o alias `ignored` nunca debe recrearse ni reactivarse por fallback.
- La lista de bloqueo automática del fallback rechaza saludos, conectores, términos genéricos y marcas de telecomunicaciones. Nunca elimina una identidad configurada existente.
- Añadir un alias bloqueado manualmente requiere confirmación explícita del usuario; la cancelación deja la configuración intacta.
- `active + show_in_ranking` ausente/true → ranking/KPIs.
- `active + show_in_ranking:false` → permanece en configuración, fuera de ranking/KPIs.
- `ignored` → fuera de ranking/KPIs.
- `ignored` no debe tener `show_in_ranking`. Cualquier combinación contradictoria de parámetros (como establecer `status` en `ignored` mientras se habilita la visibilidad/ranking) debe ser validada y rechazada explícitamente con un error, en lugar de sobrescribir o forzar valores silenciosamente.
- `show_in_ranking` solo aplica a `active`.

## Reglas de `merged_into`

Ejemplo válido:

```json
{
  "id": "jose-antonio",
  "name": "Jose Antonio",
  "status": "ignored",
  "merged_into": "jose"
}
```

Reglas:

- `merged_into` normalmente aparece solo con `status = ignored`.
- El destino debe existir.
- El destino de una nueva fusión debe ser `active`. Un grupo ya fusionado puede pasar a `ignored` y reactivarse como unidad, conservando los enlaces `merged_into` y todos sus aliases. El destino nunca puede ser a su vez un origen fusionado.
- La autofusión está prohibida.
- Los ciclos están prohibidos.
- Crear nuevas fusiones dentro de `ignored` está prohibido. Si se ignora un grupo existente, ninguna de sus identidades computa en ranking ni se vuelve a crear por autodetección; reactivar el destino restablece el grupo, no los orígenes por separado.
- El origen no computa ranking/KPIs.
- El origen no computa su propio objetivo.
- El origen no debe tener `show_in_ranking`.
- El destino debe incluir todos los aliases originales, los aliases añadidos y el nombre del origen de la entidad fusionada, asegurando que se deduplican (usando aliases normalizados únicos) para preservar todas las asociaciones sin duplicados.

## Import/export desde `dashboard_tienda.html`

El dashboard final debe poder:

- importar `config_tienda.json`;
- aplicar cambios en sesión;
- recalcular detección, ranking, KPIs y alertas;
- exportar `config_tienda.json` actualizado.

El dashboard final no debe depender de:

- `localStorage`;
- `sessionStorage`;
- `IndexedDB`;
- servidor;
- internet.

La persistencia real es el archivo exportado.

## Import desde `generar_dashboard.html`

El generador debe:

- importar `config_tienda.json`;
- validar `schema_version`;
- validar `store.id`/`placeId`/`cid` contra la tienda seleccionada;
- aplicar objetivos;
- aplicar comerciales;
- aplicar active/ignored/show_in_ranking/merged_into;
- generar el HTML final con la configuración incrustada.

Si no hay configuración:

- usar valores por defecto;
- detectar comerciales por fallback;
- dejar todos los comerciales detectados por fallback como `active + show_in_ranking:true`, salvo que reglas explícitas digan lo contrario.

Si se importa una configuración:

- preservar cada identidad active/ignored/merged configurada;
- ejecutar fallback solo para identidades genuinamente nuevas;
- añadir nuevas identidades de fallback como `active + show_in_ranking:true`;
- recalcular inmediatamente en el dashboard final;
- exportar la configuración enriquecida para hacer persistentes esas adiciones.

## Periodos y cómputos del dashboard

Periodo por defecto:

- últimos 30 días naturales locales, incluido hoy.

Otros periodos disponibles:

- mes actual;
- meses naturales presentes en la captura seleccionada;
- todas las filas importadas.

Prioridad de fecha:

1. `publishedAtDate`;
2. `publishAt`;
3. fecha inválida/ausente se conserva para la vista de todos los datos pero se excluye de periodos acotados por fecha y se reporta como aviso.

Reglas:

- Los totales de tienda, media, distribución y alertas de baja puntuación incluyen toda reseña computable en el periodo. Las estrellas individuales deben ser enteras entre 1 y 5; valores inválidos se conservan excluidos para auditoría.
- Los flags estructurados de editada/excluida (`isEdited`, `is_edited`, `edited`, `wasEdited`, `isExcluded`, `excluded`, `exclude_from_kpis`, `excludeFromKpis`) se normalizan a `is_edited`, `excluded_from_kpis` y `exclusion_reason`; esas filas siguen visibles para auditoría pero nunca computan.
- Exactamente un comercial detectado elegible para ranking → un conteo individual en ranking.
- Más de un comercial detectado elegible para ranking → reseña multi-persona/solo tienda; nunca duplicar conteos individuales.
- `active + show_in_ranking:false` sigue siendo identificable pero nunca rankea.
- Cada comercial configurado elegible para ranking aparece, incluyendo conteos cero.
- Los objetivos mensuales no se prorratean para el mes actual ni la vista de últimos 30 días.
- La vista de todos los datos no compara contra un objetivo mensual.
- Mostrar un aviso no bloqueante a menos que las fechas de publicación importadas alcancen el primer día de dos meses antes del mes actual e incluyan el mes actual.
- Los periodos actual y anterior equivalentes usan las mismas reglas de cómputo/exclusión.

## Checker de contrato Chrome-only

CI debe rechazar artefactos del producto que introduzcan:

- scripts externos o dependencias de stylesheet/preload;
- APIs de persistencia del navegador;
- APIs de selector de archivos File System Access;
- llamadas de red obligatorias o servidor runtime;
- marcadores de build sin resolver;
- ausencia de flujo Blob + `download` en el generador o exportación de configuración.

El checker opera junto con el guarda de no-real-data sobre archivos trackeados y html-validate.

## Varios archivos de una tienda

MVP:

- Permitir seleccionar varios archivos.
- Agrupar por tienda.
- Definir cada captura por archivo/lote de importación seleccionado + tienda detectada.
- Crear una captura por `(file_id, detected_store_id)` y conservar todas las filas de esa tienda de ese archivo, incluso cuando los valores de `scrapedAt` a nivel de fila difieran.
- Si un archivo contiene varias tiendas, crear una captura por tienda para ese archivo.
- Computar `capture_started_at` desde el `scrapedAt` mínimo válido de fila y `capture_finished_at` desde el `scrapedAt` máximo válido de fila, cuando estén disponibles.
- Ordenar capturas por `capture_finished_at`, con fallback a `file.lastModified`.
- Para una tienda con varias capturas, ofrecer modos consolidado, última y captura elegida; el consolidado es el predeterminado.
- Conservar nombre de archivo fuente, hora de última modificación y conteo de filas como metadatos de captura.
- Deduplicar por `reviewId` original dentro de la captura seleccionada.
- Omitir filas sin ID original verificable, incluidos hashes locales de importaciones antiguas. Mostrar el recuento omitido y marcar cobertura no verificada; bloquear capturas sin reseñas admitidas. La copia completa JSON es la vía de restauración de identidades legacy, no una importación de observaciones nuevas.

Nunca dividir una captura de archivo/tienda por el `scrapedAt` exacto a nivel de fila. La captura más nueva define los KPIs actuales. La consolidación conserva su versión de los valores `reviewId` duplicados (texto, fechas y estrellas), salvo que preserva evidencia canónica de edición y exclusiones previas, igual que la actualización autónoma. Retiene las filas solo de la captura anterior estrictamente como registros de auditoría excluidos. Un identificador estable contradictorio bloquea la configuración/consolidación aunque otro coincida. Los duplicados contradictorios dentro de una captura bloquean su selección; los idénticos se deduplican.

Las comparativas por periodos usan las observaciones computables disponibles, incluidas las retenidas por actualización incremental. Cobertura no verificada no implica ausencia de datos: mantener el aviso en resumen, ranking y JPG. Si no existen observaciones anteriores computables, no inferir cero ni diferencia. El rango completo no tiene periodo anterior. No cambiar las reglas de identidad ni elegibilidad.

Una fila solo de la captura anterior es `possible_disappeared` solo cuando se cumplen todas las condiciones: misma tienda, capturas comparables válidas, timestamp estrictamente más reciente, análisis completo, cobertura de fecha de publicación suficiente, proporción nueva/antigua al menos 80%, `reviewId` estable no hash y ausencia de la captura más nueva. De lo contrario es `needs_review`. Ninguno de los dos estados computa. La UI nunca debe afirmar la eliminación como confirmada.

El historial largo persistente y la confirmación fiable de desapariciones permanecen en backlog.

## Varias tiendas

MVP:

- Si existe una tienda: generar directamente.
- Si existen varias tiendas: mostrar selector.
- Generar solo la tienda seleccionada.

No MVP:

- lote multi-tienda automático;
- ZIP con varios dashboards;
- configuración multi-tienda;
- aplicar una configuración a varias tiendas.

Backlog:

- lote multi-tienda;
- paquete de configuración multi-tienda;
- ZIP opcional.

## Futuro paquete de configuración multi-tienda

Documentar solo como futuro. No implementar:

```json
{
  "schema_version": 1,
  "config_type": "google_reviews_store_config_bundle",
  "stores": [
    {
      "store": {
        "id": "store-demo-1",
        "placeId": "demo-place-id",
        "cid": "demo-cid"
      },
      "goals": {
        "store_reviews_per_month": 200,
        "salesperson_default_reviews_per_month": 20
      },
      "salespeople": []
    }
  ]
}
```
