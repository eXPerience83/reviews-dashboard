# Erabiltzailearen eskuliburua — Google-ko iritzien panela

> v0.2.5 bertsioa. Titularrak r55 oro har onartu du (#13/#52); r56k bertsioa sinkronizatzen du. Ez da jatorrizko hiztunen berrikuspen osoa egin, ezta Chrome-ren instalazio guztien baliozkotzea ere.

## 1. Hasiera azkarra

Google Chrome eta baimendutako konpilazioaren `generar_dashboard.html` fitxategia behar dituzu. Ez duzu Node, Python, luzapenik edo zerbitzaririk instalatu behar. Ireki fitxategia zuzenean Chrome-n (`file://` helbidea). Eskuzko fluxua eta esportazioak konexiorik gabe dabiltza. Apify aukerakoa da.

Probatu lehenik [fikziozko demoa](../demo/README.md). Deskargatu bi adibide-fitxategiak aldatu gabe. Hautatu JSONL/JSON jatorri gisa, inportatu `reviews.jsonl` eta, Aukerako konfigurazioan, `config.json`. Aukeratu Euskara Hizkuntza atalean eta sakatu **Sortu panela**. Ireki deskargatutako HTMLa eta hautatu **Inportatutako tarte osoa**. 5 iritzi zenbagarri, 3,8ko batezbestekoa eta dendaren zenbaketatik baztertutako 2 iritzi ikusi behar dituzu (3 bazterketen KPIan, hainbat saltzaileren aipamena barne). Demoaren datak finkoak dira.

## 2. Panela zure fitxategiekin sortzea

1. Hautatu Apify-rekin bateragarriak diren JSONL edo JSON fitxategi bat edo gehiago. CSV ez da onartzen.
2. Hainbat denda badaude, aukeratu bat. Panel bakoitza denda bakar bati dagokio.
3. Aukeran, inportatu denda horren konfigurazioaren JSONa. Identitatea bat ez badator, aldatu denda edo jarraitu konfiguraziorik gabe. Ez behartu bat-etortzerik.
4. Kapturen erabileran, bateratzea da lehenetsitako modua; azken kaptura edo kaptura oso jakin bat ere erabil dezakezu. IDaren arabera bikoiztutako behaketak bateratzen dira. Azken kapturan behatu gabeko aurreko erregistroak auditoretzan gera daitezke. Kaptura bereko bikoiztu kontraesankorrak blokeatzen dira.
5. Egiaztatu laburpena eta sakatu **Sortu panela**. Gorde eta ireki `dashboard_tienda_<store_id>.html`.

Partekatutako irudiek r51 (`f5e0d64634fe24bb`) erakusten dute, gaztelaniazko fikziozko demoarekin. Kontsultatu [lizentzia](../../LICENSE.md); CC BY datuek baldintza independenteak dituzte.

![Sortzailea fikziozko fitxategiekin](../images/generator-files.webp)

Konfiguraziorik gabe, hileko helburuak 200 iritzi dira dendarako eta 20 saltzaile bakoitzeko. Izenen detekzio automatikoa orientagarria da: berrikusi beti saltzaileak eta aliasak.

Inportazio berriek iritzi bakoitzaren jatorrizko `reviewId`a behar dute. ID egiaztagarririk gabeko errenkadak baztertu eta jakinarazten dira, eta ez dute estaldura osoa egiaztatzen. Baliozko IDrik gabeko kapturak baztertzen dira. Kopia oso zaharretan tokiko IDak egiaztatu gabe gordetzen dira, automatikoki sustatu gabe.

## 3. Txostena irakurtzea

Hasierako aldia Azken 30 egun naturalak da, gaur barne. Uneko hilabetea, datuen hilabeteak edo Inportatutako tarte osoa hauta ditzakezu. Hileko helburuak ez dira hainbanatzen; tarte osoan ez da dendaren hileko helburuarekiko konparazioa erakusten. Sailkapenak saltzaile bakoitzaren hileko helburua eta ehunekoa erakusten jarraitzen du; alertek saltzaile bakoitzaren iritzi kopurua helburu horrekin alderatzen jarraitzen dute. Argitalpen-data falta duten edo baliogabea duten iritziak tarte osoan ager daitezke, baina ez dataren arabera mugatutako aldietan.

Ordua eta ordu-eremua duten datak Europe/Madrid eremuan interpretatzen dira aldiak kalkulatzeko; ordu-eremurik gabeko data zibilak gordetzen dira. Uneko hilabetea aurrekoarekin alderatzean, aurrekoa hilabete osoa da, ez egun kopuru bera.

- Laburpena: aldiko iritzi zenbagarriak, puntuazioa, banaketa eta helburuak. Google-ren metrika orokorrak, eskuragarri badaude, kapturari dagozkio eta ez dira aldiko kalkuluaren baliokideak.
- Sailkapena: hautagarria den saltzaile bakarra detektatzen bada, banakako kreditua jasotzen du. Hainbat detektatzen badira, dendarako zenbatzen da, baina ez da sailkapenean bikoizten. Zero iritzi dituzten saltzaile hautagarriak ikusgai daude.
- Iritziak: iragazi identifikatuak, identifikatu gabeak, aipamen anitzak, sailkapenetik kanpokoak eta auditoretzakoak. Berrikusi testua esleipena zuzendu aurretik. Bat-etortze automatikoak ez du identitatea edo banakako jarduna frogatzen. Aldiko eta jarraipeneko iritzi-txartelek dagokien iragazkia irekitzen dute, aldia mantenduz. Bazterketek edizioa, hainbat saltzaile, konfigurazioa eta beste arrazoiak bereizten dituzte. Aipamen anitzak dendarako zenbatzen dira, ez sailkapenerako.
- Alertak: gehienez 3 izarreko iritzi zenbagarriak eta saioko oharrak. Editatutakoak eta bestelako baztertutakoak ikusgai daude baina ez dira zenbatzen. Falta posible batek ez du baieztatzen Google-k iritzia ezabatu duenik. Kapturak bateratzean, auditoretzako errenkada zaharrak ez dira zenbatzen; eguneratze inkrementaletan, falta hutsak ez du aurreko zenbaketa automatikoki kentzen.
- Konparazioak: eskuragarri dauden iritzi zenbagarriekin kalkulatzen dira, gordetako historia barne. Estaldura zalantzazkoa bada, laburpenak, sailkapenak eta JPGak adierazten dute; aurreko datu zenbagarririk gabe ez da zerorik edo alderik erakusten. Kaptura partzialak ez du beherakada bat frogatzen.

![Fikziozko laburpena eta KPIak](../images/dashboard-summary.webp)

![Fikziozko saltzaileen sailkapena](../images/dashboard-ranking.webp)

## 4. Saltzaileen konfigurazioa

Ireki Konfigurazioa. Gehitu saltzaile bat eta komaz bereizitako aliasak (aldaerak, ezizenak edo adostutako formak). Doitu dendaren eta saltzaileen helburuak. Sakatu **Aplikatu aldaketa guztiak** emaitzak egiaztatu aurretik. Iritzien arakatzailean, zabaldu **Identifikazioa zuzendu** alias bat esleitzeko edo saltzaile bat sortzeko. Kontrolak hasieran tolestuta daude.

- Aktibo eta sailkapenean: banakako kreditua jaso dezake eta zeroan ere agertzen da.
- Aktibo, sailkapenetik kanpo: identifikagarria da, baina ez du banakako krediturik jasotzen.
- Baztertua: identitate horri ez zaio esleitzen eta ez da automatikoki berriz sortzen.
- Honen barruan bateratu: aliasak helburu aktibo batean biltzen ditu, helburuak bikoiztu gabe. Talde bat baztertzeak/berraktibatzeak bateratzea mantentzen du. Ez bateratu pertsona desberdinak izena bat datorrelako soilik.

Izen konposatu anbiguoek eskuzko berrikuspena behar dute; konfigurazio esplizituak katalogoaren gainetik du lehentasuna. Ez erabili sailkapena lan-ebaluazio behin betiko gisa.

Konfigurazioan hizkuntza eta gai bisuala alda ditzakezu; aplikatu aldaketak. Interfazearen hamar hizkuntza esperimental daude, Valencià, Català, Euskara eta Galego barne. Ez dute iritziaren jatorrizko hizkuntza edo datuak aldatzen. Chrome-k daten eta zenbakien eskualdeko formatua onartzen ez badu, Espainiako gaztelaniazko formatua erabiltzen da; interfazeak eta lehentasunak jatorrizko hizkuntza mantentzen dute. Analisiak Europe/Madrid eremua gordetzen du. Bost gaiek HTMLari eta JPGari eragiten diete, ez kalkuluei: urdina (lehenetsia), horia, berdea, laranja beroa eta morea.

![Saltzaileen konfigurazioa, hizkuntza eta gaia](../images/dashboard-config.webp)

## 5. Eguneratu eta historia zabaldu

**Eguneratu datuak** atalean, erabili **Inportatu JSON/JSONL** denda bereko kaptura berri baterako. Berrikusi aurrebista eta sakatu **Aplikatu eguneratzea** edo Baztertu. Txostena ez da baieztatu arte aldatzen. IDaren araberako eguneratzeak aurretik gordetako baina jaso gabeko behaketak eta bazterketa kanonikoak mantentzen ditu; ez suposatu estaldura osoa.

Aurreko fitxategietarako, erabili **Zabaldu historia (hainbat JSON/JSONL)**. Sorta batera baliozkotu eta aplikatzen da. Behaketa zahar batek ez du berriagoa ordezten, eta ez ditu azken kapturaren metrika orokorrak aldatzen. Datek eta identitateek fidagarriak izan behar dute. Tokiko ID anbiguoak, identitate-gatazkak edo bikoiztu kontraesankorrak badaude, sorta baztertu daiteke KPIak babesteko. Ez editatu IDak inportazioa behartzeko.

![Datuen eguneratze inkrementala](../images/dashboard-update.webp)

## 6. Aukerako Apify (linean)

Erabili zure kontua, token pertsonala eta baimena zein tratamendu-eskubideak dituzun dendak/datuak soilik. Berrikusi Google-ren eta Apify-ren baldintzak. Ez partekatu tokenik edo datu pertsonalik. Kontsultatu [Apify-ren dokumentazio ofiziala](https://docs.apify.com/integrations/api) tokena kudeatzeko.

Sortzailean hautatu Apify jatorri gisa, eta sartu Google Maps-eko esteka edo Place IDa. Panelean helburua dendari lotuta dago eta ezin da editatu. Hasierako parametroak 90 egun natural, gehienez 600 iritzi eta eskatutako 0,75 USDko muga dira; doitu beharren arabera. 1–365 egun, 1–5000 iritzi eta 0,01–10 USD onartzen dira. Eskuratze-hizkuntza ez da interfazearen hizkuntzaren baliokidea: egungo hornitzaileak `es` eskatzen du, testuen benetako hizkuntza ondorioztatu gabe.

**Eskuratu iritziak** sakatu aurretik, egiaztatu indarreko prezioak, kontua, helburua, denbora-tartea, gehieneko kopurua eta USDtan eskatutako muga, eta markatu baimena. Iritzi gutxi edo bat ere ez egonda ere kostuak egon daitezke; azken kostua zerbitzuak emandakoa edo ezezaguna izango da. Ez da kostu zehatzaren edo estalduraren bermea. Aurretiazko egiaztapenak baldintzak baieztatzen ez baditu, ez behartu erauzketa.

Jarraitu aurrerapena. Abiarazi ondoren konexioak huts egiten badu, ez errepikatu POSTa: egiaztatu exekuzioa zure kontuan. Aurreko Run ID batekin eta dagokion tokenarekin, **Berreskuratu emaitzak** aukerak exekuzio horren emaitzak deskargatzen ditu beste bat hasi gabe. Bertan behera uztea saioak hasitako/kontrolatutako exekuzioetara mugatuta dago; fitxa ixteak ez du urruneko exekuzioa bertan behera uzten. Kudeatu gainerako exekuzioak Apify-n.

Sortzailean, sakatu **Denda baieztatu eta iritziak erabili** panela sortu aurretik. Panelean, berrikusi aurrebista eta aplikatu eguneratzea. APIak huts egiten badu, mantendu uneko datuak eta erabili eskuzko inportazioa. Ez desgaitu CORS eta ez erabili proxy publikorik. Tokena memorian soilik erabiltzen da; ez da HTMLan, konfigurazioan edo kopietan gordetzen.

## 7. Gorde, esportatu eta leheneratu

| Fitxategia | Erabilera |
| --- | --- |
| Panelaren HTMLa | Datuak eta konfigurazioa gordetzen ditu; sakatu Gorde eguneratutako panela eta egiaztatu deskarga itxi aurretik. |
| JSON konfigurazioa | Saltzaileak, aliasak, helburuak eta lehentasunak gordetzen ditu; ez du iritzien historiarik. |
| Behatutako iritzien JSONL | Azken kaptura/eguneratzearen behaketak; ez da historiaren kopia osoa. |
| JSON kopia osoa | Historia, jatorria, oharrak eta konfigurazioa; leheneratu soilik sortzaile eguneratuan. |
| JPG sailkapena | Aldiaren/gaiaren sailkapen-irudia; ez da datuen edo konfigurazioaren kopia. Saltzaileen izenak eta metrikak izan ditzake: baimenarekin soilik partekatu. |

Konfigurazioa esportatzeak zain dauden konfigurazio-aldaketak aurrez aplikatzen ditu. Ez du ordezten HTML eguneratua gordetzea edo JSON kopia osoa egitea iritziak eta historia mantentzeko.

Aldaketak aplikatu ondoren, gorde HTML eguneratua. Chrome-k ohiko elkarrizketa-koadroaren bidez deskargatzen ditu fitxategiak; ez ditu automatikoki gainidazten. Aurrekoa ordezteko, aktibatu deskargaren kokalekua galdetzeko aukera eta egiaztatu izena. Ireki berriro deskargatutako fitxategia aurreko kopia ezabatu aurretik. Nabigatzaileak ez ditu berez saioko aldaketak gordetzen.

Leheneratzeko, ireki sortzaile eguneratua, hautatu Panelaren JSON kopia Leheneratu kopia osoa atalean, eta sakatu **Leheneratu eta sortu panela**; baieztatu laburpena eta ireki HTML berria. Ez inportatu kopia JSONL/JSON kaptura gisa. Gorde kopia pribatuak eta egiaztatu identitatea, zenbaketak eta konfigurazioa.

![JPG esportazioa](../images/ranking-export-jpg.webp)

![Kopia osoa leheneratzea](../images/generator-restore.webp)

## 8. Arazoak konpontzea eta pribatutasuna

- Aldian errenkadarik ez: hautatu Inportatutako tarte osoa eta berrikusi datak eta estaldura.
- Konfigurazio bateraezina edo kaptura baztertua: egiaztatu denda, datak, formatua, IDak eta mugak. Ez behartu datuak edo kendu bazterketak kopuruak igotzeko.
- Iritzi identifikatu gabea edo esleipen okerra: berrikusi aliasak/egoera eta aplikatu aldaketak; ez nahastu abizen posibleak izen konposatuekin.
- APIaren, baimenen, kuotaren edo CORSen errorea: gorde tokiko fitxategia, berrikusi kontua eta inportatu eskuz. Ez egin ordainpeko erauzketarik probatzeko soilik.
- Aldaketak galduta: ireki gordetako HTML zuzena edo leheneratu kopia osoa. Konfigurazioak bakarrik ez ditu iritziak berreskuratzen.
- Google-rako banakako esteka: identifikatzaile bateragarriak badaude soilik agertzen da; formatua ez da ofiziala eta baliteke ez funtzionatzea. Irekitzea borondatezko lineako ekintza da.
- Informazioa atalean, idatzi bertsioa, berrikuspena eta aztarna arazo bat jakinaraztean. Erantsi zenbaketak eta datu sentikorrik gabeko erroreak soilik; inoiz ez tokenak, Run IDak, izenak, helbideak, iritzien datuak edo produkzioko fitxategiak.

Fitxategiak lokalean mantentzen dira, berariazko lineako ekintzetan izan ezik. Babestu deskargatutako HTML, JSONL, JSON eta JPG fitxategiak: informazio pertsonala izan dezakete. Ez igo benetako datuak GitHub-era eta ez banatu denden fitxategiak baimenik gabe. Kontsultatu [lizentzia](../../LICENSE.md), [izenen jatorria](../NAME_CATALOG_SOURCES.md) eta [Chrome-ren onarpena](../SMOKE_TEST.md). Kodea source-available da, ez OSI open source; ez du edozein enpresarentzako erabilera-baimenik ematen.
