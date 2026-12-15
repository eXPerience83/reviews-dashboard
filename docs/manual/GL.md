# Manual de usuario — Panel de recensións de Google

> Versión v0.2.5. Aceptación xeral de r55 polo titular (#13/#52); r56 sincroniza a versión. Sen revisión lingüística nativa exhaustiva nin validación de todas as instalacións de Chrome.

## 1. Inicio rápido

Precisas Google Chrome e o ficheiro `generar_dashboard.html` da compilación autorizada. Non é necesario instalar Node, Python, extensións nin servidor. Abre o ficheiro directamente en Chrome (enderezo `file://`). O fluxo manual e as exportacións funcionan sen conexión. Apify é opcional.

Proba primeiro a [demostración ficticia](../demo/README.md). Descarga os dous ficheiros de exemplo sen transformalos. Selecciona JSONL/JSON como orixe, importa `reviews.jsonl` e, en Configuración opcional, `config.json`. Escolle Galego en Idioma, preme **Xerar panel**, abre o HTML descargado e selecciona **Todo o intervalo importado**. Debes ver 5 recensións computables, media 3,8 e 2 excluídas do cómputo da tenda (3 no KPI de exclusións, incluída a mención múltiple). As datas da demostración son fixas.

## 2. Xerar un panel cos teus ficheiros

1. Selecciona un ou varios ficheiros JSONL ou JSON compatibles con Apify. Non se admite CSV.
2. Se hai varias tendas, escolle unha. Cada panel corresponde a unha única tenda.
3. Opcionalmente, importa o JSON de configuración desa tenda. Se non coincide a identidade, cambia de tenda ou continúa sen configuración. Non forces a coincidencia.
4. En Uso de capturas, a consolidación é o modo predeterminado; tamén podes usar a última captura ou unha captura completa concreta. As observacións duplicadas por ID reconcilíanse; os rexistros anteriores non observados na máis recente poden quedar en auditoría. Os duplicados contraditorios dentro dunha captura bloquéanse.
5. Comproba o resumo e preme **Xerar panel**. Garda e abre `dashboard_tienda_<store_id>.html`.

As imaxes compartidas amosan r51 (`f5e0d64634fe24bb`) coa demostración ficticia en castelán. Consulta a [licenza](../../LICENSE.md); os datos CC BY teñen condicións independentes.

![Xerador con ficheiros ficticios](../images/generator-files.webp)

Sen configuración úsanse os obxectivos mensuais de 200 recensións para a tenda e 20 por comercial. A detección automática de nomes é orientativa: revisa sempre comerciais e alias.

As importacións novas precisan o `reviewId` orixinal de cada recensión. As filas sen ID verificable omítense, notifícanse e non acreditan cobertura completa; unha captura sen ID válidos rexéitase. As copias completas antigas conservan os ID locais como non verificados, sen promovelos automaticamente.

## 3. Ler o informe

O período inicial é Últimos 30 días naturais, incluído hoxe. Podes escoller mes actual, meses dos datos ou Todo o intervalo importado. Os obxectivos mensuais non se ratean; no intervalo completo non se amosa a comparación co obxectivo mensual da tenda. A clasificación mantén o obxectivo mensual e a porcentaxe de cada comercial; as alertas seguen comparando o seu reconto con ese obxectivo. As datas ausentes ou non válidas poden aparecer no intervalo completo, pero non nos períodos delimitados.

As datas con hora e zona interprétanse en Europe/Madrid para o cálculo de períodos; as datas civís sen zona consérvanse. Ao comparar o mes actual en curso co anterior, o anterior é completo, non o mesmo número de días.

- Resumo: recensións computables, valoración, distribución e obxectivos do período. As métricas globais de Google, se están dispoñibles, pertencen á captura e non equivalen ao cálculo do período.
- Clasificación: exactamente un comercial elixible detectado recibe crédito individual. Se se detectan varios, conta para a tenda pero non se duplica na clasificación. Os elixibles a cero seguen visibles.
- Recensións: filtra identificadas, sen identificar, mencións múltiples, fóra da clasificación e auditoría. Revisa o texto antes de corrixir. Unha coincidencia automática non demostra identidade nin desempeño individual. As tarxetas de recensións do período e seguimento abren o explorador co filtro mantendo o período. As exclusións separan edición, varios comerciais, configuración e outras causas; as mencións múltiples computan para a tenda, non para a clasificación.
- Alertas: recensións computables de ata 3 estrelas e avisos de sesión. As editadas e outras excluídas seguen visibles, pero non computan. Unha posible ausencia non confirma que Google eliminase unha recensión. Na consolidación, as filas antigas de auditoría non computan; nas actualizacións incrementais unha mera ausencia non elimina automaticamente o reconto anterior.
- Comparativas: calcúlanse coas recensións computables dispoñibles, incluído o historial conservado. Se a cobertura é incerta, o resumo, a clasificación e o JPG indícano; sen datos anteriores computables non se amosa cero nin diferenza. Unha captura parcial non demostra unha caída.

![Resumo e KPI ficticios](../images/dashboard-summary.webp)

![Clasificación comercial ficticia](../images/dashboard-ranking.webp)

## 4. Configuración de comerciais

Abre Configuración. Engade un comercial e alias separados por comas (variantes, alcumes ou formas acordadas). Axusta os obxectivos de tenda e comerciais. Preme **Aplicar todos os cambios** antes de comprobar resultados. No explorador de recensións, desprega **Corrixir a identificación** para engadir un alias ou crear un comercial. Os controis están pregados inicialmente.

- Activo e na clasificación: pode recibir crédito individual e aparece incluso a cero.
- Activo fóra da clasificación: identificable, pero sen crédito individual.
- Ignorado: non se atribúe a esa identidade nin se recrea automaticamente.
- Fusionar dentro de: reúne alias nun destino activo sen duplicar obxectivos. Ignorar/reactivar un grupo conserva a fusión; non fusiones persoas distintas só porque coincida un nome.

Os nomes compostos ambiguos requiren revisión manual; a configuración explícita prevalece sobre o catálogo. Non uses a clasificación como avaliación laboral definitiva.

Podes cambiar idioma e tema visual en Configuración e aplicar os cambios. Hai dez idiomas de interface experimentais, incluídos Valencià, Català, Euskara e Galego. Non cambian o idioma orixinal da recensión nin os datos. Se Chrome non admite o formato rexional de datas e números, úsase o formato de castelán de España; a interface e a preferencia mantéñense. A análise conserva Europe/Madrid. Cinco temas afectan ao HTML e ao JPG, non aos cálculos: azul (predeterminado), amarelo, verde, laranxa cálida e violeta.

![Configuración de comerciais, idioma e tema](../images/dashboard-config.webp)

## 5. Actualizar e ampliar historial

En **Actualizar datos**, usa **Importar JSON/JSONL** para unha nova captura da mesma tenda. Revisa a vista previa e preme **Aplicar actualización** ou Descartar. O informe non cambia ata confirmar. Unha actualización por ID conserva as observacións anteriores non recibidas e as exclusións canónicas; non presupóñas cobertura total.

Para ficheiros anteriores, usa **Ampliar historial (varios JSON/JSONL)**. O lote valídase e aplícase conxuntamente. Unha observación antiga non substitúe outra máis recente nin cambia as métricas globais da última captura. Datas e identidades deben ser fiables. Se hai ID locais ambiguos, conflitos de identidade ou duplicados contraditorios, o lote pode rexeitarse para protexer os KPI. Non edites os ID para forzar a importación.

![Actualización incremental](../images/dashboard-update.webp)

## 6. Apify opcional (en liña)

Usa a túa conta, un token persoal e só tendas/datos para os que teñas autorización e dereitos de tratamento. Revisa os termos de Google e Apify. Non compartas tokens nin datos persoais. Consulta a [documentación oficial de Apify](https://docs.apify.com/integrations/api) para xestionar o token.

No xerador escolle Apify como orixe, introduce unha ligazón de Google Maps ou Place ID. No panel o destino está ligado á tenda e non é editable. Os parámetros iniciais son 90 días naturais, máximo 600 recensións e límite solicitado 0,75 USD; axústaos segundo a necesidade. Admítense 1–365 días, 1–5000 recensións e 0,01–10 USD. O idioma de adquisición non equivale ao da interface: o provedor actual solicita `es`, sen inferir o idioma real dos textos.

Antes de premer **Obter recensións**, verifica prezos vixentes, conta, destino, intervalo, máximo e límite solicitado en USD e marca o consentimento. Pode haber cargos incluso con poucas ou ningunha recensión; o custo final será o indicado polo servizo ou descoñecido. Non garante custo exacto nin cobertura. Se a comprobación previa non permite verificar as condicións, non forces a extracción.

Segue o progreso. Se falla a conexión despois de iniciar, non repitas o POST: verifica a execución na túa conta. Cun Run ID anterior e o token correspondente, **Recuperar resultados** descarga os resultados sen iniciar outra extracción. Cancelar está limitado ás execucións iniciadas/controladas pola sesión; pechar a lapela non cancela a execución remota. Xestiona outras execucións desde Apify.

No xerador, **Confirmar tenda e usar recensións** antes de xerar. No panel, revisa a vista previa e aplica a actualización. Se falla a API, mantén os datos vixentes e usa a importación manual. Non desactives CORS nin uses proxies públicos. O token só se usa en memoria e non se garda en HTML, configuración nin copias.

## 7. Gardar, exportar e restaurar

| Ficheiro | Uso |
| --- | --- |
| HTML do panel | Conserva datos e configuración; preme Gardar panel actualizado e verifica a descarga antes de pechar. |
| Configuración JSON | Conserva comerciais, alias, obxectivos e preferencias, non o historial de recensións. |
| JSONL de recensións observadas | Observacións da última captura/actualización; non é copia completa do historial. |
| Copia completa JSON | Historial, procedencia, avisos e configuración; restaurar só no xerador actualizado. |
| Clasificación JPG | Imaxe da clasificación do período/tema; non é copia de datos nin configuración. Pode conter nomes e métricas de comerciais: compartir só con autorización. |

Exportar a configuración aplica primeiro os cambios pendentes. Non substitúe gardar o HTML nin facer unha copia completa JSON para conservar recensións e historial.

Tras aplicar cambios, garda o HTML actualizado. Chrome descarga ficheiros polo diálogo habitual; non se sobrescribe automaticamente. Para substituír o anterior, activa a pregunta de localización de descarga e comproba o nome. Reabre o ficheiro descargado antes de borrar a copia anterior. O navegador non conserva por si só os cambios da sesión.

Para restaurar, abre o xerador actualizado, selecciona Copia JSON do panel en Restaurar copia completa e preme **Restaurar e xerar panel**; confirma o resumo e abre o novo HTML. Non importes a copia como captura JSONL/JSON. Conserva copias privadas e verifica identidade, recontos e configuración.

![Exportación JPG](../images/ranking-export-jpg.webp)

![Restauración de copia completa](../images/generator-restore.webp)

## 8. Solución de problemas e privacidade

- Sen filas no período: escolle Todo o intervalo importado e revisa datas e cobertura.
- Configuración incompatible ou captura rexeitada: comproba tenda, datas, formato, ID e límites. Non forces os datos nin elimines exclusións para aumentar cifras.
- Recensión sen identificar ou atribución errónea: revisa alias/estado e aplica cambios; non confundas posibles apelidos con nomes compostos.
- Erro de API, permisos, cota ou CORS: conserva o ficheiro local, revisa a conta e importa manualmente. Non fagas extraccións de pagamento só para probar.
- Cambios perdidos: abre o HTML gardado correcto ou restaura a copia completa. A configuración soa non recupera as recensións.
- Ligazón individual a Google: só aparece con identificadores compatibles; é un formato non oficial e pode non funcionar. Abrila é unha acción voluntaria en liña.
- En Información, anota versión, revisión e pegada se notificas un problema. Achega só recontos e erros saneados; nunca tokens, Run ID, nomes, enderezos, datos de recensións nin ficheiros de produción.

Os ficheiros permanecen locais agás accións explícitas en liña. Protexe os HTML, JSONL, JSON e JPG descargados: poden conter información persoal. Non subas datos reais a GitHub nin distribúas ficheiros de tendas sen autorización. Consulta a [licenza](../../LICENSE.md), a [procedencia dos nomes](../NAME_CATALOG_SOURCES.md) e a [aceptación Chrome](../SMOKE_TEST.md). O código é source-available, non open source OSI; non supón autorización de uso para calquera empresa.
