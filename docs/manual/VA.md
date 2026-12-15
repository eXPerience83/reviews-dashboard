# Manual d’usuari (valencià) — Tauler de ressenyes de Google

> Versió v0.2.5. Acceptació general de r55 pel titular (#13/#52); r56 sincronitza la versió. Sense revisió lingüística nativa exhaustiva ni validació de totes les instal·lacions de Chrome.

## 1. Inici ràpid

Necessites Google Chrome i el fitxer `generar_dashboard.html` de la compilació autoritzada. No cal instal·lar Node, Python, extensions ni cap servidor. Obre el fitxer directament en Chrome (adreça `file://`). El flux manual i les exportacions funcionen sense connexió. Apify és opcional.

Prova primer amb la [demostració fictícia](../demo/README.md). Descarrega els dos fitxers d’exemple sense modificar-los. Selecciona l’origen JSONL/JSON, importa `reviews.jsonl` i, a Configuració opcional, `config.json`. Tria Valencià a Idioma i prem **Generar el tauler**. Obre l’HTML descarregat i selecciona **Tot l’interval importat**. Hi ha d’haver 5 ressenyes computables, una mitjana de 3,8 i 2 excloses del còmput de la botiga (3 a l’indicador d’exclusions, inclosa la menció múltiple). Les dates de la demostració són fixes.

## 2. Generar un tauler amb els teus fitxers

1. Selecciona un o més fitxers JSONL o JSON compatibles amb Apify. No s’admet CSV.
2. Si hi ha diverses botigues, tria’n una. Cada tauler correspon a una sola botiga.
3. Opcionalment, importa el JSON de configuració de la botiga. Si la identitat no coincidix, canvia de botiga o continua sense configuració. No forces cap coincidència.
4. A Ús de captures, la consolidació és el mode predeterminat; també pots utilitzar l’última captura o una captura completa concreta. Les observacions duplicades per ID es reconcilien. Les anteriors no observades a la més recent poden quedar en auditoria. Els duplicats contradictoris dins d’una captura es bloquegen.
5. Comprova el resum i prem **Generar el tauler**. Guarda i obre `dashboard_tienda_<store_id>.html`.

Les imatges compartides mostren r51 (`f5e0d64634fe24bb`) amb la demostració fictícia en castellà. Consulta la [llicència](../../LICENSE.md); les dades CC BY tenen condicions independents.

![Generador amb fitxers ficticis](../images/generator-files.webp)

Sense configuració s’utilitzen els objectius mensuals de 200 ressenyes per a la botiga i 20 per comercial. La detecció automàtica de noms és orientativa; revisa els comercials i els àlies.

Les importacions noves requereixen el `reviewId` original de cada ressenya. Les files sense ID verificable s’ometen, es notifiquen i no acrediten cobertura completa; una captura sense ID vàlids es rebutja. Les còpies completes antigues conserven els ID locals com a no verificats, sense promocionar-los automàticament.

## 3. Llegir l’informe

El període inicial és Últims 30 dies naturals, inclòs hui. Pots triar el mes actual, mesos de les dades o Tot l’interval importat. Els objectius mensuals no es prorrategen; en l’interval complet no es mostra la comparació amb l’objectiu mensual de la botiga. El rànquing manté l’objectiu mensual i el percentatge de cada comercial; les alertes continuen comparant-ne el recompte amb este objectiu. Les dates absents o no vàlides poden aparèixer a l’interval complet però no en períodes delimitats.

Les dates amb hora i zona s’interpreten en Europe/Madrid per calcular els períodes; les dates civils sense zona es conserven. En comparar el mes en curs amb l’anterior, l’anterior és complet, no el mateix nombre de dies.

- Resum: ressenyes computables, valoració, distribució i objectius del període. Les mètriques globals de Google, si estan disponibles, pertanyen a la captura i no equivalen al càlcul del període.
- Rànquing: exactament un comercial elegible detectat rep crèdit individual; si se’n detecten diversos, compta per a la botiga però no es duplica en el rànquing. Els elegibles amb zero continuen visibles.
- Ressenyes: filtra identificades, sense identificar, mencions múltiples, fora del rànquing i auditoria. Revisa el text abans de corregir. Una coincidència automàtica no demostra identitat ni rendiment individual. Les targetes de ressenyes del període i seguiment obren el filtre corresponent mantenint el període. Les exclusions separen edició, diversos comercials, configuració i altres causes. Les mencions múltiples compten per a la botiga, no per en el rànquing.
- Alertes: ressenyes computables de fins a 3 estrelles i avisos de sessió. Les editades i altres excloses continuen visibles però no computen. Una possible absència no confirma que Google hagi eliminat la ressenya. En consolidar, les files antigues d’auditoria no computen; en actualitzar incrementalment una mera absència no elimina el recompte anterior.
- Comparatives: utilitzen les ressenyes computables disponibles, inclòs l’historial conservat. Si la cobertura és incerta, el resum, el rànquing i el JPG ho indiquen; sense dades anteriors computables no es mostra zero ni diferència. Una captura parcial no demostra una davallada.

![Resum i KPI ficticis](../images/dashboard-summary.webp)

![Rànquing comercial fictici](../images/dashboard-ranking.webp)

## 4. Configuració de comercials

Obre Configuració. Afig un comercial i àlies separats per comes (variants, sobrenoms o formes acordades). Ajusta els objectius de botiga i comercials. Prem **Aplica tots els canvis** abans de comprovar els resultats. A l’explorador de ressenyes, desplega **Corregir la identificació** per assignar un àlies o crear un comercial. Els controls estan plegats inicialment.

- Actiu i en el rànquing: pot rebre crèdit individual i apareix fins i tot a zero.
- Actiu fora del rànquing: identificable, però sense crèdit individual.
- Ignorat: no s’atribuïx a esta identitat ni es recrea automàticament.
- Fusionar dins de: agrupa àlies en una destinació activa, sense duplicar objectius. Ignorar/reactivar un grup conserva la fusió. No fusiones persones diferents només perquè coincidix un nom.

Els noms compostos ambigus necessiten revisió manual; la configuració explícita preval sobre el catàleg. No utilitzes el rànquing com a avaluació laboral definitiva.

Canvia l’idioma o el tema visual a Configuració i aplica els canvis. Hi ha deu idiomes d’interfície experimentals, inclosos Valencià, Català, Euskara i Galego. L’idioma no altera la ressenya original ni les dades. Si Chrome no admet el format regional de dates i nombres, s’utilitza el format de castellà d’Espanya; la interfície i la preferència es mantenen. L’analítica conserva Europe/Madrid. Cinc temes afecten HTML i JPG, no els càlculs: blau (predeterminat), groc, verd, taronja càlid i violeta.

![Configuració de comercials, idioma i tema](../images/dashboard-config.webp)

## 5. Actualitzar i ampliar l’historial

A **Actualitzar dades**, utilitza **Importar JSON/JSONL** per a una captura nova de la mateixa botiga. Revisa la previsualització i prem **Aplica l’actualització** o Descartar. L’informe no canvia fins a confirmar. L’actualització per ID conserva observacions anteriors no rebudes i exclusions canòniques; no pressuposes cobertura total.

Per a fitxers anteriors, utilitza **Ampliar l’historial (diversos JSON/JSONL)**. El lot es valida i aplica conjuntament. Una observació antiga no substituïx una de més recent ni canvia les mètriques globals de l’última captura. Dates i identitats han de ser fiables. Els ID locals ambigus, els conflictes d’identitat o els duplicats contradictoris poden fer rebutjar el lot per protegir els KPI. No edites els ID per forçar la importació.

![Actualització incremental](../images/dashboard-update.webp)

## 6. Apify opcional (en línia)

Utilitza el teu compte, un token personal i només botigues/dades per a les quals tingues autorització i drets de tractament. Revisa els termes de Google i Apify. No compartisques tokens ni dades personals. Consulta la [documentació oficial d’Apify](https://docs.apify.com/integrations/api) per gestionar el token.

Al generador, trien Apify com a origen i introduïx l’enllaç de Google Maps o el Place ID. Al tauler la destinació està vinculada a la botiga i no és editable. Els paràmetres inicials són 90 dies naturals, màxim 600 ressenyes i límit sol·licitat de 0,75 USD; ajusta’ls segons la necessitat. S’admeten 1–365 dies, 1–5000 ressenyes i 0,01–10 USD. L’idioma d’adquisició no és el d’interfície: el proveïdor actual sol·licita `es`, sense inferir l’idioma real del text.

Abans de prémer **Obtindre ressenyes**, verifica preus vigents, compte, destinació, interval, màxim i límit en USD i marca el consentiment. Hi pot haver càrrecs amb poques ressenyes o cap; el cost final és l’informat pel servei o desconegut. No garanteix cost exacte ni cobertura. Si la comprovació prèvia no verifica les condicions, no forces l’extracció.

Seguix el progrés. Si falla la connexió després d’iniciar, no repetisques el POST: verifica l’execució al teu compte. Amb un Run ID anterior i el token corresponent, **Recuperar resultats** descarrega els resultats sense iniciar una altra extracció. La cancel·lació es limita a execucions iniciades/controlades per la sessió; tancar la pestanya no cancel·la l’execució remota. Gestiona les altres execucions en Apify.

Al generador, **Confirma la botiga i utilitza les ressenyes** abans de generar. Al tauler, revisa la previsualització i aplica l’actualització. Si falla l’API, conserva les dades vigents i importa manualment. No desactives CORS ni utilitzes servidors intermediaris públics. El token només s’utilitza en memòria i no es desa en HTML, configuració ni còpies.

## 7. Guardar, exportar i restaurar

| Fitxer | Ús |
| --- | --- |
| HTML del tauler | Conserva dades i configuració; prem Guardar el tauler actualitzat i verifica la descàrrega abans de tancar. |
| Configuració JSON | Conserva comercials, àlies, objectius i preferències, no l’historial de ressenyes. |
| JSONL de ressenyes observades | Observacions de l’última captura/actualització; no és una còpia completa de l’historial. |
| Còpia completa JSON | Historial, procedència, avisos i configuració; restaura-la només al generador actualitzat. |
| Rànquing JPG | Imatge del rànquing del període/tema; no és una còpia de dades ni configuració. Pot contindre noms i mètriques de comercials: compartix-la només amb autorització. |

Exportar la configuració aplica primer els canvis pendents. No substituïx guardar l’HTML ni fer una còpia completa JSON per conservar l’historial.

Després d’aplicar canvis, desa l’HTML actualitzat. Chrome descarrega fitxers pel diàleg habitual; no sobreescriu automàticament. Per reemplaçar l’anterior, activa la pregunta d’ubicació de descàrrega i comprova el nom. Reobre el fitxer descarregat abans d’esborrar la còpia anterior. El navegador no conserva per si sol els canvis de sessió.

Per restaurar, obre el generador actualitzat, selecciona Còpia JSON del tauler a Restaurar còpia completa i prem **Restaurar i generar el tauler**; confirma el resum i obre l’HTML nou. No importes la còpia com a captura JSONL/JSON. Conserva còpies privades i verifica identitat, recomptes i configuració.

![Exportació JPG](../images/ranking-export-jpg.webp)

![Restauració de còpia completa](../images/generator-restore.webp)

## 8. Resolució de problemes i privacitat

- Sense files en el període: tria Tot l’interval importat i revisa dates i cobertura.
- Configuració incompatible o captura rebutjada: comprova botiga, dates, format, ID i límits. No forces les dades ni eliminis exclusions per pujar xifres.
- Ressenya sense identificar o atribució errònia: revisa àlies/estat i aplica canvis; no confongues cognoms possibles amb noms compostos.
- Error d’API, permisos, quota o CORS: conserva el fitxer local, revisa el compte i importa manualment. No faces extraccions de pagament només per provar.
- Canvis perduts: obre l’HTML guardat correcte o restaura la còpia completa. La configuració sola no recupera les ressenyes.
- Enllaç individual a Google: només apareix amb identificadors compatibles; el format no és oficial i pot no funcionar. Obrir-lo és una acció voluntària en línia.
- A Informació, anota versió, revisió i empremta en notificar un problema. Adjunta només recomptes i errors sanejats; mai tokens, Run ID, noms, adreces, dades de ressenyes ni fitxers de producció.

Els fitxers romanen locals llevat d’accions explícites en línia. Protegix els HTML, JSONL, JSON i JPG descarregats: poden contindre informació personal. No puges dades reals a GitHub ni distribuïsques fitxers de botigues sense autorització. Consulta la [llicència](../../LICENSE.md), la [procedència dels noms](../NAME_CATALOG_SOURCES.md) i l’[acceptació Chrome](../SMOKE_TEST.md). El codi és source-available, no open source OSI; no implica autorització d’ús per a qualsevol empresa.
