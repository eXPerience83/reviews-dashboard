# Procedencia y licencias del catálogo de nombres de pila

## Datos INE — CC BY 4.0

Fuente: Instituto Nacional de Estadística (INE), Censos anuales de población a 01/01/2025, publicación 23/04/2026.

- [Página de resultados](https://www.ine.es/dyngs/INEbase/operacion.htm?c=Estadistica_C&cid=1254736177009&idp=1254735572981&menu=resultados)
- [XLSX de nombres con frecuencia nacional igual o superior a 20](https://www.ine.es/daco/daco42/nombyapel/nombres_por_edad_media.xlsx)
- [Aviso legal del INE](https://www.ine.es/aviso_legal/) y [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

Copia de la fuente examinada el 28/11/2026, identificada por contenido y encabezados de ambas hojas; no se pudo verificar identidad byte a byte contra una descarga independiente. SHA-256 de la copia: `1edb4e05f9ba539efb19205c94d5c1c0d97124f4e99fa5a30163d7b67bab7305` (2.503.760 bytes). Hojas Hombres y Mujeres, filas de datos desde la 8, columnas Orden/Nombre/Frecuencia/Edad Media. 31.119 + 32.321 = 63.440 filas válidas con frecuencia >=20; 62.423 nombres distintos tras normalizar.

Método: leer ambas hojas, seleccionar registros con orden entero, nombre textual y frecuencia entera >=20. Aplicar la normalización del catálogo (minúsculas, NFD, quitar diacríticos U+0300–U+036F, reemplazar secuencias ajenas a ASCII alfanumérico por espacio, recortar y compactar espacios). Formar el conjunto de nombres y conservar exclusivamente las 113 coincidencias con los 114 nombres de pila del catálogo anterior. No copiar frecuencia, edad, sexo, fichero original, apellidos ni identificadores personales. La lista anterior no se atribuye retroactivamente al INE; la selección nueva se verificó frente a esta copia.

Los datos seleccionados/normalizados en `INE_GIVEN_NAMES` están sujetos a CC BY 4.0; no se les aplican restricciones adicionales de PolyForm. El resto del código mantiene su licencia PolyForm Small Business 1.0.0. El aviso de fuente, modificaciones y licencia acompaña a los HTML autónomos. No se implica aval del INE.

## Complementos lingüísticos del proyecto

El compuesto habitual `maria del mar` no coincide exactamente con una fila normalizada del XLSX; se conserva como complemento local en `LOCAL_GIVEN_NAMES`, no como dato extraído del INE. Su carácter de nombre de pila compuesto se corrobora por la [estadística de nombres de recién nacidos de Idescat](https://www.idescat.cat/nadons/?id=40200&lang=es) (sólo referencia lingüística, no se extraen sus datos). Se conservan relaciones de alias genéricas de uso común (Dolores/Lola, Francisco/Fran/Paco, Ignacio/Nacho, José/Pepe, Manuel/Manu/Manolo), no deducidas de las frecuencias del INE ni de personas reales. La presencia de los siete aliases como nombres en el XLSX no acredita las relaciones entre ellos.

No se amplía cobertura, no se añaden apellidos, y se conserva el orden anterior mediante ordenación de las cadenas normalizadas. La ampliación multilingüe y revisión de inferencia de nombres completos se tratan en otras fases.

## Minimización de identidades inferidas

El fallback no incorpora automáticamente secuencias de varias palabras que puedan incluir apellidos. Conserva los compuestos del catálogo acreditado y el compuesto de pila genérico `ana maria` ya cubierto por las pruebas históricas, como excepción lingüística local (no se atribuye a la selección INE ni se amplía su catálogo de 114 entradas). Los demás tramos ambiguos se reservan para corrección manual; tampoco se crean identidades simples a partir de coincidencias del catálogo contenidas en el tramo. No se borran ni renombran nombres, IDs o aliases de configuraciones existentes, incluidos ignorados y fusiones. Las reseñas originales permanecen locales e intactas. Esta política reduce persistencia automática de posibles apellidos; no certifica ausencia de datos personales en textos ni en otros archivos o historiales. Los catálogos de otros idiomas requieren procedencia y revisión independiente antes de incorporarse.

## Candidatos internacionales — fase 3c (28/11/2026)

**Berlín: piloto de runtime en este lote; otras fuentes no activas.** La existencia de un nombre en registros de nacimiento no acredita nacionalidad, lengua, edad laboral ni identidad de una persona en una reseña. Las fuentes de nacimiento son aproximaciones de cobertura lingüística, no muestras de comerciales adultos. La licencia de cada conjunto debe permanecer separada de PolyForm.

| Idioma/contexto | Fuente y alcance | Condiciones y estado |
| --- | --- | --- |
| FR | [Insee, fichero nacional 1900–2025](https://www.insee.fr/fr/statistiques/8595130), publicado 16/07/2026. [ZIP CSV nacional](https://www.insee.fr/fr/statistiques/fichier/8595130/prenoms-2025-nat_csv.zip) | [Licence Ouverte 2.0](https://www.insee.fr/fr/information/2008466); atribuir Source: Insee y fecha de actualización. Pendiente obtener bytes y verificar extracción. |
| EN | [ONS, top 100 histórico Inglaterra y Gales 1904–2024](https://www.ons.gov.uk/peoplepopulationandcommunity/birthsdeathsandmarriages/livebirths/datasets/babynamesinenglandandwalestop100babynameshistoricaldata), edición 31/07/2025 | [OGL v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/), [condiciones ONS](https://www.ons.gov.uk/help/terms-conditions). Pendiente obtener XLSX exacto y verificar avisos específicos. Priorizar cohortes históricas adultas sin asumir edad de personas. |
| DE | [Berlin Open Data](https://github.com/berlin/haeufige-vornamen-berlin), datos regionales; no equivalen a un catálogo nacional alemán. | [CC BY 3.0 DE](https://creativecommons.org/licenses/by/3.0/de/) para datos; MIT sólo para código. Piloto documental verificado por blob abajo. |
| IT | [Istat, Conta nomi](https://www.istat.it/dati/calcolatori/contanomi/), registros desde 1999 | [CC BY 4.0 salvo excepciones](https://www.istat.it/note-legali/). Pendiente archivo/exportación oficial reproducible y comprobar avisos particulares. No atribuir datos de agregadores a Istat sin verificar. |
| PT | [IRN, composición del nombre](https://irn.justica.gov.pt/Servicos/Cidadao/Nascimento/Composicao-do-nome) | [Avisos legales, 28/07/2026](https://irn.justica.gov.pt/Avisos-legais): uso comercial/modificación requiere autorización escrita; no extraer automáticamente. No incorporar. Buscar conjunto específico abierto, por ejemplo en [Números da Justiça](https://numeros.justica.gov.pt/ajuda/dados-abertos) (CC BY 4.0 para datos abiertos; no se ha encontrado allí un conjunto de nombres). No usar derivados con cadena de derechos incierta. |

### Piloto DE: Berlín 2023

Fuente fijada: [archivo JSON oficial](https://github.com/berlin/haeufige-vornamen-berlin/blob/34ce79c5eccb7bc1f24087a7a3edb1a100bf39e4/data/2023/all_names.json), commit `34ce79c5eccb7bc1f24087a7a3edb1a100bf39e4`, Git blob SHA-1 `24fe31ae6d3f258cb7f2d868dbf86bfdd4753c19`. Se leyó el JSON completo a través del conector GitHub, con 12 distritos y año 2023; no se afirma haber calculado SHA-256 de bytes descargados. Atribución requerida por el [README fijado](https://github.com/berlin/haeufige-vornamen-berlin/blob/34ce79c5eccb7bc1f24087a7a3edb1a100bf39e4/README.md): BerlinOnline GmbH, auf Basis von Daten des Berliner Landesamtes für Bürger- und Ordnungsangelegenheiten (LABO); incluir enlace al repositorio y a CC BY 3.0 DE. La selección y normalización son modificaciones nuestras.

Reproducción de la selección piloto:

1. Sumar, por nombre y categoría m/w, sólo posición 1 de los 12 diccionarios de `common_names` y el agregado `rare_names`, conforme a la documentación del archivo. No incluir `unique_names`, que no enumera nombres.
2. Exigir un único token de letras Unicode, NFD, eliminar U+0300–U+036F, minúsculas y exigir 3–32 letras ASCII. Excluir grafías que no se representen sin pérdida con esta regla; no convertirlas parcialmente. Sumar las variantes que producen el mismo token.
3. Para cada categoría, filtrar frecuencia agregada >=20, ordenar frecuencia descendente y desempatar por token ASCII ascendente. Tomar 30 tokens por categoría; unir, deduplicar y ordenar por token ascendente.
4. Resultado: 60 tokens distintos, 5 ya presentes en el catálogo/aliases español (55 candidatos nuevos). Guardar sólo nombres normalizados, sin recuentos, sexo, edad, distritos, apellidos ni datos de reseñas. [Selección candidata](catalogs/berlin-2023-candidate.json). La selección no constituye un diccionario completo; su uso en runtime se limita al piloto descrito abajo.

### Gate antes de activar cualquier catálogo nuevo

- Fijar edición, URL exacta, fecha, licencia, hash SHA-256 o identificador Git verificable y método determinista; comprobar el archivo y avisos de licencia. Mantener datos de cada fuente identificables y atribución de datos modificados en ambos HTML autónomos. No aplicar las restricciones de PolyForm a datos abiertos.
- No descargar nada en runtime, no añadir dependencias ni usar el locale UI para inferir idioma de una reseña. Mantener los 114 nombres y aliases ES, IDs históricos, configuraciones explícitas, ignorados, fusiones y exclusión de tramos ambiguos.
- Introducir candidatos extranjeros sólo con contexto fuerte y explícito (no por dos apariciones aisladas); revisar palabras comunes/homógrafos de los seis idiomas, capitalización, partículas, compuestos y traducción. No persistir nombres completos desconocidos, no generar relaciones de alias entre variantes de países ni inferir idioma/nacionalidad de una persona. Evitar colisiones normalizadas y no modificar el original.
- Pruebas sintéticas positivas/negativas, de privacidad, invariancia por locale, identidad configurada, deduplicación entre original/traducción, multi-mención y conservación del KPI de tienda. Revisión independiente de fuente, licencias y atribución antes de integrar datos en runtime.

Limitación de esta investigación: no se ha obtenido el XLSX binario ONS ni ZIP Insee; el navegador no interpreta esos formatos y el entorno de ejecución no resolvió DNS al intentar ONS. No se importan ni se declaran verificados los nombres de esos archivos. La investigación documental inicial no cambió el runtime; el piloto posterior descrito abajo sí modifica el catálogo y HTML, no la adquisición, versión o visibilidad.

### Piloto de runtime (candidato r29)

La selección documental de 60 tokens se conserva intacta, con procedencia separada en `BERLIN_GIVEN_NAMES`. Se deduplican cinco aliases históricos y se excluyen catorce homógrafos o topónimos de manera conservadora: `ali`, `alma`, `ben`, `ella`, `ida`, `lea`, `lena`, `leo`, `leon`, `lia`, `luna`, `mia`, `milan`, `mira`. Los 41 candidatos nuevos restantes sólo se promocionan con una mención explícita de servicio (no agradecimiento aislado ni dos reseñas sin contexto); se bloquea la vía alternativa de fallback desconocido para los 60 tokens, sin alterar el tratamiento de los cinco nombres históricos. No se deducen variantes de alias. Original y traducción comparten la supresión de tramos ambiguos; los aliases configurados conservan prioridad. Los avisos de datos en ambos HTML identifican la selección modificada, atribución exigida, URL y licencia independiente CC BY 3.0 DE.

El candidato no equivale a un catálogo nacional alemán ni a una revisión lingüística exhaustiva. Los filtros son deliberadamente conservadores y pueden omitir nombres legítimos. La revisión técnica interna del 29/11/2026 no equivale a una auditoría independiente ni certificación de publicación. La revisión independiente permanece pendiente. No se incorporan fuentes FR/EN/IT/PT sin archivo y derechos verificados.

Revisión interna 29/11/2026: releído el archivo fijado (blob 24fe31ae6d3f258cb7f2d868dbf86bfdd4753c19), 12 distritos, 2023; recalculada la selección y comprobada igualdad exacta de los 60 tokens del JSON candidato y código. README fuente y atribución en ambos HTML comprobados. Se refuerza la supresión de tramos con partículas en contextos españoles y se rechazan letras no representables en los patrones internacionales en vez de producir coincidencias parciales. Pruebas de regresión añadidas. La heurística no prueba identidad ni elimina todos los falsos positivos. El INE se contrastó previamente contra la copia examinada, no contra bytes de una descarga independiente. Fuentes restantes pendientes, sin importación.
