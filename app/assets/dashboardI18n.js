(function exposeDashboardI18n(root, factory) {
  const i18n = factory(root?.ConfigCodec);
  if (typeof module === "object" && module.exports) {
    module.exports = factory(require("./configCodec.js"));
  }
  if (root) {
    root.DashboardI18n = i18n;
  }
})(
  typeof globalThis === "object" ? globalThis : this,
  function createDashboardI18n(ConfigCodec) {
    // Existing translations keep their fixed columns independently of the
    // enabled locales. New languages use keyed dictionaries instead.
    const BASE_LOCALES = Object.freeze(["es-ES", "en", "fr-FR", "de-DE"]);
    const CATALAN_MESSAGES = Object.freeze({
      "release.servicesHeading": "Serveis externs",
      "release.apifyNotice":
        "Apify i l’actor Compass Google Maps Reviews Scraper, mantingut per Apify, són serveis externs opcionals per a ús empresarial. Utilitza el teu compte i testimoni d’accés. El codi de l’actor no es distribueix amb aquest programari; les seues condicions i els drets de tercers són independents de PolyForm.",
      "release.googleNotice":
        "Google Maps és la font de les ressenyes. Aquesta aplicació és independent i no està afiliada ni avalada per Google. Els seus termes restringeixen la descàrrega massiva directa o mitjançant tercers. Utilitzar Apify no atorga per si sol drets d’extracció ni reutilització.",
      "release.privacyHeading": "Privadesa",
      "release.privacyNotice":
        "El tractament és local excepte en l’adquisició externa sol·licitada expressament. No es conserven el testimoni d’Apify ni els camps de nom i perfil de l’autor de la ressenya; l’adquisició sol·licita personalData=false. El text, els identificadors i les estadístiques de comercials poden contindre informació personal. Protegeix els fitxers exportats.",
      "release.changelogLink": "Historial complet de canvis",
      "release.change.about":
        "Peu de pàgina compacte i secció Quant a amb llicències, serveis externs, privadesa i novetats de la versió.",
      "release.softwareHeading": "Llicència del programari",
      "release.dataHeading": "Fonts de dades i atribucions",
      "release.change.footerOrganization":
        "Organització de les llicències i atribucions als peus de pàgina del generador i del tauler.",
      "release.change.regionalLocales":
        "Interfície en valencià, català, basc i gallec, amb paritat de catàleg.",
      "identity.omitted":
        "S’han omès {count} files sense identificador original verificable. No es comptabilitzen; cobertura no verificada.",
      "identity.legacy":
        "Es conserven {count} ressenyes antigues amb identitat no verificada. No es fusionen automàticament amb identificadors nous.",
      "error.captureNoOriginalIds":
        "La captura no conté ressenyes amb identificador original; no s’apliquen canvis.",
      "release.change.originalReviewIds":
        "Identificadors originals obligatoris per a ressenyes noves; conservació de còpies antigues amb identitat no verificada.",
      "release.change.commercialOccurrences":
        "Coincidència dels àlies configurats amb els seus separadors i atribució conservadora en llistes i traduccions.",
      "release.change.explicitServiceAttribution":
        "Detecció automàtica d’atribucions explícites a la persona que ha prestat l’atenció.",
      "release.change.observedComparison":
        "Comparatives de dades disponibles després d’una actualització parcial, sense amagar la incertesa de cobertura.",
      "release.change.noncommercialLicense":
        "Llicència del programari PolyForm Noncommercial 1.0.0; es conserven les llicències de dades independents.",
      "release.change.cspHashes":
        "Política CSP amb resums criptogràfics SHA-256 per als scripts i bloqueig dels gestors en línia en tots dos HTML autònoms.",
      "release.change.madridCalendar":
        "Dates analítiques en Europe/Madrid i avís en comparar un mes en curs amb l’anterior complet.",
      "release.change.nameFallbackAudit":
        "Detecció automàtica de comercials més precisa davant d’homògrafs, marques i expressions comunes.",
      "release.change.accessibleCorrections":
        "Controls de correcció plegables, camps identificats i conservació del focus en editar ressenyes i comercials.",
      "release.change.uiPolish":
        "Indicadors ordenats per resultats, atribució i context de Google; millores de llegibilitat i navegació sense canvis de càlcul.",
      "release.change.internalCleanup":
        "Neteja de rutes internes heretades i validacions compartides d’identificadors i dates, sense canvis de comportament.",
      "release.change.catalogVerification":
        "Procedència de l’INE i Berlín verificada de nou; data de publicació de l’INE a l’atribució.",
      "release.change.internationalNames":
        "Pilot de noms internacionals amb context explícit i procedència separada.",
      "release.berlinNamesCredit":
        "Dades de noms de Berlín, 2023; selecció i normalització (60 candidats, 41 de nous habilitats al pilot)",
      "release.change.multilingualContext":
        "Contextos comercials en sis idiomes amb catàleg acreditat i textos separats.",
      "release.change.editedMetadata":
        "Metadades d’edició de ressenyes en sis idiomes; es conserven les dates i els textos originals.",
      "release.change.nameMinimization":
        "Minimització dels noms complets inferits; es conserven els àlies configurats.",
      "error.dashboardBytes": "L’historial del tauler supera els 64 MiB.",
      "error.dashboardSources": "L’historial supera les 1024 fonts.",
      "error.dashboardReferences":
        "L’historial supera les 250000 referències a captures.",
      "error.configPeople": "La configuració supera els 1000 comercials.",
      "error.configAliases": "La configuració supera els 10000 àlies.",
      "error.configDepth":
        "La configuració supera els 32 nivells de profunditat.",
      "error.configNodes": "La configuració supera els 100000 elements.",
      "release.change.historyLimits":
        "Límits acumulats de l’historial i de l’estructura de configuració.",
      "error.apiResponseLimit": "Una resposta d’Apify supera els 8 MiB.",
      "error.apiDatasetBytes": "El conjunt de dades d’Apify supera els 24 MiB.",
      "error.apiJsonlBytes": "El JSONL d’Apify supera els 32 MiB.",
      "release.change.apiLimits":
        "Lectura limitada de respostes i mida acumulada d’Apify.",
      "error.limitReviewFile": "La captura supera els 32 MiB.",
      "error.limitReviewBatch": "La selecció de captures supera els 64 MiB.",
      "error.limitReviewFiles":
        "La selecció supera els 128 fitxers de ressenyes.",
      "error.limitReviewRows":
        "La selecció supera les 50000 files de ressenyes.",
      "error.limitConfig": "La configuració supera els 2 MiB.",
      "error.limitBackup": "La còpia completa supera els 96 MiB.",
      "release.change.localLimits":
        "Límits de mida i files en importacions locals i restauració.",
      "release.change.ptIt":
        "Interfície en portuguès de Portugal i italià, amb paritat de catàleg.",
      "release.change.catalogReady":
        "Catàleg extensible preparat per a idiomes nous, amb control de paritat.",
      "release.usage": "Versió estable",
      "release.candidate": "Candidat {version}",
      "release.unassembled": "Sense assemblar (desenvolupament)",
      "release.build": "{build} · {channel} · compilació {fingerprint}",
      "release.namesCredit":
        "Dades de noms: INE, censos anuals de població, 01/01/2025 (publicat el 23/04/2026); selecció i normalització (113 noms)",
      "gen.pageTitle": "Generador de taulers de ressenyes",
      "jpg.downloadError": "No s’ha pogut generar el JPG.",
      "release.change.metadata":
        "Metadades de versió, atribució i avisos JPG traduïts.",
      "release.change.validation":
        "Errors parametritzats de configuració i importació traduïts.",
      "release.change.diagnostics":
        "Diagnòstics coneguts d’adquisició, captures i còpies traduïts.",
      "release.change.generator":
        "Selecció, resum, descàrregues i restauració del generador traduïts.",
      "release.change.apiRedraw":
        "Missatges d’Apify actualitzats en canviar l’idioma en tots dos HTML.",
      "release.change.generatorApi":
        "Missatges i resultats d’Apify del generador traduïts.",
      "release.change.dashboardApi":
        "Missatges d’adquisició d’Apify del tauler traduïts.",
      "release.change.preview":
        "Previsualitzacions, confirmacions i exportacions del tauler traduïdes.",
      "release.change.capture":
        "Indicadors de captura i recomptes traduïts en canviar l’idioma.",
      "release.change.catalog":
        "Procedència del catàleg de noms documentada; cobertura preservada.",
      "release.change.license":
        "Històric: la llicència PolyForm Small Business 1.0.0 es va utilitzar en una revisió anterior; aquesta versió utilitza PolyForm Noncommercial 1.0.0.",
      "release.change.blue":
        "Tema blau neutre per defecte en taulers nous; es conserven les preferències compatibles.",
      "release.change.config":
        "Missatges de configuració, assignació de comercials i desament traduïts.",
      "release.change.comparison":
        "Comparatives, dates visibles i diagnòstics coneguts traduïts sense alterar l’analítica.",
      "release.change.tables":
        "Taules de ressenyes i configuració, alertes i avisos de cobertura traduïts.",
      "release.change.ranking":
        "Rànquing HTML i JPG traduït a quatre idiomes (fase experimental).",
      "release.change.firstLocale":
        "Primera fase d’idiomes fora de línia: selectors, catàleg, textos estàtics i KPI (experimental).",
      "release.change.themes":
        "Cinc temes visuals reutilitzables per al tauler i el rànquing JPG.",
      "release.change.identity":
        "Protecció davant d’identitats de ressenya dubtoses i captures contradictòries.",
      "release.change.version":
        "Informació de versió i compilació integrada al tauler.",
      "release.change.links":
        "Enllaços individuals a Google i diagnòstic de possibles absències.",
      "release.change.incremental":
        "Actualització incremental per ID sense perdre les ressenyes anteriors.",
      "release.change.history":
        "Importació múltiple d’historials i còpia completa JSON restaurable.",
      "release.change.merge":
        "Grups de comercials fusionats: ignorar i reactivar conservant els àlies.",
      "release.change.apify":
        "Actualització autoritzada amb Apify, recuperació de captures i desament en HTML autònom.",
      "validation.object": "ha de ser un objecte",
      "validation.text": "ha de ser un text no buit",
      "validation.nonNegative": "ha de ser un enter major o igual que zero",
      "validation.textList": "ha de ser una llista de textos",
      "validation.bool": "ha de ser true o false",
      "validation.ignoredOnly": "només es permet en comercials ignorats",
      "validation.notIgnored": "no es permet en comercials ignorats",
      "validation.selfMerge": "no pot apuntar al mateix comercial",
      "validation.mergeCycle": "s’ha detectat un cicle de fusions",
      "validation.mergeMissing": "el comercial de destinació no existeix",
      "validation.mergeChain":
        "el comercial de destinació no pot estar fusionat",
      "validation.acquisition": "període, màxim o pressupost no vàlid",
      "validation.list": "ha de ser una llista",
      "validation.status": "estat no vàlid: {value}",
      "validation.duplicate": "ID duplicat: {value}",
      "validation.expected": "ha de ser {value}",
      "validation.json": "JSON no vàlid: {detail}",
      "importError.json": "JSON no vàlid ({detail})",
      "importError.jsonl": "JSONL no vàlid a la línia {line} ({detail})",
      "importError.objectList": "s’esperava un objecte o una llista JSON",
      "importError.backup":
        "restaura aquesta còpia des del generador, no com una captura",
      "importError.empty": "el fitxer és buit",
      "importError.format": "format no compatible ({value})",
      "importError.noReviews": "el fitxer no conté ressenyes",
      "importError.rowObject": "{location} ha de ser un objecte",
      "importError.rowIdentity":
        "{location} no conté placeId, cid, store.id ni title + address per identificar la botiga",
      "importError.identity": "identitat de botiga contradictòria",
      "importError.acquisition": "metadades d’adquisició no vàlides",
      "importError.date": "data de captura no vàlida",
      "importError.dates": "dates de captura incompatibles",
      "importError.acquisitionConflict": "metadades d’adquisició incompatibles",
      "importError.line": "línia {number}",
      "importError.item": "element {number}",
      "importError.review": "ressenya {number}",
      "importError.object": "objecte {number}",
      "error.configUnavailable": "ConfigCodec no està disponible",
      "error.configStoreMismatch":
        "La configuració carregada sembla d’una altra botiga. Tria la configuració corresponent a aquest tauler.",
      "error.configMissing": "El tauler no conté botiga i configuració",
      "error.fileStoreId": "store.id no és vàlid per al nom del fitxer",
      "error.aliasEmpty": "L’àlies no pot estar buit",
      "error.aliasInactive": "L’àlies només es pot afegir a un comercial actiu",
      "error.nameId": "El nom no permet crear un identificador vàlid",
      "error.nameEmpty": "El nom del comercial no pot estar buit",
      "error.ignoreInactive": "Només es pot ignorar un comercial actiu",
      "error.reactivateMerged":
        "Només es pot reactivar un comercial ignorat no fusionat",
      "error.selfMerge": "Un comercial no es pot fusionar amb si mateix",
      "error.sourceInactive": "El comercial d’origen ha d’estar actiu",
      "error.targetInactive": "El comercial de destinació ha d’estar actiu",
      "error.rankingCanvas": "Chrome no ha pogut crear el llenç del rànquing",
      "error.mapsTarget":
        "Introdueix un URL de Google Maps o un Place ID vàlid.",
      "error.mapsLink":
        "Utilitza un enllaç de Compartir, una fitxa de Google Maps o un Place ID.",
      "error.apiOptions":
        "Revisa el període, el màxim de ressenyes i el pressupost en USD.",
      "error.apiPricing": "Model de preus d’Apify no verificable; no s’inicia.",
      "error.apiMinimum": "Pressupost inferior al mínim d’Apify.",
      "error.apiIdentifier":
        "Identificador no vàlid. Consulta Apify abans de repetir-ho.",
      "error.apiPending": "Recupera primer l’execució pendent.",
      "error.apiRunIdentity": "No s’ha verificat la identitat de l’execució.",
      "error.apiRow": "Fila no vàlida.",
      "error.apiField": "Camp de ressenya no vàlid.",
      "error.apiToken": "Introdueix el teu token personal d’Apify.",
      "error.apiNetwork":
        "Error de xarxa o de resposta d’Apify. Consulta la consola abans de repetir-ho.",
      "error.apiAccount": "L’execució no pertany al compte del token.",
      "error.apiRemoteCancel":
        "Cancel·la les execucions recuperades des d’Apify.",
      "error.apiBudget":
        "Límit no confirmat. Revisa l’estat i el cost a Apify.",
      "error.apiAttempted":
        "Ja s’ha intentat iniciar una execució. Recupera’n el Run ID.",
      "error.apiActor": "Actor no verificat.",
      "error.apiDataset":
        "Conjunt de dades buit, no verificable o superior al màxim.",
      "error.apiBusy": "Ja hi ha una operació en curs.",
      "error.apiOriginalAccount":
        "Utilitza el compte original de l’execució pendent.",
      "error.apiTimeout":
        "Execució no reeixida o temps de seguiment esgotat. Conserva el Run ID.",
      "error.apiFailed": "Execució no reeixida.",
      "error.apiPartialPage":
        "Pàgina incompleta; no s’importen dades parcials.",
      "error.apiChangedDataset":
        "El conjunt de dades ha canviat durant la descàrrega.",
      "error.apiStoreIdentity": "Identitat de botiga no vàlida.",
      "error.apiFinishedDate": "Data de finalització d’Apify no verificable.",
      "error.captureStore":
        "La captura pertany a una altra botiga o no se’n pot verificar la identitat",
      "error.captureReplayUnknown":
        "Captura ja registrada sense empremta verificable; no se’n pot confirmar el contingut. Conserva les dades actuals.",
      "error.captureReplayConflict":
        "Captura repetida amb contingut incompatible: observacions contradictòries",
      "error.captureIdentity":
        "Identitat de ressenyes no verificable entre captures: falten identificadors originals de Google. No s’apliquen canvis per evitar duplicats o fusions incorrectes. Conserva l’HTML i revisa els fitxers originals.",
      "error.captureEmpty": "La captura és buida o incompleta",
      "error.captureOlder": "La captura és anterior a l’actual",
      "error.captureAudit":
        "La captura conté files d’auditoria, no observacions",
      "error.captureDuplicates":
        "La captura conté duplicats amb dades incompatibles",
      "error.captureStars":
        "La captura no conté ressenyes amb estrelles vàlides",
      "error.historyEmpty":
        "Captura buida, incompleta o amb observacions incompatibles",
      "error.historyDateConflict":
        "Observacions incompatibles sense una data posterior fiable; utilitza una captura datada",
      "error.historyCurrent":
        "No es pot determinar la captura vigent o falten fitxers",
      "error.historyDates":
        "L’historial requereix dates reals anteriors o iguals a la captura vigent",
      "error.historyContradiction":
        "Observacions històriques contradictòries de la mateixa data",
      "error.backupAcquisition": "Metadades d’adquisició no vàlides a la còpia",
      "error.backupDate": "Data de captura no vàlida a la còpia",
      "error.backupMode": "Mode de captura no vàlid a la còpia",
      "error.backupStore":
        "La configuració de la còpia pertany a una altra botiga",
      "error.backupSources": "La còpia no conté ressenyes o fonts vàlides",
      "error.backupDuplicates":
        "La còpia conté identificadors de ressenya duplicats",
      "error.backupAudit": "Estat d’auditoria no vàlid a la còpia",
      "error.backupNotice": "Avís d’absència incomplet a la còpia",
      "error.backupFormat": "Format o versió de còpia no compatible",
      "error.importFiles": "Selecciona almenys un fitxer JSONL o JSON",
      "error.importStoreIdentity":
        "Identificadors de botiga incompatibles a la captura",
      "api.invalidRunId": "Run ID no vàlid.",
      "api.validateGenerator":
        "S’està validant la botiga i preparant els resultats…",
      "api.generatorResult":
        "Resultats preparats, encara no incorporats. Comprova la fitxa i prem Confirma la botiga i utilitza les ressenyes per continuar. Conjunt de dades descarregat complet; la cobertura de Google no està garantida.",
      "api.generatorPreview":
        "{store} · {address} · {count} ressenyes · cost: {cost}",
      "api.storeFallback": "Botiga",
      "api.addressUnknown": "Adreça no indicada",
      "api.fixConfig":
        "Corregeix o retira el fitxer de configuració no vàlid abans d’aplicar-ho.",
      "api.configMismatch":
        "La configuració no coincideix amb la botiga. No s’han canviat les ressenyes.",
      "api.invalidCapture": "Captura no vàlida.",
      "api.generatorApplied": "Ressenyes incorporades. Pots generar el tauler.",
      "api.confirmStore": "Confirmes que la fitxa mostrada és correcta?",
      "api.unavailable":
        "API no disponible: manca un Place ID o CID verificable.",
      "api.checkRun": "S’està consultant l’execució a Apify…",
      "api.preflight": "S’estan comprovant el compte, l’actor i el pressupost…",
      "api.targetMissing":
        "Aquesta botiga no té un Place ID o CID verificable.",
      "api.confirmRecovery":
        "Has comprovat a Apify que aquest Run ID correspon a l’extracció pendent? No s’atribuirà l’interval original sense verificar-lo.",
      "api.consentRequired": "Confirma la despesa abans d’iniciar.",
      "api.starting":
        "S’està iniciant l’extracció; no ho repeteixis si falla la connexió.",
      "api.runStatus": "Estat d’Apify: {status}",
      "api.cancelRemote": " · Cancel·la des d’Apify.",
      "api.cancelledResults":
        "Cancel·lació sol·licitada; resultats no aplicats.",
      "api.validateUpdate":
        "S’està validant la botiga i preparant l’actualització…",
      "api.costUnknown": "no indicat",
      "api.updateResult":
        "{count} files · cost: {cost}. Conjunt de dades complet, cobertura de Google no verificada. Resultats preparats, encara no integrats. Prem Aplica l’actualització sota la previsualització.",
      "api.windowUnknown": "Interval original no comprovat.",
      "api.limitReached": "S’ha assolit el límit de ressenyes.",
      "api.duplicates": "ID repetits: {count}.",
      "api.invalidDates": "Dates no vàlides: {count}.",
      "api.outsideWindow": "Fora de l’interval: {count}.",
      "api.keepRun": "{detail} Conserva el Run ID abans de repetir-ho.",
      "api.confirmCancel":
        "Vols cancel·lar l’execució remota? Pot haver-hi càrrecs.",
      "api.cancelRequested": "Cancel·lació sol·licitada.",
      "api.downloadProgress":
        "S’estan descarregant ressenyes: {loaded} de {total}.",
      "api.settling":
        "Extracció finalitzada. S’està esperant que Apify consolidi els resultats…",
      "api.counting": "S’està comprovant el nombre de ressenyes disponibles…",
      "api.validating": "S’està validant el lot descarregat…",
      "api.querying": "S’està consultant Apify…",
      "update.oneStore": "El fitxer ha de contenir una única botiga",
      "update.historyOneStore": "Cada fitxer ha de contenir una única botiga",
      "update.replay":
        "Captura ja registrada i verificada. No s’han modificat les dades.",
      "update.preview":
        "{added} noves · {changed} modificades · {repeated} repetides · {retained} anteriors conservades · {flagged} possibles absències per revisar (sense excloure per mera absència). {diagnostic}. Data de captura: {date}. Revisa-ho abans d’aplicar-ho.",
      "update.unknownDate": "desconeguda",
      "update.pending":
        "Identitat de la botiga validada. Actualització pendent: prem Aplica l’actualització per integrar les ressenyes. Les dades actuals continuen sense canvis.",
      "update.discarded": "Actualització descartada.",
      "update.reading": "S’està llegint el fitxer…",
      "update.importError": "No s’ha pogut importar: {detail}",
      "update.historyReading": "S’estan llegint els fitxers històrics…",
      "update.historyPreview":
        "{count} fitxers històrics · {added} ressenyes afegides · {updated} observacions històriques actualitzades · {repeated} coincidències conservades. La captura vigent no canvia. Cobertura no verificada.",
      "update.historyPending":
        "Historial preparat. Prem Aplica l’actualització per incorporar-lo; les dades actuals continuen sense canvis.",
      "update.historyError": "No s’ha pogut importar l’historial: {detail}",
      "update.personPending": "Afegeix o esborra el comercial pendent.",
      "update.confirmUnknownDate":
        "La data real de captura és desconeguda. Vols aplicar igualment les dades observades?",
      "update.applied":
        "Dades actualitzades. Desa l’HTML per conservar els canvis.",
      "update.noReviews": "No hi ha ressenyes observades per exportar",
      "update.jsonlRequested": "Descàrrega JSONL sol·licitada.",
      "update.exportError": "No s’ha pogut exportar: {detail}",
      "update.backupPendingPerson":
        "Afegeix o esborra el comercial pendent abans d’exportar.",
      "update.backupInvalid": "Revisa la configuració abans d’exportar.",
      "update.backupRequested":
        "Còpia completa sol·licitada. Comprova la descàrrega.",
      "update.backupError": "No s’ha pogut exportar la còpia: {detail}",
      "capture.local": "Captura local",
      "status.unsaved": "Canvis pendents de desar.",
      "status.saved": "Sense canvis pendents.",
      "status.savePendingUpdate":
        "Aplica o descarta l’actualització pendent abans de desar.",
      "status.savePendingPerson":
        "Afegeix o esborra el nou comercial pendent abans de desar.",
      "status.saveInvalid": "No es pot desar: revisa la configuració pendent.",
      "status.saveRequested":
        "Descàrrega sol·licitada. Comprova que l’HTML s’ha desat abans de tancar.",
      "status.saveError": "No s’ha pogut preparar l’HTML: {detail}",
      "status.aliasConfirm":
        "L’àlies «{alias}» sembla una paraula genèrica o una marca i no es pot afegir automàticament. Vols afegir-lo manualment de tota manera?",
      "status.aliasBlocked":
        "Aquest àlies sembla una paraula genèrica o una marca i no s’ha afegit. Revisa el nom o utilitza un àlies més específic.",
      "status.applyError": "No s’ha pogut aplicar el canvi: {detail}",
      "status.applied": "Canvis aplicats.",
      "status.mergeTarget": "Tria el comercial de destinació de la fusió.",
      "status.ignored": "{name} s’ha marcat com a Ignorat.",
      "status.reactivated": "{name} s’ha reactivat i entra al rànquing.",
      "status.merged": "{name} s’ha fusionat dins de {target}.",
      "status.personRequired": "Escriu el nom del nou comercial.",
      "status.personAdded": "{name} afegit i activat al rànquing.",
      "status.aliasRequired": "Selecciona un comercial i escriu l’àlies exacte",
      "status.aliasAdded":
        "Àlies «{alias}» afegit. Exporta la configuració per conservar-lo.",
      "status.personFromReview":
        "{name} creat des de la ressenya. Exporta la configuració per conservar-lo.",
      "status.configExported": "Configuració descarregada: {file}",
      "status.configExportError": "No s’ha pogut exportar: {detail}",
      "status.configReplace":
        "Vols substituir la configuració actual i els seus canvis pendents?",
      "status.configImported": "Configuració importada: {file}",
      "status.configImportedDetected":
        "Configuració importada; comercials nous detectats automàticament: {count}.",
      "status.configImportError": "No s’ha pogut importar: {detail}",
      "status.detected":
        "Comercials detectats automàticament: {count}. Exporta la configuració per conservar-los.",
      "comparison.unverified":
        "Comparativa de dades disponibles; cobertura no verificada.",
      "comparison.title": "Comparació amb {period}",
      "comparison.detail":
        "{count} ressenyes ({delta}) i {average} de mitjana ({averageDelta}).",
      "comparison.detailOne":
        "{count} ressenya ({delta}) i {average} de mitjana ({averageDelta}).",
      "comparison.partialMonth":
        "Mes en curs fins avui en comparació amb el mes anterior complet.",
      "comparison.none": "Comparació no disponible",
      "comparison.noneDetail":
        "No hi ha dades anteriors computables per comparar; no equival a zero ressenyes.",
      "comparison.last30": "30 dies anteriors",
      "audit.edited": "editada",
      "audit.excluded": "exclosa",
      "audit.invalidStars": "estrelles no vàlides",
      "audit.check": "per revisar",
      "audit.missing":
        "Possible ressenya absent: apareixia en una captura anterior i no apareix a la captura comparable més recent. Revisa-la manualment.",
      "audit.incomparable":
        "Per revisar: apareixia en una captura anterior, però no es pot confirmar si ha desaparegut perquè la captura nova podria no ser comparable o completa.",
      "audit.unobserved":
        "No observada a la captura nova; cobertura no verificada.",
      "audit.provisional":
        "Per revisar: no observada dins de l’interval comparable. Google pot haver-la omès o amagat; no se’n confirma la desaparició.",
      "audit.window": "No avaluades: interval original desconegut",
      "audit.limit": "No avaluades: límit de ressenyes assolit o desconegut",
      "audit.budget":
        "No avaluades: cost o pressupost insuficientment acreditat",
      "audit.anomalies": "No avaluades: anomalies d’ID o dates a l’extracció",
      "audit.dates": "No avaluades: dates de publicació no comparables",
      "audit.ids": "No avaluades: falten identificadors originals de Google",
      "audit.interval": "No avaluades: interval observat insuficient",
      "audit.previous":
        "No avaluades: no hi ha una captura anterior amb data comparable",
      "audit.noReviews":
        "No avaluades: no hi ha ressenyes anteriors comparables a l’interval",
      "audit.counts":
        "Ressenyes anteriors comparables: {evaluated}; possibles absències en aquesta actualització: {flagged}. Cobertura no verificada.",
      "review.noDate": "Sense data",
      "review.noText": "Sense text",
      "review.date": "Data",
      "review.score": "Nota",
      "review.assignment": "Assignació",
      "review.text": "Ressenya",
      "review.correct": "Corregir la identificació",
      "review.empty": "No hi ha ressenyes per a aquest filtre.",
      "review.results":
        "Resultats: {count} · Possibles absències per revisar en aquest període: {pending}",
      "review.identified": "Identificada",
      "review.excluded": "Editada/exclosa",
      "review.check": "Per revisar",
      "review.missing": "Possiblement absent",
      "review.historical": "Observació històrica",
      "review.noLink": "Enllaç individual no disponible",
      "review.link": "Veure a Google ↗",
      "review.linkTitle":
        "Enllaç derivat de l’identificador; Google pot no mostrar una ressenya retirada",
      "review.existing": "Comercial existent",
      "review.exactAlias": "Àlies exacte",
      "review.addAlias": "Afegir àlies",
      "review.create": "Crear",
      "config.merged": "Fusionat dins de {id}",
      "config.ranked": "Al rànquing",
      "config.ignored": "Ignorat",
      "config.detected": "Detectat automàticament",
      "config.nameOf": "Nom de {name}",
      "config.aliasesOf": "Àlies de {name}",
      "config.include": "Incloure al rànquing/KPI",
      "config.goalOf": "Objectiu de {name}",
      "config.ignore": "Ignorar",
      "config.reactivate": "Reactivar",
      "config.mergeOf": "Fusionar {name} dins de",
      "config.mergeInto": "Fusionar dins de…",
      "config.merge": "Fusionar",
      "config.aliases": "Àlies",
      "config.actions": "Accions",
      "config.empty": "Encara no hi ha comercials configurats.",
      "config.count": "{count} comercials",
      "config.countOne": "{count} comercial",
      "alert.low": "Ressenyes ≤3★",
      "alert.provisional": "Possibles absències (sense excloure)",
      "alert.noEvaluation":
        "Avaluació no registrada; zero avisos no implica cobertura completa.",
      "alert.belowGoal": "Per sota de l’objectiu",
      "alert.none": "cap",
      "alert.empty": "No hi ha alertes de puntuació baixa.",
      "coverage.good": "Cobertura recomanada disponible.",
      "coverage.goodDetail":
        "Les dades abasten des de {date} i inclouen el mes actual.",
      "coverage.partial": "Cobertura parcial.",
      "coverage.partialDetail":
        "Per obtenir comparacions fiables, importa des de {date} i inclou dades del mes actual. Aquest avís no bloqueja l’informe.",
      "coverage.invalidTitle": "Dates de publicació per revisar",
      "coverage.invalidOne":
        "{count} ressenya té una data de publicació absent o no vàlida. Es conserva a «Tot l’interval importat», però no s’inclou en períodes delimitats per data. Aquest avís no bloqueja l’informe.",
      "coverage.invalidMany":
        "{count} ressenyes tenen una data de publicació absent o no vàlida. Es conserven a «Tot l’interval importat», però no s’inclouen en períodes delimitats per data. Aquest avís no bloqueja l’informe.",
      "coverage.unverified":
        "Cobertura no verificada: els indicadors reflecteixen les ressenyes computables disponibles, inclòs l’historial conservat, no un cens complet.",
      "rank.person": "Comercial",
      "rank.previous": "Període ant.",
      "rank.trend": "Tendència",
      "rank.average": "Mitjana",
      "rank.goal": "Objectiu",
      "rank.status": "Estat",
      "rank.empty": "No hi ha comercials al rànquing.",
      "rank.emptyHelp":
        "No hi ha comercials al rànquing. Afegeix-ne o importa una configuració.",
      "rank.legend": "Semàfor",
      "rank.legendTitle": "Semàfor de l’objectiu",
      "rank.legendNote":
        "Percentatge de ressenyes respecte de l’objectiu individual.",
      "rank.band.danger": "Crític",
      "rank.band.warn": "Risc",
      "rank.band.near": "A prop",
      "rank.band.good": "Assolit",
      "rank.band.excellent": "Excel·lent",
      "rank.top": "Els {shown} primers de {total} comercials",
      "rank.count": "{count} comercials al rànquing",
      "rank.countOne": "{count} comercial al rànquing",
      "jpg.summary": "Resum del període",
      "jpg.unverified": "Cobertura no verificada",
      "jpg.noComparison": "Sense dades anteriors computables",
      "jpg.snapshotMissing": "Captura: data no disponible",
      "jpg.snapshot": "Captura: {date}",
      "jpg.localSource": "Font: importació local",
      "jpg.localSession": "HTML autònom · sessió local",
      "jpg.consolidated": "{count} captures consolidades",
      "jpg.consolidatedOne": "{count} captura consolidada",
      "jpg.observed": "{count} observacions conservades · {audit} en auditoria",
      "jpg.observedOne": "{count} observació conservada · {audit} en auditoria",
      "jpg.imported": "{count} ressenyes importades",
      "jpg.importedOne": "{count} ressenya importada",
      "jpg.storeOnly":
        "Les ressenyes amb diversos comercials compten només per a la botiga.",
      language: "Idioma",
      "gen.title": "Genera un tauler local, sense instal·lar res.",
      "gen.intro":
        "Obre fitxers locals o obtén ressenyes mitjançant Apify. L’anàlisi i el tauler funcionen sense connexió, sense servidor ni instal·lació.",
      "gen.source": "1. Origen de les ressenyes",
      "gen.origin": "Origen",
      "gen.local": "Obrir fitxer (sense connexió)",
      "gen.apify": "Obtenir ressenyes mitjançant Apify (en línia)",
      "gen.billing":
        "Apify factura en USD al teu compte. No s’inicia cap extracció automàticament. Tancar el navegador no cancel·la una execució remota.",
      "api.token": "Token personal d’Apify",
      "gen.target": "Enllaç de Google Maps o Place ID",
      "gen.targetPlaceholder": "Enllaç de Compartir o fitxa",
      "gen.days": "Dies naturals (avui inclòs)",
      "api.days": "Dies naturals",
      "api.max": "Màxim de ressenyes",
      "api.budget": "Límit sol·licitat (USD)",
      "gen.budgetNote":
        "El límit se sol·licita a Apify; no equival a un import exacte en euros. Les dates utilitzen la zona Europe/Madrid.",
      "gen.consent":
        "Autoritzo una execució amb aquests paràmetres i el cost indicat.",
      "dash.consent":
        "Autoritzo una execució amb aquests paràmetres i possibles càrrecs.",
      "api.start": "Obtenir ressenyes",
      "api.cancel": "Cancel·lar execució",
      "gen.run": "Run ID (recuperar sense repetir l’extracció)",
      "dash.run": "Run ID (recuperar sense iniciar una altra extracció)",
      "api.resume": "Recuperar resultats",
      "api.progress": "Progrés de l’adquisició amb Apify",
      "gen.confirm": "Confirma la botiga i utilitza les ressenyes",
      "download.jsonl": "Descarregar JSONL",
      "gen.downloadCopy": "Descarregar còpia",
      "gen.config": "2. Configuració opcional",
      "gen.configNote":
        "És opcional, però recomanem exportar-la des del primer tauler per conservar els comercials, els àlies i els objectius. Només s’aplica quan correspon a la botiga detectada.",
      "gen.noConfig": "Continuar sense configuració",
      "gen.restore": "Restaurar còpia completa (opcional)",
      "gen.backupFile": "Còpia JSON del tauler",
      "gen.restoreNote":
        "Genera un HTML amb el codi d’aquest generador, conservant les ressenyes, l’historial, els avisos i la configuració de la còpia. No barreja els fitxers de la selecció normal.",
      "gen.restoreButton": "Restaurar i generar el tauler",
      "gen.selection": "3. Selecció",
      store: "Botiga",
      "gen.chooseStore": "Tria una botiga",
      "gen.multiStore":
        "S’han detectat diverses botigues. Tria una botiga per generar-ne el tauler.",
      "gen.captureMode": "Ús de captures",
      "gen.consolidate": "Consolidar captures",
      "gen.latest": "Utilitzar l’última captura",
      "gen.single": "Utilitzar la captura triada",
      "gen.fullCapture": "Captura completa",
      summary: "Resum",
      "gen.files": "Fitxers seleccionats",
      "gen.detectedStore": "Botiga detectada",
      "gen.selectedCapture": "Captura seleccionada",
      config: "Configuració",
      "gen.importedReviews": "Ressenyes importades",
      "gen.generate": "Generar el tauler",
      "download.dashboard": "Descarregar el tauler",
      "dash.brand": "Tauler de ressenyes de Google",
      "dash.local": "HTML autònom · sessió local",
      "period.report": "Període de l’informe",
      "period.goals": "Els objectius mensuals no es prorrategen.",
      "dash.save": "Desar el tauler actualitzat",
      "dash.saved": "He desat el fitxer",
      "dash.mainIndicators": "Indicadors principals",
      "dash.sections": "Seccions",
      ranking: "Rànquing",
      reviews: "Ressenyes",
      alerts: "Alertes",
      "dash.update": "Actualitzar dades",
      info: "Quant a",
      "dash.storeSummary": "Resum de la botiga",
      "dash.metrics": "Mètriques recalculades per al període seleccionat.",
      "dash.distribution": "Distribució de puntuacions",
      "dash.ranking": "Rànquing comercial",
      "dash.rankingRule":
        "Una ressenya només compta al rànquing quan esmenta exactament un comercial del rànquing.",
      "dash.exportJpg": "Exportar el rànquing en JPG",
      "dash.downloadJpg": "Descarregar JPG",
      "dash.explorer": "Explorador de ressenyes",
      filter: "Filtre",
      all: "Totes",
      identified: "Identificades",
      unidentified: "Sense identificar",
      multiple: "Diversos comercials",
      outside: "Fora del rànquing",
      excluded: "Editades/excloses",
      "dash.audit": "Per revisar / possibles absents",
      "dash.history": "Observacions històriques",
      "dash.low": "≤3 estrelles",
      search: "Cerca",
      "dash.searchPlaceholder": "Text o comercial",
      "dash.assignNote":
        "Crear un comercial o afegir un àlies modifica la configuració global i recalcula totes les ressenyes. Si es detecten diversos comercials en una ressenya, no suma al rànquing individual.",
      "dash.sessionAlerts": "Alertes de sessió",
      "dash.sessionNote":
        "No es desen al navegador ni persisteixen en tancar el fitxer.",
      "dash.lowReviews": "Ressenyes ≤3★",
      "dash.updateTitle": "Actualitzar les ressenyes d’aquesta botiga",
      "dash.updateNote":
        "Importa una captura JSON o JSONL de la mateixa botiga. Les ressenyes conegudes es conserven i les observades s’actualitzen per ID. Les possibles absències es marquen per revisar sense descomptar-les automàticament. La cobertura de Google no està verificada.",
      "dash.import": "Importar JSON/JSONL",
      "dash.extend": "Ampliar l’historial (diversos JSON/JSONL)",
      "dash.historyNote":
        "L’historial admet captures anteriors d’aquesta botiga. Conserva la captura vigent, actualitza les observacions antigues només si hi ha una data fiable més recent i no confirma desaparicions.",
      "dash.api": "Actualitzar mitjançant Apify (opcional, en línia)",
      "dash.apiNote":
        "Només s’inicia per una acció expressa. Utilitza el teu compte i pressupost; tancar l’HTML no cancel·la l’execució. El token no es desa. Les execucions recuperades són de només lectura; cancel·la-les a Apify.",
      "dash.identity": "Identitat d’aquesta botiga",
      "dash.applyUpdate": "Aplica l’actualització",
      discard: "Descartar",
      "dash.exportObserved": "Descarregar JSONL de ressenyes observades",
      "dash.exportFull": "Descarregar còpia completa del tauler (JSON)",
      "dash.downloadFull": "Descarregar còpia completa",
      "dash.fullNote":
        "La còpia completa conserva l’historial, els avisos i la configuració. Restaura-la des del generador actualitzat; no és una captura JSONL. Mantén aquest fitxer privat.",
      "dash.config": "Configuració de la botiga",
      "dash.configNote":
        "Desa el tauler per conservar els canvis o exporta una còpia de configuració JSON.",
      "dash.importConfig": "Importar config_tienda.json",
      "dash.applyAll": "Aplica tots els canvis",
      "dash.exportConfig": "Exportar configuració",
      "dash.downloadConfig": "Descarregar configuració",
      "dash.theme": "Tema visual",
      "theme.blue": "Blau",
      "theme.yellow": "Groc",
      "theme.green": "Verd",
      "theme.warm-orange": "Taronja càlid",
      "theme.violet": "Violeta",
      "dash.themeNote":
        "S’aplica al tauler i al rànquing JPG en prémer Aplica tots els canvis.",
      "dash.storeGoal": "Objectiu mensual de la botiga",
      "dash.staffGoal": "Objectiu comercial per defecte",
      "dash.newStaff": "Nou comercial",
      name: "Nom",
      "dash.aliases": "Àlies separats per comes",
      "dash.aliasPlaceholder": "àlies, sobrenom",
      "dash.addStaff": "Afegir actiu i al rànquing",
      "dash.info": "Informació del tauler",
      "dash.infoNote":
        "Identificació de la versió instal·lada, independent de la data de les ressenyes.",
      "dash.version": "Versió del codi i revisió",
      "dash.channel": "Canal",
      "dash.fingerprint": "Empremta de compilació",
      "dash.changes": "Canvis destacats de la versió",
      "dash.changeHistory": "Historial de desenvolupament",
      "dash.fingerprintNote":
        "L’empremta identifica el codi assemblat, no la botiga ni les ressenyes. Desar l’HTML o importar captures no canvia la versió. Per actualitzar el codi, restaura una còpia completa amb el generador més recent.",
      "dash.internal":
        "Protegeix els fitxers exportats: poden contenir dades personals.",
      "dash.localeNote":
        "Idioma de la interfície (experimental). Les dades originals i els diagnòstics externs desconeguts no es tradueixen.",
      "period.last30": "Últims 30 dies",
      "period.current": "Mes en curs",
      "period.all": "Tot l’interval importat",
      "kpi.average": "Nota mitjana",
      "kpi.googleTotal": "Total de ressenyes de Google",
      "kpi.googleScore": "Puntuació de Google",
      "kpi.storeGoal": "Objectiu de la botiga",
      "kpi.low": "Alertes ≤3★",
      "kpi.audit": "Per revisar",
      "kpi.observed": "Ressenyes observades · cobertura no verificada",
      "kpi.allPeriod": "Totes les ressenyes del període",
      "kpi.periodReviews": "Ressenyes del període",
      "kpi.periodRating": "Nota del període",
      "kpi.googleUnavailable": "Dada global no disponible",
      "kpi.exclusions": "Excloses",
      "kpi.exclusionsHint": "Edició, diversos comercials o altres causes",
      "filter.excludedEdited": "Excloses per edició",
      "filter.excludedMultiple": "Excloses del rànquing: diversos comercials",
      "filter.excludedOther": "Altres exclusions del còmput",
      "filter.computable": "Computables del període",
      "filter.exclusionsAll": "Totes les exclusions",
      "review.exclusionsNote":
        "Les exclusions agrupen ressenyes no computables i ressenyes fora del rànquing per diversos comercials o per la configuració. Aquestes últimes continuen comptant per a la botiga. Les alertes i les ressenyes per revisar es poden solapar amb altres filtres.",
      "kpi.listing": "Fitxa de Google",
      "kpi.session": "Revisió durant aquesta sessió",
      "kpi.one": "Un comercial computable",
      "kpi.storeOnly": "Compten només per a la botiga",
      "kpi.noName": "Sense nom ni àlies reconegut",
      "kpi.auditOnly": "Visibles només per a auditoria",
      "kpi.missing": "{count} possibles absents",
      "kpi.noGoal": "No s’aplica a tot l’interval",
      "gen.reviewOne": "{count} ressenya",
      "gen.reviewMany": "{count} ressenyes",
      "gen.untitledStore": "Botiga sense títol",
      "gen.unknownCaptureDate": "data desconeguda",
      "gen.consolidatedSummary":
        "{captures} captures consolidades · {current} ressenyes actuals · {missing} possibles absents · {review} per revisar",
      "gen.compatible": "Compatible · {count} comercials",
      "gen.importSummary":
        "{files} fitxers · {stores} botigues · {captures} captures",
      "gen.invalidConfig": "Configuració no vàlida. Corregeix-la o retira-la.",
      "gen.invalidConfigDetail": "Configuració no vàlida: {detail}",
      "gen.generateError": "No s’ha pogut generar el tauler: {detail}",
      "gen.downloaded": "Descarregat: {name}",
      "gen.restoreConfirm":
        "Vols restaurar {store}: {count} ressenyes, amb la configuració i l’historial de la còpia?",
      "gen.restoreReady": "Restauració preparada. Obre l’HTML descarregat.",
      "gen.restoreError": "No s’ha pogut restaurar la còpia: {detail}",
      "gen.selectStoreError":
        "S’han detectat diverses botigues. Tria una botiga per generar-ne el tauler.",
      "gen.selectCaptureNotice":
        "S’han detectat diverses captures. Pots consolidar-les o utilitzar una captura completa sense barrejar botigues.",
      "gen.configStoreError":
        "La configuració carregada sembla d’una altra botiga. Pots continuar sense configuració o triar una altra botiga o fitxer.",
      "gen.duplicateConflict":
        "La captura conté duplicats amb dades incompatibles.",
      "gen.storeConflict":
        "Les captures contenen identificadors de botiga incompatibles. Selecciona una captura individual.",
      "gen.identityConflict":
        "Identitat de ressenya no verificable entre captures: falten identificadors originals de Google. Selecciona una captura individual.",
      "gen.pending": "Pendent",
      "gen.unloaded": "Sense carregar",
      "gen.configMismatch": "No coincideix amb la botiga",
      "gen.configWaiting": "Carregada · pendent de botiga",
      "dash.jsonlNote":
        "La còpia JSONL inclou únicament les observacions de l’última actualització incremental, no l’historial ni les files d’auditoria. Desa l’HTML per conservar tot l’historial, els avisos i la configuració. La cobertura de la còpia no està verificada.",
      "dash.replaceNote":
        "Per substituir l’HTML anterior, activa a Chrome l’opció de preguntar on desar cada descàrrega i confirma la substitució.",
      "dash.configExportNote":
        "Exportar la configuració també aplica abans els canvis pendents.",
      "gen.recommended": "Interval recomanat:",
      "gen.recommendedNote":
        "carrega el mes en curs i els 2 mesos anteriors complets per disposar de dades suficients per a comparacions posteriors.",
      "gen.fileNote":
        "Exporta el conjunt de dades en JSONL si pots; JSON també és compatible. Admet exportacions de l’actor d’Apify",
      "gen.fileNoteEnd": ", llistes JSON i",
    });
    const ADDITIONAL_MESSAGES = Object.freeze({
      "ca-ES": CATALAN_MESSAGES,
      "ca-ES-valencia": Object.freeze({
        ...CATALAN_MESSAGES,
        "identity.omitted":
          "S’han omés {count} files sense identificador original verificable. No es comptabilitzen; cobertura no verificada.",
        "release.change.license":
          "Històric: la llicència PolyForm Small Business 1.0.0 es va utilitzar en una revisió anterior; esta versió utilitza PolyForm Noncommercial 1.0.0.",
        "validation.mergeMissing": "el comercial de destinació no existix",
        "importError.backup":
          "Restaura esta còpia des del generador, no com una captura",
        "importError.empty": "el fitxer està buit",
        "error.configStoreMismatch":
          "La configuració carregada pareix d’una altra botiga. Tria la configuració corresponent a este tauler.",
        "error.mapsTarget":
          "Introduïx un URL de Google Maps o un Place ID vàlid.",
        "error.apiToken": "Introduïx el teu token personal d’Apify.",
        "error.apiAttempted":
          "Ja s’ha intentat iniciar una execució. Recupera’n el Run ID.",
        "error.captureEmpty": "La captura està buida o incompleta",
        "api.fixConfig":
          "Corregix o retira el fitxer de configuració no vàlid abans d’aplicar-ho.",
        "api.configMismatch":
          "La configuració no coincidix amb la botiga. No s’han canviat les ressenyes.",
        "api.targetMissing": "Esta botiga no té un Place ID o CID verificable.",
        "api.confirmRecovery":
          "Has comprovat en Apify que este Run ID correspon a l’extracció pendent? No s’atribuirà l’interval original sense verificar-lo.",
        "api.starting":
          "S’està iniciant l’extracció; no ho repetisques si falla la connexió.",
        "api.settling":
          "Extracció finalitzada. S’està esperant que Apify consolide els resultats…",
        "update.oneStore": "El fitxer ha de contindre una única botiga",
        "update.historyOneStore":
          "Cada fitxer ha de contindre una única botiga",
        "update.personPending": "Afig o esborra el comercial pendent.",
        "update.applied":
          "Dades actualitzades. Guarda l’HTML per conservar els canvis.",
        "update.backupPendingPerson":
          "Afig o esborra el comercial pendent abans d’exportar.",
        "status.unsaved": "Canvis pendents de guardar.",
        "status.savePendingUpdate":
          "Aplica o descarta l’actualització pendent abans de guardar.",
        "status.savePendingPerson":
          "Afig o esborra el nou comercial pendent abans de guardar.",
        "status.saveInvalid":
          "No es pot guardar: revisa la configuració pendent.",
        "status.saveRequested":
          "Descàrrega sol·licitada. Comprova que l’HTML s’ha guardat abans de tancar.",
        "status.aliasConfirm":
          "L’àlies «{alias}» pareix una paraula genèrica o una marca i no es pot afegir automàticament. Vols afegir-lo manualment de tota manera?",
        "status.aliasBlocked":
          "Este àlies pareix una paraula genèrica o una marca i no s’ha afegit. Revisa el nom o utilitza un àlies més específic.",
        "comparison.partialMonth":
          "Mes en curs fins a hui en comparació amb el mes anterior complet.",
        "audit.provisional":
          "Per revisar: no observada dins de l’interval comparable. Google pot haver-la omés o amagat; no se’n confirma la desaparició.",
        "audit.counts":
          "Ressenyes anteriors comparables: {evaluated}; possibles absències en esta actualització: {flagged}. Cobertura no verificada.",
        "review.empty": "No hi ha ressenyes per a este filtre.",
        "review.results":
          "Resultats: {count} · Possibles absències per revisar en este període: {pending}",
        "review.link": "Vore en Google ↗",
        "config.ranked": "En el rànquing",
        "config.include": "Incloure en el rànquing/KPI",
        "alert.belowGoal": "Per davall de l’objectiu",
        "coverage.partialDetail":
          "Per obtindre comparacions fiables, importa des de {date} i inclou dades del mes actual. Este avís no bloqueja l’informe.",
        "coverage.invalidOne":
          "{count} ressenya té una data de publicació absent o no vàlida. Es conserva a «Tot l’interval importat», però no s’inclou en períodes delimitats per data. Este avís no bloqueja l’informe.",
        "coverage.invalidMany":
          "{count} ressenyes tenen una data de publicació absent o no vàlida. Es conserven a «Tot l’interval importat», però no s’inclouen en períodes delimitats per data. Este avís no bloqueja l’informe.",
        "coverage.unverified":
          "Cobertura no verificada: els indicadors reflectixen les ressenyes computables disponibles, inclòs l’historial conservat, no un cens complet.",
        "rank.empty": "No hi ha comercials en el rànquing.",
        "rank.emptyHelp":
          "No hi ha comercials en el rànquing. Afig-ne o importa una configuració.",
        "rank.count": "{count} comercials en el rànquing",
        "rank.countOne": "{count} comercial en el rànquing",
        "gen.apify": "Obtindre ressenyes mitjançant Apify (en línia)",
        "gen.days": "Dies naturals (hui inclòs)",
        "gen.consent":
          "Autoritze una execució amb estos paràmetres i el cost indicat.",
        "dash.consent":
          "Autoritze una execució amb estos paràmetres i possibles càrrecs.",
        "api.start": "Obtindre ressenyes",
        "gen.restoreNote":
          "Genera un HTML amb el codi d’este generador, conservant les ressenyes, l’historial, els avisos i la configuració de la còpia. No mescla els fitxers de la selecció normal.",
        "dash.save": "Guardar el tauler actualitzat",
        "dash.saved": "He guardat el fitxer",
        search: "Busca",
        "dash.sessionNote":
          "No es guarden en el navegador ni persistixen en tancar el fitxer.",
        "dash.updateTitle": "Actualitzar les ressenyes d’esta botiga",
        "dash.historyNote":
          "L’historial admet captures anteriors d’esta botiga. Conserva la captura vigent, actualitza les observacions antigues només si hi ha una data fiable més recent i no confirma desaparicions.",
        "dash.apiNote":
          "Només s’inicia per una acció expressa. Utilitza el teu compte i pressupost; tancar l’HTML no cancel·la l’execució. El token no es guarda. Les execucions recuperades són de només lectura; cancel·la-les en Apify.",
        "dash.identity": "Identitat d’esta botiga",
        "dash.fullNote":
          "La còpia completa conserva l’historial, els avisos i la configuració. Restaura-la des del generador actualitzat; no és una captura JSONL. Mantín este fitxer privat.",
        "dash.configNote":
          "Guarda el tauler per conservar els canvis o exporta una còpia de configuració JSON.",
        "dash.addStaff": "Afegir actiu i en el rànquing",
        "dash.fingerprintNote":
          "L’empremta identifica el codi assemblat, no la botiga ni les ressenyes. Guardar l’HTML o importar captures no canvia la versió. Per actualitzar el codi, restaura una còpia completa amb el generador més recent.",
        "dash.internal":
          "Protegix els fitxers exportats: poden contindre dades personals.",
        "dash.localeNote":
          "Idioma de la interfície (experimental). Les dades originals i els diagnòstics externs desconeguts no es traduïxen.",
        "review.exclusionsNote":
          "Les exclusions agrupen ressenyes no computables i ressenyes fora del rànquing per diversos comercials o per la configuració. Estes últimes continuen comptant per a la botiga. Les alertes i les ressenyes per revisar es poden solapar amb altres filtres.",
        "kpi.session": "Revisió durant esta sessió",
        "gen.invalidConfig": "Configuració no vàlida. Corregix-la o retira-la.",
        "gen.selectCaptureNotice":
          "S’han detectat diverses captures. Pots consolidar-les o utilitzar una captura completa sense mesclar botigues.",
        "gen.configStoreError":
          "La configuració carregada pareix d’una altra botiga. Pots continuar sense configuració o triar una altra botiga o fitxer.",
        "gen.configMismatch": "No coincidix amb la botiga",
        "dash.jsonlNote":
          "La còpia JSONL inclou únicament les observacions de l’última actualització incremental, no l’historial ni les files d’auditoria. Guarda l’HTML per conservar tot l’historial, els avisos i la configuració. La cobertura de la còpia no està verificada.",
        "dash.replaceNote":
          "Per substituir l’HTML anterior, activa en Chrome l’opció de preguntar on guardar cada descàrrega i confirma la substitució.",
      }),
      "eu-ES": Object.freeze({
        "release.servicesHeading": "Kanpoko zerbitzuak",
        "release.apifyNotice":
          "Apify eta Apifyk mantentzen duen Compass Google Maps Reviews Scraper actorra enpresa-erabilerako aukerako kanpoko zerbitzuak dira. Erabili zure kontua eta tokena. Actorraren kodea ez da software honekin banatzen; haren baldintzak eta hirugarrenen eskubideak PolyFormetik bereizita daude.",
        "release.googleNotice":
          "Google Maps da iritzien iturria. Aplikazio hau independentea da, eta ez du Googlerekin loturarik edo haren babesik. Baldintzek deskarga masiboa mugatzen dute, zuzenean edo hirugarrenen bidez. Apify erabiltzeak ez du berez erauzteko edo berrerabiltzeko eskubiderik ematen.",
        "release.privacyHeading": "Pribatutasuna",
        "release.privacyNotice":
          "Prozesamendua lokala da, berariaz eskatutako kanpoko eskuratzean izan ezik. Apifyren tokena eta iritzi-egilearen izen eta profil eremuak ez dira gordetzen; eskuratzeak personalData=false eskatzen du. Testuak, identifikatzaileak eta saltzaileen estatistikak datu pertsonalak izan daitezke. Babestu esportatutako fitxategiak.",
        "release.changelogLink": "Aldaketen historia osoa",
        "release.change.about":
          "Orri-oin trinkoa eta Honi buruz atala, lizentziekin, kanpoko zerbitzuekin, pribatutasunarekin eta bertsioaren berritasunekin.",
        "release.softwareHeading": "Softwarearen lizentzia",
        "release.dataHeading": "Datu-iturriak eta aitortzak",
        "release.change.footerOrganization":
          "Lizentziak eta iturrien aitortzak sorgailuaren eta panelaren orri-oinean antolatuta.",
        "release.change.regionalLocales":
          "Interfazea valentzieraz, katalanez, euskaraz eta galegoz, katalogo osoarekin.",
        "identity.omitted":
          "Jatorrizko identifikatzaile egiaztagarririk gabeko {count} errenkada baztertu dira. Ez dira zenbatzen; estaldura egiaztatu gabe.",
        "identity.legacy":
          "Identitate egiaztatu gabeko {count} iritzi zahar gordetzen dira. Ez dira automatikoki identifikatzaile berriekin bateratzen.",
        "error.captureNoOriginalIds":
          "Kapturak ez du jatorrizko identifikatzailea duen iritzirik; ez da aldaketarik aplikatzen.",
        "release.change.originalReviewIds":
          "Jatorrizko identifikatzaileak nahitaezkoak iritzi berrietarako; identitate egiaztatu gabeko kopia zaharrak gordetzea.",
        "release.change.commercialOccurrences":
          "Konfiguratutako aliasak beren bereizleekin parekatzea eta esleipen zuhurra zerrendetan eta itzulpenetan.",
        "release.change.explicitServiceAttribution":
          "Arreta eman duen pertsonari egindako esleipen esplizituak automatikoki detektatzea.",
        "release.change.observedComparison":
          "Eguneratze partzialaren ondoren erabilgarri dauden datuen konparazioak, estalduraren ziurgabetasuna ezkutatu gabe.",
        "release.change.noncommercialLicense":
          "Softwarearen PolyForm Noncommercial 1.0.0 lizentzia; datuen lizentzia independenteak mantentzen dira.",
        "release.change.cspHashes":
          "CSP politika, scriptetarako SHA-256 hashekin eta bi HTML autonomoetan lineako gertaera-kudeatzaileak blokeatuta.",
        "release.change.madridCalendar":
          "Analisi-datak Europe/Madrid ordu-eremuan eta oharra uneko hilabetea aurreko hilabete osoarekin alderatzean.",
        "release.change.nameFallbackAudit":
          "Saltzaileen detekzio automatiko zehatzagoa homografo, marka eta esamolde arrunten aurrean.",
        "release.change.accessibleCorrections":
          "Zuzenketa-kontrol tolesgarriak, eremu identifikatuak eta fokua mantentzea iritziak eta saltzaileak editatzean.",
        "release.change.uiPolish":
          "Adierazleak emaitzen, esleipenaren eta Google-ren testuinguruaren arabera ordenatuta; irakurgarritasuna eta nabigazioa hobetu dira kalkuluak aldatu gabe.",
        "release.change.internalCleanup":
          "Heredatutako barne-ibilbideak garbitzea eta identifikatzaileen eta daten baliozkotze partekatuak, portaera aldatu gabe.",
        "release.change.catalogVerification":
          "INEren eta Berlingo datuen jatorria berriz egiaztatuta; INEren argitalpen-data iturriaren aitorpenean.",
        "release.change.internationalNames":
          "Nazioarteko izenen proba pilotua, testuinguru esplizituarekin eta jatorri bereiziarekin.",
        "release.berlinNamesCredit":
          "Berlingo izenen datuak, 2023; hautaketa eta normalizazioa (60 hautagai, pilotuan gaitutako 41 berri)",
        "release.change.multilingualContext":
          "Saltzaileen testuinguruak sei hizkuntzatan, iturria aitortuta duen katalogoarekin eta testu bereiziekin.",
        "release.change.editedMetadata":
          "Iritzien edizio-metadatuak sei hizkuntzatan; jatorrizko datak eta testuak gordetzen dira.",
        "release.change.nameMinimization":
          "Ondorioztatutako izen osoak minimizatzea; konfiguratutako aliasak gordetzen dira.",
        "error.dashboardBytes": "Panelaren historiak 64 MiB gainditzen ditu.",
        "error.dashboardSources": "Historiak 1024 iturri gainditzen ditu.",
        "error.dashboardReferences":
          "Historiak kapturen 250000 erreferentzia gainditzen ditu.",
        "error.configPeople": "Konfigurazioak 1000 saltzaile gainditzen ditu.",
        "error.configAliases": "Konfigurazioak 10000 alias gainditzen ditu.",
        "error.configDepth":
          "Konfigurazioak 32 sakonera-maila gainditzen ditu.",
        "error.configNodes": "Konfigurazioak 100000 elementu gainditzen ditu.",
        "release.change.historyLimits":
          "Historiaren eta konfigurazio-egituraren muga metatuak.",
        "error.apiResponseLimit":
          "Apify-ren erantzun batek 8 MiB gainditzen ditu.",
        "error.apiDatasetBytes":
          "Apify-ren datu multzoak 24 MiB gainditzen ditu.",
        "error.apiJsonlBytes":
          "Apify-ren JSONL fitxategiak 32 MiB gainditzen ditu.",
        "release.change.apiLimits":
          "Apify-ren erantzunen irakurketa eta tamaina metatua mugatuta.",
        "error.limitReviewFile": "Kapturak 32 MiB gainditzen ditu.",
        "error.limitReviewBatch": "Kapturen hautaketak 64 MiB gainditzen ditu.",
        "error.limitReviewFiles":
          "Hautaketak iritzien 128 fitxategi gainditzen ditu.",
        "error.limitReviewRows":
          "Hautaketak iritzien 50000 errenkada gainditzen ditu.",
        "error.limitConfig": "Konfigurazioak 2 MiB gainditzen ditu.",
        "error.limitBackup": "Kopia osoak 96 MiB gainditzen ditu.",
        "release.change.localLimits":
          "Tamainaren eta errenkaden mugak tokiko inportazioetan eta leheneratzean.",
        "release.change.ptIt":
          "Interfazea Portugalgo portugesez eta italieraz, katalogoaren parekotasunarekin.",
        "release.change.catalogReady":
          "Hizkuntza berrietarako katalogo hedagarria, parekotasun-kontrolarekin.",
        "release.usage": "Bertsio egonkorra",
        "release.candidate": "{version} hautagaia",
        "release.unassembled": "Muntatu gabe (garapena)",
        "release.build": "{build} · {channel} · konpilazioa {fingerprint}",
        "release.namesCredit":
          "Izenen datuak: INE, urteko biztanleria-erroldak, 01/01/2025 (23/04/2026an argitaratua); hautaketa eta normalizazioa (113 izen)",
        "gen.pageTitle": "Iritzien panelen sortzailea",
        "jpg.downloadError": "Ezin izan da JPGa sortu.",
        "release.change.metadata":
          "Bertsioaren metadatuak, iturrien aitorpena eta JPG oharrak itzulita.",
        "release.change.validation":
          "Konfigurazioaren eta inportazioaren errore parametrizatuak itzulita.",
        "release.change.diagnostics":
          "Eskuratzearen, kapturen eta kopien diagnostiko ezagunak itzulita.",
        "release.change.generator":
          "Sortzailearen hautaketa, laburpena, deskargak eta leheneratzea itzulita.",
        "release.change.apiRedraw":
          "Apify-ren mezuak bi HTMLetan eguneratzen dira hizkuntza aldatzean.",
        "release.change.generatorApi":
          "Sortzailearen Apify mezuak eta emaitzak itzulita.",
        "release.change.dashboardApi":
          "Panelaren Apify bidezko eskuratze-mezuak itzulita.",
        "release.change.preview":
          "Panelaren aurrebistak, baieztapenak eta esportazioak itzulita.",
        "release.change.capture":
          "Kapturaren adierazleak eta zenbaketak hizkuntza aldatzean itzulita.",
        "release.change.catalog":
          "Izenen katalogoaren jatorria dokumentatuta; estaldura mantenduta.",
        "release.change.license":
          "Historia: aurreko berrikuspen batean PolyForm Small Business 1.0.0 lizentzia erabili zen; bertsio honek PolyForm Noncommercial 1.0.0 erabiltzen du.",
        "release.change.blue":
          "Gai urdin neutroa lehenespenez panel berrietan; lehentasun bateragarriak mantentzen dira.",
        "release.change.config":
          "Konfigurazioaren, saltzaileen esleipenaren eta gordetzearen mezuak itzulita.",
        "release.change.comparison":
          "Konparazioak, ikusgai dauden datak eta diagnostiko ezagunak itzulita, analisia aldatu gabe.",
        "release.change.tables":
          "Iritzien eta konfigurazioaren taulak, alertak eta estaldura-oharrak itzulita.",
        "release.change.ranking":
          "HTML eta JPG sailkapena lau hizkuntzatara itzulita (fase esperimentala).",
        "release.change.firstLocale":
          "Lineaz kanpoko hizkuntzen lehen fasea: hautagailuak, katalogoa, testu estatikoak eta KPIak (esperimentala).",
        "release.change.themes":
          "Bost gai bisual berrerabilgarri panelerako eta JPG sailkapenerako.",
        "release.change.identity":
          "Iritzien identitate zalantzagarrien eta kaptura kontraesankorren aurkako babesa.",
        "release.change.version":
          "Bertsioaren eta konpilazioaren informazioa panelean integratuta.",
        "release.change.links":
          "Google-rako banakako estekak eta egon daitezkeen falten diagnostikoa.",
        "release.change.incremental":
          "IDaren araberako eguneratze inkrementala, aurreko iritziak galdu gabe.",
        "release.change.history":
          "Historia anitzen inportazioa eta leheneratu daitekeen JSON kopia osoa.",
        "release.change.merge":
          "Bateratutako saltzaile-taldeak: baztertu eta berraktibatu, aliasak gordez.",
        "release.change.apify":
          "Apify bidezko eguneratze baimendua, kapturak berreskuratzea eta HTML autonomoa gordetzea.",
        "validation.object": "objektu bat izan behar du",
        "validation.text": "hutsik ez dagoen testua izan behar du",
        "validation.nonNegative":
          "zero edo handiagoa den zenbaki osoa izan behar du",
        "validation.textList": "testuen zerrenda izan behar du",
        "validation.bool": "true edo false izan behar du",
        "validation.ignoredOnly":
          "baztertutako saltzaileetan soilik onartzen da",
        "validation.notIgnored": "ez da onartzen baztertutako saltzaileetan",
        "validation.selfMerge": "ezin du saltzaile bera helburu izan",
        "validation.mergeCycle": "bateratze-ziklo bat detektatu da",
        "validation.mergeMissing": "helburuko saltzailea ez da existitzen",
        "validation.mergeChain": "helburuko saltzailea ezin da bateratuta egon",
        "validation.acquisition":
          "aldi, gehieneko kopuru edo aurrekontu baliogabea",
        "validation.list": "zerrenda bat izan behar du",
        "validation.status": "egoera baliogabea: {value}",
        "validation.duplicate": "ID bikoiztua: {value}",
        "validation.expected": "{value} izan behar du",
        "validation.json": "JSON baliogabea: {detail}",
        "importError.json": "JSON baliogabea ({detail})",
        "importError.jsonl": "JSONL baliogabea {line} lerroan ({detail})",
        "importError.objectList": "JSON objektu edo zerrenda bat espero zen",
        "importError.backup":
          "leheneratu kopia hau sortzailetik, ez kaptura gisa",
        "importError.empty": "fitxategia hutsik dago",
        "importError.format": "formatu bateraezina ({value})",
        "importError.noReviews": "fitxategiak ez du iritzirik",
        "importError.rowObject": "{location} objektu bat izan behar du",
        "importError.rowIdentity":
          "{location} ez dauka denda identifikatzeko placeId, cid, store.id edo title + address eremurik",
        "importError.identity": "dendaren identitate kontraesankorra",
        "importError.acquisition": "eskuratzearen metadatu baliogabeak",
        "importError.date": "kapturaren data baliogabea",
        "importError.dates": "kapturaren data bateraezinak",
        "importError.acquisitionConflict":
          "eskuratzearen metadatu bateraezinak",
        "importError.line": "{number}. lerroa",
        "importError.item": "{number}. elementua",
        "importError.review": "{number}. iritzia",
        "importError.object": "{number}. objektua",
        "error.configUnavailable": "ConfigCodec ez dago erabilgarri",
        "error.configStoreMismatch":
          "Kargatutako konfigurazioa beste denda batekoa dela dirudi. Aukeratu panel honi dagokion konfigurazioa.",
        "error.configMissing": "Panelak ez dauka dendarik eta konfiguraziorik",
        "error.fileStoreId": "store.id ez da baliozkoa fitxategi-izenerako",
        "error.aliasEmpty": "Aliasak ezin du hutsik egon",
        "error.aliasInactive":
          "Aliasa saltzaile aktibo bati soilik gehi dakioke",
        "error.nameId":
          "Izenak ez du baliozko identifikatzailerik sortzeko aukerarik ematen",
        "error.nameEmpty": "Saltzailearen izenak ezin du hutsik egon",
        "error.ignoreInactive": "Saltzaile aktibo bat soilik bazter daiteke",
        "error.reactivateMerged":
          "Baztertutako eta bateratu gabeko saltzaile bat soilik berraktiba daiteke",
        "error.selfMerge": "Saltzaile bat ezin da bere buruarekin bateratu",
        "error.sourceInactive": "Jatorriko saltzaileak aktibo egon behar du",
        "error.targetInactive": "Helburuko saltzaileak aktibo egon behar du",
        "error.rankingCanvas":
          "Chrome-k ezin izan du sailkapenaren marrazki-eremua sortu",
        "error.mapsTarget":
          "Sartu Google Maps-eko URL edo Place ID baliozko bat.",
        "error.mapsLink":
          "Erabili partekatzeko esteka, Google Maps-eko fitxa edo Place ID bat.",
        "error.apiOptions":
          "Berrikusi aldia, gehieneko iritzi kopurua eta USDtan ezarritako aurrekontua.",
        "error.apiPricing":
          "Apify-ren prezio-eredua ezin da egiaztatu; ez da abiarazten.",
        "error.apiMinimum":
          "Aurrekontua Apify-ren gutxienekoa baino txikiagoa da.",
        "error.apiIdentifier":
          "Identifikatzaile baliogabea. Kontsultatu Apify berriro saiatu aurretik.",
        "error.apiPending": "Berreskuratu lehenik zain dagoen exekuzioa.",
        "error.apiRunIdentity": "Exekuzioaren identitatea ez da egiaztatu.",
        "error.apiRow": "Errenkada baliogabea.",
        "error.apiField": "Iritziaren eremu baliogabea.",
        "error.apiToken": "Sartu zure Apify token pertsonala.",
        "error.apiNetwork":
          "Sareko edo Apify-ren erantzuneko errorea. Kontsultatu kontsola berriro saiatu aurretik.",
        "error.apiAccount": "Exekuzioa ez dagokio tokenaren kontuari.",
        "error.apiRemoteCancel":
          "Utzi bertan behera berreskuratutako exekuzioak Apify-tik.",
        "error.apiBudget":
          "Muga ez da baieztatu. Berrikusi egoera eta kostua Apify-n.",
        "error.apiAttempted":
          "Exekuzio bat abiarazten saiatu da dagoeneko. Berreskuratu haren Run IDa.",
        "error.apiActor": "Actor-a egiaztatu gabe.",
        "error.apiDataset":
          "Datu multzoa hutsik dago, ezin da egiaztatu edo gehienekoa gainditzen du.",
        "error.apiBusy": "Eragiketa bat martxan dago dagoeneko.",
        "error.apiOriginalAccount":
          "Erabili zain dagoen exekuzioaren jatorrizko kontua.",
        "error.apiTimeout":
          "Exekuzioa ez da arrakastatsua izan edo jarraipen-denbora amaitu da. Gorde Run IDa.",
        "error.apiFailed": "Exekuzioa ez da arrakastatsua izan.",
        "error.apiPartialPage":
          "Orria osatu gabe; ez dira datu partzialak inportatzen.",
        "error.apiChangedDataset": "Datu multzoa deskargan zehar aldatu da.",
        "error.apiStoreIdentity": "Dendaren identitate baliogabea.",
        "error.apiFinishedDate": "Apify-ren amaiera-data ezin da egiaztatu.",
        "error.captureStore":
          "Kaptura beste denda batekoa da edo ezin da haren identitatea egiaztatu",
        "error.captureReplayUnknown":
          "Aurretik erregistratutako kaptura, aztarna egiaztagarririk gabe; ezin da edukia baieztatu. Gorde uneko datuak.",
        "error.captureReplayConflict":
          "Eduki bateraezineko kaptura errepikatua: behaketa kontraesankorrak",
        "error.captureIdentity":
          "Iritzien identitatea ezin da kapturen artean egiaztatu: Google-ren jatorrizko identifikatzaileak falta dira. Ez da aldaketarik aplikatzen bikoizketak edo bateratze okerrak saihesteko. Gorde HTMLa eta berrikusi jatorrizko fitxategiak.",
        "error.captureEmpty": "Kaptura hutsik edo osatu gabe dago",
        "error.captureOlder": "Kaptura unekoa baino lehenagokoa da",
        "error.captureAudit":
          "Kapturak auditoretza-errenkadak ditu, ez behaketak",
        "error.captureDuplicates":
          "Kapturak datu bateraezineko bikoiztuak ditu",
        "error.captureStars": "Kapturak ez du baliozko izarrik duen iritzirik",
        "error.historyEmpty":
          "Kaptura hutsik, osatu gabe edo behaketa bateraezinekin",
        "error.historyDateConflict":
          "Behaketa bateraezinak, ondorengo data fidagarririk gabe; erabili datatutako kaptura bat",
        "error.historyCurrent":
          "Ezin da indarreko kaptura zehaztu edo fitxategiak falta dira",
        "error.historyDates":
          "Historiak indarreko kapturaren data baino lehenagokoak edo berdinak diren benetako datak behar ditu",
        "error.historyContradiction":
          "Data bereko behaketa historiko kontraesankorrak",
        "error.backupAcquisition": "Eskuratzearen metadatu baliogabeak kopian",
        "error.backupDate": "Kapturaren data baliogabea kopian",
        "error.backupMode": "Kaptura-modu baliogabea kopian",
        "error.backupStore": "Kopiaren konfigurazioa beste denda batekoa da",
        "error.backupSources": "Kopiak ez du baliozko iritzi edo iturririk",
        "error.backupDuplicates":
          "Kopiak iritzien identifikatzaile bikoiztuak ditu",
        "error.backupAudit": "Auditoretza-egoera baliogabea kopian",
        "error.backupNotice": "Faltaren oharra osatu gabe kopian",
        "error.backupFormat": "Kopiaren formatu edo bertsio bateraezina",
        "error.importFiles": "Hautatu gutxienez JSONL edo JSON fitxategi bat",
        "error.importStoreIdentity":
          "Dendaren identifikatzaile bateraezinak kapturan",
        "api.invalidRunId": "Run ID baliogabea.",
        "api.validateGenerator": "Denda baliozkotzen eta emaitzak prestatzen…",
        "api.generatorResult":
          "Emaitzak prest daude, baina oraindik ez dira gehitu. Egiaztatu fitxa eta sakatu Denda baieztatu eta iritziak erabili jarraitzeko. Datu multzo osoa deskargatu da; Google-ren estaldura ez dago bermatuta.",
        "api.generatorPreview":
          "{store} · {address} · {count} iritzi · kostua: {cost}",
        "api.storeFallback": "Denda",
        "api.addressUnknown": "Helbidea zehaztu gabe",
        "api.fixConfig":
          "Zuzendu edo kendu konfigurazio-fitxategi baliogabea aplikatu aurretik.",
        "api.configMismatch":
          "Konfigurazioa ez dator bat dendarekin. Iritziak ez dira aldatu.",
        "api.invalidCapture": "Kaptura baliogabea.",
        "api.generatorApplied": "Iritziak gehitu dira. Panela sor dezakezu.",
        "api.confirmStore": "Erakutsitako fitxa zuzena dela baieztatzen duzu?",
        "api.unavailable":
          "APIa ez dago erabilgarri: Place ID edo CID egiaztagarria falta da.",
        "api.checkRun": "Exekuzioa Apify-n kontsultatzen…",
        "api.preflight": "Kontua, actor-a eta aurrekontua egiaztatzen…",
        "api.targetMissing":
          "Denda honek ez du Place ID edo CID egiaztagarririk.",
        "api.confirmRecovery":
          "Apify-n egiaztatu duzu Run ID hau zain dagoen erauzketari dagokiola? Jatorrizko denbora-tartea ez da esleituko egiaztatu gabe.",
        "api.consentRequired": "Baieztatu gastua hasi aurretik.",
        "api.starting":
          "Erauzketa abiarazten; ez errepikatu konexioak huts egiten badu.",
        "api.runStatus": "Apify-ren egoera: {status}",
        "api.cancelRemote": " · Utzi bertan behera Apify-tik.",
        "api.cancelledResults":
          "Bertan behera uztea eskatu da; emaitzak ez dira aplikatu.",
        "api.validateUpdate": "Denda baliozkotzen eta eguneratzea prestatzen…",
        "api.costUnknown": "zehaztu gabe",
        "api.updateResult":
          "{count} errenkada · kostua: {cost}. Datu multzo osoa, Google-ren estaldura egiaztatu gabe. Emaitzak prest daude, baina oraindik ez dira gehitu. Sakatu Aplikatu eguneratzea aurrebistaren azpian.",
        "api.windowUnknown": "Jatorrizko denbora-tartea egiaztatu gabe.",
        "api.limitReached": "Iritzien mugara iritsi da.",
        "api.duplicates": "ID errepikatuak: {count}.",
        "api.invalidDates": "Data baliogabeak: {count}.",
        "api.outsideWindow": "Denbora-tartetik kanpo: {count}.",
        "api.keepRun": "{detail} Gorde Run IDa berriro saiatu aurretik.",
        "api.confirmCancel":
          "Urruneko exekuzioa bertan behera utzi nahi duzu? Kostuak egon daitezke.",
        "api.cancelRequested": "Bertan behera uztea eskatu da.",
        "api.downloadProgress": "Iritziak deskargatzen: {loaded}/{total}.",
        "api.settling":
          "Erauzketa amaitu da. Apify-k emaitzak bateratu arte zain…",
        "api.counting": "Eskuragarri dauden iritzien kopurua egiaztatzen…",
        "api.validating": "Deskargatutako sorta baliozkotzen…",
        "api.querying": "Apify kontsultatzen…",
        "update.oneStore": "Fitxategiak denda bakarra izan behar du",
        "update.historyOneStore":
          "Fitxategi bakoitzak denda bakarra izan behar du",
        "update.replay":
          "Kaptura aurretik erregistratuta eta egiaztatuta dago. Datuak ez dira aldatu.",
        "update.preview":
          "{added} berri · {changed} aldatu · {repeated} errepikatu · {retained} aurreko gordeta · {flagged} falta posible berrikusteko (faltagatik bakarrik baztertu gabe). {diagnostic}. Kapturaren data: {date}. Berrikusi aplikatu aurretik.",
        "update.unknownDate": "ezezaguna",
        "update.pending":
          "Dendaren identitatea baliozkotuta. Eguneratzea zain: sakatu Aplikatu eguneratzea iritziak gehitzeko. Uneko datuak aldatu gabe daude.",
        "update.discarded": "Eguneratzea baztertu da.",
        "update.reading": "Fitxategia irakurtzen…",
        "update.importError": "Ezin izan da inportatu: {detail}",
        "update.historyReading": "Fitxategi historikoak irakurtzen…",
        "update.historyPreview":
          "{count} fitxategi historiko · {added} iritzi gehitu · {updated} behaketa historiko eguneratu · {repeated} bat-etortze gordeta. Indarreko kaptura ez da aldatzen. Estaldura egiaztatu gabe.",
        "update.historyPending":
          "Historia prest dago. Sakatu Aplikatu eguneratzea gehitzeko; uneko datuak aldatu gabe daude.",
        "update.historyError": "Ezin izan da historia inportatu: {detail}",
        "update.personPending": "Gehitu edo ezabatu zain dagoen saltzailea.",
        "update.confirmUnknownDate":
          "Kapturaren benetako data ezezaguna da. Behatutako datuak hala ere aplikatu nahi dituzu?",
        "update.applied":
          "Datuak eguneratu dira. Gorde HTMLa aldaketak mantentzeko.",
        "update.noReviews": "Ez dago esportatzeko behatutako iritzirik",
        "update.jsonlRequested": "JSONL deskarga eskatu da.",
        "update.exportError": "Ezin izan da esportatu: {detail}",
        "update.backupPendingPerson":
          "Gehitu edo ezabatu zain dagoen saltzailea esportatu aurretik.",
        "update.backupInvalid": "Berrikusi konfigurazioa esportatu aurretik.",
        "update.backupRequested": "Kopia osoa eskatu da. Egiaztatu deskarga.",
        "update.backupError": "Ezin izan da kopia esportatu: {detail}",
        "capture.local": "Tokiko kaptura",
        "status.unsaved": "Gorde gabeko aldaketak.",
        "status.saved": "Ez dago zain dagoen aldaketarik.",
        "status.savePendingUpdate":
          "Aplikatu edo baztertu zain dagoen eguneratzea gorde aurretik.",
        "status.savePendingPerson":
          "Gehitu edo ezabatu zain dagoen saltzaile berria gorde aurretik.",
        "status.saveInvalid":
          "Ezin da gorde: berrikusi zain dagoen konfigurazioa.",
        "status.saveRequested":
          "Deskarga eskatu da. Egiaztatu HTMLa gorde dela itxi aurretik.",
        "status.saveError": "Ezin izan da HTMLa prestatu: {detail}",
        "status.aliasConfirm":
          "«{alias}» aliasak hitz generikoa edo marka dirudi, eta ezin da automatikoki gehitu. Eskuz gehitu nahi duzu hala ere?",
        "status.aliasBlocked":
          "Alias horrek hitz generikoa edo marka dirudi eta ez da gehitu. Berrikusi izena edo erabili alias zehatzagoa.",
        "status.applyError": "Ezin izan da aldaketa aplikatu: {detail}",
        "status.applied": "Aldaketak aplikatu dira.",
        "status.mergeTarget": "Aukeratu bateratzearen helburuko saltzailea.",
        "status.ignored": "{name} baztertutzat markatu da.",
        "status.reactivated":
          "{name} berraktibatu da eta sailkapenean sartu da.",
        "status.merged": "{name} {target}(r)en barruan bateratu da.",
        "status.personRequired": "Idatzi saltzaile berriaren izena.",
        "status.personAdded": "{name} gehitu eta sailkapenean aktibatu da.",
        "status.aliasRequired":
          "Hautatu saltzaile bat eta idatzi alias zehatza",
        "status.aliasAdded":
          "«{alias}» aliasa gehitu da. Esportatu konfigurazioa gordetzeko.",
        "status.personFromReview":
          "{name} iritzitik sortu da. Esportatu konfigurazioa gordetzeko.",
        "status.configExported": "Konfigurazioa deskargatu da: {file}",
        "status.configExportError": "Ezin izan da esportatu: {detail}",
        "status.configReplace":
          "Uneko konfigurazioa eta zain dauden aldaketak ordeztu nahi dituzu?",
        "status.configImported": "Konfigurazioa inportatu da: {file}",
        "status.configImportedDetected":
          "Konfigurazioa inportatu da; automatikoki detektatutako saltzaile berriak: {count}.",
        "status.configImportError": "Ezin izan da inportatu: {detail}",
        "status.detected":
          "Automatikoki detektatutako saltzaileak: {count}. Esportatu konfigurazioa gordetzeko.",
        "comparison.unverified":
          "Eskuragarri dauden datuen konparazioa; estaldura egiaztatu gabe.",
        "comparison.title": "{period} aldiarekiko konparazioa",
        "comparison.detail":
          "{count} iritzi ({delta}) eta {average} batez beste ({averageDelta}).",
        "comparison.detailOne":
          "{count} iritzi ({delta}) eta {average} batez beste ({averageDelta}).",
        "comparison.partialMonth":
          "Uneko hilabetea gaur arte, aurreko hilabete osoarekin alderatuta.",
        "comparison.none": "Konparazioa ez dago erabilgarri",
        "comparison.noneDetail":
          "Ez dago alderatzeko zenbatu daitekeen aurreko daturik; horrek ez du esan nahi zero iritzi daudenik.",
        "comparison.last30": "Aurreko 30 egunak",
        "audit.edited": "editatua",
        "audit.excluded": "baztertua",
        "audit.invalidStars": "izar baliogabeak",
        "audit.check": "berrikustekoa",
        "audit.missing":
          "Falta izan daitekeen iritzia: aurreko kaptura batean agertzen zen eta ez da agertzen azken kaptura konparagarrian. Berrikusi eskuz.",
        "audit.incomparable":
          "Berrikustekoa: aurreko kaptura batean agertzen zen, baina ezin da baieztatu desagertu denik, kaptura berria agian ez delako konparagarria edo osoa.",
        "audit.unobserved":
          "Kaptura berrian ez da behatu; estaldura egiaztatu gabe.",
        "audit.provisional":
          "Berrikustekoa: ez da tarte konparagarrian behatu. Baliteke Google-k baztertu edo ezkutatu izana; desagertzea ez da baieztatu.",
        "audit.window": "Ebaluatu gabe: jatorrizko denbora-tartea ezezaguna",
        "audit.limit":
          "Ebaluatu gabe: iritzien mugara iritsi da edo muga ezezaguna da",
        "audit.budget":
          "Ebaluatu gabe: kostua edo aurrekontua ez dago behar bezala egiaztatuta",
        "audit.anomalies": "Ebaluatu gabe: IDen edo daten anomaliak erauzketan",
        "audit.dates": "Ebaluatu gabe: argitalpen-data konparaezinak",
        "audit.ids":
          "Ebaluatu gabe: Google-ren jatorrizko identifikatzaileak falta dira",
        "audit.interval": "Ebaluatu gabe: behatutako tartea ez da nahikoa",
        "audit.previous":
          "Ebaluatu gabe: ez dago data konparagarria duen aurreko kapturarik",
        "audit.noReviews":
          "Ebaluatu gabe: ez dago tarteko aurreko iritzi konparagarririk",
        "audit.counts":
          "Aurreko iritzi konparagarriak: {evaluated}; eguneratze honetan falta izan daitezkeenak: {flagged}. Estaldura egiaztatu gabe.",
        "review.noDate": "Datarik gabe",
        "review.noText": "Testurik gabe",
        "review.date": "Data",
        "review.score": "Puntuazioa",
        "review.assignment": "Esleipena",
        "review.text": "Iritzia",
        "review.correct": "Identifikazioa zuzendu",
        "review.empty": "Ez dago iritzirik iragazki honetarako.",
        "review.results":
          "Emaitzak: {count} · Aldi honetan berrikusteko egon daitezkeen faltak: {pending}",
        "review.identified": "Identifikatua",
        "review.excluded": "Editatua/baztertua",
        "review.check": "Berrikustekoa",
        "review.missing": "Baliteke falta izatea",
        "review.historical": "Ohar historikoa",
        "review.noLink": "Banakako esteka ez dago erabilgarri",
        "review.link": "Google-n ikusi ↗",
        "review.linkTitle":
          "Identifikatzailetik eratorritako esteka; baliteke Google-k kendutako iritzia ez erakustea",
        "review.existing": "Lehendik dagoen saltzailea",
        "review.exactAlias": "Alias zehatza",
        "review.addAlias": "Aliasa gehitu",
        "review.create": "Sortu",
        "config.merged": "{id} barruan bateratua",
        "config.ranked": "Sailkapenean",
        "config.ignored": "Baztertua",
        "config.detected": "Automatikoki detektatua",
        "config.nameOf": "{name}(r)en izena",
        "config.aliasesOf": "{name}(r)en aliasak",
        "config.include": "Sailkapenean/KPIetan sartu",
        "config.goalOf": "{name}(r)en helburua",
        "config.ignore": "Baztertu",
        "config.reactivate": "Berraktibatu",
        "config.mergeOf": "{name} honen barruan bateratu",
        "config.mergeInto": "Honen barruan bateratu…",
        "config.merge": "Bateratu",
        "config.aliases": "Aliasak",
        "config.actions": "Ekintzak",
        "config.empty": "Oraindik ez dago saltzailerik konfiguratuta.",
        "config.count": "{count} saltzaile",
        "config.countOne": "{count} saltzaile",
        "alert.low": "Iritziak ≤3★",
        "alert.provisional": "Falta posibleak (baztertu gabe)",
        "alert.noEvaluation":
          "Ebaluazioa erregistratu gabe; zero oharrek ez dute estaldura osoa bermatzen.",
        "alert.belowGoal": "Helburutik behera",
        "alert.none": "bat ere ez",
        "alert.empty": "Ez dago puntuazio baxuko alertarik.",
        "coverage.good": "Gomendatutako estaldura eskuragarri.",
        "coverage.goodDetail":
          "Datuek {date} datatik aurrerakoa hartzen dute eta uneko hilabetea barne dute.",
        "coverage.partial": "Estaldura partziala.",
        "coverage.partialDetail":
          "Konparazio fidagarriak egiteko, inportatu {date} datatik aurrera eta sartu uneko hilabeteko datuak. Ohar honek ez du txostena blokeatzen.",
        "coverage.invalidTitle": "Argitalpen-datak berrikusteko",
        "coverage.invalidOne":
          "{count} iritzik argitalpen-data falta du edo baliogabea du. «Inportatutako tarte osoa» aukeran gordetzen da, baina ez da data bidez mugatutako aldietan sartzen. Ohar honek ez du txostena blokeatzen.",
        "coverage.invalidMany":
          "{count} iritzik argitalpen-data falta dute edo baliogabea dute. «Inportatutako tarte osoa» aukeran gordetzen dira, baina ez dira data bidez mugatutako aldietan sartzen. Ohar honek ez du txostena blokeatzen.",
        "coverage.unverified":
          "Estaldura egiaztatu gabe: adierazleek eskuragarri dauden iritzi zenbagarriak islatzen dituzte, gordetako historia barne, ez errolda oso bat.",
        "rank.person": "Saltzailea",
        "rank.previous": "Aurreko aldia",
        "rank.trend": "Joera",
        "rank.average": "Batezbestekoa",
        "rank.goal": "Helburua",
        "rank.status": "Egoera",
        "rank.empty": "Ez dago saltzailerik sailkapenean.",
        "rank.emptyHelp":
          "Ez dago saltzailerik sailkapenean. Gehitu saltzaileak edo inportatu konfigurazio bat.",
        "rank.legend": "Semaforoa",
        "rank.legendTitle": "Helburuaren semaforoa",
        "rank.legendNote": "Banakako helburuarekiko iritzien ehunekoa.",
        "rank.band.danger": "Kritikoa",
        "rank.band.warn": "Arriskua",
        "rank.band.near": "Gertu",
        "rank.band.good": "Beteta",
        "rank.band.excellent": "Bikaina",
        "rank.top": "{total} saltzailetik lehen {shown}",
        "rank.count": "{count} saltzaile sailkapenean",
        "rank.countOne": "{count} saltzaile sailkapenean",
        "jpg.summary": "Aldiaren laburpena",
        "jpg.unverified": "Estaldura egiaztatu gabe",
        "jpg.noComparison": "Aurreko datu zenbagarririk gabe",
        "jpg.snapshotMissing": "Kaptura: data ez dago erabilgarri",
        "jpg.snapshot": "Kaptura: {date}",
        "jpg.localSource": "Iturria: tokiko inportazioa",
        "jpg.localSession": "HTML autonomoa · tokiko saioa",
        "jpg.consolidated": "{count} kaptura bateratuta",
        "jpg.consolidatedOne": "{count} kaptura bateratuta",
        "jpg.observed": "{count} behaketa gordeta · {audit} auditoretzan",
        "jpg.observedOne": "{count} behaketa gordeta · {audit} auditoretzan",
        "jpg.imported": "{count} iritzi inportatuta",
        "jpg.importedOne": "{count} iritzi inportatuta",
        "jpg.storeOnly":
          "Hainbat saltzaile aipatzen dituzten iritziak dendarako soilik zenbatzen dira.",
        language: "Hizkuntza",
        "gen.title": "Sortu tokiko panel bat, ezer instalatu gabe.",
        "gen.intro":
          "Ireki tokiko fitxategiak edo eskuratu iritziak Apify bidez. Analisiak eta panelak konexiorik, zerbitzaririk eta instalaziorik gabe funtzionatzen dute.",
        "gen.source": "1. Iritzien jatorria",
        "gen.origin": "Jatorria",
        "gen.local": "Ireki fitxategia (lineaz kanpo)",
        "gen.apify": "Eskuratu iritziak Apify bidez (linean)",
        "gen.billing":
          "Apify-k zure kontuan fakturatzen du USDtan. Ez da erauzketarik automatikoki abiarazten. Nabigatzailea ixteak ez du urruneko exekuzioa bertan behera uzten.",
        "api.token": "Apify-ren token pertsonala",
        "gen.target": "Google Maps-eko esteka edo Place ID",
        "gen.targetPlaceholder": "Partekatzeko esteka edo fitxa",
        "gen.days": "Egun naturalak (gaur barne)",
        "api.days": "Egun naturalak",
        "api.max": "Gehieneko iritzi kopurua",
        "api.budget": "Eskatutako muga (USD)",
        "gen.budgetNote":
          "Muga Apify-ri eskatzen zaio; ez da eurotan zenbateko zehatz baten baliokidea. Datek Europe/Madrid ordu-eremua erabiltzen dute.",
        "gen.consent":
          "Exekuzio bat baimentzen dut parametro hauekin eta adierazitako kostuarekin.",
        "dash.consent":
          "Exekuzio bat baimentzen dut parametro hauekin eta egon daitezkeen kostuekin.",
        "api.start": "Eskuratu iritziak",
        "api.cancel": "Utzi exekuzioa bertan behera",
        "gen.run": "Run ID (berreskuratu erauzketa errepikatu gabe)",
        "dash.run": "Run ID (berreskuratu beste erauzketa bat hasi gabe)",
        "api.resume": "Berreskuratu emaitzak",
        "api.progress": "Apify bidezko eskuratzearen aurrerapena",
        "gen.confirm": "Denda baieztatu eta iritziak erabili",
        "download.jsonl": "Deskargatu JSONL",
        "gen.downloadCopy": "Deskargatu kopia",
        "gen.config": "2. Aukerako konfigurazioa",
        "gen.configNote":
          "Aukerakoa da, baina lehen paneletik esportatzea gomendatzen dugu saltzaileak, aliasak eta helburuak gordetzeko. Detektatutako dendari dagokionean soilik aplikatzen da.",
        "gen.noConfig": "Jarraitu konfiguraziorik gabe",
        "gen.restore": "Leheneratu kopia osoa (aukerakoa)",
        "gen.backupFile": "Panelaren JSON kopia",
        "gen.restoreNote":
          "Sortzailea honen kodearekin HTML bat sortzen du, kopiaren iritziak, historia, oharrak eta konfigurazioa gordez. Ez ditu hautaketa arrunteko fitxategiak nahasten.",
        "gen.restoreButton": "Leheneratu eta sortu panela",
        "gen.selection": "3. Hautaketa",
        store: "Denda",
        "gen.chooseStore": "Aukeratu denda bat",
        "gen.multiStore":
          "Hainbat denda detektatu dira. Aukeratu denda bat haren panela sortzeko.",
        "gen.captureMode": "Kapturen erabilera",
        "gen.consolidate": "Bateratu kapturak",
        "gen.latest": "Erabili azken kaptura",
        "gen.single": "Erabili aukeratutako kaptura",
        "gen.fullCapture": "Kaptura osoa",
        summary: "Laburpena",
        "gen.files": "Hautatutako fitxategiak",
        "gen.detectedStore": "Detektatutako denda",
        "gen.selectedCapture": "Hautatutako kaptura",
        config: "Konfigurazioa",
        "gen.importedReviews": "Inportatutako iritziak",
        "gen.generate": "Sortu panela",
        "download.dashboard": "Deskargatu panela",
        "dash.brand": "Google-ko iritzien panela",
        "dash.local": "HTML autonomoa · tokiko saioa",
        "period.report": "Txostenaren aldia",
        "period.goals": "Hileko helburuak ez dira hainbanatzen.",
        "dash.save": "Gorde eguneratutako panela",
        "dash.saved": "Fitxategia gorde dut",
        "dash.mainIndicators": "Adierazle nagusiak",
        "dash.sections": "Atalak",
        ranking: "Sailkapena",
        reviews: "Iritziak",
        alerts: "Alertak",
        "dash.update": "Eguneratu datuak",
        info: "Honi buruz",
        "dash.storeSummary": "Dendaren laburpena",
        "dash.metrics": "Metrikak hautatutako aldirako berriz kalkulatuta.",
        "dash.distribution": "Puntuazioen banaketa",
        "dash.ranking": "Saltzaileen sailkapena",
        "dash.rankingRule":
          "Iritzi bat sailkapenean zenbatzen da soilik sailkapeneko saltzaile bakarra aipatzen duenean.",
        "dash.exportJpg": "Esportatu sailkapena JPG formatuan",
        "dash.downloadJpg": "Deskargatu JPG",
        "dash.explorer": "Iritzien arakatzailea",
        filter: "Iragazkia",
        all: "Guztiak",
        identified: "Identifikatuak",
        unidentified: "Identifikatu gabe",
        multiple: "Hainbat saltzaile",
        outside: "Sailkapenetik kanpo",
        excluded: "Editatuak/baztertuak",
        "dash.audit": "Berrikustekoak / falta posibleak",
        "dash.history": "Behaketa historikoak",
        "dash.low": "≤3 izar",
        search: "Bilatu",
        "dash.searchPlaceholder": "Testua edo saltzailea",
        "dash.assignNote":
          "Saltzaile bat sortzeak edo alias bat gehitzeak konfigurazio orokorra aldatzen du eta iritzi guztiak berriz kalkulatzen ditu. Iritzi batean hainbat saltzaile detektatzen badira, ez da banakako sailkapenean zenbatzen.",
        "dash.sessionAlerts": "Saioko alertak",
        "dash.sessionNote":
          "Ez dira nabigatzailean gordetzen eta fitxategia ixtean ez dira mantentzen.",
        "dash.lowReviews": "Iritziak ≤3★",
        "dash.updateTitle": "Denda honetako iritziak eguneratu",
        "dash.updateNote":
          "Inportatu denda bereko JSON edo JSONL kaptura bat. Ezagututako iritziak gordetzen dira eta behatutakoak IDaren arabera eguneratzen dira. Falta posibleak berrikusteko markatzen dira, automatikoki kendu gabe. Google-ren estaldura ez dago egiaztatuta.",
        "dash.import": "Inportatu JSON/JSONL",
        "dash.extend": "Zabaldu historia (hainbat JSON/JSONL)",
        "dash.historyNote":
          "Historiak denda honetako aurreko kapturak onartzen ditu. Indarreko kaptura gordetzen du, behaketa zaharrak data fidagarri berriagoa badago soilik eguneratzen ditu eta ez du desagertzerik baieztatzen.",
        "dash.api": "Eguneratu Apify bidez (aukerakoa, linean)",
        "dash.apiNote":
          "Berariazko ekintza baten bidez soilik abiarazten da. Zure kontua eta aurrekontua erabiltzen ditu; HTMLa ixteak ez du exekuzioa bertan behera uzten. Tokena ez da gordetzen. Berreskuratutako exekuzioak irakurtzeko soilik dira; utzi bertan behera Apify-n.",
        "dash.identity": "Denda honen identitatea",
        "dash.applyUpdate": "Aplikatu eguneratzea",
        discard: "Baztertu",
        "dash.exportObserved": "Deskargatu behatutako iritzien JSONL",
        "dash.exportFull": "Deskargatu panelaren kopia osoa (JSON)",
        "dash.downloadFull": "Deskargatu kopia osoa",
        "dash.fullNote":
          "Kopia osoak historia, oharrak eta konfigurazioa gordetzen ditu. Leheneratu sortzaile eguneratutik; ez da JSONL kaptura bat. Mantendu fitxategi hau pribatuan.",
        "dash.config": "Dendaren konfigurazioa",
        "dash.configNote":
          "Gorde panela aldaketak mantentzeko edo esportatu konfigurazioaren JSON kopia bat.",
        "dash.importConfig": "Inportatu config_tienda.json",
        "dash.applyAll": "Aplikatu aldaketa guztiak",
        "dash.exportConfig": "Esportatu konfigurazioa",
        "dash.downloadConfig": "Deskargatu konfigurazioa",
        "dash.theme": "Gai bisuala",
        "theme.blue": "Urdina",
        "theme.yellow": "Horia",
        "theme.green": "Berdea",
        "theme.warm-orange": "Laranja beroa",
        "theme.violet": "Morea",
        "dash.themeNote":
          "Aplikatu aldaketa guztiak sakatzean panelari eta JPG sailkapenari aplikatzen zaie.",
        "dash.storeGoal": "Dendaren hileko helburua",
        "dash.staffGoal": "Saltzailearen lehenetsitako helburua",
        "dash.newStaff": "Saltzaile berria",
        name: "Izena",
        "dash.aliases": "Komaz bereizitako aliasak",
        "dash.aliasPlaceholder": "aliasa, ezizena",
        "dash.addStaff": "Gehitu aktibo eta sailkapenean",
        "dash.info": "Panelaren informazioa",
        "dash.infoNote":
          "Instalatutako bertsioaren identifikazioa, iritzien datarekiko independentea.",
        "dash.version": "Kodearen bertsioa eta berrikuspena",
        "dash.channel": "Kanala",
        "dash.fingerprint": "Konpilazioaren aztarna",
        "dash.changes": "Bertsioaren aldaketa nagusiak",
        "dash.changeHistory": "Garapenaren historia",
        "dash.fingerprintNote":
          "Aztarnak muntatutako kodea identifikatzen du, ez denda edo iritziak. HTMLa gordetzeak edo kapturak inportatzeak ez du bertsioa aldatzen. Kodea eguneratzeko, leheneratu kopia osoa azken sortzailearekin.",
        "dash.internal":
          "Babestu esportatutako fitxategiak: datu pertsonalak izan ditzakete.",
        "dash.localeNote":
          "Interfazearen hizkuntza (esperimentala). Jatorrizko datuak eta kanpoko diagnostiko ezezagunak ez dira itzultzen.",
        "period.last30": "Azken 30 egunak",
        "period.current": "Uneko hilabetea",
        "period.all": "Inportatutako tarte osoa",
        "kpi.average": "Batez besteko puntuazioa",
        "kpi.googleTotal": "Google-ko iritziak guztira",
        "kpi.googleScore": "Google-ko puntuazioa",
        "kpi.storeGoal": "Dendaren helburua",
        "kpi.low": "Alertak ≤3★",
        "kpi.audit": "Berrikustekoak",
        "kpi.observed": "Behatutako iritziak · estaldura egiaztatu gabe",
        "kpi.allPeriod": "Aldiko iritzi guztiak",
        "kpi.periodReviews": "Aldiko iritziak",
        "kpi.periodRating": "Aldiko puntuazioa",
        "kpi.googleUnavailable": "Datu orokorra ez dago erabilgarri",
        "kpi.exclusions": "Baztertuak",
        "kpi.exclusionsHint":
          "Edizioa, hainbat saltzaile edo beste arrazoi batzuk",
        "filter.excludedEdited": "Edizioagatik baztertuak",
        "filter.excludedMultiple":
          "Sailkapenetik baztertuak: hainbat saltzaile",
        "filter.excludedOther": "Zenbaketaren beste bazterketa batzuk",
        "filter.computable": "Aldiko zenbagarriak",
        "filter.exclusionsAll": "Bazterketa guztiak",
        "review.exclusionsNote":
          "Bazterketek zenbatu ezin diren iritziak eta hainbat saltzaile edo konfigurazioa direla eta sailkapenetik kanpo dauden iritziak biltzen dituzte. Azken horiek dendarako zenbatzen jarraitzen dute. Alertak eta berrikusteko iritziak beste iragazki batzuekin gainjar daitezke.",
        "kpi.listing": "Google-ko fitxa",
        "kpi.session": "Saio honetako berrikuspena",
        "kpi.one": "Zenbatzeko saltzaile bat",
        "kpi.storeOnly": "Dendarako soilik zenbatzen dira",
        "kpi.noName": "Izen edo alias ezagunik gabe",
        "kpi.auditOnly": "Auditoretzarako soilik ikusgai",
        "kpi.missing": "{count} falta izan daitezke",
        "kpi.noGoal": "Ez zaio tarte osoari aplikatzen",
        "gen.reviewOne": "{count} iritzi",
        "gen.reviewMany": "{count} iritzi",
        "gen.untitledStore": "Izenik gabeko denda",
        "gen.unknownCaptureDate": "data ezezaguna",
        "gen.consolidatedSummary":
          "{captures} kaptura bateratuta · {current} uneko iritzi · {missing} falta posible · {review} berrikusteko",
        "gen.compatible": "Bateragarria · {count} saltzaile",
        "gen.importSummary":
          "{files} fitxategi · {stores} denda · {captures} kaptura",
        "gen.invalidConfig": "Konfigurazio baliogabea. Zuzendu edo kendu.",
        "gen.invalidConfigDetail": "Konfigurazio baliogabea: {detail}",
        "gen.generateError": "Ezin izan da panela sortu: {detail}",
        "gen.downloaded": "Deskargatuta: {name}",
        "gen.restoreConfirm":
          "{store} leheneratu nahi duzu: {count} iritzi, kopiaren konfigurazioarekin eta historiarekin?",
        "gen.restoreReady":
          "Leheneratzea prest dago. Ireki deskargatutako HTMLa.",
        "gen.restoreError": "Ezin izan da kopia leheneratu: {detail}",
        "gen.selectStoreError":
          "Hainbat denda detektatu dira. Aukeratu denda bat haren panela sortzeko.",
        "gen.selectCaptureNotice":
          "Hainbat kaptura detektatu dira. Bateratu ditzakezu edo kaptura oso bat erabili dendak nahastu gabe.",
        "gen.configStoreError":
          "Kargatutako konfigurazioa beste denda batekoa dela dirudi. Konfiguraziorik gabe jarrai dezakezu edo beste denda edo fitxategi bat aukeratu.",
        "gen.duplicateConflict": "Kapturak datu bateraezineko bikoiztuak ditu.",
        "gen.storeConflict":
          "Kapturek dendaren identifikatzaile bateraezinak dituzte. Hautatu banakako kaptura bat.",
        "gen.identityConflict":
          "Iritzien identitatea ezin da kapturen artean egiaztatu: Google-ren jatorrizko identifikatzaileak falta dira. Hautatu banakako kaptura bat.",
        "gen.pending": "Zain",
        "gen.unloaded": "Kargatu gabe",
        "gen.configMismatch": "Ez dator bat dendarekin",
        "gen.configWaiting": "Kargatuta · dendaren zain",
        "dash.jsonlNote":
          "JSONL kopiak azken eguneratze inkrementaleko behaketak soilik ditu, ez historia edo auditoretza-errenkadak. Gorde HTMLa historia osoa, oharrak eta konfigurazioa mantentzeko. Kopiaren estaldura ez dago egiaztatuta.",
        "dash.replaceNote":
          "Aurreko HTMLa ordezteko, aktibatu Chrome-n deskarga bakoitza non gorde galdetzeko aukera eta baieztatu ordezkapena.",
        "dash.configExportNote":
          "Konfigurazioa esportatzeak zain dauden aldaketak ere aurrez aplikatzen ditu.",
        "gen.recommended": "Gomendatutako tartea:",
        "gen.recommendedNote":
          "kargatu uneko hilabetea eta aurreko 2 hilabete osoak ondorengo konparazioetarako datu nahikoak izateko.",
        "gen.fileNote":
          "Esportatu datu multzoa JSONL formatuan ahal baduzu; JSON ere bateragarria da. Apify actor-aren esportazioak onartzen ditu",
        "gen.fileNoteEnd": ", JSON zerrendak eta",
      }),
      "gl-ES": Object.freeze({
        "release.servicesHeading": "Servizos externos",
        "release.apifyNotice":
          "Apify e o actor Compass Google Maps Reviews Scraper, mantido por Apify, son servizos externos opcionais de uso empresarial. Utiliza a túa propia conta e token. O código do actor non se distribúe con este software; as súas condicións e os dereitos de terceiros son independentes de PolyForm.",
        "release.googleNotice":
          "Google Maps é a fonte das recensións. Esta aplicación é independente e non está afiliada nin avalada por Google. Os seus termos restrinxen a descarga masiva directa ou mediante terceiros. Utilizar Apify non concede por si só dereitos de extracción nin reutilización.",
        "release.privacyHeading": "Privacidade",
        "release.privacyNotice":
          "O tratamento é local agás a adquisición externa solicitada expresamente. Non se conservan o token de Apify nin os campos de nome e perfil do autor da recensión; a adquisición solicita personalData=false. O texto, os identificadores e as estatísticas dos comerciais poden conter información persoal. Protexe os ficheiros exportados.",
        "release.changelogLink": "Historial completo de cambios",
        "release.change.about":
          "Pé de páxina compacto e sección Acerca de con licenzas, servizos externos, privacidade e novidades da versión.",
        "release.softwareHeading": "Licenza do software",
        "release.dataHeading": "Fontes de datos e atribucións",
        "release.change.footerOrganization":
          "Organización das licenzas e atribucións nos pés de páxina do xerador e do panel.",
        "release.change.regionalLocales":
          "Interface en valenciano, catalán, éuscaro e galego, con paridade de catálogo.",
        "identity.omitted":
          "Omitíronse {count} filas sen identificador orixinal verificable. Non se computan; cobertura non verificada.",
        "identity.legacy":
          "Consérvanse {count} recensións antigas con identidade non verificada. Non se fusionan automaticamente con identificadores novos.",
        "error.captureNoOriginalIds":
          "A captura non contén recensións con identificador orixinal; non se aplican cambios.",
        "release.change.originalReviewIds":
          "Identificadores orixinais obrigatorios para recensións novas; conservación de copias antigas con identidade non verificada.",
        "release.change.commercialOccurrences":
          "Coincidencia dos alias configurados cos seus separadores e atribución conservadora en listas e traducións.",
        "release.change.explicitServiceAttribution":
          "Detección automática das atribucións explícitas á persoa que prestou a atención.",
        "release.change.observedComparison":
          "Comparativas dos datos dispoñibles tras unha actualización parcial, sen agochar a incerteza da cobertura.",
        "release.change.noncommercialLicense":
          "Licenza do software PolyForm Noncommercial 1.0.0; consérvanse as licenzas de datos independentes.",
        "release.change.cspHashes":
          "Política CSP con resumos criptográficos SHA-256 para scripts e bloqueo de xestores en liña nos dous HTML autónomos.",
        "release.change.madridCalendar":
          "Datas analíticas en Europe/Madrid e aviso ao comparar un mes en curso co anterior completo.",
        "release.change.nameFallbackAudit":
          "Detección automática de comerciais máis precisa ante homógrafos, marcas e expresións comúns.",
        "release.change.accessibleCorrections":
          "Controis de corrección pregables, campos identificados e conservación do foco ao editar recensións e comerciais.",
        "release.change.uiPolish":
          "Indicadores ordenados por resultados, atribución e contexto de Google; melloras de lexibilidade e navegación sen cambios de cálculo.",
        "release.change.internalCleanup":
          "Limpeza de rutas internas herdadas e validacións compartidas de identificadores e datas, sen cambios de comportamento.",
        "release.change.catalogVerification":
          "Procedencia do INE e de Berlín verificada de novo; data de publicación do INE na atribución.",
        "release.change.internationalNames":
          "Piloto de nomes internacionais con contexto explícito e procedencia separada.",
        "release.berlinNamesCredit":
          "Datos de nomes de Berlín, 2023; selección e normalización (60 candidatos, 41 novos habilitados no piloto)",
        "release.change.multilingualContext":
          "Contextos comerciais en seis idiomas con catálogo acreditado e textos separados.",
        "release.change.editedMetadata":
          "Metadatos de edición de recensións en seis idiomas; consérvanse as datas e os textos orixinais.",
        "release.change.nameMinimization":
          "Minimización dos nomes completos inferidos; consérvanse os alias configurados.",
        "error.dashboardBytes": "O historial do panel supera os 64 MiB.",
        "error.dashboardSources": "O historial supera as 1024 fontes.",
        "error.dashboardReferences":
          "O historial supera as 250000 referencias a capturas.",
        "error.configPeople": "A configuración supera os 1000 comerciais.",
        "error.configAliases": "A configuración supera os 10000 alias.",
        "error.configDepth":
          "A configuración supera os 32 niveis de profundidade.",
        "error.configNodes": "A configuración supera os 100000 elementos.",
        "release.change.historyLimits":
          "Límites acumulados do historial e da estrutura de configuración.",
        "error.apiResponseLimit": "Unha resposta de Apify supera os 8 MiB.",
        "error.apiDatasetBytes":
          "O conxunto de datos de Apify supera os 24 MiB.",
        "error.apiJsonlBytes": "O JSONL de Apify supera os 32 MiB.",
        "release.change.apiLimits":
          "Lectura limitada de respostas e tamaño acumulado de Apify.",
        "error.limitReviewFile": "A captura supera os 32 MiB.",
        "error.limitReviewBatch": "A selección de capturas supera os 64 MiB.",
        "error.limitReviewFiles":
          "A selección supera os 128 ficheiros de recensións.",
        "error.limitReviewRows":
          "A selección supera as 50000 filas de recensións.",
        "error.limitConfig": "A configuración supera os 2 MiB.",
        "error.limitBackup": "A copia completa supera os 96 MiB.",
        "release.change.localLimits":
          "Límites de tamaño e filas nas importacións locais e na restauración.",
        "release.change.ptIt":
          "Interface en portugués de Portugal e italiano, con paridade de catálogo.",
        "release.change.catalogReady":
          "Catálogo extensible preparado para novos idiomas, con control de paridade.",
        "release.usage": "Versión estable",
        "release.candidate": "Candidato {version}",
        "release.unassembled": "Sen ensamblar (desenvolvemento)",
        "release.build": "{build} · {channel} · compilación {fingerprint}",
        "release.namesCredit":
          "Datos de nomes: INE, censos anuais de poboación, 01/01/2025 (publicado o 23/04/2026); selección e normalización (113 nomes)",
        "gen.pageTitle": "Xerador de paneis de recensións",
        "jpg.downloadError": "Non se puido xerar o JPG.",
        "release.change.metadata":
          "Metadatos de versión, atribución e avisos JPG localizados.",
        "release.change.validation":
          "Erros parametrizados de configuración e importación localizados.",
        "release.change.diagnostics":
          "Diagnósticos coñecidos de adquisición, capturas e copias localizados.",
        "release.change.generator":
          "Selección, resumo, descargas e restauración do xerador localizados.",
        "release.change.apiRedraw":
          "Mensaxes de Apify actualizadas ao cambiar o idioma nos dous HTML.",
        "release.change.generatorApi":
          "Mensaxes e resultados de Apify do xerador localizados.",
        "release.change.dashboardApi":
          "Mensaxes de adquisición de Apify do panel localizadas.",
        "release.change.preview":
          "Vistas previas, confirmacións e exportacións do panel localizadas.",
        "release.change.capture":
          "Indicadores de captura e recontos localizados ao cambiar o idioma.",
        "release.change.catalog":
          "Procedencia do catálogo de nomes documentada; cobertura preservada.",
        "release.change.license":
          "Histórico: a licenza PolyForm Small Business 1.0.0 utilizouse nunha revisión anterior; esta versión utiliza PolyForm Noncommercial 1.0.0.",
        "release.change.blue":
          "Tema azul neutro por defecto nos paneis novos; consérvanse as preferencias compatibles.",
        "release.change.config":
          "Mensaxes de configuración, asignación de comerciais e gardado localizadas.",
        "release.change.comparison":
          "Comparativas, datas visibles e diagnósticos coñecidos localizados sen alterar a analítica.",
        "release.change.tables":
          "Táboas de recensións e configuración, alertas e avisos de cobertura localizados.",
        "release.change.ranking":
          "Clasificación HTML e JPG localizada en catro idiomas (fase experimental).",
        "release.change.firstLocale":
          "Primeira fase de idiomas sen conexión: selectores, catálogo, textos estáticos e KPI (experimental).",
        "release.change.themes":
          "Cinco temas visuais reutilizables para o panel e a clasificación JPG.",
        "release.change.identity":
          "Protección fronte a identidades de recensión dubidosas e capturas contraditorias.",
        "release.change.version":
          "Información de versión e compilación integrada no panel.",
        "release.change.links":
          "Ligazóns individuais a Google e diagnóstico de posibles ausencias.",
        "release.change.incremental":
          "Actualización incremental por ID sen perder as recensións anteriores.",
        "release.change.history":
          "Importación múltiple de historiais e copia completa JSON restaurable.",
        "release.change.merge":
          "Grupos de comerciais fusionados: ignorar e reactivar conservando os alias.",
        "release.change.apify":
          "Actualización autorizada con Apify, recuperación de capturas e gardado HTML autónomo.",
        "validation.object": "debe ser un obxecto",
        "validation.text": "debe ser un texto non baleiro",
        "validation.nonNegative": "debe ser un enteiro maior ou igual ca cero",
        "validation.textList": "debe ser unha lista de textos",
        "validation.bool": "debe ser true ou false",
        "validation.ignoredOnly": "só se permite en comerciais ignorados",
        "validation.notIgnored": "non se permite en comerciais ignorados",
        "validation.selfMerge": "non pode apuntar ao propio comercial",
        "validation.mergeCycle": "detectouse un ciclo de fusións",
        "validation.mergeMissing": "o comercial de destino non existe",
        "validation.mergeChain":
          "o comercial de destino non pode estar fusionado",
        "validation.acquisition": "período, máximo ou orzamento non válido",
        "validation.list": "debe ser unha lista",
        "validation.status": "estado non válido: {value}",
        "validation.duplicate": "ID duplicado: {value}",
        "validation.expected": "debe ser {value}",
        "validation.json": "JSON non válido: {detail}",
        "importError.json": "JSON non válido ({detail})",
        "importError.jsonl": "JSONL non válido na liña {line} ({detail})",
        "importError.objectList": "agardábase un obxecto ou unha lista JSON",
        "importError.backup":
          "restaura esta copia desde o xerador, non como unha captura",
        "importError.empty": "o ficheiro está baleiro",
        "importError.format": "formato non compatible ({value})",
        "importError.noReviews": "o ficheiro non contén recensións",
        "importError.rowObject": "{location} debe ser un obxecto",
        "importError.rowIdentity":
          "{location} non contén placeId, cid, store.id nin title + address para identificar a tenda",
        "importError.identity": "identidade de tenda contraditoria",
        "importError.acquisition": "metadatos de adquisición non válidos",
        "importError.date": "data de captura non válida",
        "importError.dates": "datas de captura incompatibles",
        "importError.acquisitionConflict":
          "metadatos de adquisición incompatibles",
        "importError.line": "liña {number}",
        "importError.item": "elemento {number}",
        "importError.review": "recensión {number}",
        "importError.object": "obxecto {number}",
        "error.configUnavailable": "ConfigCodec non está dispoñible",
        "error.configStoreMismatch":
          "A configuración cargada parece ser doutra tenda. Escolle a configuración correspondente a este panel.",
        "error.configMissing": "O panel non contén tenda e configuración",
        "error.fileStoreId": "store.id non é válido para o nome do ficheiro",
        "error.aliasEmpty": "O alias non pode estar baleiro",
        "error.aliasInactive":
          "O alias só se pode engadir a un comercial activo",
        "error.nameId": "O nome non permite crear un identificador válido",
        "error.nameEmpty": "O nome do comercial non pode estar baleiro",
        "error.ignoreInactive": "Só se pode ignorar un comercial activo",
        "error.reactivateMerged":
          "Só se pode reactivar un comercial ignorado non fusionado",
        "error.selfMerge": "Un comercial non se pode fusionar consigo mesmo",
        "error.sourceInactive": "O comercial de orixe debe estar activo",
        "error.targetInactive": "O comercial de destino debe estar activo",
        "error.rankingCanvas":
          "Chrome non puido crear o lenzo da clasificación",
        "error.mapsTarget":
          "Introduce un URL de Google Maps ou un Place ID válido.",
        "error.mapsLink":
          "Usa unha ligazón de Compartir, unha ficha de Google Maps ou un Place ID.",
        "error.apiOptions":
          "Revisa o período, o máximo de recensións e o orzamento en USD.",
        "error.apiPricing":
          "Modelo de prezos de Apify non verificable; non se inicia.",
        "error.apiMinimum": "Orzamento inferior ao mínimo de Apify.",
        "error.apiIdentifier":
          "Identificador non válido. Consulta Apify antes de repetir.",
        "error.apiPending": "Recupera primeiro a execución pendente.",
        "error.apiRunIdentity": "Non se verificou a identidade da execución.",
        "error.apiRow": "Fila non válida.",
        "error.apiField": "Campo de recensión non válido.",
        "error.apiToken": "Introduce o teu token persoal de Apify.",
        "error.apiNetwork":
          "Erro de rede ou de resposta de Apify. Consulta a consola antes de repetir.",
        "error.apiAccount": "A execución non pertence á conta do token.",
        "error.apiRemoteCancel":
          "Cancela as execucións recuperadas desde Apify.",
        "error.apiBudget":
          "Límite non confirmado. Revisa o estado e o custo en Apify.",
        "error.apiAttempted":
          "Xa se intentou iniciar unha execución. Recupera o seu Run ID.",
        "error.apiActor": "Actor non verificado.",
        "error.apiDataset":
          "Conxunto de datos baleiro, non verificable ou superior ao máximo.",
        "error.apiBusy": "Xa hai unha operación en curso.",
        "error.apiOriginalAccount":
          "Usa a conta orixinal da execución pendente.",
        "error.apiTimeout":
          "Execución non exitosa ou seguimento esgotado. Conserva o Run ID.",
        "error.apiFailed": "Execución non exitosa.",
        "error.apiPartialPage":
          "Páxina incompleta; non se importan datos parciais.",
        "error.apiChangedDataset":
          "O conxunto de datos cambiou durante a descarga.",
        "error.apiStoreIdentity": "Identidade de tenda non válida.",
        "error.apiFinishedDate":
          "Data de finalización de Apify non verificable.",
        "error.captureStore":
          "A captura pertence a outra tenda ou non se pode verificar a súa identidade",
        "error.captureReplayUnknown":
          "Captura xa rexistrada sen pegada verificable; non se pode confirmar o seu contido. Conserva os datos actuais.",
        "error.captureReplayConflict":
          "Captura repetida con contido incompatible: observacións contraditorias",
        "error.captureIdentity":
          "Identidade de recensións non verificable entre capturas: faltan identificadores orixinais de Google. Non se aplican cambios para evitar duplicados ou fusións incorrectas. Conserva o HTML e revisa os ficheiros orixinais.",
        "error.captureEmpty": "A captura está baleira ou incompleta",
        "error.captureOlder": "A captura é anterior á actual",
        "error.captureAudit":
          "A captura contén filas de auditoría, non observacións",
        "error.captureDuplicates":
          "A captura contén duplicados con datos incompatibles",
        "error.captureStars":
          "A captura non contén recensións con estrelas válidas",
        "error.historyEmpty":
          "Captura baleira, incompleta ou con observacións incompatibles",
        "error.historyDateConflict":
          "Observacións incompatibles sen unha data posterior fiable; usa unha captura datada",
        "error.historyCurrent":
          "Non se pode determinar a captura vixente ou faltan ficheiros",
        "error.historyDates":
          "O historial require datas reais anteriores ou iguais á captura vixente",
        "error.historyContradiction":
          "Observacións históricas contraditorias da mesma data",
        "error.backupAcquisition":
          "Metadatos de adquisición non válidos na copia",
        "error.backupDate": "Data de captura non válida na copia",
        "error.backupMode": "Modo de captura non válido na copia",
        "error.backupStore": "A configuración da copia pertence a outra tenda",
        "error.backupSources":
          "A copia non contén recensións ou fontes válidas",
        "error.backupDuplicates":
          "A copia contén identificadores de recensión duplicados",
        "error.backupAudit": "Estado de auditoría non válido na copia",
        "error.backupNotice": "Aviso de ausencia incompleto na copia",
        "error.backupFormat": "Formato ou versión de copia non compatible",
        "error.importFiles": "Selecciona polo menos un ficheiro JSONL ou JSON",
        "error.importStoreIdentity":
          "Identificadores de tenda incompatibles na captura",
        "api.invalidRunId": "Run ID non válido.",
        "api.validateGenerator":
          "Validando a tenda e preparando os resultados…",
        "api.generatorResult":
          "Resultados preparados, aínda non incorporados. Comproba a ficha e preme Confirmar tenda e usar recensións para continuar. Conxunto de datos descargado completo; a cobertura de Google non está garantida.",
        "api.generatorPreview":
          "{store} · {address} · {count} recensións · custo: {cost}",
        "api.storeFallback": "Tenda",
        "api.addressUnknown": "Enderezo non indicado",
        "api.fixConfig":
          "Corrixe ou retira o ficheiro de configuración non válido antes de aplicar.",
        "api.configMismatch":
          "A configuración non coincide coa tenda. Non se cambiaron as recensións.",
        "api.invalidCapture": "Captura non válida.",
        "api.generatorApplied": "Recensións incorporadas. Podes xerar o panel.",
        "api.confirmStore": "Confirmas que a ficha amosada é correcta?",
        "api.unavailable":
          "API non dispoñible: falta un Place ID ou CID verificable.",
        "api.checkRun": "Consultando a execución en Apify…",
        "api.preflight": "Comprobando a conta, o actor e o orzamento…",
        "api.targetMissing":
          "Esta tenda non ten un Place ID ou CID verificable.",
        "api.confirmRecovery":
          "Comprobaches en Apify que este Run ID corresponde á extracción pendente? Non se atribuirá o intervalo orixinal sen verificalo.",
        "api.consentRequired": "Confirma o gasto antes de iniciar.",
        "api.starting":
          "Iniciando a extracción; non repitas se falla a conexión.",
        "api.runStatus": "Estado de Apify: {status}",
        "api.cancelRemote": " · Cancela desde Apify.",
        "api.cancelledResults":
          "Cancelación solicitada; resultados non aplicados.",
        "api.validateUpdate": "Validando a tenda e preparando a actualización…",
        "api.costUnknown": "non indicado",
        "api.updateResult":
          "{count} filas · custo: {cost}. Conxunto de datos completo, cobertura de Google non verificada. Resultados preparados, aínda non integrados. Preme Aplicar actualización debaixo da vista previa.",
        "api.windowUnknown": "Intervalo orixinal non comprobado.",
        "api.limitReached": "Límite de recensións acadado.",
        "api.duplicates": "ID repetidos: {count}.",
        "api.invalidDates": "Datas non válidas: {count}.",
        "api.outsideWindow": "Fóra do intervalo: {count}.",
        "api.keepRun": "{detail} Conserva o Run ID antes de repetir.",
        "api.confirmCancel": "Cancelar a execución remota? Pode haber cargos.",
        "api.cancelRequested": "Cancelación solicitada.",
        "api.downloadProgress": "Descargando recensións: {loaded} de {total}.",
        "api.settling":
          "Extracción finalizada. Agardando a que Apify consolide os resultados…",
        "api.counting": "Comprobando o número de recensións dispoñibles…",
        "api.validating": "Validando o lote descargado…",
        "api.querying": "Consultando Apify…",
        "update.oneStore": "O ficheiro debe conter unha única tenda",
        "update.historyOneStore": "Cada ficheiro debe conter unha única tenda",
        "update.replay":
          "Captura xa rexistrada e verificada. Non se modificaron os datos.",
        "update.preview":
          "{added} novas · {changed} modificadas · {repeated} repetidas · {retained} anteriores conservadas · {flagged} posibles ausencias por revisar (sen excluír pola mera ausencia). {diagnostic}. Data de captura: {date}. Revisa antes de aplicar.",
        "update.unknownDate": "descoñecida",
        "update.pending":
          "Identidade da tenda validada. Actualización pendente: preme Aplicar actualización para integrar as recensións. Os datos actuais seguen sen cambios.",
        "update.discarded": "Actualización descartada.",
        "update.reading": "Lendo o ficheiro…",
        "update.importError": "Non se puido importar: {detail}",
        "update.historyReading": "Lendo os ficheiros históricos…",
        "update.historyPreview":
          "{count} ficheiros históricos · {added} recensións engadidas · {updated} observacións históricas actualizadas · {repeated} coincidencias conservadas. A captura vixente non cambia. Cobertura non verificada.",
        "update.historyPending":
          "Historial preparado. Preme Aplicar actualización para incorporalo; os datos actuais seguen sen cambios.",
        "update.historyError": "Non se puido importar o historial: {detail}",
        "update.personPending": "Engade ou borra o comercial pendente.",
        "update.confirmUnknownDate":
          "A data real de captura é descoñecida. Aplicar igualmente os datos observados?",
        "update.applied":
          "Datos actualizados. Garda o HTML para conservar os cambios.",
        "update.noReviews": "Non hai recensións observadas para exportar",
        "update.jsonlRequested": "Descarga JSONL solicitada.",
        "update.exportError": "Non se puido exportar: {detail}",
        "update.backupPendingPerson":
          "Engade ou borra o comercial pendente antes de exportar.",
        "update.backupInvalid": "Revisa a configuración antes de exportar.",
        "update.backupRequested":
          "Copia completa solicitada. Comproba a descarga.",
        "update.backupError": "Non se puido exportar a copia: {detail}",
        "capture.local": "Captura local",
        "status.unsaved": "Cambios pendentes de gardar.",
        "status.saved": "Sen cambios pendentes.",
        "status.savePendingUpdate":
          "Aplica ou descarta a actualización pendente antes de gardar.",
        "status.savePendingPerson":
          "Engade ou borra o novo comercial pendente antes de gardar.",
        "status.saveInvalid":
          "Non se pode gardar: revisa a configuración pendente.",
        "status.saveRequested":
          "Descarga solicitada. Comproba que o HTML se gardou antes de pechar.",
        "status.saveError": "Non se puido preparar o HTML: {detail}",
        "status.aliasConfirm":
          "O alias «{alias}» parece unha palabra xenérica ou marca e non se pode engadir automaticamente. Queres engadilo manualmente de todos os xeitos?",
        "status.aliasBlocked":
          "Ese alias parece unha palabra xenérica ou marca e non se engadiu. Revisa o nome ou usa un alias máis específico.",
        "status.applyError": "Non se puido aplicar o cambio: {detail}",
        "status.applied": "Cambios aplicados.",
        "status.mergeTarget": "Escolle o comercial de destino da fusión.",
        "status.ignored": "{name} marcouse como Ignorado.",
        "status.reactivated": "{name} reactivouse e entra na clasificación.",
        "status.merged": "{name} fusionouse dentro de {target}.",
        "status.personRequired": "Escribe o nome do novo comercial.",
        "status.personAdded": "{name} engadido e activado na clasificación.",
        "status.aliasRequired":
          "Selecciona un comercial e escribe o alias exacto",
        "status.aliasAdded":
          "Alias «{alias}» engadido. Exporta a configuración para conservalo.",
        "status.personFromReview":
          "{name} creado desde a recensión. Exporta a configuración para conservalo.",
        "status.configExported": "Configuración descargada: {file}",
        "status.configExportError": "Non se puido exportar: {detail}",
        "status.configReplace":
          "Substituír a configuración actual e os seus cambios pendentes?",
        "status.configImported": "Configuración importada: {file}",
        "status.configImportedDetected":
          "Configuración importada; novos comerciais detectados automaticamente: {count}.",
        "status.configImportError": "Non se puido importar: {detail}",
        "status.detected":
          "Comerciais detectados automaticamente: {count}. Exporta a configuración para conservalos.",
        "comparison.unverified":
          "Comparativa de datos dispoñibles; cobertura non verificada.",
        "comparison.title": "Comparación con {period}",
        "comparison.detail":
          "{count} recensións ({delta}) e {average} de media ({averageDelta}).",
        "comparison.detailOne":
          "{count} recensión ({delta}) e {average} de media ({averageDelta}).",
        "comparison.partialMonth":
          "Mes en curso ata hoxe fronte ao mes anterior completo.",
        "comparison.none": "Comparación non dispoñible",
        "comparison.noneDetail":
          "Non hai datos anteriores computables para comparar; non equivale a cero recensións.",
        "comparison.last30": "30 días anteriores",
        "audit.edited": "editada",
        "audit.excluded": "excluída",
        "audit.invalidStars": "estrelas non válidas",
        "audit.check": "por revisar",
        "audit.missing":
          "Posible recensión ausente: aparecía nunha captura anterior e non aparece na captura comparable máis recente. Revisa manualmente.",
        "audit.incomparable":
          "Por revisar: aparecía nunha captura anterior, pero non se pode confirmar se desapareceu porque a captura nova podería non ser comparable ou completa.",
        "audit.unobserved":
          "Non observada na nova captura; cobertura non verificada.",
        "audit.provisional":
          "Por revisar: non observada dentro do intervalo comparable. Google pode omitila ou ocultala; non se confirma a súa desaparición.",
        "audit.window": "Non avaliadas: intervalo orixinal descoñecido",
        "audit.limit":
          "Non avaliadas: límite de recensións acadado ou descoñecido",
        "audit.budget":
          "Non avaliadas: custo ou orzamento insuficientemente acreditado",
        "audit.anomalies":
          "Non avaliadas: anomalías de ID ou datas na extracción",
        "audit.dates": "Non avaliadas: datas de publicación non comparables",
        "audit.ids":
          "Non avaliadas: faltan identificadores orixinais de Google",
        "audit.interval": "Non avaliadas: intervalo observado insuficiente",
        "audit.previous":
          "Non avaliadas: non hai unha captura anterior con data comparable",
        "audit.noReviews":
          "Non avaliadas: non hai recensións previas comparables no intervalo",
        "audit.counts":
          "Recensións previas comparables: {evaluated}; posibles ausencias nesta actualización: {flagged}. Cobertura non verificada.",
        "review.noDate": "Sen data",
        "review.noText": "Sen texto",
        "review.date": "Data",
        "review.score": "Nota",
        "review.assignment": "Asignación",
        "review.text": "Recensión",
        "review.correct": "Corrixir a identificación",
        "review.empty": "Non hai recensións para este filtro.",
        "review.results":
          "Resultados: {count} · Posibles ausencias por revisar neste período: {pending}",
        "review.identified": "Identificada",
        "review.excluded": "Editada/excluída",
        "review.check": "Por revisar",
        "review.missing": "Posiblemente ausente",
        "review.historical": "Observación histórica",
        "review.noLink": "Ligazón individual non dispoñible",
        "review.link": "Ver en Google ↗",
        "review.linkTitle":
          "Ligazón derivada do identificador; Google pode non amosar unha recensión retirada",
        "review.existing": "Comercial existente",
        "review.exactAlias": "Alias exacto",
        "review.addAlias": "Engadir alias",
        "review.create": "Crear",
        "config.merged": "Fusionado dentro de {id}",
        "config.ranked": "Na clasificación",
        "config.ignored": "Ignorado",
        "config.detected": "Detectado automaticamente",
        "config.nameOf": "Nome de {name}",
        "config.aliasesOf": "Alias de {name}",
        "config.include": "Incluír na clasificación/KPI",
        "config.goalOf": "Obxectivo de {name}",
        "config.ignore": "Ignorar",
        "config.reactivate": "Reactivar",
        "config.mergeOf": "Fusionar {name} dentro de",
        "config.mergeInto": "Fusionar dentro de…",
        "config.merge": "Fusionar",
        "config.aliases": "Alias",
        "config.actions": "Accións",
        "config.empty": "Aínda non hai comerciais configurados.",
        "config.count": "{count} comerciais",
        "config.countOne": "{count} comercial",
        "alert.low": "Recensións ≤3★",
        "alert.provisional": "Posibles ausencias (sen excluír)",
        "alert.noEvaluation":
          "Avaliación non rexistrada; cero avisos non implica cobertura completa.",
        "alert.belowGoal": "Por debaixo do obxectivo",
        "alert.none": "ningún",
        "alert.empty": "Non hai alertas de puntuación baixa.",
        "coverage.good": "Cobertura recomendada dispoñible.",
        "coverage.goodDetail":
          "Os datos abranguen desde {date} e inclúen o mes actual.",
        "coverage.partial": "Cobertura parcial.",
        "coverage.partialDetail":
          "Para comparacións fiables, importa desde {date} e inclúe datos do mes actual. Este aviso non bloquea o informe.",
        "coverage.invalidTitle": "Datas de publicación por revisar",
        "coverage.invalidOne":
          "{count} recensión ten unha data de publicación ausente ou non válida. Consérvase en «Todo o intervalo importado», pero non se inclúe en períodos delimitados por data. Este aviso non bloquea o informe.",
        "coverage.invalidMany":
          "{count} recensións teñen unha data de publicación ausente ou non válida. Consérvanse en «Todo o intervalo importado», pero non se inclúen en períodos delimitados por data. Este aviso non bloquea o informe.",
        "coverage.unverified":
          "Cobertura non verificada: os indicadores reflicten as recensións computables dispoñibles, incluído o historial conservado, non un censo completo.",
        "rank.person": "Comercial",
        "rank.previous": "Período ant.",
        "rank.trend": "Tendencia",
        "rank.average": "Media",
        "rank.goal": "Obxectivo",
        "rank.status": "Estado",
        "rank.empty": "Non hai comerciais na clasificación.",
        "rank.emptyHelp":
          "Non hai comerciais na clasificación. Engádeos ou importa unha configuración.",
        "rank.legend": "Semáforo",
        "rank.legendTitle": "Semáforo do obxectivo",
        "rank.legendNote":
          "Porcentaxe de recensións respecto do obxectivo individual.",
        "rank.band.danger": "Crítico",
        "rank.band.warn": "Risco",
        "rank.band.near": "Preto",
        "rank.band.good": "Cumprido",
        "rank.band.excellent": "Excelente",
        "rank.top": "Os {shown} primeiros de {total} comerciais",
        "rank.count": "{count} comerciais na clasificación",
        "rank.countOne": "{count} comercial na clasificación",
        "jpg.summary": "Resumo do período",
        "jpg.unverified": "Cobertura non verificada",
        "jpg.noComparison": "Sen datos anteriores computables",
        "jpg.snapshotMissing": "Captura: data non dispoñible",
        "jpg.snapshot": "Captura: {date}",
        "jpg.localSource": "Fonte: importación local",
        "jpg.localSession": "HTML autónomo · sesión local",
        "jpg.consolidated": "{count} capturas consolidadas",
        "jpg.consolidatedOne": "{count} captura consolidada",
        "jpg.observed":
          "{count} observacións conservadas · {audit} en auditoría",
        "jpg.observedOne":
          "{count} observación conservada · {audit} en auditoría",
        "jpg.imported": "{count} recensións importadas",
        "jpg.importedOne": "{count} recensión importada",
        "jpg.storeOnly":
          "As recensións con varios comerciais computan só para a tenda.",
        language: "Idioma",
        "gen.title": "Xera un panel local, sen instalar nada.",
        "gen.intro":
          "Abre ficheiros locais ou obtén recensións mediante Apify. A análise e o panel funcionan sen conexión, sen servidor nin instalación.",
        "gen.source": "1. Orixe das recensións",
        "gen.origin": "Orixe",
        "gen.local": "Abrir ficheiro (sen conexión)",
        "gen.apify": "Obter recensións mediante Apify (en liña)",
        "gen.billing":
          "Apify factura en USD á túa conta. Non se inicia ningunha extracción automaticamente. Pechar o navegador non cancela unha execución remota.",
        "api.token": "Token persoal de Apify",
        "gen.target": "Ligazón de Google Maps ou Place ID",
        "gen.targetPlaceholder": "Ligazón de Compartir ou ficha",
        "gen.days": "Días naturais (incluído hoxe)",
        "api.days": "Días naturais",
        "api.max": "Máximo de recensións",
        "api.budget": "Límite solicitado (USD)",
        "gen.budgetNote":
          "O límite solicítase a Apify; non equivale a un importe exacto en euros. As datas usan a zona Europe/Madrid.",
        "gen.consent":
          "Autorizo unha execución con estes parámetros e o custo indicado.",
        "dash.consent":
          "Autorizo unha execución con estes parámetros e posibles cargos.",
        "api.start": "Obter recensións",
        "api.cancel": "Cancelar execución",
        "gen.run": "Run ID (recuperar sen repetir a extracción)",
        "dash.run": "Run ID (recuperar sen iniciar outra extracción)",
        "api.resume": "Recuperar resultados",
        "api.progress": "Progreso da adquisición con Apify",
        "gen.confirm": "Confirmar tenda e usar recensións",
        "download.jsonl": "Descargar JSONL",
        "gen.downloadCopy": "Descargar copia",
        "gen.config": "2. Configuración opcional",
        "gen.configNote":
          "É opcional, pero recomendamos exportala desde o primeiro panel para conservar comerciais, alias e obxectivos. Só se aplica cando corresponde á tenda detectada.",
        "gen.noConfig": "Continuar sen configuración",
        "gen.restore": "Restaurar copia completa (opcional)",
        "gen.backupFile": "Copia JSON do panel",
        "gen.restoreNote":
          "Xera un HTML co código deste xerador conservando recensións, historial, avisos e configuración da copia. Non mestura os ficheiros da selección normal.",
        "gen.restoreButton": "Restaurar e xerar panel",
        "gen.selection": "3. Selección",
        store: "Tenda",
        "gen.chooseStore": "Escolle unha tenda",
        "gen.multiStore":
          "Detectáronse varias tendas. Escolle unha tenda para xerar o seu panel.",
        "gen.captureMode": "Uso de capturas",
        "gen.consolidate": "Consolidar capturas",
        "gen.latest": "Usar a última captura",
        "gen.single": "Usar a captura escollida",
        "gen.fullCapture": "Captura completa",
        summary: "Resumo",
        "gen.files": "Ficheiros seleccionados",
        "gen.detectedStore": "Tenda detectada",
        "gen.selectedCapture": "Captura seleccionada",
        config: "Configuración",
        "gen.importedReviews": "Recensións importadas",
        "gen.generate": "Xerar panel",
        "download.dashboard": "Descargar panel",
        "dash.brand": "Panel de recensións de Google",
        "dash.local": "HTML autónomo · sesión local",
        "period.report": "Período do informe",
        "period.goals": "Os obxectivos mensuais non se ratean.",
        "dash.save": "Gardar panel actualizado",
        "dash.saved": "Gardei o ficheiro",
        "dash.mainIndicators": "Indicadores principais",
        "dash.sections": "Seccións",
        ranking: "Clasificación",
        reviews: "Recensións",
        alerts: "Alertas",
        "dash.update": "Actualizar datos",
        info: "Acerca de",
        "dash.storeSummary": "Resumo da tenda",
        "dash.metrics": "Métricas recalculadas para o período seleccionado.",
        "dash.distribution": "Distribución de puntuacións",
        "dash.ranking": "Clasificación comercial",
        "dash.rankingRule":
          "Unha recensión só computa na clasificación cando menciona exactamente un comercial da clasificación.",
        "dash.exportJpg": "Exportar clasificación en JPG",
        "dash.downloadJpg": "Descargar JPG",
        "dash.explorer": "Explorador de recensións",
        filter: "Filtro",
        all: "Todas",
        identified: "Identificadas",
        unidentified: "Sen identificar",
        multiple: "Varios comerciais",
        outside: "Fóra da clasificación",
        excluded: "Editadas/excluídas",
        "dash.audit": "Por revisar / posibles ausentes",
        "dash.history": "Observacións históricas",
        "dash.low": "≤3 estrelas",
        search: "Buscar",
        "dash.searchPlaceholder": "Texto ou comercial",
        "dash.assignNote":
          "Crear un comercial ou engadir un alias modifica a configuración global e recalcula todas as recensións. Se se detectan varios comerciais nunha recensión, non suma á clasificación individual.",
        "dash.sessionAlerts": "Alertas de sesión",
        "dash.sessionNote":
          "Non se gardan no navegador nin persisten ao pechar o ficheiro.",
        "dash.lowReviews": "Recensións ≤3★",
        "dash.updateTitle": "Actualizar recensións desta tenda",
        "dash.updateNote":
          "Importa unha captura JSON ou JSONL da mesma tenda. As recensións coñecidas consérvanse e as observadas actualízanse por ID. As posibles ausencias márcanse para revisión sen descontalas automaticamente. A cobertura de Google non está verificada.",
        "dash.import": "Importar JSON/JSONL",
        "dash.extend": "Ampliar historial (varios JSON/JSONL)",
        "dash.historyNote":
          "O historial admite capturas anteriores desta tenda. Conserva a captura vixente, actualiza observacións antigas só se hai unha data fiable máis recente e non confirma desaparicións.",
        "dash.api": "Actualizar mediante Apify (opcional, en liña)",
        "dash.apiNote":
          "Só se inicia por acción expresa. Usa a túa conta e orzamento; pechar o HTML non cancela a execución. O token non se garda. As execucións recuperadas son de só lectura; cancélaas en Apify.",
        "dash.identity": "Identidade desta tenda",
        "dash.applyUpdate": "Aplicar actualización",
        discard: "Descartar",
        "dash.exportObserved": "Descargar JSONL de recensións observadas",
        "dash.exportFull": "Descargar copia completa do panel (JSON)",
        "dash.downloadFull": "Descargar copia completa",
        "dash.fullNote":
          "A copia completa conserva o historial, os avisos e a configuración. Restáuraa desde o xerador actualizado; non é unha captura JSONL. Mantén este ficheiro privado.",
        "dash.config": "Configuración da tenda",
        "dash.configNote":
          "Garda o panel para conservar os cambios ou exporta unha copia de configuración JSON.",
        "dash.importConfig": "Importar config_tienda.json",
        "dash.applyAll": "Aplicar todos os cambios",
        "dash.exportConfig": "Exportar configuración",
        "dash.downloadConfig": "Descargar configuración",
        "dash.theme": "Tema visual",
        "theme.blue": "Azul",
        "theme.yellow": "Amarelo",
        "theme.green": "Verde",
        "theme.warm-orange": "Laranxa cálida",
        "theme.violet": "Violeta",
        "dash.themeNote":
          "Aplícase ao panel e á clasificación JPG ao premer Aplicar todos os cambios.",
        "dash.storeGoal": "Obxectivo mensual da tenda",
        "dash.staffGoal": "Obxectivo comercial por defecto",
        "dash.newStaff": "Novo comercial",
        name: "Nome",
        "dash.aliases": "Alias separados por comas",
        "dash.aliasPlaceholder": "alias, alcume",
        "dash.addStaff": "Engadir activo e na clasificación",
        "dash.info": "Información do panel",
        "dash.infoNote":
          "Identificación da versión instalada, independente da data das recensións.",
        "dash.version": "Versión do código e revisión",
        "dash.channel": "Canle",
        "dash.fingerprint": "Pegada de compilación",
        "dash.changes": "Cambios destacados da versión",
        "dash.changeHistory": "Historial de desenvolvemento",
        "dash.fingerprintNote":
          "A pegada identifica o código ensamblado, non a tenda nin as recensións. Gardar o HTML ou importar capturas non cambia a versión. Para actualizar o código, restaura unha copia completa co xerador máis recente.",
        "dash.internal":
          "Protexe os ficheiros exportados: poden conter datos persoais.",
        "dash.localeNote":
          "Idioma da interface (experimental). Os datos orixinais e os diagnósticos externos descoñecidos non se traducen.",
        "period.last30": "Últimos 30 días",
        "period.current": "Mes en curso",
        "period.all": "Todo o intervalo importado",
        "kpi.average": "Nota media",
        "kpi.googleTotal": "Total de recensións de Google",
        "kpi.googleScore": "Puntuación de Google",
        "kpi.storeGoal": "Obxectivo da tenda",
        "kpi.low": "Alertas ≤3★",
        "kpi.audit": "Por revisar",
        "kpi.observed": "Recensións observadas · cobertura non verificada",
        "kpi.allPeriod": "Todas as recensións do período",
        "kpi.periodReviews": "Recensións do período",
        "kpi.periodRating": "Nota do período",
        "kpi.googleUnavailable": "Dato global non dispoñible",
        "kpi.exclusions": "Excluídas",
        "kpi.exclusionsHint": "Edición, varios comerciais ou outras causas",
        "filter.excludedEdited": "Excluídas por edición",
        "filter.excludedMultiple":
          "Excluídas da clasificación: varios comerciais",
        "filter.excludedOther": "Outras exclusións do cómputo",
        "filter.computable": "Computables do período",
        "filter.exclusionsAll": "Todas as exclusións",
        "review.exclusionsNote":
          "As exclusións agrupan recensións non computables e recensións fóra da clasificación por varios comerciais ou pola configuración. Estas últimas seguen contando para a tenda. As alertas e as recensións por revisar poden solaparse con outros filtros.",
        "kpi.listing": "Ficha de Google",
        "kpi.session": "Revisión durante esta sesión",
        "kpi.one": "Un comercial computable",
        "kpi.storeOnly": "Computan só para a tenda",
        "kpi.noName": "Sen nome nin alias recoñecido",
        "kpi.auditOnly": "Visibles só para auditoría",
        "kpi.missing": "{count} posibles ausentes",
        "kpi.noGoal": "Non se aplica ao intervalo completo",
        "gen.reviewOne": "{count} recensión",
        "gen.reviewMany": "{count} recensións",
        "gen.untitledStore": "Tenda sen título",
        "gen.unknownCaptureDate": "data descoñecida",
        "gen.consolidatedSummary":
          "{captures} capturas consolidadas · {current} recensións actuais · {missing} posibles ausentes · {review} por revisar",
        "gen.compatible": "Compatible · {count} comerciais",
        "gen.importSummary":
          "{files} ficheiros · {stores} tendas · {captures} capturas",
        "gen.invalidConfig": "Configuración non válida. Corríxea ou retíraa.",
        "gen.invalidConfigDetail": "Configuración non válida: {detail}",
        "gen.generateError": "Non se puido xerar o panel: {detail}",
        "gen.downloaded": "Descargado: {name}",
        "gen.restoreConfirm":
          "Restaurar {store}: {count} recensións, coa configuración e o historial da copia?",
        "gen.restoreReady": "Restauración preparada. Abre o HTML descargado.",
        "gen.restoreError": "Non se puido restaurar a copia: {detail}",
        "gen.selectStoreError":
          "Detectáronse varias tendas. Escolle unha tenda para xerar o seu panel.",
        "gen.selectCaptureNotice":
          "Detectáronse varias capturas. Podes consolidalas ou usar unha captura completa sen mesturar tendas.",
        "gen.configStoreError":
          "A configuración cargada parece ser doutra tenda. Podes continuar sen configuración ou escoller outra tenda ou ficheiro.",
        "gen.duplicateConflict":
          "A captura contén duplicados con datos incompatibles.",
        "gen.storeConflict":
          "As capturas conteñen identificadores de tenda incompatibles. Selecciona unha captura individual.",
        "gen.identityConflict":
          "Identidade de recensión non verificable entre capturas: faltan identificadores orixinais de Google. Selecciona unha captura individual.",
        "gen.pending": "Pendente",
        "gen.unloaded": "Sen cargar",
        "gen.configMismatch": "Non coincide coa tenda",
        "gen.configWaiting": "Cargada · pendente de tenda",
        "dash.jsonlNote":
          "A copia JSONL inclúe unicamente as observacións da última actualización incremental, non o historial nin as filas de auditoría. Garda o HTML para conservar todo o historial, os avisos e a configuración. A cobertura da copia non está verificada.",
        "dash.replaceNote":
          "Para substituír o HTML anterior, activa en Chrome a opción de preguntar onde gardar cada descarga e confirma a substitución.",
        "dash.configExportNote":
          "Exportar a configuración tamén aplica antes os cambios pendentes.",
        "gen.recommended": "Intervalo recomendado:",
        "gen.recommendedNote":
          "carga o mes en curso e os 2 meses anteriores completos para dispoñer de datos suficientes para comparacións posteriores.",
        "gen.fileNote":
          "Exporta o conxunto de datos en JSONL se podes; JSON tamén é compatible. Admite exportacións do actor de Apify",
        "gen.fileNoteEnd": ", listas JSON e",
      }),
      "pt-PT": Object.freeze({
        "release.servicesHeading": "Serviços externos",
        "release.apifyNotice":
          "Apify e o actor Compass Google Maps Reviews Scraper, mantido pela Apify, são serviços externos opcionais para uso empresarial. Utilize a sua própria conta e token. O código do actor não é distribuído com este software; as suas condições e os direitos de terceiros são independentes da PolyForm.",
        "release.googleNotice":
          "O Google Maps é a fonte das avaliações. Esta aplicação é independente e não está afiliada nem é apoiada pela Google. Os seus termos restringem a transferência em massa direta ou através de terceiros. Utilizar a Apify não concede por si só direitos de extração ou reutilização.",
        "release.privacyHeading": "Privacidade",
        "release.privacyNotice":
          "O processamento é local, exceto na aquisição externa solicitada expressamente. O token da Apify e os campos de nome e perfil do autor da avaliação não são conservados; a aquisição solicita personalData=false. O texto, os identificadores e as estatísticas dos comerciais podem conter informações pessoais. Proteja os ficheiros exportados.",
        "release.changelogLink": "Histórico completo de alterações",
        "release.change.about":
          "Rodapé compacto e secção Sobre com licenças, serviços externos, privacidade e novidades da versão.",
        "release.softwareHeading": "Licença do software",
        "release.dataHeading": "Fontes de dados e atribuições",
        "release.change.footerOrganization":
          "Organização das licenças e atribuições nos rodapés do gerador e do painel.",
        "release.change.regionalLocales":
          "Interface em valenciano, catalão, basco e galego, com paridade de catálogo.",
        "identity.omitted":
          "Foram omitidas {count} linhas sem identificador original verificável. Não são contabilizadas; cobertura não verificada.",
        "identity.legacy":
          "São conservadas {count} avaliações antigas com identidade não verificada. Não são fundidas automaticamente com novos identificadores.",
        "error.captureNoOriginalIds":
          "A captura não contém avaliações com identificador original; não são aplicadas alterações.",
        "release.change.originalReviewIds":
          "Identificadores originais obrigatórios para novas avaliações; conservação de cópias antigas com identidade não verificada.",
        "release.change.explicitServiceAttribution":
          "Deteção automática de menções explícitas a quem prestou o atendimento.",
        "release.change.commercialOccurrences":
          "Correspondência de aliases configurados com os respetivos separadores e atribuição prudente em listas e traduções.",
        "release.change.observedComparison":
          "Comparações dos dados disponíveis após atualização parcial, mantendo o aviso de cobertura.",
        "release.change.noncommercialLicense":
          "Licença do software PolyForm Noncommercial 1.0.0; mantidas as licenças de dados independentes.",
        "release.change.cspHashes":
          "Política CSP com hashes SHA-256 para scripts e bloqueio de manipuladores inline em ambos os HTML autónomos.",
        "release.change.madridCalendar":
          "Datas analíticas em Europe/Madrid e aviso na comparação do mês em curso com o mês anterior completo.",
        "release.change.nameFallbackAudit":
          "Deteção automática de comerciais mais precisa perante homógrafos, marcas e expressões comuns.",
        "release.change.accessibleCorrections":
          "Controlos de correção recolhíveis, campos identificados e foco preservado ao editar avaliações e comerciais.",
        "release.change.uiPolish":
          "Indicadores agrupados por resultados, atribuição e contexto Google; legibilidade e navegação melhoradas sem alterar os cálculos.",
        "release.change.internalCleanup":
          "Remoção de caminhos internos legados e validação partilhada de identificadores e datas, sem alterações de comportamento.",
        "release.change.catalogVerification":
          "Proveniência do INE e de Berlim novamente verificada; data de publicação do INE na atribuição.",
        "release.change.internationalNames":
          "Piloto de nomes internacionais com contexto explícito e proveniência separada.",
        "release.berlinNamesCredit":
          "Dados de nomes de Berlim, 2023; seleção e normalização (60 candidatos, 41 novos ativos no piloto)",
        "release.change.multilingualContext":
          "Contextos comerciais em seis idiomas com catálogo documentado e textos separados.",
        "release.change.editedMetadata":
          "Metadados de edição de avaliações em seis idiomas; datas e textos originais preservados.",
        "release.change.nameMinimization":
          "Minimização de nomes completos inferidos; aliases configurados preservados.",
        "error.dashboardBytes": "O histórico do painel excede 64 MiB.",
        "error.dashboardSources": "O histórico excede 1024 fontes.",
        "error.dashboardReferences":
          "O histórico excede 250000 referências a capturas.",
        "error.configPeople": "A configuração excede 1000 comerciais.",
        "error.configAliases": "A configuração excede 10000 aliases.",
        "error.configDepth": "A configuração excede 32 níveis de profundidade.",
        "error.configNodes": "A configuração excede 100000 elementos.",
        "release.change.historyLimits":
          "Limites acumulados do histórico e da estrutura de configuração.",
        "error.apiResponseLimit": "Uma resposta da Apify excede 8 MiB.",
        "error.apiDatasetBytes": "O dataset da Apify excede 24 MiB.",
        "error.apiJsonlBytes": "O JSONL da Apify excede 32 MiB.",
        "release.change.apiLimits":
          "Leitura limitada de respostas e tamanho acumulado da Apify.",
        "error.limitReviewFile": "A captura excede 32 MiB.",
        "error.limitReviewBatch": "As capturas selecionadas excedem 64 MiB.",
        "error.limitReviewFiles":
          "A seleção excede 128 ficheiros de avaliações.",
        "error.limitReviewRows":
          "A seleção excede 50 000 linhas de avaliações.",
        "error.limitConfig": "A configuração excede 2 MiB.",
        "error.limitBackup": "A cópia completa excede 96 MiB.",
        "release.change.localLimits":
          "Limites de tamanho e linhas nas importações locais e no restauro.",
        "release.change.catalogReady":
          "Catálogo extensível preparado para novos idiomas, com verificação de paridade.",
        "release.usage": "Versão estável",
        "release.candidate": "Candidato {version}",
        "release.unassembled": "Não compilado (desenvolvimento)",
        "release.build": "{build} · {channel} · compilação {fingerprint}",
        "release.namesCredit":
          "Dados de nomes: INE, Censos anuales de población, 01/01/2025 (publicado a 23/04/2026); seleção e normalização (113 nomes)",
        "gen.pageTitle": "Gerador de painel de avaliações",
        "jpg.downloadError": "Não foi possível gerar o JPG.",
        "release.change.metadata":
          "Metadados de versão, atribuição e avisos JPG localizados.",
        "release.change.validation":
          "Erros parametrizados de configuração e importação localizados.",
        "release.change.diagnostics":
          "Diagnósticos conhecidos de aquisição, capturas e cópias localizados.",
        "release.change.generator":
          "Seleção, resumo, transferências e restauro do gerador localizados.",
        "release.change.apiRedraw":
          "Mensagens da Apify atualizadas ao mudar o idioma em ambos os HTML.",
        "release.change.generatorApi":
          "Mensagens e resultados Apify do gerador localizados.",
        "release.change.dashboardApi":
          "Mensagens de aquisição Apify do painel localizadas.",
        "release.change.preview":
          "Pré-visualizações, confirmações e exportações do painel localizadas.",
        "release.change.capture":
          "Indicadores de captura e contagens localizados ao mudar de idioma.",
        "release.change.catalog":
          "Proveniência do catálogo de nomes documentada; cobertura preservada.",
        "release.change.license":
          "Histórico: a licença PolyForm Small Business 1.0.0 foi usada numa revisão anterior; esta versão usa PolyForm Noncommercial 1.0.0.",
        "release.change.blue":
          "Tema azul neutro por defeito nos novos painéis; preferências compatíveis preservadas.",
        "release.change.config":
          "Mensagens de configuração, atribuição de comerciais e gravação localizadas.",
        "release.change.comparison":
          "Comparações, datas visíveis e diagnósticos conhecidos localizados sem alterar a análise.",
        "release.change.tables":
          "Tabelas de avaliações e configuração, alertas e avisos de cobertura localizados.",
        "release.change.ranking":
          "Ranking HTML e JPG localizados em quatro idiomas (fase experimental).",
        "release.change.firstLocale":
          "Primeira fase de idiomas offline: seletores, catálogo, textos estáticos e KPIs (experimental).",
        "release.change.themes":
          "Cinco temas visuais reutilizáveis no painel e no ranking JPG.",
        "release.change.identity":
          "Proteção contra identidades de avaliações incertas e capturas contraditórias.",
        "release.change.version":
          "Informação de versão e compilação integrada no painel.",
        "release.change.links":
          "Ligações individuais ao Google e diagnóstico de possíveis ausências.",
        "release.change.incremental":
          "Atualização incremental por ID sem perder avaliações anteriores.",
        "release.change.history":
          "Importação múltipla de históricos e cópia JSON completa restaurável.",
        "release.change.merge":
          "Grupos de comerciais agregados: ignorar e reativar preservando os aliases.",
        "release.change.apify":
          "Atualização Apify autorizada, recuperação de capturas e gravação de HTML autónomo.",
        "validation.object": "tem de ser um objeto",
        "validation.text": "tem de ser texto não vazio",
        "validation.nonNegative": "tem de ser um inteiro maior ou igual a zero",
        "validation.textList": "tem de ser uma lista de textos",
        "validation.bool": "tem de ser true ou false",
        "validation.ignoredOnly": "só é permitido em comerciais ignorados",
        "validation.notIgnored": "não é permitido em comerciais ignorados",
        "validation.selfMerge": "não pode apontar para o próprio comercial",
        "validation.mergeCycle": "foi detetado um ciclo de agregações",
        "validation.mergeMissing": "o comercial de destino não existe",
        "validation.mergeChain":
          "o comercial de destino não pode estar agregado",
        "validation.acquisition": "período, máximo ou orçamento inválido",
        "validation.list": "tem de ser uma lista",
        "validation.status": "estado inválido: {value}",
        "validation.duplicate": "ID duplicado: {value}",
        "validation.expected": "tem de ser {value}",
        "validation.json": "JSON inválido: {detail}",
        "importError.json": "JSON inválido ({detail})",
        "importError.jsonl": "JSONL inválido na linha {line} ({detail})",
        "importError.objectList": "esperava-se um objeto ou uma lista JSON",
        "importError.backup":
          "restaura esta cópia a partir do gerador, não como captura",
        "importError.empty": "o ficheiro está vazio",
        "importError.format": "formato não suportado ({value})",
        "importError.noReviews": "o ficheiro não contém avaliações",
        "importError.rowObject": "{location} tem de ser um objeto",
        "importError.rowIdentity":
          "{location} não contém placeId, cid, store.id nem title + address para identificar a loja",
        "importError.identity": "identidade da loja contraditória",
        "importError.acquisition": "metadados de aquisição inválidos",
        "importError.date": "data de captura inválida",
        "importError.dates": "datas de captura incompatíveis",
        "importError.acquisitionConflict":
          "metadados de aquisição incompatíveis",
        "importError.line": "linha {number}",
        "importError.item": "elemento {number}",
        "importError.review": "avaliação {number}",
        "importError.object": "objeto {number}",
        "error.configUnavailable": "ConfigCodec não está disponível",
        "error.configStoreMismatch":
          "A configuração carregada parece pertencer a outra loja. Escolhe a configuração correspondente a este painel.",
        "error.configMissing": "O painel não contém loja e configuração",
        "error.fileStoreId": "store.id não é válido para o nome do ficheiro",
        "error.aliasEmpty": "O alias não pode estar vazio",
        "error.aliasInactive":
          "O alias só pode ser adicionado a um comercial ativo",
        "error.nameId": "O nome não permite criar um identificador válido",
        "error.nameEmpty": "O nome do comercial não pode estar vazio",
        "error.ignoreInactive": "Só se pode ignorar um comercial ativo",
        "error.reactivateMerged":
          "Só se pode reativar um comercial ignorado não agregado",
        "error.selfMerge": "Um comercial não pode ser agregado a si próprio",
        "error.sourceInactive": "O comercial de origem tem de estar ativo",
        "error.targetInactive": "O comercial de destino tem de estar ativo",
        "error.rankingCanvas":
          "O Chrome não conseguiu criar a área de desenho do ranking",
        "error.mapsTarget":
          "Introduz um URL do Google Maps ou um Place ID válido.",
        "error.mapsLink":
          "Usa uma ligação de partilha, uma ficha do Google Maps ou um Place ID.",
        "error.apiOptions":
          "Revê o período, o máximo de avaliações e o orçamento em USD.",
        "error.apiPricing":
          "Modelo de preços da Apify não verificável; a execução não é iniciada.",
        "error.apiMinimum": "Orçamento inferior ao mínimo da Apify.",
        "error.apiIdentifier":
          "Identificador inválido. Consulta a Apify antes de repetir.",
        "error.apiPending": "Recupera primeiro a execução pendente.",
        "error.apiRunIdentity": "A identidade da execução não foi verificada.",
        "error.apiRow": "Linha inválida.",
        "error.apiField": "Campo de avaliação inválido.",
        "error.apiToken": "Introduz o teu token pessoal da Apify.",
        "error.apiNetwork":
          "Erro de rede ou de resposta da Apify. Consulta a consola antes de repetir.",
        "error.apiAccount": "A execução não pertence à conta do token.",
        "error.apiRemoteCancel": "Cancela as execuções recuperadas na Apify.",
        "error.apiBudget":
          "Limite de gastos não confirmado. Revê o estado e o custo na Apify.",
        "error.apiAttempted":
          "Já foi tentado o início de uma execução. Recupera o respetivo Run ID.",
        "error.apiActor": "Actor não verificado.",
        "error.apiDataset":
          "Dataset vazio, não verificável ou superior ao máximo.",
        "error.apiBusy": "Já existe uma operação em curso.",
        "error.apiOriginalAccount":
          "Usa a conta original da execução pendente.",
        "error.apiTimeout":
          "Execução sem sucesso ou tempo de acompanhamento esgotado. Conserva o Run ID.",
        "error.apiFailed": "Execução sem sucesso.",
        "error.apiPartialPage":
          "Página incompleta; não são importados dados parciais.",
        "error.apiChangedDataset": "O dataset mudou durante a transferência.",
        "error.apiStoreIdentity": "Identidade da loja inválida.",
        "error.apiFinishedDate": "Data de conclusão da Apify não verificável.",
        "error.captureStore":
          "A captura pertence a outra loja ou não é possível verificar a sua identidade",
        "error.captureReplayUnknown":
          "Captura já registada sem impressão digital verificável; não é possível confirmar o conteúdo. Conserva os dados atuais.",
        "error.captureReplayConflict":
          "Captura repetida com conteúdo incompatível: observações contraditórias",
        "error.captureIdentity":
          "Identidade das avaliações não verificável entre capturas: faltam IDs originais do Google. Não são aplicadas alterações para evitar duplicados ou agregações incorretas. Conserva o HTML e revê os ficheiros originais.",
        "error.captureEmpty": "A captura está vazia ou incompleta",
        "error.captureOlder": "A captura é anterior à atual",
        "error.captureAudit":
          "A captura contém linhas de auditoria, não observações",
        "error.captureDuplicates":
          "A captura contém duplicados com dados incompatíveis",
        "error.captureStars":
          "A captura não contém avaliações com estrelas válidas",
        "error.historyEmpty":
          "Captura vazia, incompleta ou com observações incompatíveis",
        "error.historyDateConflict":
          "Observações incompatíveis sem uma data posterior fiável; usa uma captura datada",
        "error.historyCurrent":
          "Não é possível determinar a captura vigente ou faltam ficheiros",
        "error.historyDates":
          "O histórico requer datas reais anteriores ou iguais à captura vigente",
        "error.historyContradiction":
          "Observações históricas contraditórias da mesma data",
        "error.backupAcquisition": "Metadados de aquisição inválidos na cópia",
        "error.backupDate": "Data de captura inválida na cópia",
        "error.backupMode": "Modo de captura inválido na cópia",
        "error.backupStore": "A configuração da cópia pertence a outra loja",
        "error.backupSources":
          "A cópia não contém avaliações ou fontes válidas",
        "error.backupDuplicates":
          "A cópia contém identificadores de avaliações duplicados",
        "error.backupAudit": "Estado de auditoria inválido na cópia",
        "error.backupNotice": "Aviso de ausência incompleto na cópia",
        "error.backupFormat": "Formato ou versão da cópia não suportado",
        "error.importFiles": "Seleciona pelo menos um ficheiro JSONL ou JSON",
        "error.importStoreIdentity":
          "Identificadores de loja incompatíveis na captura",
        "api.invalidRunId": "Run ID inválido.",
        "api.validateGenerator": "A validar a loja e a preparar os resultados…",
        "api.generatorResult":
          "Resultados preparados, ainda não incorporados. Confirma a ficha e clica em Confirmar loja e usar avaliações para continuar. Dataset transferido na íntegra; a cobertura do Google não é garantida.",
        "api.generatorPreview":
          "{store} · {address} · {count} avaliações · custo: {cost}",
        "api.storeFallback": "Loja",
        "api.addressUnknown": "Morada não indicada",
        "api.fixConfig":
          "Corrige ou remove o ficheiro de configuração inválido antes de aplicar.",
        "api.configMismatch":
          "A configuração não corresponde à loja. As avaliações não foram alteradas.",
        "api.invalidCapture": "Captura inválida.",
        "api.generatorApplied":
          "Avaliações incorporadas. Podes gerar o painel.",
        "api.confirmStore": "Confirmas que a ficha apresentada está correta?",
        "api.unavailable":
          "API indisponível: falta Place ID ou CID verificável.",
        "api.checkRun": "A consultar a execução na Apify…",
        "api.preflight": "A verificar conta, actor e orçamento…",
        "api.targetMissing": "Esta loja não tem Place ID ou CID verificável.",
        "api.confirmRecovery":
          "Confirmaste na Apify que este Run ID corresponde à extração pendente? O intervalo original não será atribuído sem verificação.",
        "api.consentRequired": "Confirma a despesa antes de iniciar.",
        "api.starting":
          "A iniciar a extração; não repitas se a ligação falhar.",
        "api.runStatus": "Estado da Apify: {status}",
        "api.cancelRemote": " · Cancela na Apify.",
        "api.cancelledResults":
          "Cancelamento solicitado; resultados não aplicados.",
        "api.validateUpdate": "A validar a loja e a preparar a atualização…",
        "api.costUnknown": "não indicado",
        "api.updateResult":
          "{count} linhas · custo: {cost}. Dataset completo, cobertura do Google não verificada. Resultados preparados, ainda não integrados. Clica em Aplicar atualização abaixo da pré-visualização.",
        "api.windowUnknown": "Intervalo original não verificado.",
        "api.limitReached": "Limite de avaliações atingido.",
        "api.duplicates": "IDs repetidos: {count}.",
        "api.invalidDates": "Datas inválidas: {count}.",
        "api.outsideWindow": "Fora do intervalo: {count}.",
        "api.keepRun": "{detail} Conserva o Run ID antes de repetir.",
        "api.confirmCancel": "Cancelar a execução remota? Pode haver encargos.",
        "api.cancelRequested": "Cancelamento solicitado.",
        "api.downloadProgress": "A transferir avaliações: {loaded} de {total}.",
        "api.settling":
          "Extração concluída. A aguardar que a Apify consolide os resultados…",
        "api.counting": "A verificar o número de avaliações disponíveis…",
        "api.validating": "A validar o lote transferido…",
        "api.querying": "A consultar a Apify…",
        "update.oneStore": "O ficheiro tem de conter uma única loja",
        "update.historyOneStore": "Cada ficheiro tem de conter uma única loja",
        "update.replay":
          "Captura já registada e verificada. Os dados não foram alterados.",
        "update.preview":
          "{added} novas · {changed} alteradas · {repeated} repetidas · {retained} anteriores conservadas · {flagged} possíveis ausências a rever (sem excluir por mera ausência). {diagnostic}. Data de captura: {date}. Revê antes de aplicar.",
        "update.unknownDate": "desconhecida",
        "update.pending":
          "Identidade da loja validada. Atualização pendente: clica em Aplicar atualização para integrar as avaliações. Os dados atuais permanecem inalterados.",
        "update.discarded": "Atualização descartada.",
        "update.reading": "A ler o ficheiro…",
        "update.importError": "Não foi possível importar: {detail}",
        "update.historyReading": "A ler os ficheiros históricos…",
        "update.historyPreview":
          "{count} ficheiros históricos · {added} avaliações adicionadas · {updated} observações históricas atualizadas · {repeated} correspondências preservadas. A captura vigente não muda. Cobertura não verificada.",
        "update.historyPending":
          "Histórico preparado. Clica em Aplicar atualização para o incorporar; os dados atuais permanecem inalterados.",
        "update.historyError":
          "Não foi possível importar o histórico: {detail}",
        "update.personPending": "Adiciona ou elimina o comercial pendente.",
        "update.confirmUnknownDate":
          "A data real de captura é desconhecida. Aplicar os dados observados mesmo assim?",
        "update.applied":
          "Dados atualizados. Guarda o HTML para conservar as alterações.",
        "update.noReviews": "Não existem avaliações observadas para exportar",
        "update.jsonlRequested": "Transferência JSONL solicitada.",
        "update.exportError": "Não foi possível exportar: {detail}",
        "update.backupPendingPerson":
          "Adiciona ou elimina o comercial pendente antes de exportar.",
        "update.backupInvalid": "Revê a configuração antes de exportar.",
        "update.backupRequested":
          "Cópia completa solicitada. Confirma a transferência.",
        "update.backupError": "Não foi possível exportar a cópia: {detail}",
        "capture.local": "Captura local",
        "status.unsaved": "Alterações por guardar.",
        "status.saved": "Sem alterações pendentes.",
        "status.savePendingUpdate":
          "Aplica ou descarta a atualização pendente antes de guardar.",
        "status.savePendingPerson":
          "Adiciona ou elimina o novo comercial pendente antes de guardar.",
        "status.saveInvalid":
          "Não é possível guardar: revê a configuração pendente.",
        "status.saveRequested":
          "Transferência solicitada. Confirma que o HTML foi guardado antes de fechar.",
        "status.saveError": "Não foi possível preparar o HTML: {detail}",
        "status.aliasConfirm":
          'O alias "{alias}" parece uma palavra genérica ou marca e não pode ser adicionado automaticamente. Queres adicioná-lo manualmente mesmo assim?',
        "status.aliasBlocked":
          "Esse alias parece uma palavra genérica ou marca e não foi adicionado. Revê o nome ou usa um alias mais específico.",
        "status.applyError": "Não foi possível aplicar a alteração: {detail}",
        "status.applied": "Alterações aplicadas.",
        "status.mergeTarget": "Escolhe o comercial de destino da agregação.",
        "status.ignored": "{name} foi marcado como Ignorado.",
        "status.reactivated": "{name} foi reativado e incluído no ranking.",
        "status.merged": "{name} foi agregado a {target}.",
        "status.personRequired": "Escreve o nome do novo comercial.",
        "status.personAdded": "{name} adicionado e ativado no ranking.",
        "status.aliasRequired":
          "Seleciona um comercial e escreve o alias exato",
        "status.aliasAdded":
          'Alias "{alias}" adicionado. Exporta a configuração para o conservar.',
        "status.personFromReview":
          "{name} criado a partir da avaliação. Exporta a configuração para o conservar.",
        "status.configExported": "Configuração transferida: {file}",
        "status.configExportError": "Não foi possível exportar: {detail}",
        "status.configReplace":
          "Substituir a configuração atual e as respetivas alterações pendentes?",
        "status.configImported": "Configuração importada: {file}",
        "status.configImportedDetected":
          "Configuração importada; novos comerciais detetados automaticamente: {count}.",
        "status.configImportError": "Não foi possível importar: {detail}",
        "status.detected":
          "Comerciais detetados automaticamente: {count}. Exporta a configuração para os conservar.",
        "comparison.unverified":
          "Comparação dos dados disponíveis; cobertura não verificada.",
        "comparison.title": "Comparação com {period}",
        "comparison.detail":
          "{count} avaliações ({delta}) e média de {average} ({averageDelta}).",
        "comparison.detailOne":
          "{count} avaliação ({delta}) e média de {average} ({averageDelta}).",
        "comparison.partialMonth":
          "Mês em curso até hoje face ao mês anterior completo.",
        "comparison.none": "Comparação indisponível",
        "comparison.noneDetail":
          "Não há dados anteriores contabilizáveis para comparar; não equivale a zero avaliações.",
        "comparison.last30": "30 dias anteriores",
        "audit.edited": "editada",
        "audit.excluded": "excluída",
        "audit.invalidStars": "estrelas inválidas",
        "audit.check": "a rever",
        "audit.missing":
          "Possível avaliação ausente: constava de uma captura anterior e não consta da captura comparável mais recente. Verifica manualmente.",
        "audit.incomparable":
          "A rever: constava de uma captura anterior, mas não é possível confirmar se desapareceu porque a nova captura pode não ser comparável ou completa.",
        "audit.unobserved":
          "Não observada na nova captura; cobertura não verificada.",
        "audit.provisional":
          "A rever: não observada no intervalo comparável. O Google pode tê-la omitido ou ocultado; o seu desaparecimento não é confirmado.",
        "audit.window": "Não avaliadas: intervalo original desconhecido",
        "audit.limit":
          "Não avaliadas: limite de avaliações atingido ou desconhecido",
        "audit.budget":
          "Não avaliadas: custo ou orçamento insuficientemente comprovado",
        "audit.anomalies":
          "Não avaliadas: anomalias de IDs ou datas na extração",
        "audit.dates": "Não avaliadas: datas de publicação não comparáveis",
        "audit.ids":
          "Não avaliadas: faltam identificadores originais do Google",
        "audit.interval": "Não avaliadas: intervalo observado insuficiente",
        "audit.previous":
          "Não avaliadas: não existe uma captura anterior com data comparável",
        "audit.noReviews":
          "Não avaliadas: não existem avaliações anteriores comparáveis no intervalo",
        "audit.counts":
          "Avaliações anteriores comparáveis: {evaluated}; possíveis ausências nesta atualização: {flagged}. Cobertura não verificada.",
        "review.noDate": "Sem data",
        "review.noText": "Sem texto",
        "review.date": "Data",
        "review.score": "Pontuação",
        "review.assignment": "Atribuição",
        "review.text": "Avaliação",
        "review.correct": "Corrigir identificação",
        "review.empty": "Não existem avaliações para este filtro.",
        "review.results":
          "Resultados: {count} · Possíveis ausências a rever neste período: {pending}",
        "review.identified": "Identificada",
        "review.excluded": "Editada/excluída",
        "review.check": "A rever",
        "review.missing": "Possível ausência",
        "review.historical": "Observação histórica",
        "review.noLink": "Ligação individual indisponível",
        "review.link": "Ver no Google ↗",
        "review.linkTitle":
          "Ligação derivada do identificador; o Google pode não mostrar uma avaliação retirada",
        "review.existing": "Comercial existente",
        "review.exactAlias": "Alias exato",
        "review.addAlias": "Adicionar alias",
        "review.create": "Criar",
        "config.merged": "Agregado a {id}",
        "config.ranked": "No ranking",
        "config.ignored": "Ignorado",
        "config.detected": "Detetado automaticamente",
        "config.nameOf": "Nome de {name}",
        "config.aliasesOf": "Aliases de {name}",
        "config.include": "Incluir no ranking/KPIs",
        "config.goalOf": "Objetivo de {name}",
        "config.ignore": "Ignorar",
        "config.reactivate": "Reativar",
        "config.mergeOf": "Agregar {name} a",
        "config.mergeInto": "Agregar a…",
        "config.merge": "Agregar",
        "config.aliases": "Aliases",
        "config.actions": "Ações",
        "config.empty": "Ainda não existem comerciais configurados.",
        "config.count": "{count} comerciais",
        "config.countOne": "{count} comercial",
        "alert.low": "Avaliações ≤3★",
        "alert.provisional": "Possíveis ausências (sem excluir)",
        "alert.noEvaluation":
          "Avaliação não registada; zero avisos não implica cobertura completa.",
        "alert.belowGoal": "Abaixo do objetivo",
        "alert.none": "nenhum",
        "alert.empty": "Não existem alertas de baixa pontuação.",
        "coverage.good": "Cobertura recomendada disponível.",
        "coverage.goodDetail":
          "Os dados abrangem desde {date} e incluem o mês atual.",
        "coverage.partial": "Cobertura parcial.",
        "coverage.partialDetail":
          "Para comparações fiáveis, importa desde {date} e inclui dados do mês atual. Este aviso não bloqueia o relatório.",
        "coverage.invalidTitle": "Datas de publicação a rever",
        "coverage.invalidOne":
          "{count} avaliação tem uma data de publicação ausente ou inválida. É conservada em «Todo o intervalo importado», mas não é incluída em períodos delimitados por data. Este aviso não bloqueia o relatório.",
        "coverage.invalidMany":
          "{count} avaliações têm uma data de publicação ausente ou inválida. São conservadas em «Todo o intervalo importado», mas não são incluídas em períodos delimitados por data. Este aviso não bloqueia o relatório.",
        "coverage.unverified":
          "Cobertura não verificada: os indicadores refletem as avaliações contabilizáveis disponíveis, incluindo o histórico conservado, não um censo completo.",
        "rank.person": "Comercial",
        "rank.previous": "Período ant.",
        "rank.trend": "Tendência",
        "rank.average": "Média",
        "rank.goal": "Objetivo",
        "rank.status": "Estado",
        "rank.empty": "Não existem comerciais no ranking.",
        "rank.emptyHelp":
          "Não existem comerciais no ranking. Adiciona-os ou importa uma configuração.",
        "rank.legend": "Semáforo",
        "rank.legendTitle": "Semáforo de objetivo",
        "rank.legendNote":
          "Percentagem de avaliações face ao objetivo individual.",
        "rank.band.danger": "Crítico",
        "rank.band.warn": "Risco",
        "rank.band.near": "Próximo",
        "rank.band.good": "Cumprido",
        "rank.band.excellent": "Excelente",
        "rank.top": "Top {shown} de {total} comerciais",
        "rank.count": "{count} comerciais no ranking",
        "rank.countOne": "{count} comercial no ranking",
        "jpg.summary": "Resumo do período",
        "jpg.unverified": "Cobertura não verificada",
        "jpg.noComparison": "Sem dados anteriores contabilizáveis",
        "jpg.snapshotMissing": "Captura: data indisponível",
        "jpg.snapshot": "Captura: {date}",
        "jpg.localSource": "Fonte: importação local",
        "jpg.localSession": "HTML autónomo · sessão local",
        "jpg.consolidated": "{count} capturas consolidadas",
        "jpg.consolidatedOne": "{count} captura consolidada",
        "jpg.observed":
          "{count} observações conservadas · {audit} em auditoria",
        "jpg.observedOne":
          "{count} observação conservada · {audit} em auditoria",
        "jpg.imported": "{count} avaliações importadas",
        "jpg.importedOne": "{count} avaliação importada",
        "jpg.storeOnly":
          "As avaliações com vários comerciais contam apenas para a loja.",
        language: "Idioma",
        "gen.title": "Gera um painel local, sem instalar nada.",
        "gen.intro":
          "Abre ficheiros locais ou obtém avaliações através da Apify. A análise e o painel funcionam offline, sem servidor nem instalação.",
        "gen.source": "1. Origem das avaliações",
        "gen.origin": "Origem",
        "gen.local": "Abrir ficheiro (offline)",
        "gen.apify": "Obter avaliações através da Apify (online)",
        "gen.billing":
          "A Apify fatura em USD na tua própria conta. Nenhuma extração é iniciada automaticamente. Fechar o navegador não cancela uma execução remota.",
        "api.token": "Token pessoal Apify",
        "gen.target": "Ligação do Google Maps ou Place ID",
        "gen.targetPlaceholder": "Ligação de partilha ou ficha",
        "gen.days": "Dias de calendário (incluindo hoje)",
        "api.days": "Dias de calendário",
        "api.max": "Máximo de avaliações",
        "api.budget": "Limite solicitado (USD)",
        "gen.budgetNote":
          "O limite é solicitado à Apify; não equivale a um montante exato em euros. As datas usam o fuso horário Europe/Madrid.",
        "gen.consent":
          "Autorizo uma execução com estes parâmetros e o custo indicado.",
        "dash.consent":
          "Autorizo uma execução com estes parâmetros e possíveis encargos.",
        "api.start": "Obter avaliações",
        "api.cancel": "Cancelar execução",
        "gen.run": "Run ID (recuperar sem repetir a extração)",
        "dash.run": "Run ID (recuperar sem iniciar outra extração)",
        "api.resume": "Recuperar resultados",
        "api.progress": "Progresso da aquisição Apify",
        "gen.confirm": "Confirmar loja e usar avaliações",
        "download.jsonl": "Transferir JSONL",
        "gen.downloadCopy": "Transferir cópia",
        "gen.config": "2. Configuração opcional",
        "gen.configNote":
          "É opcional, mas recomendamos exportá-la a partir do primeiro painel para conservar comerciais, aliases e objetivos. Só é aplicada quando corresponde à loja detetada.",
        "gen.noConfig": "Continuar sem configuração",
        "gen.restore": "Restaurar cópia completa (opcional)",
        "gen.backupFile": "Cópia JSON do painel",
        "gen.restoreNote":
          "Gera um HTML com o código deste gerador, preservando avaliações, histórico, avisos e configuração da cópia. Não mistura os ficheiros da seleção normal.",
        "gen.restoreButton": "Restaurar e gerar painel",
        "gen.selection": "3. Seleção",
        store: "Loja",
        "gen.chooseStore": "Escolhe uma loja",
        "gen.multiStore":
          "Foram detetadas várias lojas. Escolhe uma loja para gerar o respetivo painel.",
        "gen.captureMode": "Utilização de capturas",
        "gen.consolidate": "Consolidar capturas",
        "gen.latest": "Usar última captura",
        "gen.single": "Usar captura escolhida",
        "gen.fullCapture": "Captura completa",
        summary: "Resumo",
        "gen.files": "Ficheiros selecionados",
        "gen.detectedStore": "Loja detetada",
        "gen.selectedCapture": "Captura selecionada",
        config: "Configuração",
        "gen.importedReviews": "Avaliações importadas",
        "gen.generate": "Gerar painel",
        "download.dashboard": "Transferir painel",
        "dash.brand": "Painel de avaliações Google",
        "dash.local": "HTML autónomo · sessão local",
        "period.report": "Período do relatório",
        "period.goals":
          "Os objetivos mensais não são calculados proporcionalmente.",
        "dash.save": "Guardar painel atualizado",
        "dash.saved": "Guardei o ficheiro",
        "dash.mainIndicators": "Indicadores principais",
        "dash.sections": "Secções",
        ranking: "Ranking",
        reviews: "Avaliações",
        alerts: "Alertas",
        "dash.update": "Atualizar dados",
        info: "Sobre",
        "dash.storeSummary": "Resumo da loja",
        "dash.metrics": "Métricas recalculadas para o período selecionado.",
        "dash.distribution": "Distribuição de pontuações",
        "dash.ranking": "Ranking de comerciais",
        "dash.rankingRule":
          "Uma avaliação só conta quando menciona exatamente um comercial no ranking.",
        "dash.exportJpg": "Exportar ranking JPG",
        "dash.downloadJpg": "Transferir JPG",
        "dash.explorer": "Explorador de avaliações",
        filter: "Filtro",
        all: "Todas",
        identified: "Identificadas",
        unidentified: "Não identificadas",
        multiple: "Vários comerciais",
        outside: "Fora do ranking",
        excluded: "Editadas/excluídas",
        "dash.audit": "A rever / possíveis ausências",
        "dash.history": "Observações históricas",
        "dash.low": "≤3 estrelas",
        search: "Pesquisar",
        "dash.searchPlaceholder": "Texto ou comercial",
        "dash.assignNote":
          "Criar um comercial ou adicionar um alias altera a configuração global e recalcula todas as avaliações. Se forem detetados vários comerciais numa avaliação, esta não conta para o ranking individual.",
        "dash.sessionAlerts": "Alertas da sessão",
        "dash.sessionNote":
          "Não são guardados no navegador nem persistem ao fechar o ficheiro.",
        "dash.lowReviews": "Avaliações ≤3★",
        "dash.updateTitle": "Atualizar avaliações desta loja",
        "dash.updateNote":
          "Importa uma captura JSON ou JSONL da mesma loja. As avaliações conhecidas são preservadas e as observadas são atualizadas por ID. As possíveis ausências são assinaladas para revisão sem as descontar automaticamente. A cobertura do Google não foi verificada.",
        "dash.import": "Importar JSON/JSONL",
        "dash.extend": "Ampliar histórico (vários JSON/JSONL)",
        "dash.historyNote":
          "O histórico aceita capturas anteriores desta loja. Preserva a captura vigente, atualiza observações antigas apenas quando existe uma data fiável mais recente e não confirma desaparecimentos.",
        "dash.api": "Atualizar através da Apify (opcional, online)",
        "dash.apiNote":
          "Só é iniciada por ação expressa. Usa a tua conta e orçamento; fechar o HTML não cancela a execução. O token não é guardado. As execuções recuperadas são só de leitura; cancela-as na Apify.",
        "dash.identity": "Identidade desta loja",
        "dash.applyUpdate": "Aplicar atualização",
        discard: "Descartar",
        "dash.exportObserved": "Transferir JSONL de avaliações observadas",
        "dash.exportFull": "Transferir cópia completa do painel (JSON)",
        "dash.downloadFull": "Transferir cópia completa",
        "dash.fullNote":
          "A cópia completa preserva histórico, avisos e configuração. Restaura-a a partir do gerador atualizado; não é uma captura JSONL. Mantém este ficheiro privado.",
        "dash.config": "Configuração da loja",
        "dash.configNote":
          "Guarda o painel para preservar as alterações ou exporta uma cópia de configuração JSON.",
        "dash.importConfig": "Importar config_tienda.json",
        "dash.applyAll": "Aplicar todas as alterações",
        "dash.exportConfig": "Exportar configuração",
        "dash.downloadConfig": "Transferir configuração",
        "dash.theme": "Tema visual",
        "theme.blue": "Azul",
        "theme.yellow": "Amarelo",
        "theme.green": "Verde",
        "theme.warm-orange": "Laranja quente",
        "theme.violet": "Violeta",
        "dash.themeNote":
          "É aplicado ao painel e ao ranking JPG ao clicar em Aplicar todas as alterações.",
        "dash.storeGoal": "Objetivo mensal da loja",
        "dash.staffGoal": "Objetivo predefinido por comercial",
        "dash.newStaff": "Novo comercial",
        name: "Nome",
        "dash.aliases": "Aliases separados por vírgulas",
        "dash.aliasPlaceholder": "alias, alcunha",
        "dash.addStaff": "Adicionar ativo e no ranking",
        "dash.info": "Informação do painel",
        "dash.infoNote":
          "Identificação da versão instalada, independente da data das avaliações.",
        "dash.version": "Versão do código e revisão",
        "dash.channel": "Canal",
        "dash.fingerprint": "Impressão digital da compilação",
        "dash.changes": "Alterações em destaque da versão",
        "dash.changeHistory": "Histórico de desenvolvimento",
        "dash.fingerprintNote":
          "A impressão digital identifica o código compilado, não a loja nem as avaliações. Guardar o HTML ou importar capturas não altera a versão. Para atualizar o código, restaura uma cópia completa com o gerador mais recente.",
        "dash.internal":
          "Protege os ficheiros exportados: podem conter dados pessoais.",
        "dash.localeNote":
          "Idioma da interface (experimental). Os dados originais e os diagnósticos externos desconhecidos não são traduzidos.",
        "period.last30": "Últimos 30 dias",
        "period.current": "Mês atual",
        "period.all": "Todo o intervalo importado",
        "kpi.average": "Pontuação média",
        "kpi.googleTotal": "Total de avaliações Google",
        "kpi.googleScore": "Pontuação Google",
        "kpi.storeGoal": "Objetivo da loja",
        "kpi.low": "Alertas ≤3★",
        "kpi.audit": "A rever",
        "kpi.observed": "Avaliações observadas · cobertura não verificada",
        "kpi.allPeriod": "Todas as avaliações do período",
        "kpi.periodReviews": "Avaliações do período",
        "kpi.periodRating": "Pontuação do período",
        "kpi.googleUnavailable": "Dado global indisponível",
        "kpi.exclusions": "Excluídas",
        "kpi.exclusionsHint": "Edição, vários comerciais ou outros motivos",
        "filter.excludedEdited": "Excluídas por edição",
        "filter.excludedMultiple": "Excluídas do ranking: vários comerciais",
        "filter.excludedOther": "Outras exclusões do cálculo",
        "filter.computable": "Avaliações elegíveis do período",
        "filter.exclusionsAll": "Todas as exclusões",
        "review.exclusionsNote":
          "As exclusões agrupam avaliações não elegíveis e avaliações fora do ranking por vários comerciais ou pela configuração. Estas últimas continuam a contar para a loja. Os alertas e as avaliações a rever podem sobrepor-se a outros filtros.",
        "kpi.listing": "Ficha Google",
        "kpi.session": "Revisão durante esta sessão",
        "kpi.one": "Um comercial elegível",
        "kpi.storeOnly": "Contam apenas para a loja",
        "kpi.noName": "Sem nome ou alias reconhecido",
        "kpi.auditOnly": "Visíveis apenas para auditoria",
        "kpi.missing": "{count} possíveis ausências",
        "kpi.noGoal": "Não se aplica ao intervalo completo",
        "gen.reviewOne": "{count} avaliação",
        "gen.reviewMany": "{count} avaliações",
        "gen.untitledStore": "Loja sem título",
        "gen.unknownCaptureDate": "data desconhecida",
        "gen.consolidatedSummary":
          "{captures} capturas consolidadas · {current} avaliações atuais · {missing} possíveis ausências · {review} a rever",
        "gen.compatible": "Compatível · {count} comerciais",
        "gen.importSummary":
          "{files} ficheiros · {stores} lojas · {captures} capturas",
        "gen.invalidConfig": "Configuração inválida. Corrige-a ou remove-a.",
        "gen.invalidConfigDetail": "Configuração inválida: {detail}",
        "gen.generateError": "Não foi possível gerar o painel: {detail}",
        "gen.downloaded": "Transferido: {name}",
        "gen.restoreConfirm":
          "Restaurar {store}: {count} avaliações, com a configuração e o histórico da cópia?",
        "gen.restoreReady": "Restauro preparado. Abre o HTML transferido.",
        "gen.restoreError": "Não foi possível restaurar a cópia: {detail}",
        "gen.selectStoreError":
          "Foram detetadas várias lojas. Escolhe uma loja para gerar o respetivo painel.",
        "gen.selectCaptureNotice":
          "Foram detetadas várias capturas. Podes consolidá-las ou usar uma captura completa sem misturar lojas.",
        "gen.configStoreError":
          "A configuração carregada parece pertencer a outra loja. Podes continuar sem configuração ou escolher outra loja/ficheiro.",
        "gen.duplicateConflict":
          "A captura contém duplicados com dados incompatíveis.",
        "gen.storeConflict":
          "As capturas contêm identificadores de loja incompatíveis. Seleciona uma captura individual.",
        "gen.identityConflict":
          "Identidade da avaliação não verificável entre capturas: faltam IDs originais do Google. Seleciona uma captura individual.",
        "gen.pending": "Pendente",
        "gen.unloaded": "Não carregada",
        "gen.configMismatch": "Não corresponde à loja",
        "gen.configWaiting": "Carregada · loja pendente",
        "dash.jsonlNote":
          "A cópia JSONL inclui apenas as observações da última atualização incremental, não o histórico nem as linhas de auditoria. Guarda o HTML para conservar todo o histórico, avisos e configuração. A cobertura da cópia não foi verificada.",
        "dash.replaceNote":
          "Para substituir o HTML anterior, ativa no Chrome a opção de perguntar onde guardar cada transferência e confirma a substituição.",
        "dash.configExportNote":
          "Exportar a configuração também aplica primeiro as alterações pendentes.",
        "gen.recommended": "Intervalo recomendado:",
        "gen.recommendedNote":
          "carrega o mês atual e os 2 meses anteriores completos para dispor de dados suficientes para comparações posteriores.",
        "gen.fileNote":
          "Exporta o dataset em JSONL se possível; JSON também é suportado. Aceita exportações do actor Apify",
        "gen.fileNoteEnd": ", listas JSON e",
        "release.change.ptIt":
          "Interface em português de Portugal e italiano, com paridade do catálogo.",
      }),
      "it-IT": Object.freeze({
        "release.servicesHeading": "Servizi esterni",
        "release.apifyNotice":
          "Apify e l’actor Compass Google Maps Reviews Scraper, mantenuto da Apify, sono servizi esterni facoltativi per uso aziendale. Usa il tuo account e token. Il codice dell’actor non è distribuito con questo software; le sue condizioni e i diritti di terzi sono indipendenti da PolyForm.",
        "release.googleNotice":
          "Google Maps è la fonte delle recensioni. Questa applicazione è indipendente e non è affiliata né approvata da Google. I suoi termini limitano il download massivo diretto o tramite terzi. L’uso di Apify non conferisce di per sé diritti di estrazione o riutilizzo.",
        "release.privacyHeading": "Privacy",
        "release.privacyNotice":
          "Il trattamento è locale salvo acquisizione esterna richiesta espressamente. Il token Apify e i campi del nome e del profilo del recensore non vengono conservati; l’acquisizione richiede personalData=false. Testo, identificativi e statistiche degli addetti alle vendite possono contenere dati personali. Proteggi i file esportati.",
        "release.changelogLink": "Cronologia completa delle modifiche",
        "release.change.about":
          "Piè di pagina compatto e sezione Informazioni con licenze, servizi esterni, privacy e novità della versione.",
        "release.softwareHeading": "Licenza del software",
        "release.dataHeading": "Fonti dei dati e attribuzioni",
        "release.change.footerOrganization":
          "Organizzazione delle licenze e delle attribuzioni nei piè di pagina del generatore e del dashboard.",
        "release.change.regionalLocales":
          "Interfaccia in valenciano, catalano, basco e galiziano, con parità del catalogo.",
        "identity.omitted":
          "Sono state omesse {count} righe senza identificativo originale verificabile. Non vengono conteggiate; copertura non verificata.",
        "identity.legacy":
          "Sono conservate {count} recensioni precedenti con identità non verificata. Non vengono unite automaticamente a nuovi identificativi.",
        "error.captureNoOriginalIds":
          "Lo snapshot non contiene recensioni con identificativo originale; non vengono applicate modifiche.",
        "release.change.originalReviewIds":
          "Identificativi originali obbligatori per nuove recensioni; conservazione dei backup precedenti con identità non verificata.",
        "release.change.explicitServiceAttribution":
          "Rilevamento automatico delle menzioni esplicite della persona che ha prestato assistenza.",
        "release.change.commercialOccurrences":
          "Corrispondenza degli alias configurati con i rispettivi separatori e attribuzione prudente negli elenchi e nelle traduzioni.",
        "release.change.observedComparison":
          "Confronti dei dati disponibili dopo aggiornamenti parziali, mantenendo l’avviso di copertura.",
        "release.change.noncommercialLicense":
          "Licenza del software PolyForm Noncommercial 1.0.0; mantenute le licenze indipendenti dei dati.",
        "release.change.cspHashes":
          "Politica CSP con hash SHA-256 per gli script e blocco dei gestori inline in entrambi gli HTML autonomi.",
        "release.change.madridCalendar":
          "Date di analisi in Europe/Madrid e avviso nel confronto tra il mese in corso e il mese precedente completo.",
        "release.change.nameFallbackAudit":
          "Rilevamento automatico degli addetti più preciso con omografi, marchi ed espressioni comuni.",
        "release.change.accessibleCorrections":
          "Controlli di correzione richiudibili, campi identificati e focus mantenuto durante la modifica di recensioni e addetti.",
        "release.change.uiPolish":
          "Indicatori raggruppati per risultati, attribuzione e contesto Google; leggibilità e navigazione migliorate senza modificare i calcoli.",
        "release.change.internalCleanup":
          "Rimozione dei percorsi interni obsoleti e convalida condivisa di identificativi e date, senza modifiche al comportamento.",
        "release.change.catalogVerification":
          "Provenienza di INE e Berlino verificata di nuovo; data di pubblicazione INE nell’attribuzione.",
        "release.change.internationalNames":
          "Progetto pilota di nomi internazionali con contesto esplicito e provenienza separata.",
        "release.berlinNamesCredit":
          "Dati sui nomi di Berlino, 2023; selezione e normalizzazione (60 candidati, 41 nuovi attivi nel progetto pilota)",
        "release.change.multilingualContext":
          "Contesti commerciali in sei lingue con catalogo documentato e testi separati.",
        "release.change.editedMetadata":
          "Metadati di modifica delle recensioni in sei lingue; date e testi originali preservati.",
        "release.change.nameMinimization":
          "Minimizzazione dei nomi completi dedotti; alias configurati preservati.",
        "error.dashboardBytes": "Lo storico della dashboard supera 64 MiB.",
        "error.dashboardSources": "Lo storico supera 1024 fonti.",
        "error.dashboardReferences":
          "Lo storico supera 250000 riferimenti alle acquisizioni.",
        "error.configPeople":
          "La configurazione supera 1000 addetti alle vendite.",
        "error.configAliases": "La configurazione supera 10000 alias.",
        "error.configDepth":
          "La configurazione supera 32 livelli di profondità.",
        "error.configNodes": "La configurazione supera 100000 elementi.",
        "release.change.historyLimits":
          "Limiti cumulativi dello storico e della struttura di configurazione.",
        "error.apiResponseLimit": "Una risposta Apify supera 8 MiB.",
        "error.apiDatasetBytes": "Il dataset Apify supera 24 MiB.",
        "error.apiJsonlBytes": "Il JSONL Apify supera 32 MiB.",
        "release.change.apiLimits":
          "Lettura limitata delle risposte e dimensione cumulativa Apify.",
        "error.limitReviewFile": "Lo snapshot supera 32 MiB.",
        "error.limitReviewBatch": "Gli snapshot selezionati superano 64 MiB.",
        "error.limitReviewFiles": "La selezione supera 128 file di recensioni.",
        "error.limitReviewRows":
          "La selezione supera 50.000 righe di recensioni.",
        "error.limitConfig": "La configurazione supera 2 MiB.",
        "error.limitBackup": "Il backup completo supera 96 MiB.",
        "release.change.localLimits":
          "Limiti di dimensione e righe per importazioni locali e ripristino.",
        "release.change.catalogReady":
          "Catalogo estensibile predisposto per nuove lingue, con controllo di parità.",
        "release.usage": "Versione stabile",
        "release.candidate": "Versione candidata {version}",
        "release.unassembled": "Non assemblato (sviluppo)",
        "release.build": "{build} · {channel} · build {fingerprint}",
        "release.namesCredit":
          "Dati sui nomi: INE, Censos anuales de población, 01/01/2025 (pubblicato il 23/04/2026); selezione e normalizzazione (113 nomi)",
        "gen.pageTitle": "Generatore di dashboard delle recensioni",
        "jpg.downloadError": "Impossibile generare il JPG.",
        "release.change.metadata":
          "Metadati di versione, attribuzione e messaggi JPG localizzati.",
        "release.change.validation":
          "Errori parametrizzati di configurazione e importazione localizzati.",
        "release.change.diagnostics":
          "Diagnostica nota di acquisizione, snapshot e backup localizzata.",
        "release.change.generator":
          "Selezione, riepilogo, download e ripristino del generatore localizzati.",
        "release.change.apiRedraw":
          "Messaggi Apify aggiornati al cambio di lingua in entrambi gli HTML.",
        "release.change.generatorApi":
          "Messaggi e risultati Apify del generatore localizzati.",
        "release.change.dashboardApi":
          "Messaggi di acquisizione Apify della dashboard localizzati.",
        "release.change.preview":
          "Anteprime, conferme ed esportazioni della dashboard localizzate.",
        "release.change.capture":
          "Indicatori degli snapshot e conteggi localizzati al cambio di lingua.",
        "release.change.catalog":
          "Provenienza del catalogo dei nomi documentata; copertura preservata.",
        "release.change.license":
          "Storico: la licenza PolyForm Small Business 1.0.0 era usata in una revisione precedente; questa versione usa PolyForm Noncommercial 1.0.0.",
        "release.change.blue":
          "Tema blu neutro predefinito nelle nuove dashboard; preferenze compatibili preservate.",
        "release.change.config":
          "Messaggi di configurazione, assegnazione degli addetti alle vendite e salvataggio localizzati.",
        "release.change.comparison":
          "Confronti, date visibili e diagnostica nota localizzati senza modificare l’analisi.",
        "release.change.tables":
          "Tabelle delle recensioni e di configurazione, avvisi e notifiche di copertura localizzati.",
        "release.change.ranking":
          "Classifica HTML e JPG localizzata in quattro lingue (fase sperimentale).",
        "release.change.firstLocale":
          "Prima fase delle lingue offline: selettori, catalogo, testi statici e KPI (sperimentale).",
        "release.change.themes":
          "Cinque temi grafici riutilizzabili nella dashboard e nella classifica JPG.",
        "release.change.identity":
          "Protezione da identità delle recensioni incerte e snapshot contraddittori.",
        "release.change.version":
          "Informazioni di versione e build integrate nella dashboard.",
        "release.change.links":
          "Link individuali a Google e diagnostica delle possibili assenze.",
        "release.change.incremental":
          "Aggiornamento incrementale per ID senza perdere le recensioni precedenti.",
        "release.change.history":
          "Importazione multipla dello storico e backup JSON completo ripristinabile.",
        "release.change.merge":
          "Gruppi di addetti uniti: ignorare e riattivare conservando gli alias.",
        "release.change.apify":
          "Aggiornamento Apify autorizzato, recupero degli snapshot e salvataggio HTML autonomo.",
        "validation.object": "deve essere un oggetto",
        "validation.text": "deve essere un testo non vuoto",
        "validation.nonNegative":
          "deve essere un intero maggiore o uguale a zero",
        "validation.textList": "deve essere un elenco di stringhe",
        "validation.bool": "deve essere true o false",
        "validation.ignoredOnly": "consentito solo per gli addetti ignorati",
        "validation.notIgnored": "non consentito per gli addetti ignorati",
        "validation.selfMerge": "non può riferirsi allo stesso addetto",
        "validation.mergeCycle": "è stato rilevato un ciclo di unioni",
        "validation.mergeMissing": "l’addetto di destinazione non esiste",
        "validation.mergeChain":
          "l’addetto di destinazione non può essere già unito",
        "validation.acquisition": "periodo, limite o budget non valido",
        "validation.list": "deve essere un elenco",
        "validation.status": "stato non valido: {value}",
        "validation.duplicate": "ID duplicato: {value}",
        "validation.expected": "deve essere {value}",
        "validation.json": "JSON non valido: {detail}",
        "importError.json": "JSON non valido ({detail})",
        "importError.jsonl": "JSONL non valido alla riga {line} ({detail})",
        "importError.objectList": "era previsto un oggetto o un elenco JSON",
        "importError.backup":
          "ripristina questo backup dal generatore, non come snapshot",
        "importError.empty": "il file è vuoto",
        "importError.format": "formato non supportato ({value})",
        "importError.noReviews": "il file non contiene recensioni",
        "importError.rowObject": "{location} deve essere un oggetto",
        "importError.rowIdentity":
          "{location} non contiene placeId, cid, store.id né title + address per identificare il negozio",
        "importError.identity": "identità del negozio contraddittoria",
        "importError.acquisition": "metadati di acquisizione non validi",
        "importError.date": "data dello snapshot non valida",
        "importError.dates": "date degli snapshot incompatibili",
        "importError.acquisitionConflict":
          "metadati di acquisizione incompatibili",
        "importError.line": "riga {number}",
        "importError.item": "elemento {number}",
        "importError.review": "recensione {number}",
        "importError.object": "oggetto {number}",
        "error.configUnavailable": "ConfigCodec non è disponibile",
        "error.configStoreMismatch":
          "La configurazione caricata sembra appartenere a un altro negozio. Scegli quella corrispondente a questa dashboard.",
        "error.configMissing":
          "La dashboard non contiene il negozio e la configurazione",
        "error.fileStoreId": "store.id non è valido per il nome del file",
        "error.aliasEmpty": "L’alias non può essere vuoto",
        "error.aliasInactive":
          "L’alias può essere aggiunto solo a un addetto attivo",
        "error.nameId":
          "Il nome non consente di creare un identificatore valido",
        "error.nameEmpty": "Il nome dell’addetto non può essere vuoto",
        "error.ignoreInactive": "Si può ignorare solo un addetto attivo",
        "error.reactivateMerged":
          "Si può riattivare solo un addetto ignorato non unito",
        "error.selfMerge": "Un addetto non può essere unito a se stesso",
        "error.sourceInactive": "L’addetto di origine deve essere attivo",
        "error.targetInactive": "L’addetto di destinazione deve essere attivo",
        "error.rankingCanvas":
          "Chrome non ha potuto creare l’area di disegno della classifica",
        "error.mapsTarget":
          "Inserisci un URL di Google Maps o un Place ID valido.",
        "error.mapsLink":
          "Usa un link di condivisione, una scheda Google Maps o un Place ID.",
        "error.apiOptions":
          "Verifica il periodo, il numero massimo di recensioni e il budget in USD.",
        "error.apiPricing":
          "Modello tariffario Apify non verificabile; l’esecuzione non viene avviata.",
        "error.apiMinimum": "Budget inferiore al minimo Apify.",
        "error.apiIdentifier":
          "Identificatore non valido. Consulta Apify prima di riprovare.",
        "error.apiPending": "Recupera prima l’esecuzione in sospeso.",
        "error.apiRunIdentity":
          "L’identità dell’esecuzione non è stata verificata.",
        "error.apiRow": "Riga non valida.",
        "error.apiField": "Campo della recensione non valido.",
        "error.apiToken": "Inserisci il tuo token personale Apify.",
        "error.apiNetwork":
          "Errore di rete o di risposta Apify. Consulta la console prima di riprovare.",
        "error.apiAccount":
          "L’esecuzione non appartiene all’account del token.",
        "error.apiRemoteCancel":
          "Annulla le esecuzioni recuperate direttamente in Apify.",
        "error.apiBudget":
          "Limite di spesa non confermato. Verifica stato e costo in Apify.",
        "error.apiAttempted":
          "È già stato tentato l’avvio di un’esecuzione. Recupera il relativo Run ID.",
        "error.apiActor": "Actor non verificato.",
        "error.apiDataset":
          "Dataset vuoto, non verificabile o superiore al limite.",
        "error.apiBusy": "È già in corso un’operazione.",
        "error.apiOriginalAccount":
          "Usa l’account originale dell’esecuzione in sospeso.",
        "error.apiTimeout":
          "Esecuzione non riuscita o tempo di monitoraggio esaurito. Conserva il Run ID.",
        "error.apiFailed": "Esecuzione non riuscita.",
        "error.apiPartialPage":
          "Pagina incompleta; i dati parziali non vengono importati.",
        "error.apiChangedDataset": "Il dataset è cambiato durante il download.",
        "error.apiStoreIdentity": "Identità del negozio non valida.",
        "error.apiFinishedDate":
          "Data di completamento Apify non verificabile.",
        "error.captureStore":
          "Lo snapshot appartiene a un altro negozio o non è possibile verificarne l’identità",
        "error.captureReplayUnknown":
          "Snapshot già registrato senza impronta verificabile; impossibile confermarne il contenuto. Conserva i dati attuali.",
        "error.captureReplayConflict":
          "Snapshot ripetuto con contenuto incompatibile: osservazioni contraddittorie",
        "error.captureIdentity":
          "Identità delle recensioni non verificabile tra snapshot: mancano gli ID originali di Google. Nessuna modifica viene applicata per evitare duplicati o unioni errate. Conserva l’HTML e verifica i file originali.",
        "error.captureEmpty": "Lo snapshot è vuoto o incompleto",
        "error.captureOlder": "Lo snapshot è precedente a quello attuale",
        "error.captureAudit":
          "Lo snapshot contiene righe di audit, non osservazioni",
        "error.captureDuplicates":
          "Lo snapshot contiene duplicati con dati incompatibili",
        "error.captureStars":
          "Lo snapshot non contiene recensioni con valutazioni in stelle valide",
        "error.historyEmpty":
          "Snapshot vuoto, incompleto o con osservazioni incompatibili",
        "error.historyDateConflict":
          "Osservazioni incompatibili senza una data successiva affidabile; usa uno snapshot datato",
        "error.historyCurrent":
          "Impossibile determinare lo snapshot corrente o mancano dei file",
        "error.historyDates":
          "Lo storico richiede date effettive precedenti o uguali a quella dello snapshot corrente",
        "error.historyContradiction":
          "Osservazioni storiche contraddittorie della stessa data",
        "error.backupAcquisition":
          "Metadati di acquisizione non validi nel backup",
        "error.backupDate": "Data dello snapshot non valida nel backup",
        "error.backupMode": "Modalità snapshot non valida nel backup",
        "error.backupStore":
          "La configurazione del backup appartiene a un altro negozio",
        "error.backupSources":
          "Il backup non contiene recensioni o fonti valide",
        "error.backupDuplicates":
          "Il backup contiene identificatori di recensioni duplicati",
        "error.backupAudit": "Stato di audit non valido nel backup",
        "error.backupNotice": "Avviso di assenza incompleto nel backup",
        "error.backupFormat": "Formato o versione del backup non supportati",
        "error.importFiles": "Seleziona almeno un file JSONL o JSON",
        "error.importStoreIdentity":
          "Identificatori del negozio incompatibili nello snapshot",
        "api.invalidRunId": "Run ID non valido.",
        "api.validateGenerator":
          "Verifica del negozio e preparazione dei risultati…",
        "api.generatorResult":
          "Risultati pronti, non ancora incorporati. Verifica la scheda e premi Conferma negozio e usa recensioni per continuare. Dataset scaricato integralmente; la copertura di Google non è garantita.",
        "api.generatorPreview":
          "{store} · {address} · {count} recensioni · costo: {cost}",
        "api.storeFallback": "Negozio",
        "api.addressUnknown": "Indirizzo non indicato",
        "api.fixConfig":
          "Correggi o rimuovi il file di configurazione non valido prima di applicare.",
        "api.configMismatch":
          "La configurazione non corrisponde al negozio. Le recensioni non sono state modificate.",
        "api.invalidCapture": "Snapshot non valido.",
        "api.generatorApplied":
          "Recensioni incorporate. Puoi generare la dashboard.",
        "api.confirmStore": "Confermi che la scheda visualizzata è corretta?",
        "api.unavailable":
          "API non disponibile: manca un Place ID o CID verificabile.",
        "api.checkRun": "Consultazione dell’esecuzione in Apify…",
        "api.preflight": "Verifica di account, actor e budget…",
        "api.targetMissing":
          "Questo negozio non ha un Place ID o CID verificabile.",
        "api.confirmRecovery":
          "Hai verificato in Apify che questo Run ID corrisponda all’estrazione in sospeso? L’intervallo originale non sarà attribuito senza verifica.",
        "api.consentRequired": "Conferma la spesa prima di avviare.",
        "api.starting":
          "Avvio dell’estrazione; non ripetere se la connessione fallisce.",
        "api.runStatus": "Stato Apify: {status}",
        "api.cancelRemote": " · Annulla da Apify.",
        "api.cancelledResults":
          "Annullamento richiesto; risultati non applicati.",
        "api.validateUpdate":
          "Verifica del negozio e preparazione dell’aggiornamento…",
        "api.costUnknown": "non indicato",
        "api.updateResult":
          "{count} righe · costo: {cost}. Dataset completo, copertura Google non verificata. Risultati pronti, non ancora integrati. Premi Applica aggiornamento sotto l’anteprima.",
        "api.windowUnknown": "Intervallo originale non verificato.",
        "api.limitReached": "Limite di recensioni raggiunto.",
        "api.duplicates": "ID ripetuti: {count}.",
        "api.invalidDates": "Date non valide: {count}.",
        "api.outsideWindow": "Fuori intervallo: {count}.",
        "api.keepRun": "{detail} Conserva il Run ID prima di riprovare.",
        "api.confirmCancel":
          "Annullare l’esecuzione remota? Potrebbero esserci addebiti.",
        "api.cancelRequested": "Annullamento richiesto.",
        "api.downloadProgress":
          "Download delle recensioni: {loaded} di {total}.",
        "api.settling":
          "Estrazione terminata. In attesa che Apify consolidi i risultati…",
        "api.counting": "Verifica del numero di recensioni disponibili…",
        "api.validating": "Validazione del lotto scaricato…",
        "api.querying": "Consultazione di Apify…",
        "update.oneStore": "Il file deve contenere un solo negozio",
        "update.historyOneStore": "Ogni file deve contenere un solo negozio",
        "update.replay":
          "Snapshot già registrato e verificato. I dati non sono stati modificati.",
        "update.preview":
          "{added} nuove · {changed} modificate · {repeated} ripetute · {retained} precedenti conservate · {flagged} possibili assenze da verificare (senza escludere per la sola assenza). {diagnostic}. Data dello snapshot: {date}. Verifica prima di applicare.",
        "update.unknownDate": "sconosciuta",
        "update.pending":
          "Identità del negozio verificata. Aggiornamento in sospeso: premi Applica aggiornamento per integrare le recensioni. I dati attuali restano invariati.",
        "update.discarded": "Aggiornamento scartato.",
        "update.reading": "Lettura del file…",
        "update.importError": "Impossibile importare: {detail}",
        "update.historyReading": "Lettura dei file storici…",
        "update.historyPreview":
          "{count} file storici · {added} recensioni aggiunte · {updated} osservazioni storiche aggiornate · {repeated} corrispondenze conservate. Lo snapshot corrente non cambia. Copertura non verificata.",
        "update.historyPending":
          "Storico pronto. Premi Applica aggiornamento per incorporarlo; i dati attuali restano invariati.",
        "update.historyError": "Impossibile importare lo storico: {detail}",
        "update.personPending": "Aggiungi o elimina l’addetto in sospeso.",
        "update.confirmUnknownDate":
          "La data effettiva dello snapshot è sconosciuta. Applicare comunque i dati osservati?",
        "update.applied":
          "Dati aggiornati. Salva l’HTML per conservare le modifiche.",
        "update.noReviews": "Non ci sono recensioni osservate da esportare",
        "update.jsonlRequested": "Download JSONL richiesto.",
        "update.exportError": "Impossibile esportare: {detail}",
        "update.backupPendingPerson":
          "Aggiungi o elimina l’addetto in sospeso prima di esportare.",
        "update.backupInvalid":
          "Verifica la configurazione prima di esportare.",
        "update.backupRequested":
          "Backup completo richiesto. Verifica il download.",
        "update.backupError": "Impossibile esportare il backup: {detail}",
        "capture.local": "Snapshot locale",
        "status.unsaved": "Modifiche da salvare.",
        "status.saved": "Nessuna modifica in sospeso.",
        "status.savePendingUpdate":
          "Applica o scarta l’aggiornamento in sospeso prima di salvare.",
        "status.savePendingPerson":
          "Aggiungi o elimina il nuovo addetto in sospeso prima di salvare.",
        "status.saveInvalid":
          "Impossibile salvare: verifica la configurazione in sospeso.",
        "status.saveRequested":
          "Download richiesto. Verifica che l’HTML sia stato salvato prima di chiudere.",
        "status.saveError": "Impossibile preparare l’HTML: {detail}",
        "status.aliasConfirm":
          'L’alias "{alias}" sembra una parola generica o un marchio e non può essere aggiunto automaticamente. Vuoi aggiungerlo manualmente comunque?',
        "status.aliasBlocked":
          "L’alias sembra una parola generica o un marchio e non è stato aggiunto. Verifica il nome o usa un alias più specifico.",
        "status.applyError": "Impossibile applicare la modifica: {detail}",
        "status.applied": "Modifiche applicate.",
        "status.mergeTarget": "Scegli l’addetto di destinazione dell’unione.",
        "status.ignored": "{name} è stato contrassegnato come Ignorato.",
        "status.reactivated":
          "{name} è stato riattivato e incluso nella classifica.",
        "status.merged": "{name} è stato unito a {target}.",
        "status.personRequired": "Inserisci il nome del nuovo addetto.",
        "status.personAdded": "{name} aggiunto e attivato in classifica.",
        "status.aliasRequired":
          "Seleziona un addetto e inserisci l’alias esatto",
        "status.aliasAdded":
          'Alias "{alias}" aggiunto. Esporta la configurazione per conservarlo.',
        "status.personFromReview":
          "{name} creato dalla recensione. Esporta la configurazione per conservarlo.",
        "status.configExported": "Configurazione scaricata: {file}",
        "status.configExportError": "Impossibile esportare: {detail}",
        "status.configReplace":
          "Sostituire la configurazione attuale e le relative modifiche in sospeso?",
        "status.configImported": "Configurazione importata: {file}",
        "status.configImportedDetected":
          "Configurazione importata; nuovi addetti rilevati automaticamente: {count}.",
        "status.configImportError": "Impossibile importare: {detail}",
        "status.detected":
          "Addetti rilevati automaticamente: {count}. Esporta la configurazione per conservarli.",
        "comparison.unverified":
          "Confronto dei dati disponibili; copertura non verificata.",
        "comparison.title": "Confronto con {period}",
        "comparison.detail":
          "{count} recensioni ({delta}) e media di {average} ({averageDelta}).",
        "comparison.detailOne":
          "{count} recensione ({delta}) e media di {average} ({averageDelta}).",
        "comparison.partialMonth":
          "Mese in corso fino a oggi a confronto con l’intero mese precedente.",
        "comparison.none": "Confronto non disponibile",
        "comparison.noneDetail":
          "Nessun dato precedente conteggiabile per il confronto; non equivale a zero recensioni.",
        "comparison.last30": "30 giorni precedenti",
        "audit.edited": "modificata",
        "audit.excluded": "esclusa",
        "audit.invalidStars": "stelle non valide",
        "audit.check": "da verificare",
        "audit.missing":
          "Possibile recensione assente: era presente in uno snapshot precedente e non compare nello snapshot comparabile più recente. Verifica manualmente.",
        "audit.incomparable":
          "Da verificare: era presente in uno snapshot precedente, ma non è possibile confermarne la scomparsa perché il nuovo snapshot potrebbe non essere comparabile o completo.",
        "audit.unobserved":
          "Non osservata nel nuovo snapshot; copertura non verificata.",
        "audit.provisional":
          "Da verificare: non osservata nell’intervallo comparabile. Google potrebbe averla omessa o nascosta; la scomparsa non è confermata.",
        "audit.window": "Non valutate: intervallo originale sconosciuto",
        "audit.limit":
          "Non valutate: limite di recensioni raggiunto o sconosciuto",
        "audit.budget":
          "Non valutate: costo o budget non sufficientemente comprovato",
        "audit.anomalies":
          "Non valutate: anomalie di ID o date nell’estrazione",
        "audit.dates": "Non valutate: date di pubblicazione non comparabili",
        "audit.ids":
          "Non valutate: mancano gli identificatori originali di Google",
        "audit.interval": "Non valutate: intervallo osservato insufficiente",
        "audit.previous":
          "Non valutate: nessuno snapshot precedente con data comparabile",
        "audit.noReviews":
          "Non valutate: nessuna recensione precedente comparabile nell’intervallo",
        "audit.counts":
          "Recensioni precedenti comparabili: {evaluated}; possibili assenze in questo aggiornamento: {flagged}. Copertura non verificata.",
        "review.noDate": "Senza data",
        "review.noText": "Senza testo",
        "review.date": "Data",
        "review.score": "Voto",
        "review.assignment": "Assegnazione",
        "review.text": "Recensione",
        "review.correct": "Correggi identificazione",
        "review.empty": "Non ci sono recensioni per questo filtro.",
        "review.results":
          "Risultati: {count} · Possibili assenze da verificare in questo periodo: {pending}",
        "review.identified": "Identificata",
        "review.excluded": "Modificata/esclusa",
        "review.check": "Da verificare",
        "review.missing": "Possibile assenza",
        "review.historical": "Osservazione storica",
        "review.noLink": "Link individuale non disponibile",
        "review.link": "Vedi su Google ↗",
        "review.linkTitle":
          "Link derivato dall’identificatore; Google potrebbe non mostrare una recensione rimossa",
        "review.existing": "Addetto esistente",
        "review.exactAlias": "Alias esatto",
        "review.addAlias": "Aggiungi alias",
        "review.create": "Crea",
        "config.merged": "Unito a {id}",
        "config.ranked": "In classifica",
        "config.ignored": "Ignorato",
        "config.detected": "Rilevato automaticamente",
        "config.nameOf": "Nome di {name}",
        "config.aliasesOf": "Alias di {name}",
        "config.include": "Includi in classifica/KPI",
        "config.goalOf": "Obiettivo di {name}",
        "config.ignore": "Ignora",
        "config.reactivate": "Riattiva",
        "config.mergeOf": "Unisci {name} a",
        "config.mergeInto": "Unisci a…",
        "config.merge": "Unisci",
        "config.aliases": "Alias",
        "config.actions": "Azioni",
        "config.empty": "Non ci sono ancora addetti configurati.",
        "config.count": "{count} addetti",
        "config.countOne": "{count} addetto",
        "alert.low": "Recensioni ≤3★",
        "alert.provisional": "Possibili assenze (senza escludere)",
        "alert.noEvaluation":
          "Valutazione non registrata; zero avvisi non implica copertura completa.",
        "alert.belowGoal": "Sotto l’obiettivo",
        "alert.none": "nessuno",
        "alert.empty": "Non ci sono avvisi di valutazione bassa.",
        "coverage.good": "Copertura consigliata disponibile.",
        "coverage.goodDetail":
          "I dati coprono il periodo dal {date} e includono il mese corrente.",
        "coverage.partial": "Copertura parziale.",
        "coverage.partialDetail":
          "Per confronti affidabili, importa dal {date} e includi i dati del mese corrente. Questo avviso non blocca il report.",
        "coverage.invalidTitle": "Date di pubblicazione da verificare",
        "coverage.invalidOne":
          "{count} recensione ha una data di pubblicazione mancante o non valida. È conservata in «Intero intervallo importato», ma non è inclusa nei periodi delimitati per data. Questo avviso non blocca il report.",
        "coverage.invalidMany":
          "{count} recensioni hanno una data di pubblicazione mancante o non valida. Sono conservate in «Intero intervallo importato», ma non sono incluse nei periodi delimitati per data. Questo avviso non blocca il report.",
        "coverage.unverified":
          "Copertura non verificata: gli indicatori riflettono le recensioni conteggiabili disponibili, incluso lo storico conservato, non un censimento completo.",
        "rank.person": "Addetto",
        "rank.previous": "Periodo prec.",
        "rank.trend": "Tendenza",
        "rank.average": "Media",
        "rank.goal": "Obiettivo",
        "rank.status": "Stato",
        "rank.empty": "Non ci sono addetti in classifica.",
        "rank.emptyHelp":
          "Non ci sono addetti in classifica. Aggiungili o importa una configurazione.",
        "rank.legend": "Semaforo",
        "rank.legendTitle": "Semaforo obiettivo",
        "rank.legendNote":
          "Percentuale di recensioni rispetto all’obiettivo individuale.",
        "rank.band.danger": "Critico",
        "rank.band.warn": "Rischio",
        "rank.band.near": "Vicino",
        "rank.band.good": "Raggiunto",
        "rank.band.excellent": "Eccellente",
        "rank.top": "Top {shown} di {total} addetti",
        "rank.count": "{count} addetti in classifica",
        "rank.countOne": "{count} addetto in classifica",
        "jpg.summary": "Riepilogo del periodo",
        "jpg.unverified": "Copertura non verificata",
        "jpg.noComparison": "Nessun dato precedente conteggiabile",
        "jpg.snapshotMissing": "Snapshot: data non disponibile",
        "jpg.snapshot": "Snapshot: {date}",
        "jpg.localSource": "Fonte: importazione locale",
        "jpg.localSession": "HTML autonomo · sessione locale",
        "jpg.consolidated": "{count} snapshot consolidati",
        "jpg.consolidatedOne": "{count} snapshot consolidato",
        "jpg.observed": "{count} osservazioni conservate · {audit} in audit",
        "jpg.observedOne": "{count} osservazione conservata · {audit} in audit",
        "jpg.imported": "{count} recensioni importate",
        "jpg.importedOne": "{count} recensione importata",
        "jpg.storeOnly":
          "Le recensioni con più addetti contano solo per il negozio.",
        language: "Lingua",
        "gen.title": "Genera una dashboard locale, senza installare nulla.",
        "gen.intro":
          "Apri file locali o acquisisci recensioni tramite Apify. L’analisi e la dashboard funzionano offline, senza server né installazione.",
        "gen.source": "1. Origine delle recensioni",
        "gen.origin": "Origine",
        "gen.local": "Apri file (offline)",
        "gen.apify": "Ottieni recensioni tramite Apify (online)",
        "gen.billing":
          "Apify addebita in USD sul tuo account. Nessuna estrazione viene avviata automaticamente. Chiudere il browser non annulla un’esecuzione remota.",
        "api.token": "Token personale Apify",
        "gen.target": "Link di Google Maps o Place ID",
        "gen.targetPlaceholder": "Link di condivisione o scheda",
        "gen.days": "Giorni di calendario (oggi incluso)",
        "api.days": "Giorni di calendario",
        "api.max": "Numero massimo di recensioni",
        "api.budget": "Limite richiesto (USD)",
        "gen.budgetNote":
          "Il limite è richiesto ad Apify; non equivale a un importo esatto in euro. Le date usano il fuso orario Europe/Madrid.",
        "gen.consent":
          "Autorizzo un’esecuzione con questi parametri e il costo indicato.",
        "dash.consent":
          "Autorizzo un’esecuzione con questi parametri e possibili addebiti.",
        "api.start": "Ottieni recensioni",
        "api.cancel": "Annulla esecuzione",
        "gen.run": "Run ID (recupera senza ripetere l’estrazione)",
        "dash.run": "Run ID (recupera senza avviare un’altra estrazione)",
        "api.resume": "Recupera risultati",
        "api.progress": "Avanzamento acquisizione Apify",
        "gen.confirm": "Conferma negozio e usa recensioni",
        "download.jsonl": "Scarica JSONL",
        "gen.downloadCopy": "Scarica backup",
        "gen.config": "2. Configurazione facoltativa",
        "gen.configNote":
          "È facoltativa, ma consigliamo di esportarla dalla prima dashboard per conservare addetti, alias e obiettivi. Si applica solo se corrisponde al negozio rilevato.",
        "gen.noConfig": "Continua senza configurazione",
        "gen.restore": "Ripristina backup completo (facoltativo)",
        "gen.backupFile": "Backup JSON della dashboard",
        "gen.restoreNote":
          "Genera un HTML con il codice di questo generatore, conservando recensioni, storico, avvisi e configurazione del backup. Non mescola i file della selezione normale.",
        "gen.restoreButton": "Ripristina e genera dashboard",
        "gen.selection": "3. Selezione",
        store: "Negozio",
        "gen.chooseStore": "Scegli un negozio",
        "gen.multiStore":
          "Sono stati rilevati più negozi. Scegli un negozio per generare la relativa dashboard.",
        "gen.captureMode": "Uso degli snapshot",
        "gen.consolidate": "Consolida snapshot",
        "gen.latest": "Usa ultimo snapshot",
        "gen.single": "Usa snapshot selezionato",
        "gen.fullCapture": "Snapshot completo",
        summary: "Riepilogo",
        "gen.files": "File selezionati",
        "gen.detectedStore": "Negozio rilevato",
        "gen.selectedCapture": "Snapshot selezionato",
        config: "Configurazione",
        "gen.importedReviews": "Recensioni importate",
        "gen.generate": "Genera dashboard",
        "download.dashboard": "Scarica dashboard",
        "dash.brand": "Dashboard recensioni Google",
        "dash.local": "HTML autonomo · sessione locale",
        "period.report": "Periodo del report",
        "period.goals": "Gli obiettivi mensili non sono riproporzionati.",
        "dash.save": "Salva dashboard aggiornata",
        "dash.saved": "Ho salvato il file",
        "dash.mainIndicators": "Indicatori principali",
        "dash.sections": "Sezioni",
        ranking: "Classifica",
        reviews: "Recensioni",
        alerts: "Avvisi",
        "dash.update": "Aggiorna dati",
        info: "Informazioni",
        "dash.storeSummary": "Riepilogo del negozio",
        "dash.metrics": "Metriche ricalcolate per il periodo selezionato.",
        "dash.distribution": "Distribuzione delle valutazioni",
        "dash.ranking": "Classifica degli addetti",
        "dash.rankingRule":
          "Una recensione conta solo se menziona esattamente un addetto in classifica.",
        "dash.exportJpg": "Esporta classifica JPG",
        "dash.downloadJpg": "Scarica JPG",
        "dash.explorer": "Esplora recensioni",
        filter: "Filtro",
        all: "Tutte",
        identified: "Identificate",
        unidentified: "Non identificate",
        multiple: "Più addetti",
        outside: "Fuori classifica",
        excluded: "Modificate/escluse",
        "dash.audit": "Da verificare / possibili assenze",
        "dash.history": "Osservazioni storiche",
        "dash.low": "≤3 stelle",
        search: "Cerca",
        "dash.searchPlaceholder": "Testo o addetto",
        "dash.assignNote":
          "Creare un addetto o aggiungere un alias modifica la configurazione globale e ricalcola tutte le recensioni. Se vengono rilevati più addetti in una recensione, questa non conta per la classifica individuale.",
        "dash.sessionAlerts": "Avvisi della sessione",
        "dash.sessionNote":
          "Non vengono salvati nel browser né conservati alla chiusura del file.",
        "dash.lowReviews": "Recensioni ≤3★",
        "dash.updateTitle": "Aggiorna recensioni di questo negozio",
        "dash.updateNote":
          "Importa uno snapshot JSON o JSONL dello stesso negozio. Le recensioni note vengono conservate e quelle osservate aggiornate per ID. Le possibili assenze vengono segnalate per la verifica senza sottrarle automaticamente. La copertura di Google non è verificata.",
        "dash.import": "Importa JSON/JSONL",
        "dash.extend": "Estendi storico (più JSON/JSONL)",
        "dash.historyNote":
          "Lo storico accetta snapshot precedenti di questo negozio. Conserva lo snapshot corrente, aggiorna le osservazioni precedenti solo se esiste una data affidabile più recente e non conferma scomparse.",
        "dash.api": "Aggiorna tramite Apify (facoltativo, online)",
        "dash.apiNote":
          "Si avvia solo con un’azione esplicita. Usa il tuo account e budget; chiudere l’HTML non annulla l’esecuzione. Il token non viene salvato. Le esecuzioni recuperate sono di sola lettura; annullale in Apify.",
        "dash.identity": "Identità di questo negozio",
        "dash.applyUpdate": "Applica aggiornamento",
        discard: "Scarta",
        "dash.exportObserved": "Scarica JSONL delle recensioni osservate",
        "dash.exportFull": "Scarica backup completo della dashboard (JSON)",
        "dash.downloadFull": "Scarica backup completo",
        "dash.fullNote":
          "Il backup completo conserva storico, avvisi e configurazione. Ripristinalo dal generatore aggiornato; non è uno snapshot JSONL. Mantieni privato questo file.",
        "dash.config": "Configurazione del negozio",
        "dash.configNote":
          "Salva la dashboard per conservare le modifiche o esporta una copia di configurazione JSON.",
        "dash.importConfig": "Importa config_tienda.json",
        "dash.applyAll": "Applica tutte le modifiche",
        "dash.exportConfig": "Esporta configurazione",
        "dash.downloadConfig": "Scarica configurazione",
        "dash.theme": "Tema grafico",
        "theme.blue": "Blu",
        "theme.yellow": "Giallo",
        "theme.green": "Verde",
        "theme.warm-orange": "Arancione caldo",
        "theme.violet": "Viola",
        "dash.themeNote":
          "Si applica alla dashboard e alla classifica JPG premendo Applica tutte le modifiche.",
        "dash.storeGoal": "Obiettivo mensile del negozio",
        "dash.staffGoal": "Obiettivo predefinito per addetto",
        "dash.newStaff": "Nuovo addetto",
        name: "Nome",
        "dash.aliases": "Alias separati da virgole",
        "dash.aliasPlaceholder": "alias, soprannome",
        "dash.addStaff": "Aggiungi attivo e in classifica",
        "dash.info": "Informazioni sulla dashboard",
        "dash.infoNote":
          "Identificazione della versione installata, indipendente dalla data delle recensioni.",
        "dash.version": "Versione del codice e revisione",
        "dash.channel": "Canale",
        "dash.fingerprint": "Impronta della build",
        "dash.changes": "Modifiche principali della versione",
        "dash.changeHistory": "Storico dello sviluppo",
        "dash.fingerprintNote":
          "L’impronta identifica il codice assemblato, non il negozio né le recensioni. Salvare l’HTML o importare snapshot non cambia la versione. Per aggiornare il codice, ripristina un backup completo con il generatore più recente.",
        "dash.internal":
          "Proteggi i file esportati: possono contenere dati personali.",
        "dash.localeNote":
          "Lingua dell’interfaccia (sperimentale). I dati originali e i messaggi diagnostici esterni sconosciuti non vengono tradotti.",
        "period.last30": "Ultimi 30 giorni",
        "period.current": "Mese corrente",
        "period.all": "Intero intervallo importato",
        "kpi.average": "Valutazione media",
        "kpi.googleTotal": "Totale recensioni Google",
        "kpi.googleScore": "Valutazione Google",
        "kpi.storeGoal": "Obiettivo negozio",
        "kpi.low": "Avvisi ≤3★",
        "kpi.audit": "Da verificare",
        "kpi.observed": "Recensioni osservate · copertura non verificata",
        "kpi.allPeriod": "Tutte le recensioni del periodo",
        "kpi.periodReviews": "Recensioni del periodo",
        "kpi.periodRating": "Valutazione del periodo",
        "kpi.googleUnavailable": "Dato globale non disponibile",
        "kpi.exclusions": "Escluse",
        "kpi.exclusionsHint": "Modifica, più addetti o altri motivi",
        "filter.excludedEdited": "Escluse per modifica",
        "filter.excludedMultiple": "Escluse dalla classifica: più addetti",
        "filter.excludedOther": "Altre esclusioni dal calcolo",
        "filter.computable": "Recensioni conteggiate del periodo",
        "filter.exclusionsAll": "Tutte le esclusioni",
        "review.exclusionsNote":
          "Le esclusioni raggruppano le recensioni non conteggiate e quelle fuori classifica per più addetti o per la configurazione. Queste ultime continuano a contare per il negozio. Gli avvisi e le recensioni da verificare possono sovrapporsi ad altri filtri.",
        "kpi.listing": "Scheda Google",
        "kpi.session": "Verifica durante questa sessione",
        "kpi.one": "Un addetto conteggiabile",
        "kpi.storeOnly": "Contano solo per il negozio",
        "kpi.noName": "Nessun nome o alias riconosciuto",
        "kpi.auditOnly": "Visibili solo per audit",
        "kpi.missing": "{count} possibili assenze",
        "kpi.noGoal": "Non applicabile all’intero intervallo",
        "gen.reviewOne": "{count} recensione",
        "gen.reviewMany": "{count} recensioni",
        "gen.untitledStore": "Negozio senza titolo",
        "gen.unknownCaptureDate": "data sconosciuta",
        "gen.consolidatedSummary":
          "{captures} snapshot consolidati · {current} recensioni attuali · {missing} possibili assenze · {review} da verificare",
        "gen.compatible": "Compatibile · {count} addetti",
        "gen.importSummary":
          "{files} file · {stores} negozi · {captures} snapshot",
        "gen.invalidConfig":
          "Configurazione non valida. Correggila o rimuovila.",
        "gen.invalidConfigDetail": "Configurazione non valida: {detail}",
        "gen.generateError": "Impossibile generare la dashboard: {detail}",
        "gen.downloaded": "Scaricato: {name}",
        "gen.restoreConfirm":
          "Ripristinare {store}: {count} recensioni, con configurazione e storico del backup?",
        "gen.restoreReady": "Ripristino pronto. Apri l’HTML scaricato.",
        "gen.restoreError": "Impossibile ripristinare il backup: {detail}",
        "gen.selectStoreError":
          "Sono stati rilevati più negozi. Scegli un negozio per generare la relativa dashboard.",
        "gen.selectCaptureNotice":
          "Sono stati rilevati più snapshot. Puoi consolidarli o usare uno snapshot completo senza mescolare negozi.",
        "gen.configStoreError":
          "La configurazione caricata sembra appartenere a un altro negozio. Puoi continuare senza configurazione o scegliere un altro negozio/file.",
        "gen.duplicateConflict":
          "Lo snapshot contiene duplicati con dati incompatibili.",
        "gen.storeConflict":
          "Gli snapshot contengono identificatori del negozio incompatibili. Seleziona un singolo snapshot.",
        "gen.identityConflict":
          "Identità della recensione non verificabile tra snapshot: mancano gli ID originali di Google. Seleziona un singolo snapshot.",
        "gen.pending": "In sospeso",
        "gen.unloaded": "Non caricata",
        "gen.configMismatch": "Non corrisponde al negozio",
        "gen.configWaiting": "Caricata · negozio in sospeso",
        "dash.jsonlNote":
          "La copia JSONL include solo le osservazioni dell’ultimo aggiornamento incrementale, non lo storico né le righe di audit. Salva l’HTML per conservare tutto lo storico, gli avvisi e la configurazione. La copertura della copia non è verificata.",
        "dash.replaceNote":
          "Per sostituire l’HTML precedente, attiva in Chrome l’opzione per chiedere dove salvare ogni download e conferma la sostituzione.",
        "dash.configExportNote":
          "Esportare la configurazione applica anche prima le modifiche in sospeso.",
        "gen.recommended": "Intervallo consigliato:",
        "gen.recommendedNote":
          "carica il mese corrente e i 2 mesi precedenti completi per disporre di dati sufficienti per i confronti successivi.",
        "gen.fileNote":
          "Esporta il dataset in JSONL se possibile; anche JSON è supportato. Accetta esportazioni dell’actor Apify",
        "gen.fileNoteEnd": ", elenchi JSON e",
        "release.change.ptIt":
          "Interfaccia in portoghese europeo e italiano, con parità del catalogo.",
      }),
    });
    const MESSAGES = {
      "release.servicesHeading": [
        "Servicios externos",
        "External services",
        "Services externes",
        "Externe Dienste",
      ],
      "release.apifyNotice": [
        "Apify y el actor Compass Google Maps Reviews Scraper, mantenido por Apify, son servicios externos opcionales para uso empresarial. Utiliza tu propia cuenta y token. El código del actor no se distribuye con este software; sus condiciones y los derechos de terceros son independientes de PolyForm.",
        "Apify and the Compass Google Maps Reviews Scraper actor, maintained by Apify, are optional external services for business use. Use your own account and token. The actor code is not distributed with this software; its terms and third-party rights are separate from PolyForm.",
        "Apify et l’actor Compass Google Maps Reviews Scraper, maintenu par Apify, sont des services externes facultatifs à usage professionnel. Utilisez votre propre compte et jeton. Le code de l’actor n’est pas distribué avec ce logiciel ; ses conditions et les droits des tiers sont distincts de PolyForm.",
        "Apify und der von Apify gepflegte Actor Compass Google Maps Reviews Scraper sind optionale externe Dienste für die geschäftliche Nutzung. Verwenden Sie Ihr eigenes Konto und Token. Der Actor-Code wird nicht mit dieser Software verbreitet; seine Bedingungen und Rechte Dritter sind von PolyForm unabhängig.",
      ],
      "release.googleNotice": [
        "Google Maps es la fuente de las reseñas. Esta aplicación es independiente y no está afiliada ni respaldada por Google. Sus términos restringen la descarga masiva directa o mediante terceros. Utilizar Apify no concede por sí solo derechos de extracción ni reutilización.",
        "Google Maps is the review source. This application is independent and is not affiliated with or endorsed by Google. Its terms restrict bulk downloading directly or through third parties. Using Apify does not itself grant extraction or reuse rights.",
        "Google Maps est la source des avis. Cette application est indépendante, sans affiliation ni approbation de Google. Ses conditions limitent le téléchargement en masse, directement ou par des tiers. Utiliser Apify ne confère pas en soi de droits d’extraction ou de réutilisation.",
        "Google Maps ist die Quelle der Rezensionen. Diese Anwendung ist unabhängig und weder mit Google verbunden noch von Google unterstützt. Die Bedingungen beschränken Massendownloads direkt oder über Dritte. Die Nutzung von Apify gewährt an sich keine Rechte zur Extraktion oder Wiederverwendung.",
      ],
      "release.privacyHeading": [
        "Privacidad",
        "Privacy",
        "Confidentialité",
        "Datenschutz",
      ],
      "release.privacyNotice": [
        "El procesamiento es local salvo adquisición externa solicitada expresamente. No se conservan el token de Apify ni los campos de nombre y perfil del reseñador; la adquisición solicita personalData=false. El texto, los identificadores y las estadísticas de comerciales pueden contener información personal. Protege los archivos exportados.",
        "Processing is local except for explicitly requested external acquisition. The Apify token and reviewer name and profile fields are not retained; acquisition requests personalData=false. Text, identifiers and salesperson statistics may contain personal information. Protect exported files.",
        "Le traitement est local sauf acquisition externe expressément demandée. Le jeton Apify et les champs de nom et de profil de l’auteur de l’avis ne sont pas conservés ; l’acquisition demande personalData=false. Le texte, les identifiants et les statistiques des commerciaux peuvent contenir des données personnelles. Protégez les fichiers exportés.",
        "Die Verarbeitung erfolgt lokal, außer bei ausdrücklich angeforderter externer Beschaffung. Apify-Token sowie Namens- und Profilfelder der Rezensenten werden nicht gespeichert; die Beschaffung fordert personalData=false an. Texte, Kennungen und Mitarbeiterstatistiken können personenbezogene Daten enthalten. Schützen Sie exportierte Dateien.",
      ],
      "release.changelogLink": [
        "Historial completo de cambios",
        "Full changelog",
        "Historique complet des modifications",
        "Vollständiger Änderungsverlauf",
      ],
      "release.change.about": [
        "Footer compacto y sección Acerca de con licencias, servicios externos, privacidad y novedades de la versión.",
        "Compact footer and About section with licenses, external services, privacy and version highlights.",
        "Pied de page compact et section À propos avec licences, services externes, confidentialité et nouveautés.",
        "Kompakte Fußzeile und Info-Bereich mit Lizenzen, externen Diensten, Datenschutz und Versionsneuigkeiten.",
      ],
      "release.softwareHeading": [
        "Licencia del software",
        "Software license",
        "Licence du logiciel",
        "Softwarelizenz",
      ],
      "release.dataHeading": [
        "Fuentes de datos y atribuciones",
        "Data sources and attributions",
        "Sources de données et attributions",
        "Datenquellen und Quellenangaben",
      ],
      "release.change.footerOrganization": [
        "Organización de las licencias y atribuciones en los pies del generador y dashboard.",
        "Organized licenses and attributions in the generator and dashboard footers.",
        "Organisation des licences et attributions dans les pieds de page du générateur et du tableau de bord.",
        "Lizenzen und Quellenangaben in den Fußzeilen von Generator und Dashboard neu geordnet.",
      ],
      "release.change.regionalLocales": [
        "Interfaz en valenciano, catalán, euskera y gallego, con paridad de catálogo.",
        "Interface in Valencian, Catalan, Basque and Galician, with full catalogue coverage.",
        "Interface en valencien, catalan, basque et galicien, avec parité du catalogue.",
        "Oberfläche auf Valencianisch, Katalanisch, Baskisch und Galicisch mit vollständigem Katalog.",
      ],
      "identity.omitted": [
        "Se han omitido {count} filas sin identificador original verificable. No se computan; cobertura no verificada.",
        "{count} rows without a verifiable original ID were omitted. They are not counted; coverage is unverified.",
        "{count} lignes sans identifiant d’origine vérifiable ont été ignorées. Elles ne sont pas comptabilisées ; couverture non vérifiée.",
        "{count} Zeilen ohne überprüfbare Original-ID wurden ausgelassen. Sie werden nicht gezählt; Abdeckung nicht verifiziert.",
      ],
      "identity.legacy": [
        "Se conservan {count} reseñas antiguas con identidad no verificada. No se fusionan automáticamente con identificadores nuevos.",
        "{count} older reviews with unverified identity are retained. They are not automatically merged with new IDs.",
        "{count} anciens avis dont l’identité n’est pas vérifiée sont conservés. Ils ne sont pas fusionnés automatiquement avec de nouveaux identifiants.",
        "{count} ältere Rezensionen mit nicht verifizierter Identität bleiben erhalten. Sie werden nicht automatisch mit neuen IDs zusammengeführt.",
      ],
      "error.captureNoOriginalIds": [
        "La captura no contiene reseñas con identificador original; no se aplican cambios.",
        "The snapshot contains no reviews with an original ID; no changes are applied.",
        "La capture ne contient aucun avis avec un identifiant d’origine ; aucune modification n’est appliquée.",
        "Die Erfassung enthält keine Rezensionen mit Original-ID; es werden keine Änderungen vorgenommen.",
      ],
      "release.change.originalReviewIds": [
        "Identificadores originales obligatorios para nuevas reseñas; conservación de copias antiguas con identidad no verificada.",
        "Original IDs required for new reviews; older backups with unverified identity are preserved.",
        "Identifiants d’origine obligatoires pour les nouveaux avis ; conservation des anciennes sauvegardes à identité non vérifiée.",
        "Original-IDs für neue Rezensionen erforderlich; ältere Sicherungen mit nicht verifizierter Identität bleiben erhalten.",
      ],
      "release.change.commercialOccurrences": [
        "Coincidencia de aliases configurados con sus separadores y atribución conservadora en listas y traducciones.",
        "Configured aliases match their separators, with conservative attribution in lists and translations.",
        "Respect des séparateurs des alias configurés et attribution prudente dans les listes et les traductions.",
        "Konfigurierte Aliasse berücksichtigen ihre Trennzeichen. Zuordnungen in Listen und Übersetzungen erfolgen zurückhaltend.",
      ],
      "release.change.explicitServiceAttribution": [
        "Autodetección ante atribuciones explícitas mediante atención recibida por parte de una persona.",
        "Automatic detection of explicit mentions of the person who provided service.",
        "Détection automatique des mentions explicites de la personne ayant assuré le service.",
        "Automatische Erkennung ausdrücklicher Nennungen der Person, die den Service erbracht hat.",
      ],
      "release.change.observedComparison": [
        "Comparativas de datos disponibles tras actualización parcial, sin ocultar la incertidumbre de cobertura.",
        "Comparisons of available data after partial updates, retaining the coverage warning.",
        "Comparaisons des données disponibles après une mise à jour partielle, avec maintien de l’avertissement de couverture.",
        "Vergleiche verfügbarer Daten nach Teilaktualisierungen bei weiterhin sichtbarem Abdeckungshinweis.",
      ],
      "release.change.noncommercialLicense": [
        "Licencia del software PolyForm Noncommercial 1.0.0; licencias de datos independientes conservadas.",
        "Software license PolyForm Noncommercial 1.0.0; independent data licenses preserved.",
        "Licence du logiciel PolyForm Noncommercial 1.0.0 ; licences de données indépendantes conservées.",
        "Softwarelizenz PolyForm Noncommercial 1.0.0; unabhängige Datenlizenzen bleiben erhalten.",
      ],
      "release.change.cspHashes": [
        "Política CSP con hashes SHA-256 para scripts y bloqueo de manejadores inline en ambos HTML autónomos.",
        "CSP policy with SHA-256 script hashes and inline handler blocking in both standalone HTML files.",
        "Politique CSP avec hachages SHA-256 pour les scripts et blocage des gestionnaires inline dans les deux HTML autonomes.",
        "CSP-Richtlinie mit SHA-256-Skript-Hashes und Blockierung von Inline-Handlern in beiden eigenständigen HTML-Dateien.",
      ],
      "release.change.madridCalendar": [
        "Fechas analíticas en Europe/Madrid y aviso al comparar un mes en curso con el anterior completo.",
        "Analytics dates in Europe/Madrid and a notice when comparing month to date with the full previous month.",
        "Dates d’analyse en Europe/Madrid et indication lors de la comparaison du mois en cours avec le mois précédent complet.",
        "Analysedaten in Europe/Madrid und Hinweis beim Vergleich des laufenden Monats mit dem vollständigen Vormonat.",
      ],
      "release.change.nameFallbackAudit": [
        "Autodetección comercial más precisa ante homógrafos, marcas y expresiones comunes.",
        "More accurate staff detection around homographs, brands and common expressions.",
        "Détection automatique du personnel plus précise face aux homographes, aux marques et aux expressions courantes.",
        "Genauere automatische Mitarbeitererkennung bei Homografen, Marken und gängigen Ausdrücken.",
      ],
      "release.change.accessibleCorrections": [
        "Controles de corrección plegables, campos identificados y foco conservado al editar reseñas y comerciales.",
        "Collapsible correction controls, identified fields and preserved focus when editing reviews and staff.",
        "Commandes de correction repliables, champs identifiés et maintien du focus lors de la modification des avis et des commerciaux.",
        "Einklappbare Korrektursteuerung, gekennzeichnete Felder und erhaltener Fokus beim Bearbeiten von Rezensionen und Mitarbeitern.",
      ],
      "release.change.uiPolish": [
        "Indicadores ordenados por resultados, atribución y contexto Google; mejoras de legibilidad y navegación sin cambios de cálculo.",
        "Indicators grouped by results, attribution and Google context; readability and navigation improved without calculation changes.",
        "Indicateurs regroupés par résultats, attribution et contexte Google ; lisibilité et navigation améliorées sans modifier les calculs.",
        "Kennzahlen nach Ergebnissen, Zuordnung und Google-Kontext gruppiert; bessere Lesbarkeit und Navigation ohne geänderte Berechnungen.",
      ],
      "release.change.internalCleanup": [
        "Limpieza de rutas internas heredadas y validaciones compartidas de identificadores y fechas, sin cambios de comportamiento.",
        "Legacy internal paths removed and identifier and date validation shared, with no behavior changes.",
        "Suppression des chemins internes obsolètes et validation partagée des identifiants et des dates, sans changement de comportement.",
        "Veraltete interne Pfade entfernt und Kennungs- und Datumsvalidierung vereinheitlicht, ohne Verhaltensänderungen.",
      ],
      "release.change.catalogVerification": [
        "Procedencia de INE y Berlín verificada de nuevo; fecha de publicación del INE en la atribución.",
        "INE and Berlin provenance rechecked; INE publication date in the attribution.",
        "Provenance INE et Berlin revérifiée ; date de publication INE dans l’attribution.",
        "Herkunft der INE- und Berliner Daten erneut geprüft; INE-Veröffentlichungsdatum in der Quellenangabe.",
      ],
      "release.change.internationalNames": [
        "Piloto de nombres internacionales con contexto explícito y procedencia separada.",
        "International name pilot with explicit context and separate provenance.",
        "Pilote de prénoms internationaux avec contexte explicite et provenance distincte.",
        "Pilot für internationale Vornamen mit explizitem Kontext und separater Herkunft.",
      ],
      "release.berlinNamesCredit": [
        "Datos de nombres de Berlín, 2023; selección y normalización (60 candidatos, 41 nuevos habilitados en el piloto)",
        "Berlin name data, 2023; selection and normalization (60 candidates, 41 new enabled in the pilot)",
        "Données de prénoms de Berlin, 2023 ; sélection et normalisation (60 candidats, 41 nouveaux activés dans le pilote)",
        "Berliner Vornamensdaten, 2023; Auswahl und Normalisierung (60 Kandidaten, 41 neue im Pilot aktiviert)",
      ],
      "release.change.multilingualContext": [
        "Contextos comerciales en seis idiomas con catálogo acreditado y textos separados.",
        "Service contexts in six languages with a documented catalog and separate texts.",
        "Contextes de service en six langues avec catalogue documenté et textes séparés.",
        "Servicekontexte in sechs Sprachen mit dokumentiertem Katalog und getrennten Texten.",
      ],
      "release.change.editedMetadata": [
        "Metadatos de edición de reseñas en seis idiomas; conservar fechas y textos originales.",
        "Review edit metadata in six languages; original dates and texts preserved.",
        "Métadonnées de modification des avis en six langues ; dates et textes originaux conservés.",
        "Bearbeitungsmetadaten von Rezensionen in sechs Sprachen; ursprüngliche Daten und Texte bleiben erhalten.",
      ],
      "release.change.nameMinimization": [
        "Minimización de nombres completos inferidos; conservar los aliases configurados.",
        "Minimization of inferred full names; configured aliases preserved.",
        "Minimisation des noms complets inférés ; alias configurés conservés.",
        "Minimierung abgeleiteter vollständiger Namen; konfigurierte Aliasse bleiben erhalten.",
      ],
      "error.dashboardBytes": [
        "El historial del dashboard supera 64 MiB.",
        "The dashboard history exceeds 64 MiB.",
        "L’historique du tableau de bord dépasse 64 MiB.",
        "Der Dashboard-Verlauf überschreitet 64 MiB.",
      ],
      "error.dashboardSources": [
        "El historial supera 1024 fuentes.",
        "The history exceeds 1,024 sources.",
        "L’historique dépasse 1 024 sources.",
        "Der Verlauf überschreitet 1024 Quellen.",
      ],
      "error.dashboardReferences": [
        "El historial supera 250000 referencias a capturas.",
        "The history exceeds 250,000 snapshot references.",
        "L’historique dépasse 250 000 références de captures.",
        "Der Verlauf überschreitet 250000 Erfassungsreferenzen.",
      ],
      "error.configPeople": [
        "La configuración supera 1000 comerciales.",
        "The configuration exceeds 1,000 salespeople.",
        "La configuration dépasse 1 000 commerciaux.",
        "Die Konfiguration überschreitet 1000 Vertriebsmitarbeiter.",
      ],
      "error.configAliases": [
        "La configuración supera 10000 aliases.",
        "The configuration exceeds 10,000 aliases.",
        "La configuration dépasse 10 000 alias.",
        "Die Konfiguration überschreitet 10000 Aliasse.",
      ],
      "error.configDepth": [
        "La configuración supera 32 niveles de profundidad.",
        "The configuration exceeds 32 levels of nesting.",
        "La configuration dépasse 32 niveaux de profondeur.",
        "Die Konfiguration überschreitet 32 Verschachtelungsebenen.",
      ],
      "error.configNodes": [
        "La configuración supera 100000 elementos.",
        "The configuration exceeds 100,000 elements.",
        "La configuration dépasse 100 000 éléments.",
        "Die Konfiguration überschreitet 100000 Elemente.",
      ],
      "release.change.historyLimits": [
        "Límites acumulados del historial y estructura de configuración.",
        "Cumulative history and configuration structure limits.",
        "Limites cumulées de l’historique et de la structure de configuration.",
        "Kumulative Verlaufs- und Konfigurationsstrukturlimits.",
      ],
      "error.apiResponseLimit": [
        "Una respuesta de Apify supera 8 MiB.",
        "An Apify response exceeds 8 MiB.",
        "Une réponse Apify dépasse 8 MiB.",
        "Eine Apify-Antwort überschreitet 8 MiB.",
      ],
      "error.apiDatasetBytes": [
        "El dataset de Apify supera 24 MiB.",
        "The Apify dataset exceeds 24 MiB.",
        "Le dataset Apify dépasse 24 MiB.",
        "Der Apify-Datensatz überschreitet 24 MiB.",
      ],
      "error.apiJsonlBytes": [
        "El JSONL de Apify supera 32 MiB.",
        "The Apify JSONL exceeds 32 MiB.",
        "Le JSONL Apify dépasse 32 MiB.",
        "Die Apify-JSONL-Datei überschreitet 32 MiB.",
      ],
      "release.change.apiLimits": [
        "Lectura acotada de respuestas y tamaño acumulado de Apify.",
        "Bounded response reading and cumulative Apify size.",
        "Lecture bornée des réponses et taille cumulée Apify.",
        "Begrenztes Lesen von Antworten und kumulierte Apify-Größe.",
      ],
      "error.limitReviewFile": [
        "La captura supera 32 MiB.",
        "The snapshot exceeds 32 MiB.",
        "La capture dépasse 32 MiB.",
        "Die Erfassung überschreitet 32 MiB.",
      ],
      "error.limitReviewBatch": [
        "La selección de capturas supera 64 MiB.",
        "The selected snapshots exceed 64 MiB.",
        "Les captures sélectionnées dépassent 64 MiB.",
        "Die ausgewählten Erfassungen überschreiten 64 MiB.",
      ],
      "error.limitReviewFiles": [
        "La selección supera 128 archivos de reseñas.",
        "The selection exceeds 128 review files.",
        "La sélection dépasse 128 fichiers d’avis.",
        "Die Auswahl überschreitet 128 Rezensionsdateien.",
      ],
      "error.limitReviewRows": [
        "La selección supera 50000 filas de reseñas.",
        "The selection exceeds 50,000 review rows.",
        "La sélection dépasse 50 000 lignes d’avis.",
        "Die Auswahl überschreitet 50.000 Rezensionszeilen.",
      ],
      "error.limitConfig": [
        "La configuración supera 2 MiB.",
        "The configuration exceeds 2 MiB.",
        "La configuration dépasse 2 MiB.",
        "Die Konfiguration überschreitet 2 MiB.",
      ],
      "error.limitBackup": [
        "La copia completa supera 96 MiB.",
        "The full backup exceeds 96 MiB.",
        "La sauvegarde complète dépasse 96 MiB.",
        "Die vollständige Sicherung überschreitet 96 MiB.",
      ],
      "release.change.localLimits": [
        "Límites de tamaño y filas en importaciones locales y restauración.",
        "Size and row limits for local imports and restoration.",
        "Limites de taille et de lignes pour les imports locaux et la restauration.",
        "Größen- und Zeilenlimits für lokale Importe und Wiederherstellung.",
      ],
      "release.change.ptIt": [
        "Interfaz en portugués de Portugal e italiano, con paridad de catálogo.",
        "Interface in European Portuguese and Italian, with catalogue parity.",
        "Interface en portugais du Portugal et en italien, avec parité du catalogue.",
        "Oberfläche auf europäischem Portugiesisch und Italienisch mit vollständigem Katalog.",
      ],
      "release.change.catalogReady": [
        "Catálogo extensible preparado para nuevos idiomas, con control de paridad.",
        "Extensible catalogue prepared for new languages, with parity checks.",
        "Catalogue extensible préparé pour de nouvelles langues, avec contrôle de parité.",
        "Erweiterbarer Katalog für neue Sprachen mit Vollständigkeitsprüfung vorbereitet.",
      ],
      "release.usage": [
        "Versión estable",
        "Stable version",
        "Version stable",
        "Stabile Version",
      ],
      "release.candidate": [
        "Candidato {version}",
        "Candidate {version}",
        "Version candidate {version}",
        "Kandidat {version}",
      ],
      "release.unassembled": [
        "Sin ensamblar (desarrollo)",
        "Not assembled (development)",
        "Non assemblé (développement)",
        "Nicht zusammengestellt (Entwicklung)",
      ],
      "release.build": [
        "{build} · {channel} · compilación {fingerprint}",
        "{build} · {channel} · build {fingerprint}",
        "{build} · {channel} · compilation {fingerprint}",
        "{build} · {channel} · Build {fingerprint}",
      ],
      "release.namesCredit": [
        "Datos de nombres: INE, Censos anuales de población, 01/01/2025 (publicado 23/04/2026); selección y normalización (113 nombres)",
        "Name data: INE, Censos anuales de población, 01/01/2025 (published 23/04/2026); selection and normalization (113 names)",
        "Données de prénoms : INE, Censos anuales de población, 01/01/2025 (publié le 23/04/2026) ; sélection et normalisation (113 prénoms)",
        "Namensdaten: INE, Censos anuales de población, 01/01/2025 (veröffentlicht am 23.04.2026); Auswahl und Normalisierung (113 Namen)",
      ],
      "gen.pageTitle": [
        "Generador de dashboard de reseñas",
        "Review dashboard generator",
        "Générateur de tableau de bord des avis",
        "Generator für das Rezensionsdashboard",
      ],
      "jpg.downloadError": [
        "No se pudo generar el JPG.",
        "Could not generate the JPG.",
        "Impossible de générer le JPG.",
        "JPG konnte nicht erstellt werden.",
      ],
      "release.change.metadata": [
        "Metadatos de versión, atribución y avisos JPG localizados.",
        "Release metadata, attribution and JPG feedback localized.",
        "Métadonnées de version, attribution et messages JPG localisés.",
        "Versionsmetadaten, Quellenangaben und JPG-Meldungen lokalisiert.",
      ],
      "release.change.validation": [
        "Errores parametrizados de configuración e importación localizados.",
        "Parameterized settings and import errors localized.",
        "Erreurs paramétrées de configuration et d’importation localisées.",
        "Parametrisierte Konfigurations- und Importfehler lokalisiert.",
      ],
      "release.change.diagnostics": [
        "Diagnósticos conocidos de adquisición, capturas y copias localizados.",
        "Known acquisition, snapshot and backup diagnostics localized.",
        "Diagnostics connus d’acquisition, de captures et de sauvegardes localisés.",
        "Bekannte Diagnosen zu Erfassung, Aufnahmen und Sicherungen lokalisiert.",
      ],
      "release.change.generator": [
        "Selección, resumen, descargas y restauración del generador localizados.",
        "Generator selection, summary, downloads and restore localized.",
        "Sélection, résumé, téléchargements et restauration du générateur localisés.",
        "Auswahl, Übersicht, Downloads und Wiederherstellung des Generators lokalisiert.",
      ],
      "release.change.apiRedraw": [
        "Mensajes de Apify actualizados al cambiar el idioma en ambos HTML.",
        "Apify messages update when changing language in both HTML files.",
        "Les messages Apify sont actualisés au changement de langue dans les deux fichiers HTML.",
        "Apify-Meldungen werden beim Sprachwechsel in beiden HTML-Dateien aktualisiert.",
      ],
      "release.change.generatorApi": [
        "Mensajes y resultados Apify del generador localizados.",
        "Generator Apify messages and results localized.",
        "Messages et résultats Apify du générateur localisés.",
        "Apify-Meldungen und Ergebnisse des Generators lokalisiert.",
      ],
      "release.change.dashboardApi": [
        "Mensajes de adquisición Apify del dashboard localizados.",
        "Dashboard Apify acquisition messages localized.",
        "Messages d’acquisition Apify du tableau de bord localisés.",
        "Apify-Erfassungsmeldungen des Dashboards lokalisiert.",
      ],
      "release.change.preview": [
        "Vistas previas, confirmaciones y exportaciones del dashboard localizadas.",
        "Dashboard previews, confirmations and exports localized.",
        "Aperçus, confirmations et exports du tableau de bord localisés.",
        "Vorschauen, Bestätigungen und Exporte des Dashboards lokalisiert.",
      ],
      "release.change.capture": [
        "Indicadores de captura y recuentos localizados al cambiar el idioma.",
        "Snapshot indicators and counts localized when changing language.",
        "Indicateurs de capture et comptages localisés au changement de langue.",
        "Erfassungsindikatoren und Anzahlen beim Sprachwechsel lokalisiert.",
      ],
      "release.change.catalog": [
        "Procedencia del catálogo de nombres documentada; cobertura preservada.",
        "Name catalogue provenance documented; coverage preserved.",
        "Provenance du catalogue de prénoms documentée ; couverture préservée.",
        "Herkunft des Namenskatalogs dokumentiert; Abdeckung unverändert.",
      ],
      "release.change.license": [
        "Histórico: la licencia PolyForm Small Business 1.0.0 se usó en una revisión anterior; esta versión usa PolyForm Noncommercial 1.0.0.",
        "Historical: PolyForm Small Business 1.0.0 was used in an earlier revision; this version uses PolyForm Noncommercial 1.0.0.",
        "Historique : la licence PolyForm Small Business 1.0.0 était utilisée dans une révision antérieure ; cette version utilise PolyForm Noncommercial 1.0.0.",
        "Historisch: PolyForm Small Business 1.0.0 galt für eine frühere Revision; diese Version verwendet PolyForm Noncommercial 1.0.0.",
      ],
      "release.change.blue": [
        "Tema azul neutro por defecto en nuevos dashboards; preferencias compatibles preservadas.",
        "Neutral blue theme by default in new dashboards; compatible preferences preserved.",
        "Thème bleu neutre par défaut dans les nouveaux tableaux de bord ; préférences compatibles préservées.",
        "Neutrales blaues Standarddesign für neue Dashboards; kompatible Einstellungen bleiben erhalten.",
      ],
      "release.change.config": [
        "Mensajes de configuración, asignación de comerciales y guardado localizados.",
        "Settings, salesperson assignment and save messages localized.",
        "Messages de configuration, d’affectation des conseillers et d’enregistrement localisés.",
        "Meldungen zu Einstellungen, Personalzuordnung und Speichern lokalisiert.",
      ],
      "release.change.comparison": [
        "Comparativas, fechas visibles y diagnósticos conocidos localizados sin alterar la analítica.",
        "Comparisons, displayed dates and known diagnostics localized without changing analytics.",
        "Comparaisons, dates affichées et diagnostics connus localisés sans modifier l’analyse.",
        "Vergleiche, angezeigte Daten und bekannte Diagnosen ohne Änderung der Analyse lokalisiert.",
      ],
      "release.change.tables": [
        "Tablas de reseñas y configuración, alertas y avisos de cobertura localizados.",
        "Review and settings tables, alerts and coverage notices localized.",
        "Tableaux des avis et de configuration, alertes et avis de couverture localisés.",
        "Rezensions- und Einstellungstabellen, Warnungen und Abdeckungshinweise lokalisiert.",
      ],
      "release.change.ranking": [
        "Ranking HTML y JPG localizados en cuatro idiomas (fase experimental).",
        "HTML and JPG rankings localized in four languages (experimental phase).",
        "Classement HTML et JPG localisé en quatre langues (phase expérimentale).",
        "HTML- und JPG-Rangliste in vier Sprachen lokalisiert (experimentelle Phase).",
      ],
      "release.change.firstLocale": [
        "Primera fase de idiomas offline: selectores, catálogo, textos estáticos y KPIs (experimental).",
        "First offline language phase: selectors, catalogue, static texts and KPIs (experimental).",
        "Première phase linguistique hors ligne : sélecteurs, catalogue, textes statiques et KPI (expérimentale).",
        "Erste Offline-Sprachphase: Auswahlfelder, Katalog, statische Texte und KPIs (experimentell).",
      ],
      "release.change.themes": [
        "Cinco temas visuales reutilizables para el dashboard y el ranking JPG.",
        "Five reusable visual themes for the dashboard and JPG ranking.",
        "Cinq thèmes visuels réutilisables pour le tableau de bord et le classement JPG.",
        "Fünf wiederverwendbare Designs für das Dashboard und die JPG-Rangliste.",
      ],
      "release.change.identity": [
        "Protección frente a identidades de reseña dudosas y snapshots contradictorios.",
        "Protection against uncertain review identities and contradictory snapshots.",
        "Protection contre les identités d’avis incertaines et les captures contradictoires.",
        "Schutz vor unsicheren Rezensionsidentitäten und widersprüchlichen Erfassungen.",
      ],
      "release.change.version": [
        "Información de versión y compilación integrada en el dashboard.",
        "Version and build information integrated into the dashboard.",
        "Informations de version et de compilation intégrées au tableau de bord.",
        "Versions- und Build-Informationen in das Dashboard integriert.",
      ],
      "release.change.links": [
        "Enlaces individuales a Google y diagnóstico de posibles ausencias.",
        "Individual Google links and possible absence diagnostics.",
        "Liens Google individuels et diagnostic des absences possibles.",
        "Einzelne Google-Links und Diagnose möglicherweise fehlender Rezensionen.",
      ],
      "release.change.incremental": [
        "Actualización incremental por ID sin perder las reseñas anteriores.",
        "Incremental update by ID without losing earlier reviews.",
        "Mise à jour incrémentale par ID sans perdre les avis antérieurs.",
        "Inkrementelle Aktualisierung nach ID ohne Verlust früherer Rezensionen.",
      ],
      "release.change.history": [
        "Importación múltiple de históricos y copia completa JSON restaurable.",
        "Multiple history imports and restorable full JSON backup.",
        "Importation de plusieurs historiques et sauvegarde JSON complète restaurable.",
        "Mehrfachimport des Verlaufs und wiederherstellbare vollständige JSON-Sicherung.",
      ],
      "release.change.merge": [
        "Grupos comerciales fusionados: ignorar y reactivar conservando aliases.",
        "Merged salesperson groups: ignore and reactivate while preserving aliases.",
        "Groupes de conseillers fusionnés : ignorer et réactiver en conservant les alias.",
        "Zusammengeführte Mitarbeitergruppen: ignorieren und reaktivieren, Aliase bleiben erhalten.",
      ],
      "release.change.apify": [
        "Actualización Apify autorizada, recuperación de capturas y guardado HTML autónomo.",
        "Authorized Apify updates, snapshot recovery and self-contained HTML saving.",
        "Mises à jour Apify autorisées, récupération des captures et enregistrement HTML autonome.",
        "Autorisierte Apify-Aktualisierungen, Erfassungswiederherstellung und autonomes HTML-Speichern.",
      ],
      "validation.object": [
        "debe ser un objeto",
        "must be an object",
        "doit être un objet",
        "muss ein Objekt sein",
      ],
      "validation.text": [
        "debe ser un texto no vacío",
        "must be non-empty text",
        "doit être un texte non vide",
        "muss ein nicht leerer Text sein",
      ],
      "validation.nonNegative": [
        "debe ser un entero mayor o igual que cero",
        "must be a non-negative integer",
        "doit être un entier positif ou nul",
        "muss eine nicht negative Ganzzahl sein",
      ],
      "validation.textList": [
        "debe ser una lista de textos",
        "must be a list of strings",
        "doit être une liste de textes",
        "muss eine Textliste sein",
      ],
      "validation.bool": [
        "debe ser true o false",
        "must be true or false",
        "doit être true ou false",
        "muss true oder false sein",
      ],
      "validation.ignoredOnly": [
        "solo se permite en comerciales ignorados",
        "only allowed for ignored salespeople",
        "autorisé uniquement pour les conseillers ignorés",
        "nur bei ignorierten Mitarbeitenden zulässig",
      ],
      "validation.notIgnored": [
        "no se permite en comerciales ignorados",
        "not allowed for ignored salespeople",
        "interdit pour les conseillers ignorés",
        "bei ignorierten Mitarbeitenden nicht zulässig",
      ],
      "validation.selfMerge": [
        "no puede apuntar al propio comercial",
        "cannot refer to the same salesperson",
        "ne peut pas pointer vers le même conseiller",
        "darf nicht auf dieselbe Person verweisen",
      ],
      "validation.mergeCycle": [
        "se ha detectado un ciclo de fusiones",
        "a merge cycle was detected",
        "un cycle de fusions a été détecté",
        "ein Zusammenführungszyklus wurde erkannt",
      ],
      "validation.mergeMissing": [
        "el comercial destino no existe",
        "the target salesperson does not exist",
        "le conseiller cible n’existe pas",
        "die Zielperson existiert nicht",
      ],
      "validation.mergeChain": [
        "el comercial destino no puede estar fusionado",
        "the target salesperson cannot be merged",
        "le conseiller cible ne peut pas être fusionné",
        "die Zielperson darf nicht zusammengeführt sein",
      ],
      "validation.acquisition": [
        "periodo, máximo o presupuesto no válido",
        "invalid period, limit or budget",
        "période, limite ou budget non valide",
        "ungültiger Zeitraum, Höchstwert oder Budget",
      ],
      "validation.list": [
        "debe ser una lista",
        "must be a list",
        "doit être une liste",
        "muss eine Liste sein",
      ],
      "validation.status": [
        "estado no válido: {value}",
        "invalid status: {value}",
        "statut non valide : {value}",
        "ungültiger Status: {value}",
      ],
      "validation.duplicate": [
        "id duplicado: {value}",
        "duplicate ID: {value}",
        "ID en double : {value}",
        "doppelte ID: {value}",
      ],
      "validation.expected": [
        "debe ser {value}",
        "must be {value}",
        "doit être {value}",
        "muss {value} sein",
      ],
      "validation.json": [
        "JSON no válido: {detail}",
        "Invalid JSON: {detail}",
        "JSON non valide : {detail}",
        "Ungültiges JSON: {detail}",
      ],
      "importError.json": [
        "JSON no válido ({detail})",
        "Invalid JSON ({detail})",
        "JSON non valide ({detail})",
        "Ungültiges JSON ({detail})",
      ],
      "importError.jsonl": [
        "JSONL no válido en la línea {line} ({detail})",
        "Invalid JSONL on line {line} ({detail})",
        "JSONL non valide à la ligne {line} ({detail})",
        "Ungültiges JSONL in Zeile {line} ({detail})",
      ],
      "importError.objectList": [
        "se esperaba un objeto o una lista JSON",
        "expected a JSON object or list",
        "objet ou liste JSON attendu",
        "JSON-Objekt oder Liste erwartet",
      ],
      "importError.backup": [
        "restaura esta copia desde el generador, no como una captura",
        "restore this backup from the generator, not as a snapshot",
        "restaurez cette sauvegarde depuis le générateur, pas comme une capture",
        "diese Sicherung über den Generator wiederherstellen, nicht als Erfassung",
      ],
      "importError.empty": [
        "el archivo está vacío",
        "the file is empty",
        "le fichier est vide",
        "die Datei ist leer",
      ],
      "importError.format": [
        "formato no compatible ({value})",
        "unsupported format ({value})",
        "format non pris en charge ({value})",
        "nicht unterstütztes Format ({value})",
      ],
      "importError.noReviews": [
        "el archivo no contiene reseñas",
        "the file contains no reviews",
        "le fichier ne contient aucun avis",
        "die Datei enthält keine Rezensionen",
      ],
      "importError.rowObject": [
        "{location} debe ser un objeto",
        "{location} must be an object",
        "{location} doit être un objet",
        "{location} muss ein Objekt sein",
      ],
      "importError.rowIdentity": [
        "{location} no contiene placeId, cid, store.id ni title + address para identificar la tienda",
        "{location} has no placeId, cid, store.id or title + address to identify the store",
        "{location} ne contient ni placeId, ni cid, ni store.id, ni title + address pour identifier le magasin",
        "{location} enthält weder placeId, cid, store.id noch title + address zur Geschäftsidentifikation",
      ],
      "importError.identity": [
        "identidad de tienda contradictoria",
        "conflicting store identity",
        "identité du magasin contradictoire",
        "widersprüchliche Geschäftsidentität",
      ],
      "importError.acquisition": [
        "metadatos de adquisición no válidos",
        "invalid acquisition metadata",
        "métadonnées d’acquisition non valides",
        "ungültige Erfassungsmetadaten",
      ],
      "importError.date": [
        "fecha de captura no válida",
        "invalid snapshot date",
        "date de capture non valide",
        "ungültiges Erfassungsdatum",
      ],
      "importError.dates": [
        "fechas de captura incompatibles",
        "incompatible snapshot dates",
        "dates de capture incompatibles",
        "inkompatible Erfassungsdaten",
      ],
      "importError.acquisitionConflict": [
        "metadatos de adquisición incompatibles",
        "incompatible acquisition metadata",
        "métadonnées d’acquisition incompatibles",
        "inkompatible Erfassungsmetadaten",
      ],
      "importError.line": [
        "línea {number}",
        "line {number}",
        "ligne {number}",
        "Zeile {number}",
      ],
      "importError.item": [
        "elemento {number}",
        "item {number}",
        "élément {number}",
        "Element {number}",
      ],
      "importError.review": [
        "reseña {number}",
        "review {number}",
        "avis {number}",
        "Rezension {number}",
      ],
      "importError.object": [
        "objeto {number}",
        "object {number}",
        "objet {number}",
        "Objekt {number}",
      ],
      "error.configUnavailable": [
        "ConfigCodec no está disponible",
        "ConfigCodec is unavailable",
        "ConfigCodec est indisponible",
        "ConfigCodec ist nicht verfügbar",
      ],
      "error.configStoreMismatch": [
        "La configuración cargada parece ser de otra tienda. Elige la configuración correspondiente a este dashboard.",
        "The loaded settings appear to belong to another store. Choose the settings for this dashboard.",
        "La configuration chargée semble appartenir à un autre magasin. Choisissez celle de ce tableau de bord.",
        "Die geladenen Einstellungen scheinen zu einem anderen Geschäft zu gehören. Passende Einstellungen für dieses Dashboard auswählen.",
      ],
      "error.configMissing": [
        "El dashboard no contiene tienda y configuración",
        "The dashboard does not contain store and settings",
        "Le tableau de bord ne contient pas de magasin ni de configuration",
        "Das Dashboard enthält kein Geschäft und keine Einstellungen",
      ],
      "error.fileStoreId": [
        "store.id no es válido para el nombre de archivo",
        "store.id is not valid for a file name",
        "store.id n’est pas valide pour le nom de fichier",
        "store.id ist für den Dateinamen ungültig",
      ],
      "error.aliasEmpty": [
        "El alias no puede estar vacío",
        "The alias cannot be empty",
        "L’alias ne peut pas être vide",
        "Der Alias darf nicht leer sein",
      ],
      "error.aliasInactive": [
        "El alias sólo puede añadirse a un comercial activo",
        "An alias can only be added to an active salesperson",
        "Un alias ne peut être ajouté qu’à un conseiller actif",
        "Ein Alias kann nur einer aktiven Person hinzugefügt werden",
      ],
      "error.nameId": [
        "El nombre no permite crear un identificador válido",
        "The name cannot produce a valid identifier",
        "Le nom ne permet pas de créer un identifiant valide",
        "Aus dem Namen lässt sich keine gültige Kennung erstellen",
      ],
      "error.nameEmpty": [
        "El nombre del comercial no puede estar vacío",
        "The salesperson name cannot be empty",
        "Le nom du conseiller ne peut pas être vide",
        "Der Name der Person darf nicht leer sein",
      ],
      "error.ignoreInactive": [
        "Sólo puede ignorarse un comercial activo",
        "Only an active salesperson can be ignored",
        "Seul un conseiller actif peut être ignoré",
        "Nur aktive Mitarbeitende können ignoriert werden",
      ],
      "error.reactivateMerged": [
        "Sólo puede reactivarse un comercial ignorado no fusionado",
        "Only an ignored, non-merged salesperson can be reactivated",
        "Seul un conseiller ignoré non fusionné peut être réactivé",
        "Nur ignorierte, nicht zusammengeführte Mitarbeitende können reaktiviert werden",
      ],
      "error.selfMerge": [
        "Un comercial no puede fusionarse consigo mismo",
        "A salesperson cannot be merged into themselves",
        "Un conseiller ne peut pas être fusionné avec lui-même",
        "Eine Person kann nicht mit sich selbst zusammengeführt werden",
      ],
      "error.sourceInactive": [
        "El comercial origen debe estar activo",
        "The source salesperson must be active",
        "Le conseiller source doit être actif",
        "Die Ausgangsperson muss aktiv sein",
      ],
      "error.targetInactive": [
        "El comercial destino debe estar activo",
        "The target salesperson must be active",
        "Le conseiller cible doit être actif",
        "Die Zielperson muss aktiv sein",
      ],
      "error.rankingCanvas": [
        "Chrome no ha podido crear el lienzo del ranking",
        "Chrome could not create the ranking canvas",
        "Chrome n’a pas pu créer le canevas du classement",
        "Chrome konnte die Ranking-Zeichenfläche nicht erstellen",
      ],
      "error.mapsTarget": [
        "Introduce una URL de Google Maps o Place ID válido.",
        "Enter a valid Google Maps URL or Place ID.",
        "Saisissez une URL Google Maps ou un Place ID valide.",
        "Gültige Google-Maps-URL oder Place ID eingeben.",
      ],
      "error.mapsLink": [
        "Usa un enlace de Compartir, una ficha Google Maps o un Place ID.",
        "Use a share link, a Google Maps listing or a Place ID.",
        "Utilisez un lien de partage, une fiche Google Maps ou un Place ID.",
        "Freigabelink, Google-Maps-Eintrag oder Place ID verwenden.",
      ],
      "error.apiOptions": [
        "Revisa periodo, máximo de reseñas y presupuesto USD.",
        "Check the period, review limit and USD budget.",
        "Vérifiez la période, la limite d’avis et le budget en USD.",
        "Zeitraum, Rezensionslimit und USD-Budget prüfen.",
      ],
      "error.apiPricing": [
        "Modelo de precios Apify no verificable; no se inicia.",
        "Apify pricing model cannot be verified; the run will not start.",
        "Modèle tarifaire Apify non vérifiable ; l’exécution ne démarre pas.",
        "Apify-Preismodell nicht verifizierbar; Ausführung wird nicht gestartet.",
      ],
      "error.apiMinimum": [
        "Presupuesto inferior al mínimo de Apify.",
        "Budget is below the Apify minimum.",
        "Le budget est inférieur au minimum Apify.",
        "Budget liegt unter dem Apify-Mindestbetrag.",
      ],
      "error.apiIdentifier": [
        "Identificador no válido. Consulta Apify antes de repetir.",
        "Invalid identifier. Check Apify before retrying.",
        "Identifiant non valide. Consultez Apify avant de réessayer.",
        "Ungültige Kennung. Vor erneutem Versuch Apify prüfen.",
      ],
      "error.apiPending": [
        "Recupera primero la ejecución pendiente.",
        "Recover the pending run first.",
        "Récupérez d’abord l’exécution en attente.",
        "Zuerst die ausstehende Ausführung wiederherstellen.",
      ],
      "error.apiRunIdentity": [
        "No se ha verificado la identidad de la ejecución.",
        "The run identity has not been verified.",
        "L’identité de l’exécution n’a pas été vérifiée.",
        "Die Identität der Ausführung wurde nicht verifiziert.",
      ],
      "error.apiRow": [
        "Fila no válida.",
        "Invalid row.",
        "Ligne non valide.",
        "Ungültige Zeile.",
      ],
      "error.apiField": [
        "Campo de reseña no válido.",
        "Invalid review field.",
        "Champ d’avis non valide.",
        "Ungültiges Rezensionsfeld.",
      ],
      "error.apiToken": [
        "Introduce tu token personal de Apify.",
        "Enter your personal Apify token.",
        "Saisissez votre jeton Apify personnel.",
        "Persönliches Apify-Token eingeben.",
      ],
      "error.apiNetwork": [
        "Error de red o respuesta Apify. Consulta la consola antes de repetir.",
        "Network or Apify response error. Check the console before retrying.",
        "Erreur réseau ou réponse Apify. Consultez la console avant de réessayer.",
        "Netzwerk- oder Apify-Antwortfehler. Vor erneutem Versuch die Konsole prüfen.",
      ],
      "error.apiAccount": [
        "La ejecución no pertenece a la cuenta del token.",
        "The run does not belong to the token account.",
        "L’exécution n’appartient pas au compte du jeton.",
        "Die Ausführung gehört nicht zum Konto des Tokens.",
      ],
      "error.apiRemoteCancel": [
        "Cancela ejecuciones recuperadas desde Apify.",
        "Cancel recovered runs from Apify.",
        "Annulez les exécutions récupérées depuis Apify.",
        "Wiederhergestellte Ausführungen in Apify abbrechen.",
      ],
      "error.apiBudget": [
        "Tope no confirmado. Revisa estado y coste en Apify.",
        "Spending cap not confirmed. Check status and cost in Apify.",
        "Plafond non confirmé. Vérifiez l’état et le coût dans Apify.",
        "Kostenobergrenze nicht bestätigt. Status und Kosten in Apify prüfen.",
      ],
      "error.apiAttempted": [
        "Ya se ha intentado iniciar una ejecución. Recupera su Run ID.",
        "A start has already been attempted. Recover its Run ID.",
        "Une tentative de démarrage a déjà eu lieu. Récupérez son Run ID.",
        "Ein Start wurde bereits versucht. Run ID wiederherstellen.",
      ],
      "error.apiActor": [
        "Actor no verificado.",
        "Actor not verified.",
        "Acteur non vérifié.",
        "Actor nicht verifiziert.",
      ],
      "error.apiDataset": [
        "Dataset vacío, no verificable o superior al máximo.",
        "Dataset is empty, unverifiable or exceeds the limit.",
        "Dataset vide, non vérifiable ou supérieur à la limite.",
        "Datensatz leer, nicht verifizierbar oder über dem Limit.",
      ],
      "error.apiBusy": [
        "Ya hay una operación en curso.",
        "An operation is already in progress.",
        "Une opération est déjà en cours.",
        "Ein Vorgang läuft bereits.",
      ],
      "error.apiOriginalAccount": [
        "Usa la cuenta original de la ejecución pendiente.",
        "Use the original account for the pending run.",
        "Utilisez le compte d’origine de l’exécution en attente.",
        "Ursprüngliches Konto der ausstehenden Ausführung verwenden.",
      ],
      "error.apiTimeout": [
        "Ejecución no exitosa o seguimiento agotado. Conserva el Run ID.",
        "Run unsuccessful or monitoring timed out. Keep the Run ID.",
        "Exécution non réussie ou délai de suivi dépassé. Conservez le Run ID.",
        "Ausführung fehlgeschlagen oder Überwachungszeit abgelaufen. Run ID aufbewahren.",
      ],
      "error.apiFailed": [
        "Ejecución no exitosa.",
        "Run unsuccessful.",
        "Exécution non réussie.",
        "Ausführung fehlgeschlagen.",
      ],
      "error.apiPartialPage": [
        "Página incompleta; no se importan datos parciales.",
        "Incomplete page; partial data is not imported.",
        "Page incomplète ; les données partielles ne sont pas importées.",
        "Unvollständige Seite; Teildaten werden nicht importiert.",
      ],
      "error.apiChangedDataset": [
        "El dataset cambió durante la descarga.",
        "The dataset changed during download.",
        "Le dataset a changé pendant le téléchargement.",
        "Der Datensatz hat sich während des Downloads geändert.",
      ],
      "error.apiStoreIdentity": [
        "Identidad de tienda no válida.",
        "Invalid store identity.",
        "Identité du magasin non valide.",
        "Ungültige Geschäftsidentität.",
      ],
      "error.apiFinishedDate": [
        "Fecha de finalización Apify no verificable.",
        "Apify completion date cannot be verified.",
        "Date de fin Apify non vérifiable.",
        "Apify-Abschlussdatum nicht verifizierbar.",
      ],
      "error.captureStore": [
        "La captura pertenece a otra tienda o no se puede verificar su identidad",
        "The snapshot belongs to another store or its identity cannot be verified",
        "La capture appartient à un autre magasin ou son identité ne peut pas être vérifiée",
        "Die Erfassung gehört zu einem anderen Geschäft oder ihre Identität ist nicht verifizierbar",
      ],
      "error.captureReplayUnknown": [
        "Captura ya registrada sin huella verificable; no se puede confirmar su contenido. Conserva los datos actuales.",
        "Snapshot already registered without a verifiable fingerprint; its contents cannot be confirmed. Keep the current data.",
        "Capture déjà enregistrée sans empreinte vérifiable ; son contenu ne peut pas être confirmé. Conservez les données actuelles.",
        "Erfassung bereits ohne verifizierbaren Fingerabdruck registriert; Inhalt nicht bestätigbar. Aktuelle Daten behalten.",
      ],
      "error.captureReplayConflict": [
        "Captura repetida con contenido incompatible: observaciones contradictorias",
        "Repeated snapshot with incompatible content: contradictory observations",
        "Capture répétée au contenu incompatible : observations contradictoires",
        "Wiederholte Erfassung mit inkompatiblem Inhalt: widersprüchliche Beobachtungen",
      ],
      "error.captureIdentity": [
        "Identidad de reseñas no verificable entre capturas: faltan IDs originales de Google. No se aplican cambios para evitar duplicados o fusiones incorrectas. Conserva el HTML y revisa los archivos originales.",
        "Review identity cannot be verified across snapshots: original Google IDs are missing. No changes are applied to avoid incorrect duplicates or merges. Keep the HTML and check the original files.",
        "Identité des avis non vérifiable entre captures : des identifiants Google d’origine manquent. Aucune modification n’est appliquée afin d’éviter des doublons ou fusions incorrectes. Conservez le HTML et vérifiez les fichiers d’origine.",
        "Rezensionsidentität zwischen Erfassungen nicht verifizierbar: ursprüngliche Google-IDs fehlen. Keine Änderungen, um Duplikate oder fehlerhafte Zusammenführungen zu vermeiden. HTML behalten und Originaldateien prüfen.",
      ],
      "error.captureEmpty": [
        "La captura está vacía o incompleta",
        "The snapshot is empty or incomplete",
        "La capture est vide ou incomplète",
        "Die Erfassung ist leer oder unvollständig",
      ],
      "error.captureOlder": [
        "La captura es anterior a la actual",
        "The snapshot is older than the current one",
        "La capture est antérieure à la capture actuelle",
        "Die Erfassung ist älter als die aktuelle",
      ],
      "error.captureAudit": [
        "La captura contiene filas de auditoría, no observaciones",
        "The snapshot contains audit rows, not observations",
        "La capture contient des lignes d’audit, pas des observations",
        "Die Erfassung enthält Prüfzeilen statt Beobachtungen",
      ],
      "error.captureDuplicates": [
        "La captura contiene duplicados con datos incompatibles",
        "The snapshot contains duplicates with incompatible data",
        "La capture contient des doublons aux données incompatibles",
        "Die Erfassung enthält Duplikate mit inkompatiblen Daten",
      ],
      "error.captureStars": [
        "La captura no contiene reseñas con estrellas válidas",
        "The snapshot contains no reviews with valid star ratings",
        "La capture ne contient aucun avis avec une note valide",
        "Die Erfassung enthält keine Rezensionen mit gültiger Sternebewertung",
      ],
      "error.historyEmpty": [
        "Captura vacía, incompleta o con observaciones incompatibles",
        "Empty, incomplete or incompatible snapshot observations",
        "Capture vide, incomplète ou contenant des observations incompatibles",
        "Leere, unvollständige Erfassung oder inkompatible Beobachtungen",
      ],
      "error.historyDateConflict": [
        "Observaciones incompatibles sin una fecha posterior fiable; utiliza una captura fechada",
        "Incompatible observations without a reliable later date; use a dated snapshot",
        "Observations incompatibles sans date ultérieure fiable ; utilisez une capture datée",
        "Inkompatible Beobachtungen ohne verlässliches späteres Datum; datierte Erfassung verwenden",
      ],
      "error.historyCurrent": [
        "No se puede determinar la captura vigente o faltan archivos",
        "The current snapshot cannot be determined or files are missing",
        "Impossible de déterminer la capture actuelle ou des fichiers manquent",
        "Aktuelle Erfassung nicht bestimmbar oder Dateien fehlen",
      ],
      "error.historyDates": [
        "El histórico requiere fechas reales anteriores o iguales a la captura vigente",
        "History requires real dates no later than the current snapshot",
        "L’historique nécessite des dates réelles antérieures ou égales à la capture actuelle",
        "Der Verlauf benötigt tatsächliche Daten bis einschließlich der aktuellen Erfassung",
      ],
      "error.historyContradiction": [
        "Observaciones históricas contradictorias de la misma fecha",
        "Contradictory historical observations on the same date",
        "Observations historiques contradictoires à la même date",
        "Widersprüchliche historische Beobachtungen desselben Datums",
      ],
      "error.backupAcquisition": [
        "Metadatos de adquisición no válidos en la copia",
        "Invalid acquisition metadata in the backup",
        "Métadonnées d’acquisition non valides dans la sauvegarde",
        "Ungültige Erfassungsmetadaten in der Sicherung",
      ],
      "error.backupDate": [
        "Fecha de captura no válida en la copia",
        "Invalid snapshot date in the backup",
        "Date de capture non valide dans la sauvegarde",
        "Ungültiges Erfassungsdatum in der Sicherung",
      ],
      "error.backupMode": [
        "Modo de captura no válido en la copia",
        "Invalid snapshot mode in the backup",
        "Mode de capture non valide dans la sauvegarde",
        "Ungültiger Erfassungsmodus in der Sicherung",
      ],
      "error.backupStore": [
        "La configuración de la copia pertenece a otra tienda",
        "The backup settings belong to another store",
        "La configuration de la sauvegarde appartient à un autre magasin",
        "Die Einstellungen der Sicherung gehören zu einem anderen Geschäft",
      ],
      "error.backupSources": [
        "La copia no contiene reseñas o fuentes válidas",
        "The backup contains no valid reviews or sources",
        "La sauvegarde ne contient pas d’avis ou de sources valides",
        "Die Sicherung enthält keine gültigen Rezensionen oder Quellen",
      ],
      "error.backupDuplicates": [
        "La copia contiene identificadores de reseña duplicados",
        "The backup contains duplicate review identifiers",
        "La sauvegarde contient des identifiants d’avis en double",
        "Die Sicherung enthält doppelte Rezensionskennungen",
      ],
      "error.backupAudit": [
        "Estado de auditoría no válido en la copia",
        "Invalid audit status in the backup",
        "État d’audit non valide dans la sauvegarde",
        "Ungültiger Prüfstatus in der Sicherung",
      ],
      "error.backupNotice": [
        "Aviso de ausencia incompleto en la copia",
        "Incomplete absence notice in the backup",
        "Alerte d’absence incomplète dans la sauvegarde",
        "Unvollständiger Abwesenheitshinweis in der Sicherung",
      ],
      "error.backupFormat": [
        "Formato o versión de copia no compatible",
        "Unsupported backup format or version",
        "Format ou version de sauvegarde non pris en charge",
        "Nicht unterstütztes Sicherungsformat oder Version",
      ],
      "error.importFiles": [
        "Selecciona al menos un archivo JSONL o JSON",
        "Select at least one JSONL or JSON file",
        "Sélectionnez au moins un fichier JSONL ou JSON",
        "Mindestens eine JSONL- oder JSON-Datei auswählen",
      ],
      "error.importStoreIdentity": [
        "Identificadores de tienda incompatibles en la captura",
        "Incompatible store identifiers in the snapshot",
        "Identifiants de magasin incompatibles dans la capture",
        "Inkompatible Geschäftskennungen in der Erfassung",
      ],
      "api.invalidRunId": [
        "Run ID no válido.",
        "Invalid Run ID.",
        "Run ID non valide.",
        "Ungültige Run ID.",
      ],
      "api.validateGenerator": [
        "Validando tienda y preparando los resultados…",
        "Validating the store and preparing results…",
        "Validation du magasin et préparation des résultats…",
        "Geschäft wird geprüft und Ergebnisse vorbereitet…",
      ],
      "api.generatorResult": [
        "Resultados preparados, todavía no incorporados. Comprueba la ficha y pulsa Confirmar tienda y usar reseñas para continuar. Dataset descargado completo; la cobertura de Google no está garantizada.",
        "Results prepared, not yet imported. Check the listing and select Confirm store and use reviews to continue. Complete dataset downloaded; Google coverage is not guaranteed.",
        "Résultats préparés, non importés. Vérifiez la fiche et sélectionnez Confirmer le magasin et utiliser les avis pour continuer. Dataset complet téléchargé ; la couverture Google n’est pas garantie.",
        "Ergebnisse vorbereitet, noch nicht importiert. Eintrag prüfen und Geschäft bestätigen und Rezensionen verwenden wählen. Vollständiger Datensatz heruntergeladen; Google-Abdeckung nicht garantiert.",
      ],
      "api.generatorPreview": [
        "{store} · {address} · {count} reseñas · coste: {cost}",
        "{store} · {address} · {count} reviews · cost: {cost}",
        "{store} · {address} · {count} avis · coût : {cost}",
        "{store} · {address} · {count} Rezensionen · Kosten: {cost}",
      ],
      "api.storeFallback": ["Tienda", "Store", "Magasin", "Geschäft"],
      "api.addressUnknown": [
        "Dirección no informada",
        "Address not reported",
        "Adresse non communiquée",
        "Adresse nicht angegeben",
      ],
      "api.fixConfig": [
        "Corrige o retira el archivo de configuración no válido antes de aplicar.",
        "Correct or remove the invalid configuration file before applying.",
        "Corrigez ou retirez le fichier de configuration non valide avant d’appliquer.",
        "Ungültige Konfigurationsdatei vor dem Anwenden korrigieren oder entfernen.",
      ],
      "api.configMismatch": [
        "La configuración no coincide con la tienda. No se han cambiado las reseñas.",
        "The configuration does not match the store. Reviews have not changed.",
        "La configuration ne correspond pas au magasin. Les avis n’ont pas été modifiés.",
        "Die Konfiguration passt nicht zum Geschäft. Rezensionen wurden nicht geändert.",
      ],
      "api.invalidCapture": [
        "Captura no válida.",
        "Invalid snapshot.",
        "Capture non valide.",
        "Ungültige Erfassung.",
      ],
      "api.generatorApplied": [
        "Reseñas incorporadas. Puedes generar el dashboard.",
        "Reviews imported. You can generate the dashboard.",
        "Avis importés. Vous pouvez générer le tableau de bord.",
        "Rezensionen importiert. Das Dashboard kann erstellt werden.",
      ],
      "api.confirmStore": [
        "¿Confirmas que la ficha mostrada es correcta?",
        "Confirm that the displayed listing is correct?",
        "Confirmez-vous que la fiche affichée est correcte ?",
        "Ist der angezeigte Eintrag korrekt?",
      ],
      "api.unavailable": [
        "API no disponible: falta Place ID o CID verificable.",
        "API unavailable: no verifiable Place ID or CID.",
        "API indisponible : aucun Place ID ou CID vérifiable.",
        "API nicht verfügbar: keine verifizierbare Place ID oder CID.",
      ],
      "api.checkRun": [
        "Consultando la ejecución en Apify…",
        "Checking the Apify run…",
        "Consultation de l’exécution Apify…",
        "Apify-Ausführung wird geprüft…",
      ],
      "api.preflight": [
        "Comprobando cuenta, actor y presupuesto…",
        "Checking account, actor and budget…",
        "Vérification du compte, de l’actor et du budget…",
        "Konto, Actor und Budget werden geprüft…",
      ],
      "api.targetMissing": [
        "Esta tienda no tiene Place ID o CID verificable.",
        "This store has no verifiable Place ID or CID.",
        "Ce magasin n’a pas de Place ID ou CID vérifiable.",
        "Dieses Geschäft hat keine verifizierbare Place ID oder CID.",
      ],
      "api.confirmRecovery": [
        "¿Has comprobado en Apify que este Run ID corresponde a la extracción pendiente? La ventana original no se atribuirá sin verificar.",
        "Have you checked in Apify that this Run ID matches the pending extraction? The original window will not be attributed without verification.",
        "Avez-vous vérifié dans Apify que ce Run ID correspond à l’extraction en attente ? La période initiale ne sera pas attribuée sans vérification.",
        "Haben Sie in Apify geprüft, dass diese Run ID zur ausstehenden Erfassung gehört? Der ursprüngliche Zeitraum wird nicht ohne Prüfung zugeordnet.",
      ],
      "api.consentRequired": [
        "Confirma el gasto antes de iniciar.",
        "Confirm the cost before starting.",
        "Confirmez la dépense avant de démarrer.",
        "Kosten vor dem Start bestätigen.",
      ],
      "api.starting": [
        "Iniciando extracción; no repitas si falla la conexión.",
        "Starting extraction; do not repeat if the connection fails.",
        "Démarrage de l’extraction ; ne recommencez pas si la connexion échoue.",
        "Erfassung wird gestartet; bei Verbindungsfehler nicht wiederholen.",
      ],
      "api.runStatus": [
        "Estado de Apify: {status}",
        "Apify status: {status}",
        "État Apify : {status}",
        "Apify-Status: {status}",
      ],
      "api.cancelRemote": [
        " · Cancela desde Apify.",
        " · Cancel in Apify.",
        " · Annulez depuis Apify.",
        " · In Apify abbrechen.",
      ],
      "api.cancelledResults": [
        "Cancelación solicitada; resultados no aplicados.",
        "Cancellation requested; results not applied.",
        "Annulation demandée ; résultats non appliqués.",
        "Abbruch angefordert; Ergebnisse nicht übernommen.",
      ],
      "api.validateUpdate": [
        "Validando tienda y preparando la actualización…",
        "Validating the store and preparing the update…",
        "Validation du magasin et préparation de la mise à jour…",
        "Geschäft wird geprüft und Aktualisierung vorbereitet…",
      ],
      "api.costUnknown": [
        "no informado",
        "not reported",
        "non communiqué",
        "nicht angegeben",
      ],
      "api.updateResult": [
        "{count} filas · coste: {cost}. Dataset completo, cobertura de Google no verificada. Resultados preparados, todavía no integrados. Pulsa Aplicar actualización debajo de la vista previa.",
        "{count} rows · cost: {cost}. Complete dataset, Google coverage unverified. Results prepared, not yet integrated. Select Apply update below the preview.",
        "{count} lignes · coût : {cost}. Dataset complet, couverture Google non vérifiée. Résultats préparés, non intégrés. Cliquez sur Appliquer la mise à jour sous l’aperçu.",
        "{count} Zeilen · Kosten: {cost}. Vollständiger Datensatz, Google-Abdeckung nicht verifiziert. Ergebnisse vorbereitet, noch nicht übernommen. Unter der Vorschau Aktualisierung anwenden wählen.",
      ],
      "api.windowUnknown": [
        "Ventana original no comprobada.",
        "Original window unverified.",
        "Période initiale non vérifiée.",
        "Ursprünglicher Zeitraum nicht verifiziert.",
      ],
      "api.limitReached": [
        "Límite de reseñas alcanzado.",
        "Review limit reached.",
        "Limite d’avis atteinte.",
        "Rezensionslimit erreicht.",
      ],
      "api.duplicates": [
        "IDs repetidos: {count}.",
        "Repeated IDs: {count}.",
        "Identifiants répétés : {count}.",
        "Wiederholte IDs: {count}.",
      ],
      "api.invalidDates": [
        "Fechas inválidas: {count}.",
        "Invalid dates: {count}.",
        "Dates invalides : {count}.",
        "Ungültige Daten: {count}.",
      ],
      "api.outsideWindow": [
        "Fuera de ventana: {count}.",
        "Outside the window: {count}.",
        "Hors période : {count}.",
        "Außerhalb des Zeitraums: {count}.",
      ],
      "api.keepRun": [
        "{detail} Conserva el Run ID antes de repetir.",
        "{detail} Keep the Run ID before retrying.",
        "{detail} Conservez le Run ID avant de réessayer.",
        "{detail} Run ID vor einem erneuten Versuch aufbewahren.",
      ],
      "api.confirmCancel": [
        "¿Cancelar la ejecución remota? Puede haber cargos.",
        "Cancel the remote run? Charges may apply.",
        "Annuler l’exécution distante ? Des frais peuvent s’appliquer.",
        "Remote-Ausführung abbrechen? Es können Kosten anfallen.",
      ],
      "api.cancelRequested": [
        "Cancelación solicitada.",
        "Cancellation requested.",
        "Annulation demandée.",
        "Abbruch angefordert.",
      ],
      "api.downloadProgress": [
        "Descargando reseñas: {loaded} de {total}.",
        "Downloading reviews: {loaded} of {total}.",
        "Téléchargement des avis : {loaded} sur {total}.",
        "Rezensionen werden geladen: {loaded} von {total}.",
      ],
      "api.settling": [
        "Extracción finalizada. Esperando a que Apify consolide los resultados…",
        "Extraction finished. Waiting for Apify to consolidate the results…",
        "Extraction terminée. En attente de consolidation des résultats par Apify…",
        "Erfassung beendet. Apify konsolidiert die Ergebnisse…",
      ],
      "api.counting": [
        "Comprobando el número de reseñas disponibles…",
        "Checking the number of available reviews…",
        "Vérification du nombre d’avis disponibles…",
        "Anzahl verfügbarer Rezensionen wird geprüft…",
      ],
      "api.validating": [
        "Validando el lote descargado…",
        "Validating the downloaded batch…",
        "Validation du lot téléchargé…",
        "Heruntergeladener Stapel wird geprüft…",
      ],
      "api.querying": [
        "Consultando Apify…",
        "Querying Apify…",
        "Consultation d’Apify…",
        "Apify wird abgefragt…",
      ],
      "update.oneStore": [
        "El archivo debe contener una única tienda",
        "The file must contain exactly one store",
        "Le fichier doit contenir un seul magasin",
        "Die Datei darf nur ein Geschäft enthalten",
      ],
      "update.historyOneStore": [
        "Cada archivo debe contener una única tienda",
        "Each file must contain exactly one store",
        "Chaque fichier doit contenir un seul magasin",
        "Jede Datei darf nur ein Geschäft enthalten",
      ],
      "update.replay": [
        "Captura ya registrada y verificada. No se han modificado los datos.",
        "Snapshot already recorded and verified. No data has changed.",
        "Capture déjà enregistrée et vérifiée. Aucune donnée n’a changé.",
        "Momentaufnahme bereits erfasst und verifiziert. Keine Daten wurden geändert.",
      ],
      "update.preview": [
        "{added} nuevas · {changed} modificadas · {repeated} repetidas · {retained} anteriores conservadas · {flagged} posibles ausencias a revisar (sin excluir por mera ausencia). {diagnostic}. Fecha de captura: {date}. Revisa antes de aplicar.",
        "{added} new · {changed} changed · {repeated} repeated · {retained} previous retained · {flagged} potentially missing to review (no exclusion merely for absence). {diagnostic}. Snapshot date: {date}. Review before applying.",
        "{added} nouveaux · {changed} modifiés · {repeated} répétés · {retained} antérieurs conservés · {flagged} absences possibles à vérifier (sans exclusion pour la seule absence). {diagnostic}. Date de capture : {date}. Vérifiez avant d’appliquer.",
        "{added} neu · {changed} geändert · {repeated} wiederholt · {retained} frühere erhalten · {flagged} möglicherweise fehlend, zu prüfen (kein Ausschluss allein wegen Fehlens). {diagnostic}. Erfassungsdatum: {date}. Vor dem Anwenden prüfen.",
      ],
      "update.unknownDate": ["desconocida", "unknown", "inconnue", "unbekannt"],
      "update.pending": [
        "Identidad de tienda validada. Actualización pendiente: pulsa Aplicar actualización para integrar las reseñas. Los datos actuales siguen sin cambios.",
        "Store identity validated. Update pending: select Apply update to integrate the reviews. Current data remains unchanged.",
        "Identité du magasin validée. Mise à jour en attente : cliquez sur Appliquer la mise à jour pour intégrer les avis. Les données actuelles restent inchangées.",
        "Geschäftsidentität validiert. Aktualisierung ausstehend: Aktualisierung anwenden wählen, um die Rezensionen zu übernehmen. Die aktuellen Daten bleiben unverändert.",
      ],
      "update.discarded": [
        "Actualización descartada.",
        "Update discarded.",
        "Mise à jour annulée.",
        "Aktualisierung verworfen.",
      ],
      "update.reading": [
        "Leyendo archivo…",
        "Reading file…",
        "Lecture du fichier…",
        "Datei wird gelesen…",
      ],
      "update.importError": [
        "No se pudo importar: {detail}",
        "Import failed: {detail}",
        "Échec de l’importation : {detail}",
        "Import fehlgeschlagen: {detail}",
      ],
      "update.historyReading": [
        "Leyendo archivos históricos…",
        "Reading historical files…",
        "Lecture des fichiers historiques…",
        "Historische Dateien werden gelesen…",
      ],
      "update.historyPreview": [
        "{count} archivos históricos · {added} reseñas añadidas · {updated} observaciones históricas actualizadas · {repeated} coincidencias conservadas. La captura vigente no cambia. Cobertura no verificada.",
        "{count} historical files · {added} reviews added · {updated} historical observations updated · {repeated} matches retained. The current snapshot is unchanged. Coverage unverified.",
        "{count} fichiers historiques · {added} avis ajoutés · {updated} observations historiques mises à jour · {repeated} correspondances conservées. La capture actuelle reste inchangée. Couverture non vérifiée.",
        "{count} historische Dateien · {added} Rezensionen hinzugefügt · {updated} historische Beobachtungen aktualisiert · {repeated} Übereinstimmungen erhalten. Die aktuelle Momentaufnahme bleibt unverändert. Abdeckung nicht verifiziert.",
      ],
      "update.historyPending": [
        "Histórico preparado. Pulsa Aplicar actualización para incorporarlo; los datos actuales siguen sin cambios.",
        "History prepared. Select Apply update to integrate it; current data remains unchanged.",
        "Historique préparé. Cliquez sur Appliquer la mise à jour pour l’intégrer ; les données actuelles restent inchangées.",
        "Verlauf vorbereitet. Aktualisierung anwenden wählen, um ihn zu übernehmen; die aktuellen Daten bleiben unverändert.",
      ],
      "update.historyError": [
        "No se pudo importar el histórico: {detail}",
        "History import failed: {detail}",
        "Échec de l’importation de l’historique : {detail}",
        "Import des Verlaufs fehlgeschlagen: {detail}",
      ],
      "update.personPending": [
        "Añade o borra el comercial pendiente.",
        "Add or clear the pending staff member.",
        "Ajoutez ou effacez le commercial en attente.",
        "Ausstehenden Mitarbeiter hinzufügen oder verwerfen.",
      ],
      "update.confirmUnknownDate": [
        "La fecha real de captura es desconocida. ¿Aplicar igualmente los datos observados?",
        "The actual snapshot date is unknown. Apply the observed data anyway?",
        "La date réelle de capture est inconnue. Appliquer tout de même les données observées ?",
        "Das tatsächliche Erfassungsdatum ist unbekannt. Beobachtete Daten trotzdem anwenden?",
      ],
      "update.applied": [
        "Datos actualizados. Guarda el HTML para conservar los cambios.",
        "Data updated. Save the HTML to retain the changes.",
        "Données mises à jour. Enregistrez le HTML pour conserver les modifications.",
        "Daten aktualisiert. HTML speichern, um die Änderungen zu behalten.",
      ],
      "update.noReviews": [
        "No hay reseñas observadas para exportar",
        "No observed reviews to export",
        "Aucun avis observé à exporter",
        "Keine beobachteten Rezensionen zum Exportieren",
      ],
      "update.jsonlRequested": [
        "Descarga JSONL solicitada.",
        "JSONL download requested.",
        "Téléchargement JSONL demandé.",
        "JSONL-Download angefordert.",
      ],
      "update.exportError": [
        "No se pudo exportar: {detail}",
        "Export failed: {detail}",
        "Échec de l’exportation : {detail}",
        "Export fehlgeschlagen: {detail}",
      ],
      "update.backupPendingPerson": [
        "Añade o borra el comercial pendiente antes de exportar.",
        "Add or clear the pending staff member before exporting.",
        "Ajoutez ou effacez le commercial en attente avant d’exporter.",
        "Ausstehenden Mitarbeiter vor dem Export hinzufügen oder verwerfen.",
      ],
      "update.backupInvalid": [
        "Revisa la configuración antes de exportar.",
        "Check the settings before exporting.",
        "Vérifiez la configuration avant d’exporter.",
        "Konfiguration vor dem Export prüfen.",
      ],
      "update.backupRequested": [
        "Copia completa solicitada. Comprueba la descarga.",
        "Full backup requested. Check the download.",
        "Sauvegarde complète demandée. Vérifiez le téléchargement.",
        "Vollständige Sicherung angefordert. Download prüfen.",
      ],
      "update.backupError": [
        "No se pudo exportar la copia: {detail}",
        "Backup export failed: {detail}",
        "Échec de l’exportation de la sauvegarde : {detail}",
        "Export der Sicherung fehlgeschlagen: {detail}",
      ],
      "capture.local": [
        "Captura local",
        "Local snapshot",
        "Capture locale",
        "Lokale Momentaufnahme",
      ],
      "status.unsaved": [
        "Cambios pendientes de guardar.",
        "Unsaved changes.",
        "Modifications non enregistrées.",
        "Ungespeicherte Änderungen.",
      ],
      "status.saved": [
        "Sin cambios pendientes.",
        "No unsaved changes.",
        "Aucune modification en attente.",
        "Keine ungespeicherten Änderungen.",
      ],
      "status.savePendingUpdate": [
        "Aplica o descarta la actualización pendiente antes de guardar.",
        "Apply or discard the pending update before saving.",
        "Appliquez ou annulez la mise à jour en attente avant d’enregistrer.",
        "Ausstehende Aktualisierung vor dem Speichern anwenden oder verwerfen.",
      ],
      "status.savePendingPerson": [
        "Añade o borra el nuevo comercial pendiente antes de guardar.",
        "Add or clear the pending new staff member before saving.",
        "Ajoutez ou effacez le nouveau commercial en attente avant d’enregistrer.",
        "Ausstehenden neuen Mitarbeiter vor dem Speichern hinzufügen oder verwerfen.",
      ],
      "status.saveInvalid": [
        "No se puede guardar: revisa la configuración pendiente.",
        "Cannot save: check the pending configuration.",
        "Enregistrement impossible : vérifiez la configuration en attente.",
        "Speichern nicht möglich: ausstehende Konfiguration prüfen.",
      ],
      "status.saveRequested": [
        "Descarga solicitada. Comprueba que el HTML se ha guardado antes de cerrar.",
        "Download requested. Check that the HTML has been saved before closing.",
        "Téléchargement demandé. Vérifiez que le HTML a été enregistré avant de fermer.",
        "Download angefordert. Vor dem Schließen prüfen, ob die HTML-Datei gespeichert wurde.",
      ],
      "status.saveError": [
        "No se pudo preparar el HTML: {detail}",
        "Could not prepare the HTML: {detail}",
        "Impossible de préparer le HTML : {detail}",
        "HTML konnte nicht vorbereitet werden: {detail}",
      ],
      "status.aliasConfirm": [
        'El alias "{alias}" parece una palabra genérica o marca y no se puede añadir automáticamente. ¿Quieres añadirlo manualmente de todos modos?',
        'The alias "{alias}" looks like a generic word or brand and cannot be added automatically. Add it manually anyway?',
        "L’alias « {alias} » semble être un mot générique ou une marque et ne peut pas être ajouté automatiquement. Voulez-vous tout de même l’ajouter manuellement ?",
        "Der Alias „{alias}“ scheint ein allgemeines Wort oder eine Marke zu sein und kann nicht automatisch hinzugefügt werden. Trotzdem manuell hinzufügen?",
      ],
      "status.aliasBlocked": [
        "Ese alias parece una palabra genérica o marca y no se ha añadido. Revisa el nombre o usa un alias más específico.",
        "The alias looks like a generic word or brand and was not added. Check the name or use a more specific alias.",
        "Cet alias semble être un mot générique ou une marque et n’a pas été ajouté. Vérifiez le nom ou utilisez un alias plus précis.",
        "Der Alias scheint ein allgemeines Wort oder eine Marke zu sein und wurde nicht hinzugefügt. Namen prüfen oder einen genaueren Alias verwenden.",
      ],
      "status.applyError": [
        "No se pudo aplicar el cambio: {detail}",
        "Could not apply the change: {detail}",
        "Impossible d’appliquer la modification : {detail}",
        "Änderung konnte nicht übernommen werden: {detail}",
      ],
      "status.applied": [
        "Cambios aplicados.",
        "Changes applied.",
        "Modifications appliquées.",
        "Änderungen übernommen.",
      ],
      "status.mergeTarget": [
        "Elige el comercial destino de la fusión.",
        "Choose the staff member to merge into.",
        "Choisissez le commercial cible de la fusion.",
        "Zielmitarbeiter für die Zusammenführung auswählen.",
      ],
      "status.ignored": [
        "{name} se ha marcado como Ignorado.",
        "{name} has been marked as ignored.",
        "{name} a été marqué comme ignoré.",
        "{name} wurde als ignoriert markiert.",
      ],
      "status.reactivated": [
        "{name} se ha reactivado y entra en ranking.",
        "{name} has been reactivated and is included in the ranking.",
        "{name} a été réactivé et figure dans le classement.",
        "{name} wurde reaktiviert und in die Rangliste aufgenommen.",
      ],
      "status.merged": [
        "{name} se ha fusionado dentro de {target}.",
        "{name} has been merged into {target}.",
        "{name} a été fusionné dans {target}.",
        "{name} wurde mit {target} zusammengeführt.",
      ],
      "status.personRequired": [
        "Escribe el nombre del nuevo comercial.",
        "Enter the new staff member’s name.",
        "Saisissez le nom du nouveau commercial.",
        "Namen des neuen Mitarbeiters eingeben.",
      ],
      "status.personAdded": [
        "{name} añadido y activado en ranking.",
        "{name} added and included in the ranking.",
        "{name} ajouté et inclus dans le classement.",
        "{name} hinzugefügt und in die Rangliste aufgenommen.",
      ],
      "status.aliasRequired": [
        "Selecciona un comercial y escribe el alias exacto",
        "Select a staff member and enter the exact alias",
        "Sélectionnez un commercial et saisissez l’alias exact",
        "Mitarbeiter auswählen und den exakten Alias eingeben",
      ],
      "status.aliasAdded": [
        'Alias "{alias}" añadido. Exporta la configuración para conservarlo.',
        'Alias "{alias}" added. Export the configuration to keep it.',
        "Alias « {alias} » ajouté. Exportez la configuration pour le conserver.",
        "Alias „{alias}“ hinzugefügt. Konfiguration exportieren, um ihn zu behalten.",
      ],
      "status.personFromReview": [
        "{name} creado desde la reseña. Exporta la configuración para conservarlo.",
        "{name} created from the review. Export the configuration to keep this entry.",
        "{name} créé à partir de l’avis. Exportez la configuration pour conserver cette entrée.",
        "{name} aus der Rezension erstellt. Konfiguration exportieren, um den Eintrag zu behalten.",
      ],
      "status.configExported": [
        "Configuración descargada: {file}",
        "Configuration downloaded: {file}",
        "Configuration téléchargée : {file}",
        "Konfiguration heruntergeladen: {file}",
      ],
      "status.configExportError": [
        "No se pudo exportar: {detail}",
        "Could not export: {detail}",
        "Impossible d’exporter : {detail}",
        "Export fehlgeschlagen: {detail}",
      ],
      "status.configReplace": [
        "¿Sustituir la configuración actual y sus cambios pendientes?",
        "Replace the current configuration and its unsaved changes?",
        "Remplacer la configuration actuelle et ses modifications en attente ?",
        "Aktuelle Konfiguration und ihre ungespeicherten Änderungen ersetzen?",
      ],
      "status.configImported": [
        "Configuración importada: {file}",
        "Configuration imported: {file}",
        "Configuration importée : {file}",
        "Konfiguration importiert: {file}",
      ],
      "status.configImportedDetected": [
        "Configuración importada; nuevos comerciales autodetectados: {count}.",
        "Configuration imported; new staff members auto-detected: {count}.",
        "Configuration importée ; nouveaux commerciaux détectés automatiquement : {count}.",
        "Konfiguration importiert; neue Mitarbeiter automatisch erkannt: {count}.",
      ],
      "status.configImportError": [
        "No se pudo importar: {detail}",
        "Could not import: {detail}",
        "Impossible d’importer : {detail}",
        "Import fehlgeschlagen: {detail}",
      ],
      "status.detected": [
        "Comerciales autodetectados: {count}. Exporta la configuración para conservarlos.",
        "Staff members auto-detected: {count}. Export the configuration to keep them.",
        "Commerciaux détectés automatiquement : {count}. Exportez la configuration pour les conserver.",
        "Automatisch erkannte Mitarbeiter: {count}. Konfiguration exportieren, um sie zu behalten.",
      ],
      "comparison.unverified": [
        "Comparativa de datos disponibles; cobertura no verificada.",
        "Comparison of available data; coverage unverified.",
        "Comparaison des données disponibles ; couverture non vérifiée.",
        "Vergleich verfügbarer Daten; Abdeckung nicht verifiziert.",
      ],
      "comparison.title": [
        "Comparación con {period}",
        "Comparison with {period}",
        "Comparaison avec {period}",
        "Vergleich mit {period}",
      ],
      "comparison.detail": [
        "{count} reseñas ({delta}) y {average} de media ({averageDelta}).",
        "{count} reviews ({delta}) and {average} average ({averageDelta}).",
        "{count} avis ({delta}) et {average} de moyenne ({averageDelta}).",
        "{count} Rezensionen ({delta}) und {average} im Durchschnitt ({averageDelta}).",
      ],
      "comparison.detailOne": [
        "{count} reseña ({delta}) y {average} de media ({averageDelta}).",
        "{count} review ({delta}) and {average} average ({averageDelta}).",
        "{count} avis ({delta}) et {average} de moyenne ({averageDelta}).",
        "{count} Rezension ({delta}) und {average} im Durchschnitt ({averageDelta}).",
      ],
      "comparison.partialMonth": [
        "Mes en curso hasta hoy frente al mes anterior completo.",
        "Month to date compared with the full previous month.",
        "Mois en cours jusqu’à aujourd’hui comparé au mois précédent complet.",
        "Laufender Monat bis heute im Vergleich zum vollständigen Vormonat.",
      ],
      "comparison.none": [
        "Comparación no disponible",
        "Comparison unavailable",
        "Comparaison indisponible",
        "Vergleich nicht verfügbar",
      ],
      "comparison.noneDetail": [
        "No hay datos anteriores computables para comparar; no equivale a cero reseñas.",
        "No eligible previous data to compare; this does not establish zero reviews.",
        "Pas de données antérieures comptabilisables pour comparer ; cela ne signifie pas zéro avis.",
        "Keine anrechenbaren Vordaten zum Vergleich; dies belegt nicht null Rezensionen.",
      ],
      "comparison.last30": [
        "30 días anteriores",
        "Previous 30 days",
        "30 jours précédents",
        "Vorherige 30 Tage",
      ],
      "audit.edited": ["editada", "edited", "modifié", "bearbeitet"],
      "audit.excluded": ["excluida", "excluded", "exclu", "ausgeschlossen"],
      "audit.invalidStars": [
        "estrellas inválidas",
        "invalid star rating",
        "note invalide",
        "ungültige Sternebewertung",
      ],
      "audit.check": ["a revisar", "to review", "à vérifier", "zu prüfen"],
      "audit.missing": [
        "Posible reseña ausente: Aparecía en una captura anterior y no aparece en la captura más reciente comparable. Revisa manualmente.",
        "Possibly missing review: It appeared in an earlier snapshot but not in the most recent comparable snapshot. Check manually.",
        "Avis potentiellement absent : il figurait dans une capture précédente mais pas dans la dernière capture comparable. Vérifiez manuellement.",
        "Möglicherweise fehlende Rezension: Sie erschien in einer früheren, aber nicht in der neuesten vergleichbaren Momentaufnahme. Bitte manuell prüfen.",
      ],
      "audit.incomparable": [
        "A revisar: aparecía en una captura anterior, pero no se puede confirmar si ha desaparecido porque la captura nueva podría no ser comparable o completa.",
        "To review: it appeared in an earlier snapshot, but its absence cannot be confirmed because the new snapshot may not be comparable or complete.",
        "À vérifier : cet avis figurait dans une capture précédente, mais son absence ne peut être confirmée car la nouvelle capture pourrait ne pas être comparable ou complète.",
        "Zu prüfen: Die Rezension erschien in einer früheren Momentaufnahme; ihr Fehlen lässt sich nicht bestätigen, da die neue Momentaufnahme möglicherweise nicht vergleichbar oder vollständig ist.",
      ],
      "audit.unobserved": [
        "No observada en la nueva captura; cobertura no verificada.",
        "Not observed in the new snapshot; coverage unverified.",
        "Non observé dans la nouvelle capture ; couverture non vérifiée.",
        "In der neuen Momentaufnahme nicht beobachtet; Abdeckung nicht verifiziert.",
      ],
      "audit.provisional": [
        "A revisar: no observada dentro del intervalo comparable. Google puede haberla omitido u ocultado; no se confirma su desaparición.",
        "To review: not observed in the comparable window. Google may have omitted or hidden it; its disappearance is not confirmed.",
        "À vérifier : non observé dans l’intervalle comparable. Google a pu l’omettre ou le masquer ; sa disparition n’est pas confirmée.",
        "Zu prüfen: Im vergleichbaren Zeitraum nicht beobachtet. Google könnte die Rezension ausgelassen oder ausgeblendet haben; ihr Verschwinden ist nicht bestätigt.",
      ],
      "audit.window": [
        "No evaluadas: ventana original desconocida",
        "Not evaluated: original window unknown",
        "Non évaluées : intervalle initial inconnu",
        "Nicht bewertet: ursprünglicher Zeitraum unbekannt",
      ],
      "audit.limit": [
        "No evaluadas: límite de reseñas alcanzado o desconocido",
        "Not evaluated: review limit reached or unknown",
        "Non évaluées : limite d’avis atteinte ou inconnue",
        "Nicht bewertet: Rezensionslimit erreicht oder unbekannt",
      ],
      "audit.budget": [
        "No evaluadas: coste o presupuesto insuficientemente acreditado",
        "Not evaluated: cost or budget insufficiently verified",
        "Non évaluées : coût ou budget insuffisamment attesté",
        "Nicht bewertet: Kosten oder Budget nicht ausreichend nachgewiesen",
      ],
      "audit.anomalies": [
        "No evaluadas: anomalías de IDs o fechas en la extracción",
        "Not evaluated: ID or date anomalies in the extraction",
        "Non évaluées : anomalies d’identifiants ou de dates dans l’extraction",
        "Nicht bewertet: ID- oder Datumsanomalien bei der Erfassung",
      ],
      "audit.dates": [
        "No evaluadas: fechas de publicación no comparables",
        "Not evaluated: publication dates not comparable",
        "Non évaluées : dates de publication non comparables",
        "Nicht bewertet: Veröffentlichungsdaten nicht vergleichbar",
      ],
      "audit.ids": [
        "No evaluadas: faltan identificadores originales de Google",
        "Not evaluated: original Google identifiers missing",
        "Non évaluées : identifiants Google d’origine manquants",
        "Nicht bewertet: ursprüngliche Google-Kennungen fehlen",
      ],
      "audit.interval": [
        "No evaluadas: intervalo observado insuficiente",
        "Not evaluated: insufficient observed window",
        "Non évaluées : intervalle observé insuffisant",
        "Nicht bewertet: beobachteter Zeitraum unzureichend",
      ],
      "audit.previous": [
        "No evaluadas: no hay una captura anterior con fecha comparable",
        "Not evaluated: no earlier snapshot with a comparable date",
        "Non évaluées : aucune capture précédente avec une date comparable",
        "Nicht bewertet: keine frühere Momentaufnahme mit vergleichbarem Datum",
      ],
      "audit.noReviews": [
        "No evaluadas: no hay reseñas previas comparables en el intervalo",
        "Not evaluated: no comparable previous reviews in the window",
        "Non évaluées : aucun avis précédent comparable dans l’intervalle",
        "Nicht bewertet: keine vergleichbaren früheren Rezensionen im Zeitraum",
      ],
      "audit.counts": [
        "Reseñas previas comparables: {evaluated}; posibles ausencias en esta actualización: {flagged}. Cobertura no verificada.",
        "Comparable previous reviews: {evaluated}; potentially missing in this update: {flagged}. Coverage unverified.",
        "Avis précédents comparables : {evaluated} ; absences possibles dans cette mise à jour : {flagged}. Couverture non vérifiée.",
        "Vergleichbare frühere Rezensionen: {evaluated}; möglicherweise fehlend in dieser Aktualisierung: {flagged}. Abdeckung nicht verifiziert.",
      ],
      "review.noDate": ["Sin fecha", "No date", "Date absente", "Kein Datum"],
      "review.noText": ["Sin texto", "No text", "Sans texte", "Kein Text"],
      "review.date": ["Fecha", "Date", "Date", "Datum"],
      "review.score": ["Nota", "Rating", "Note", "Bewertung"],
      "review.assignment": [
        "Asignación",
        "Assignment",
        "Attribution",
        "Zuordnung",
      ],
      "review.text": ["Reseña", "Review", "Avis", "Rezension"],
      "review.correct": [
        "Corregir identificación",
        "Correct identification",
        "Corriger l’identification",
        "Zuordnung korrigieren",
      ],
      "review.empty": [
        "No hay reseñas para este filtro.",
        "No reviews match this filter.",
        "Aucun avis pour ce filtre.",
        "Keine Rezensionen für diesen Filter.",
      ],
      "review.results": [
        "Resultados: {count} · Posibles ausencias a revisar en este periodo: {pending}",
        "Results: {count} · Potentially missing reviews to check in this period: {pending}",
        "Résultats : {count} · Absences possibles à vérifier sur cette période : {pending}",
        "Ergebnisse: {count} · Möglicherweise fehlende Rezensionen in diesem Zeitraum: {pending}",
      ],
      "review.identified": [
        "Identificada",
        "Identified",
        "Identifié",
        "Zugeordnet",
      ],
      "review.excluded": [
        "Editada/excluida",
        "Edited/excluded",
        "Modifié/exclu",
        "Bearbeitet/ausgeschlossen",
      ],
      "review.check": ["A revisar", "To review", "À vérifier", "Zu prüfen"],
      "review.missing": [
        "Posible ausente",
        "Possibly missing",
        "Potentiellement absent",
        "Möglicherweise fehlend",
      ],
      "review.historical": [
        "Observación histórica",
        "Historical observation",
        "Observation historique",
        "Historische Beobachtung",
      ],
      "review.noLink": [
        "Enlace individual no disponible",
        "Individual link unavailable",
        "Lien individuel indisponible",
        "Einzellink nicht verfügbar",
      ],
      "review.link": [
        "Ver en Google ↗",
        "View on Google ↗",
        "Voir sur Google ↗",
        "Auf Google ansehen ↗",
      ],
      "review.linkTitle": [
        "Enlace derivado del identificador; Google puede no mostrar una reseña retirada",
        "Link derived from the identifier; Google may not display a removed review",
        "Lien dérivé de l’identifiant ; Google peut ne pas afficher un avis retiré",
        "Link aus der Kennung abgeleitet; Google zeigt entfernte Rezensionen möglicherweise nicht an",
      ],
      "review.existing": [
        "Comercial existente",
        "Existing staff member",
        "Commercial existant",
        "Vorhandener Mitarbeiter",
      ],
      "review.exactAlias": [
        "Alias exacto",
        "Exact alias",
        "Alias exact",
        "Exakter Alias",
      ],
      "review.addAlias": [
        "Añadir alias",
        "Add alias",
        "Ajouter un alias",
        "Alias hinzufügen",
      ],
      "review.create": ["Crear", "Create", "Créer", "Erstellen"],
      "config.merged": [
        "Fusionado dentro de {id}",
        "Merged into {id}",
        "Fusionné dans {id}",
        "Zusammengeführt mit {id}",
      ],
      "config.ranked": [
        "En ranking",
        "In ranking",
        "Dans le classement",
        "In der Rangliste",
      ],
      "config.ignored": ["Ignorado", "Ignored", "Ignoré", "Ignoriert"],
      "config.detected": [
        "Autodetectado",
        "Auto-detected",
        "Détecté automatiquement",
        "Automatisch erkannt",
      ],
      "config.nameOf": [
        "Nombre de {name}",
        "Name of {name}",
        "Nom de {name}",
        "Name von {name}",
      ],
      "config.aliasesOf": [
        "Aliases de {name}",
        "Aliases of {name}",
        "Alias de {name}",
        "Aliasse von {name}",
      ],
      "config.include": [
        "Incluir en ranking/KPIs",
        "Include in ranking/KPIs",
        "Inclure dans le classement/indicateurs",
        "In Rangliste/KPIs einbeziehen",
      ],
      "config.goalOf": [
        "Objetivo de {name}",
        "Target for {name}",
        "Objectif de {name}",
        "Ziel für {name}",
      ],
      "config.ignore": ["Ignorar", "Ignore", "Ignorer", "Ignorieren"],
      "config.reactivate": [
        "Reactivar",
        "Reactivate",
        "Réactiver",
        "Reaktivieren",
      ],
      "config.mergeOf": [
        "Fusionar {name} dentro de",
        "Merge {name} into",
        "Fusionner {name} dans",
        "{name} zusammenführen mit",
      ],
      "config.mergeInto": [
        "Fusionar dentro de…",
        "Merge into…",
        "Fusionner dans…",
        "Zusammenführen mit…",
      ],
      "config.merge": ["Fusionar", "Merge", "Fusionner", "Zusammenführen"],
      "config.aliases": ["Aliases", "Aliases", "Alias", "Aliasse"],
      "config.actions": ["Acciones", "Actions", "Actions", "Aktionen"],
      "config.empty": [
        "Todavía no hay comerciales configurados.",
        "No staff members configured yet.",
        "Aucun commercial configuré pour le moment.",
        "Noch keine Mitarbeiter konfiguriert.",
      ],
      "config.count": [
        "{count} comerciales",
        "{count} staff members",
        "{count} commerciaux",
        "{count} Mitarbeiter",
      ],
      "config.countOne": [
        "{count} comercial",
        "{count} staff member",
        "{count} commercial",
        "{count} Mitarbeiter",
      ],
      "alert.low": [
        "Reseñas ≤3★",
        "Reviews ≤3★",
        "Avis ≤3★",
        "Rezensionen ≤3★",
      ],
      "alert.provisional": [
        "Posibles ausencias (sin excluir)",
        "Potentially missing (not excluded)",
        "Absences possibles (non exclues)",
        "Möglicherweise fehlend (nicht ausgeschlossen)",
      ],
      "alert.noEvaluation": [
        "Evaluación no registrada; cero avisos no implica cobertura completa.",
        "Evaluation not recorded; no warnings does not imply complete coverage.",
        "Évaluation non enregistrée ; l’absence d’alertes ne garantit pas une couverture complète.",
        "Bewertung nicht erfasst; keine Warnungen bedeuten keine vollständige Abdeckung.",
      ],
      "alert.belowGoal": [
        "Bajo objetivo",
        "Below target",
        "Sous l’objectif",
        "Unter dem Ziel",
      ],
      "alert.none": ["ninguno", "none", "aucun", "keine"],
      "alert.empty": [
        "No hay alertas de baja puntuación.",
        "No low-rating alerts.",
        "Aucune alerte de note basse.",
        "Keine Warnungen wegen niedriger Bewertungen.",
      ],
      "coverage.good": [
        "Cobertura recomendada disponible.",
        "Recommended coverage available.",
        "Couverture recommandée disponible.",
        "Empfohlene Abdeckung vorhanden.",
      ],
      "coverage.goodDetail": [
        "Los datos abarcan desde {date} e incluyen el mes actual.",
        "Data starts on {date} and includes the current month.",
        "Les données couvrent la période depuis le {date}, mois en cours compris.",
        "Die Daten reichen bis zum {date} zurück und umfassen den aktuellen Monat.",
      ],
      "coverage.partial": [
        "Cobertura parcial.",
        "Partial coverage.",
        "Couverture partielle.",
        "Teilweise Abdeckung.",
      ],
      "coverage.partialDetail": [
        "Para comparaciones fiables, importa desde {date} e incluye datos del mes actual. Este aviso no bloquea el informe.",
        "For reliable comparisons, import from {date} and include the current month. This warning does not block the report.",
        "Pour des comparaisons fiables, importez depuis le {date}, mois en cours compris. Cet avertissement ne bloque pas le rapport.",
        "Für zuverlässige Vergleiche ab {date} einschließlich des aktuellen Monats importieren. Diese Warnung blockiert den Bericht nicht.",
      ],
      "coverage.invalidTitle": [
        "Fechas de publicación a revisar",
        "Publication dates to check",
        "Dates de publication à vérifier",
        "Veröffentlichungsdaten prüfen",
      ],
      "coverage.invalidOne": [
        "{count} reseña tiene una fecha de publicación ausente o inválida. Se conserva en «Todo el rango importado», pero no se incluye en periodos acotados por fecha. Este aviso no bloquea el informe.",
        "{count} review has a missing or invalid publication date. It is retained in the full imported range but not included in date-bounded periods. This warning does not block the report.",
        "{count} avis a une date de publication absente ou invalide. Il reste dans la plage importée complète, mais pas dans les périodes délimitées par date. Cet avertissement ne bloque pas le rapport.",
        "{count} Rezension hat ein fehlendes oder ungültiges Veröffentlichungsdatum. Sie bleibt im gesamten Importzeitraum erhalten, nicht aber in zeitlich begrenzten Zeiträumen. Diese Warnung blockiert den Bericht nicht.",
      ],
      "coverage.invalidMany": [
        "{count} reseñas tienen una fecha de publicación ausente o inválida. Se conservan en «Todo el rango importado», pero no se incluyen en periodos acotados por fecha. Este aviso no bloquea el informe.",
        "{count} reviews have missing or invalid publication dates. They are retained in the full imported range but not included in date-bounded periods. This warning does not block the report.",
        "{count} avis ont une date de publication absente ou invalide. Ils restent dans la plage importée complète, mais pas dans les périodes délimitées par date. Cet avertissement ne bloque pas le rapport.",
        "{count} Rezensionen haben fehlende oder ungültige Veröffentlichungsdaten. Sie bleiben im gesamten Importzeitraum erhalten, nicht aber in zeitlich begrenzten Zeiträumen. Diese Warnung blockiert den Bericht nicht.",
      ],
      "coverage.unverified": [
        "Cobertura no verificada: los indicadores reflejan las reseñas computables disponibles, incluido el histórico conservado, no un censo completo.",
        "Unverified coverage: indicators reflect available eligible reviews, including retained history, not a complete census.",
        "Couverture non vérifiée : les indicateurs reflètent les avis comptabilisables disponibles, y compris l’historique conservé, pas un recensement complet.",
        "Abdeckung nicht verifiziert: Die Kennzahlen beruhen auf verfügbaren anrechenbaren Rezensionen einschließlich des erhaltenen Verlaufs, nicht auf einer vollständigen Erhebung.",
      ],
      "rank.person": ["Comercial", "Staff member", "Conseiller", "Mitarbeiter"],
      "rank.previous": [
        "Periodo ant.",
        "Prev. period",
        "Période préc.",
        "Vorperiode",
      ],
      "rank.trend": ["Tendencia", "Trend", "Tendance", "Trend"],
      "rank.average": ["Media", "Average", "Moyenne", "Durchschnitt"],
      "rank.goal": ["Objetivo", "Target", "Objectif", "Ziel"],
      "rank.status": ["Estado", "Status", "Statut", "Status"],
      "rank.empty": [
        "No hay comerciales en ranking.",
        "No staff members in the ranking.",
        "Aucun conseiller dans le classement.",
        "Keine Mitarbeiter in der Rangliste.",
      ],
      "rank.emptyHelp": [
        "No hay comerciales en ranking. Añádelos o importa una configuración.",
        "No staff members in the ranking. Add staff or import settings.",
        "Aucun conseiller dans le classement. Ajoutez-en ou importez une configuration.",
        "Keine Mitarbeiter in der Rangliste. Fügen Sie Mitarbeiter hinzu oder importieren Sie Einstellungen.",
      ],
      "rank.legend": [
        "Semáforo",
        "Target status",
        "État de l’objectif",
        "Zielstatus",
      ],
      "rank.legendTitle": [
        "Semáforo de objetivo",
        "Target status",
        "État de l’objectif",
        "Zielstatus",
      ],
      "rank.legendNote": [
        "Porcentaje de reseñas sobre el objetivo individual.",
        "Reviews as a percentage of the individual target.",
        "Pourcentage d’avis par rapport à l’objectif individuel.",
        "Rezensionen in Prozent des individuellen Ziels.",
      ],
      "rank.band.danger": ["Crítico", "Critical", "Critique", "Kritisch"],
      "rank.band.warn": ["Riesgo", "At risk", "À risque", "Gefährdet"],
      "rank.band.near": [
        "Cerca",
        "Nearly there",
        "Presque atteint",
        "Fast erreicht",
      ],
      "rank.band.good": ["Cumplido", "Met", "Atteint", "Erreicht"],
      "rank.band.excellent": [
        "Excelente",
        "Excellent",
        "Excellent",
        "Ausgezeichnet",
      ],
      "rank.top": [
        "Top {shown} de {total} comerciales",
        "Top {shown} of {total} staff members",
        "Top {shown} sur {total} conseillers",
        "Top {shown} von {total} Mitarbeitern",
      ],
      "rank.count": [
        "{count} comerciales en ranking",
        "{count} staff members in the ranking",
        "{count} conseillers dans le classement",
        "{count} Mitarbeiter in der Rangliste",
      ],
      "rank.countOne": [
        "{count} comercial en ranking",
        "{count} staff member in the ranking",
        "{count} conseiller dans le classement",
        "{count} Mitarbeiter in der Rangliste",
      ],
      "jpg.summary": [
        "Resumen del periodo",
        "Period summary",
        "Résumé de la période",
        "Zeitraumübersicht",
      ],
      "jpg.unverified": [
        "Cobertura no verificada",
        "Unverified coverage",
        "Couverture non vérifiée",
        "Abdeckung nicht verifiziert",
      ],
      "jpg.noComparison": [
        "Sin datos anteriores computables",
        "No eligible previous data",
        "Pas de données antérieures comptabilisables",
        "Keine anrechenbaren Vordaten",
      ],
      "jpg.snapshotMissing": [
        "Snapshot: fecha no disponible",
        "Snapshot: date unavailable",
        "Capture : date indisponible",
        "Momentaufnahme: Datum fehlt",
      ],
      "jpg.snapshot": [
        "Snapshot: {date}",
        "Snapshot: {date}",
        "Capture : {date}",
        "Momentaufnahme: {date}",
      ],
      "jpg.localSource": [
        "Fuente: importación local",
        "Source: local import",
        "Source : import local",
        "Quelle: lokaler Import",
      ],
      "jpg.localSession": [
        "HTML autónomo · sesión local",
        "Standalone HTML · local session",
        "HTML autonome · session locale",
        "Eigenständiges HTML · lokale Sitzung",
      ],
      "jpg.consolidated": [
        "{count} capturas consolidadas",
        "{count} consolidated snapshots",
        "{count} captures consolidées",
        "{count} zusammengeführte Momentaufnahmen",
      ],
      "jpg.consolidatedOne": [
        "{count} captura consolidada",
        "{count} consolidated snapshot",
        "{count} capture consolidée",
        "{count} zusammengeführte Momentaufnahme",
      ],
      "jpg.observed": [
        "{count} observaciones conservadas · {audit} en auditoría",
        "{count} retained observations · {audit} under audit",
        "{count} observations conservées · {audit} en audit",
        "{count} erhaltene Beobachtungen · {audit} in Prüfung",
      ],
      "jpg.observedOne": [
        "{count} observación conservada · {audit} en auditoría",
        "{count} retained observation · {audit} under audit",
        "{count} observation conservée · {audit} en audit",
        "{count} erhaltene Beobachtung · {audit} in Prüfung",
      ],
      "jpg.imported": [
        "{count} reseñas importadas",
        "{count} imported reviews",
        "{count} avis importés",
        "{count} importierte Rezensionen",
      ],
      "jpg.importedOne": [
        "{count} reseña importada",
        "{count} imported review",
        "{count} avis importé",
        "{count} importierte Rezension",
      ],
      "jpg.storeOnly": [
        "Las reseñas con varios comerciales computan sólo para tienda.",
        "Reviews mentioning several staff members count only towards the store.",
        "Les avis mentionnant plusieurs conseillers comptent uniquement pour le magasin.",
        "Rezensionen mit mehreren Mitarbeitern zählen nur für das Geschäft.",
      ],
      language: ["Idioma", "Language", "Langue", "Sprache"],
      "gen.title": [
        "Genera un dashboard local, sin instalar nada.",
        "Create a local dashboard without installing anything.",
        "Créez un tableau de bord local sans installation.",
        "Erstellen Sie ein lokales Dashboard ohne Installation.",
      ],
      "gen.intro": [
        "Abre archivos locales o adquiere reseñas mediante Apify. El análisis y el dashboard funcionan sin conexión, sin servidor ni instalación.",
        "Open local files or retrieve reviews through Apify. Analysis and the dashboard work offline, without a server or installation.",
        "Ouvrez des fichiers locaux ou récupérez des avis via Apify. L’analyse et le tableau de bord fonctionnent hors ligne, sans serveur ni installation.",
        "Öffnen Sie lokale Dateien oder rufen Sie Rezensionen über Apify ab. Analyse und Dashboard funktionieren offline, ohne Server oder Installation.",
      ],
      "gen.source": [
        "1. Origen de reseñas",
        "1. Review source",
        "1. Source des avis",
        "1. Quelle der Rezensionen",
      ],
      "gen.origin": ["Origen", "Source", "Source", "Quelle"],
      "gen.local": [
        "Abrir archivo (offline)",
        "Open file (offline)",
        "Ouvrir un fichier (hors ligne)",
        "Datei öffnen (offline)",
      ],
      "gen.apify": [
        "Obtener reseñas mediante Apify (online)",
        "Retrieve reviews via Apify (online)",
        "Récupérer des avis via Apify (en ligne)",
        "Rezensionen über Apify abrufen (online)",
      ],
      "gen.billing": [
        "Apify factura en USD a tu propia cuenta. No se inicia ninguna extracción automáticamente. Cerrar el navegador no cancela una ejecución remota.",
        "Apify bills your own account in USD. No extraction starts automatically. Closing the browser does not cancel a remote run.",
        "Apify facture votre compte en USD. Aucune extraction ne démarre automatiquement. Fermer le navigateur n’annule pas une exécution distante.",
        "Apify rechnet in USD über Ihr eigenes Konto ab. Es startet kein Abruf automatisch. Das Schließen des Browsers beendet keinen entfernten Lauf.",
      ],
      "api.token": [
        "Token personal Apify",
        "Personal Apify token",
        "Jeton Apify personnel",
        "Persönliches Apify-Token",
      ],
      "gen.target": [
        "Enlace de Google Maps o Place ID",
        "Google Maps link or Place ID",
        "Lien Google Maps ou Place ID",
        "Google-Maps-Link oder Place ID",
      ],
      "gen.targetPlaceholder": [
        "Enlace de Compartir o ficha",
        "Share link or listing",
        "Lien de partage ou fiche",
        "Freigabelink oder Eintrag",
      ],
      "gen.days": [
        "Días naturales (incluido hoy)",
        "Calendar days (including today)",
        "Jours calendaires (aujourd’hui inclus)",
        "Kalendertage (einschließlich heute)",
      ],
      "api.days": [
        "Días naturales",
        "Calendar days",
        "Jours calendaires",
        "Kalendertage",
      ],
      "api.max": [
        "Máximo de reseñas",
        "Maximum reviews",
        "Nombre maximal d’avis",
        "Maximale Anzahl Rezensionen",
      ],
      "api.budget": [
        "Límite solicitado (USD)",
        "Requested limit (USD)",
        "Limite demandée (USD)",
        "Angefordertes Limit (USD)",
      ],
      "gen.budgetNote": [
        "El tope se solicita a Apify; no equivale a un importe exacto en euros. Las fechas usan la zona Europe/Madrid.",
        "The limit is requested from Apify; it is not an exact amount in euros. Dates use the Europe/Madrid time zone.",
        "La limite est demandée à Apify ; elle ne correspond pas à un montant exact en euros. Les dates utilisent le fuseau Europe/Madrid.",
        "Das Limit wird bei Apify angefordert; es entspricht keinem exakten Eurobetrag. Datumsangaben verwenden die Zeitzone Europe/Madrid.",
      ],
      "gen.consent": [
        "Autorizo una ejecución con estos parámetros y el coste indicado.",
        "I authorise a run with these parameters and the stated cost.",
        "J’autorise une exécution avec ces paramètres et le coût indiqué.",
        "Ich genehmige einen Lauf mit diesen Parametern und den angegebenen Kosten.",
      ],
      "dash.consent": [
        "Autorizo una ejecución con estos parámetros y posibles cargos.",
        "I authorise a run with these parameters and possible charges.",
        "J’autorise une exécution avec ces paramètres et les frais éventuels.",
        "Ich genehmige einen Lauf mit diesen Parametern und möglichen Kosten.",
      ],
      "api.start": [
        "Obtener reseñas",
        "Retrieve reviews",
        "Récupérer les avis",
        "Rezensionen abrufen",
      ],
      "api.cancel": [
        "Cancelar ejecución",
        "Cancel run",
        "Annuler l’exécution",
        "Lauf abbrechen",
      ],
      "gen.run": [
        "Run ID (recuperar sin repetir extracción)",
        "Run ID (recover without repeating extraction)",
        "Run ID (récupérer sans répéter l’extraction)",
        "Run ID (Abruf ohne erneute Extraktion)",
      ],
      "dash.run": [
        "Run ID (recuperar sin iniciar otra extracción)",
        "Run ID (recover without starting another extraction)",
        "Run ID (récupérer sans lancer une autre extraction)",
        "Run ID (Abruf ohne neue Extraktion)",
      ],
      "api.resume": [
        "Recuperar resultados",
        "Recover results",
        "Récupérer les résultats",
        "Ergebnisse wiederherstellen",
      ],
      "api.progress": [
        "Progreso de adquisición Apify",
        "Apify retrieval progress",
        "Progression de la récupération Apify",
        "Fortschritt des Apify-Abrufs",
      ],
      "gen.confirm": [
        "Confirmar tienda y usar reseñas",
        "Confirm store and use reviews",
        "Confirmer le magasin et utiliser les avis",
        "Geschäft bestätigen und Rezensionen verwenden",
      ],
      "download.jsonl": [
        "Descargar JSONL",
        "Download JSONL",
        "Télécharger le JSONL",
        "JSONL herunterladen",
      ],
      "gen.downloadCopy": [
        "Descargar copia",
        "Download copy",
        "Télécharger la copie",
        "Kopie herunterladen",
      ],
      "gen.config": [
        "2. Configuración opcional",
        "2. Optional configuration",
        "2. Configuration facultative",
        "2. Optionale Konfiguration",
      ],
      "gen.configNote": [
        "Es opcional, pero recomendamos exportarla desde el primer dashboard para conservar comerciales, aliases y objetivos. Sólo se aplica cuando corresponde a la tienda detectada.",
        "Optional, but exporting it from the first dashboard is recommended to retain sales staff, aliases and targets. It is applied only if it matches the detected store.",
        "Facultative, mais il est recommandé de l’exporter depuis le premier tableau de bord pour conserver les commerciaux, alias et objectifs. Elle s’applique uniquement au magasin correspondant.",
        "Optional, aber der Export aus dem ersten Dashboard wird empfohlen, um Mitarbeitende, Aliasse und Ziele zu erhalten. Sie wird nur für das passende Geschäft angewendet.",
      ],
      "gen.noConfig": [
        "Continuar sin configuración",
        "Continue without configuration",
        "Continuer sans configuration",
        "Ohne Konfiguration fortfahren",
      ],
      "gen.restore": [
        "Restaurar copia completa (opcional)",
        "Restore full backup (optional)",
        "Restaurer une sauvegarde complète (facultatif)",
        "Vollständige Sicherung wiederherstellen (optional)",
      ],
      "gen.backupFile": [
        "Copia JSON del dashboard",
        "Dashboard JSON backup",
        "Sauvegarde JSON du tableau de bord",
        "JSON-Sicherung des Dashboards",
      ],
      "gen.restoreNote": [
        "Genera un HTML con el código de este generador conservando reseñas, histórico, avisos y configuración de la copia. No mezcla los archivos de la selección normal.",
        "Generate an HTML file using this generator’s code while retaining reviews, history, notices and settings from the backup. It does not merge the normally selected files.",
        "Génère un HTML avec le code de ce générateur tout en conservant avis, historique, alertes et configuration de la sauvegarde. Ne fusionne pas les fichiers sélectionnés normalement.",
        "Erzeugt eine HTML-Datei mit dem Code dieses Generators und behält Rezensionen, Verlauf, Hinweise und Einstellungen der Sicherung bei. Die normal ausgewählten Dateien werden nicht zusammengeführt.",
      ],
      "gen.restoreButton": [
        "Restaurar y generar dashboard",
        "Restore and generate dashboard",
        "Restaurer et générer le tableau de bord",
        "Wiederherstellen und Dashboard erstellen",
      ],
      "gen.selection": [
        "3. Selección",
        "3. Selection",
        "3. Sélection",
        "3. Auswahl",
      ],
      store: ["Tienda", "Store", "Magasin", "Geschäft"],
      "gen.chooseStore": [
        "Elige una tienda",
        "Choose a store",
        "Choisissez un magasin",
        "Geschäft auswählen",
      ],
      "gen.multiStore": [
        "Se han detectado varias tiendas. Elige una tienda para generar su dashboard.",
        "Several stores were detected. Choose one to generate its dashboard.",
        "Plusieurs magasins ont été détectés. Choisissez-en un pour générer son tableau de bord.",
        "Mehrere Geschäfte wurden erkannt. Wählen Sie eines aus, um dessen Dashboard zu erstellen.",
      ],
      "gen.captureMode": [
        "Uso de capturas",
        "Snapshot mode",
        "Mode de captures",
        "Snapshot-Modus",
      ],
      "gen.consolidate": [
        "Consolidar capturas",
        "Consolidate snapshots",
        "Consolider les captures",
        "Snapshots zusammenführen",
      ],
      "gen.latest": [
        "Usar última captura",
        "Use latest snapshot",
        "Utiliser la dernière capture",
        "Letzten Snapshot verwenden",
      ],
      "gen.single": [
        "Usar captura elegida",
        "Use selected snapshot",
        "Utiliser la capture sélectionnée",
        "Ausgewählten Snapshot verwenden",
      ],
      "gen.fullCapture": [
        "Captura completa",
        "Full snapshot",
        "Capture complète",
        "Vollständiger Snapshot",
      ],
      summary: ["Resumen", "Summary", "Résumé", "Übersicht"],
      "gen.files": [
        "Archivos seleccionados",
        "Selected files",
        "Fichiers sélectionnés",
        "Ausgewählte Dateien",
      ],
      "gen.detectedStore": [
        "Tienda detectada",
        "Detected store",
        "Magasin détecté",
        "Erkanntes Geschäft",
      ],
      "gen.selectedCapture": [
        "Captura seleccionada",
        "Selected snapshot",
        "Capture sélectionnée",
        "Ausgewählter Snapshot",
      ],
      config: ["Configuración", "Settings", "Configuration", "Einstellungen"],
      "gen.importedReviews": [
        "Reseñas importadas",
        "Imported reviews",
        "Avis importés",
        "Importierte Rezensionen",
      ],
      "gen.generate": [
        "Generar dashboard",
        "Generate dashboard",
        "Générer le tableau de bord",
        "Dashboard erstellen",
      ],
      "download.dashboard": [
        "Descargar dashboard",
        "Download dashboard",
        "Télécharger le tableau de bord",
        "Dashboard herunterladen",
      ],
      "dash.brand": [
        "Dashboard reseñas Google",
        "Google reviews dashboard",
        "Tableau de bord des avis Google",
        "Dashboard für Google-Rezensionen",
      ],
      "dash.local": [
        "HTML autónomo · sesión local",
        "Standalone HTML · local session",
        "HTML autonome · session locale",
        "Eigenständiges HTML · lokale Sitzung",
      ],
      "period.report": [
        "Periodo del informe",
        "Report period",
        "Période du rapport",
        "Berichtszeitraum",
      ],
      "period.goals": [
        "Los objetivos mensuales no se prorratean.",
        "Monthly targets are not prorated.",
        "Les objectifs mensuels ne sont pas calculés au prorata.",
        "Monatsziele werden nicht anteilig berechnet.",
      ],
      "dash.save": [
        "Guardar dashboard actualizado",
        "Save updated dashboard",
        "Enregistrer le tableau de bord actualisé",
        "Aktualisiertes Dashboard speichern",
      ],
      "dash.saved": [
        "He guardado el archivo",
        "I have saved the file",
        "J’ai enregistré le fichier",
        "Ich habe die Datei gespeichert",
      ],
      "dash.mainIndicators": [
        "Indicadores principales",
        "Key indicators",
        "Indicateurs principaux",
        "Wichtige Kennzahlen",
      ],
      "dash.sections": ["Secciones", "Sections", "Sections", "Abschnitte"],
      ranking: ["Ranking", "Ranking", "Classement", "Rangliste"],
      reviews: ["Reseñas", "Reviews", "Avis", "Rezensionen"],
      alerts: ["Alertas", "Alerts", "Alertes", "Warnungen"],
      "dash.update": [
        "Actualizar datos",
        "Update data",
        "Actualiser les données",
        "Daten aktualisieren",
      ],
      info: ["Acerca de", "About", "À propos", "Über"],
      "dash.storeSummary": [
        "Resumen de tienda",
        "Store summary",
        "Résumé du magasin",
        "Geschäftsübersicht",
      ],
      "dash.metrics": [
        "Métricas recalculadas para el periodo seleccionado.",
        "Metrics recalculated for the selected period.",
        "Indicateurs recalculés pour la période sélectionnée.",
        "Kennzahlen für den gewählten Zeitraum neu berechnet.",
      ],
      "dash.distribution": [
        "Distribución de puntuaciones",
        "Rating distribution",
        "Répartition des notes",
        "Verteilung der Bewertungen",
      ],
      "dash.ranking": [
        "Ranking comercial",
        "Sales staff ranking",
        "Classement des commerciaux",
        "Mitarbeiterrangliste",
      ],
      "dash.rankingRule": [
        "Solo computa una reseña cuando menciona exactamente un comercial en ranking.",
        "A review counts only if it mentions exactly one ranked staff member.",
        "Un avis ne compte que s’il mentionne exactement un commercial classé.",
        "Eine Rezension zählt nur, wenn sie genau einen Mitarbeitenden der Rangliste nennt.",
      ],
      "dash.exportJpg": [
        "Exportar ranking JPG",
        "Export ranking JPG",
        "Exporter le classement JPG",
        "Rangliste als JPG exportieren",
      ],
      "dash.downloadJpg": [
        "Descargar JPG",
        "Download JPG",
        "Télécharger le JPG",
        "JPG herunterladen",
      ],
      "dash.explorer": [
        "Explorador de reseñas",
        "Review explorer",
        "Explorateur d’avis",
        "Rezensionsübersicht",
      ],
      filter: ["Filtro", "Filter", "Filtre", "Filter"],
      all: ["Todas", "All", "Tous", "Alle"],
      identified: ["Identificadas", "Identified", "Identifiés", "Zugeordnet"],
      unidentified: [
        "Sin identificar",
        "Unidentified",
        "Non identifiés",
        "Nicht zugeordnet",
      ],
      multiple: [
        "Varios comerciales",
        "Multiple staff members",
        "Plusieurs commerciaux",
        "Mehrere Mitarbeitende",
      ],
      outside: [
        "Fuera de ranking",
        "Outside ranking",
        "Hors classement",
        "Außerhalb der Rangliste",
      ],
      excluded: [
        "Editadas/excluidas",
        "Edited/excluded",
        "Modifiés/exclus",
        "Bearbeitet/ausgeschlossen",
      ],
      "dash.audit": [
        "A revisar / posibles ausentes",
        "To review / possibly missing",
        "À vérifier / potentiellement absents",
        "Zu prüfen / möglicherweise fehlend",
      ],
      "dash.history": [
        "Observaciones históricas",
        "Historical observations",
        "Observations historiques",
        "Historische Beobachtungen",
      ],
      "dash.low": ["≤3 estrellas", "≤3 stars", "≤3 étoiles", "≤3 Sterne"],
      search: ["Buscar", "Search", "Rechercher", "Suchen"],
      "dash.searchPlaceholder": [
        "Texto o comercial",
        "Text or staff member",
        "Texte ou commercial",
        "Text oder Mitarbeitende",
      ],
      "dash.assignNote": [
        "Crear un comercial o añadir un alias modifica la configuración global y recalcula todas las reseñas. Si se detectan varios comerciales en una reseña, no suma al ranking individual.",
        "Creating a staff member or adding an alias changes global settings and recalculates all reviews. A review mentioning multiple staff members does not count in the individual ranking.",
        "Créer un commercial ou ajouter un alias modifie la configuration globale et recalcule tous les avis. Un avis mentionnant plusieurs commerciaux ne compte pas dans le classement individuel.",
        "Das Anlegen eines Mitarbeitenden oder Alias ändert die globalen Einstellungen und berechnet alle Rezensionen neu. Bei mehreren genannten Mitarbeitenden zählt die Rezension nicht zur Einzelrangliste.",
      ],
      "dash.sessionAlerts": [
        "Alertas de sesión",
        "Session alerts",
        "Alertes de session",
        "Sitzungswarnungen",
      ],
      "dash.sessionNote": [
        "No se guardan en el navegador ni persisten al cerrar el archivo.",
        "They are not stored in the browser and do not persist when the file is closed.",
        "Elles ne sont pas enregistrées dans le navigateur et ne persistent pas à la fermeture du fichier.",
        "Sie werden nicht im Browser gespeichert und bleiben nach dem Schließen der Datei nicht erhalten.",
      ],
      "dash.lowReviews": [
        "Reseñas ≤3★",
        "Reviews ≤3★",
        "Avis ≤3★",
        "Rezensionen ≤3★",
      ],
      "dash.updateTitle": [
        "Actualizar reseñas de esta tienda",
        "Update reviews for this store",
        "Actualiser les avis de ce magasin",
        "Rezensionen dieses Geschäfts aktualisieren",
      ],
      "dash.updateNote": [
        "Importa una captura JSON o JSONL de la misma tienda. Las reseñas conocidas se conservan y las observadas se actualizan por ID. Las posibles ausencias se marcan para revisión sin descontarlas automáticamente. La cobertura de Google no está verificada.",
        "Import a JSON or JSONL snapshot for the same store. Known reviews are retained and observed reviews are updated by ID. Possible omissions are flagged for review without automatically excluding them. Google coverage is not verified.",
        "Importez une capture JSON ou JSONL du même magasin. Les avis connus sont conservés et les avis observés sont actualisés par ID. Les absences possibles sont signalées sans exclusion automatique. La couverture de Google n’est pas vérifiée.",
        "Importieren Sie einen JSON- oder JSONL-Snapshot desselben Geschäfts. Bekannte Rezensionen bleiben erhalten; beobachtete Rezensionen werden anhand ihrer ID aktualisiert. Mögliche Auslassungen werden zur Prüfung markiert, nicht automatisch ausgeschlossen. Die Google-Abdeckung ist nicht verifiziert.",
      ],
      "dash.import": [
        "Importar JSON/JSONL",
        "Import JSON/JSONL",
        "Importer JSON/JSONL",
        "JSON/JSONL importieren",
      ],
      "dash.extend": [
        "Ampliar histórico (varios JSON/JSONL)",
        "Extend history (multiple JSON/JSONL files)",
        "Étendre l’historique (plusieurs JSON/JSONL)",
        "Verlauf erweitern (mehrere JSON/JSONL)",
      ],
      "dash.historyNote": [
        "El histórico admite capturas anteriores de esta tienda. Conserva la captura vigente, actualiza observaciones antiguas solo si hay una fecha fiable más reciente y no confirma desapariciones.",
        "History accepts earlier snapshots for this store. It retains the current snapshot, updates older observations only with a reliably newer date and does not confirm disappearances.",
        "L’historique accepte les captures antérieures de ce magasin. Il conserve la capture actuelle, actualise les observations anciennes uniquement avec une date plus récente fiable et ne confirme aucune disparition.",
        "Der Verlauf akzeptiert frühere Snapshots dieses Geschäfts. Der aktuelle Snapshot bleibt erhalten; ältere Beobachtungen werden nur bei zuverlässig neuerem Datum aktualisiert. Ein Verschwinden wird nicht bestätigt.",
      ],
      "dash.api": [
        "Actualizar mediante Apify (opcional, online)",
        "Update via Apify (optional, online)",
        "Actualiser via Apify (facultatif, en ligne)",
        "Über Apify aktualisieren (optional, online)",
      ],
      "dash.apiNote": [
        "Solo se inicia por acción expresa. Usa tu cuenta y presupuesto; cerrar el HTML no cancela la ejecución. El token no se guarda. Las ejecuciones recuperadas son de solo lectura; cancélalas en Apify.",
        "Starts only on explicit action. Use your own account and budget; closing the HTML does not cancel a run. The token is not saved. Recovered runs are read-only; cancel them in Apify.",
        "Démarre uniquement sur action explicite. Utilisez votre compte et votre budget ; fermer le HTML n’annule pas l’exécution. Le jeton n’est pas enregistré. Les exécutions récupérées sont en lecture seule ; annulez-les dans Apify.",
        "Startet nur durch ausdrückliche Aktion. Verwenden Sie Ihr eigenes Konto und Budget; das Schließen des HTML bricht keinen Lauf ab. Das Token wird nicht gespeichert. Wiederhergestellte Läufe sind schreibgeschützt; brechen Sie sie in Apify ab.",
      ],
      "dash.identity": [
        "Identidad de esta tienda",
        "This store’s identity",
        "Identité de ce magasin",
        "Identität dieses Geschäfts",
      ],
      "dash.applyUpdate": [
        "Aplicar actualización",
        "Apply update",
        "Appliquer la mise à jour",
        "Aktualisierung anwenden",
      ],
      discard: ["Descartar", "Discard", "Abandonner", "Verwerfen"],
      "dash.exportObserved": [
        "Descargar JSONL de reseñas observadas",
        "Download observed reviews as JSONL",
        "Télécharger les avis observés en JSONL",
        "Beobachtete Rezensionen als JSONL herunterladen",
      ],
      "dash.exportFull": [
        "Descargar copia completa del dashboard (JSON)",
        "Download full dashboard backup (JSON)",
        "Télécharger la sauvegarde complète (JSON)",
        "Vollständige Dashboard-Sicherung herunterladen (JSON)",
      ],
      "dash.downloadFull": [
        "Descargar copia completa",
        "Download full backup",
        "Télécharger la sauvegarde complète",
        "Vollständige Sicherung herunterladen",
      ],
      "dash.fullNote": [
        "La copia completa conserva histórico, avisos y configuración. Restáurala desde el generador actualizado; no es una captura JSONL. Mantén este archivo privado.",
        "The full backup retains history, notices and settings. Restore it with the updated generator; it is not a JSONL snapshot. Keep this file private.",
        "La sauvegarde complète conserve historique, alertes et configuration. Restaurez-la avec le générateur à jour ; ce n’est pas une capture JSONL. Gardez ce fichier privé.",
        "Die vollständige Sicherung enthält Verlauf, Hinweise und Einstellungen. Stellen Sie sie mit dem aktualisierten Generator wieder her; sie ist kein JSONL-Snapshot. Halten Sie diese Datei privat.",
      ],
      "dash.config": [
        "Configuración de tienda",
        "Store settings",
        "Configuration du magasin",
        "Geschäftseinstellungen",
      ],
      "dash.configNote": [
        "Guarda el dashboard para conservar los cambios o exporta una copia de configuración JSON.",
        "Save the dashboard to retain changes or export a JSON configuration backup.",
        "Enregistrez le tableau de bord pour conserver les modifications ou exportez une configuration JSON.",
        "Speichern Sie das Dashboard, um Änderungen zu behalten, oder exportieren Sie eine JSON-Konfiguration.",
      ],
      "dash.importConfig": [
        "Importar config_tienda.json",
        "Import config_tienda.json",
        "Importer config_tienda.json",
        "config_tienda.json importieren",
      ],
      "dash.applyAll": [
        "Aplicar todos los cambios",
        "Apply all changes",
        "Appliquer toutes les modifications",
        "Alle Änderungen anwenden",
      ],
      "dash.exportConfig": [
        "Exportar configuración",
        "Export settings",
        "Exporter la configuration",
        "Einstellungen exportieren",
      ],
      "dash.downloadConfig": [
        "Descargar configuración",
        "Download settings",
        "Télécharger la configuration",
        "Einstellungen herunterladen",
      ],
      "dash.theme": [
        "Tema visual",
        "Visual theme",
        "Thème visuel",
        "Darstellung",
      ],
      "theme.blue": ["Azul", "Blue", "Bleu", "Blau"],
      "theme.yellow": ["Amarillo", "Yellow", "Jaune", "Gelb"],
      "theme.green": ["Verde", "Green", "Vert", "Grün"],
      "theme.warm-orange": [
        "Naranja cálido",
        "Warm orange",
        "Orange chaud",
        "Warmes Orange",
      ],
      "theme.violet": ["Violeta", "Violet", "Violet", "Violett"],
      "dash.themeNote": [
        "Se aplica al dashboard y al ranking JPG al pulsar Aplicar todos los cambios.",
        "Applies to the dashboard and ranking JPG when you select Apply all changes.",
        "S’applique au tableau de bord et au JPG après avoir choisi Appliquer toutes les modifications.",
        "Gilt für Dashboard und JPG-Rangliste nach Auswahl von Alle Änderungen anwenden.",
      ],
      "dash.storeGoal": [
        "Objetivo mensual de tienda",
        "Monthly store target",
        "Objectif mensuel du magasin",
        "Monatsziel des Geschäfts",
      ],
      "dash.staffGoal": [
        "Objetivo comercial por defecto",
        "Default staff target",
        "Objectif commercial par défaut",
        "Standardziel für Mitarbeitende",
      ],
      "dash.newStaff": [
        "Nuevo comercial",
        "New staff member",
        "Nouveau commercial",
        "Neue Mitarbeitende",
      ],
      name: ["Nombre", "Name", "Nom", "Name"],
      "dash.aliases": [
        "Aliases separados por comas",
        "Comma-separated aliases",
        "Alias séparés par des virgules",
        "Kommagetrennte Aliasse",
      ],
      "dash.aliasPlaceholder": [
        "alias, apodo",
        "alias, nickname",
        "alias, surnom",
        "Alias, Spitzname",
      ],
      "dash.addStaff": [
        "Añadir activo y en ranking",
        "Add active and ranked",
        "Ajouter actif et classé",
        "Aktiv zur Rangliste hinzufügen",
      ],
      "dash.info": [
        "Información del dashboard",
        "Dashboard information",
        "Informations du tableau de bord",
        "Dashboard-Informationen",
      ],
      "dash.infoNote": [
        "Identificación de la versión instalada, independiente de la fecha de las reseñas.",
        "Installed version identification, independent of review dates.",
        "Identification de la version installée, indépendamment de la date des avis.",
        "Identifikation der installierten Version, unabhängig vom Datum der Rezensionen.",
      ],
      "dash.version": [
        "Versión del código y revisión",
        "Code version and revision",
        "Version du code et révision",
        "Codeversion und Revision",
      ],
      "dash.channel": ["Canal", "Channel", "Canal", "Kanal"],
      "dash.fingerprint": [
        "Huella de compilación",
        "Build fingerprint",
        "Empreinte de compilation",
        "Build-Fingerabdruck",
      ],
      "dash.changes": [
        "Cambios destacados de la versión",
        "Version highlights",
        "Principales nouveautés de la version",
        "Wichtige Änderungen der Version",
      ],
      "dash.changeHistory": [
        "Historial de desarrollo",
        "Development history",
        "Historique du développement",
        "Entwicklungsverlauf",
      ],
      "dash.fingerprintNote": [
        "La huella identifica el código ensamblado, no la tienda ni las reseñas. Guardar el HTML o importar capturas no cambia la versión. Para actualizar el código, restaura una copia completa con el generador más reciente.",
        "The fingerprint identifies the assembled code, not the store or reviews. Saving HTML or importing snapshots does not change the version. To update the code, restore a full backup with the latest generator.",
        "L’empreinte identifie le code assemblé, pas le magasin ni les avis. Enregistrer le HTML ou importer des captures ne change pas la version. Pour actualiser le code, restaurez une sauvegarde complète avec le dernier générateur.",
        "Der Fingerabdruck identifiziert den erstellten Code, nicht das Geschäft oder die Rezensionen. Speichern des HTML oder Import von Snapshots ändert die Version nicht. Stellen Sie zum Code-Update eine vollständige Sicherung mit dem neuesten Generator wieder her.",
      ],
      "dash.internal": [
        "Protege los archivos exportados: pueden contener datos personales.",
        "Protect exported files: they may contain personal data.",
        "Protège les fichiers exportés : ils peuvent contenir des données personnelles.",
        "Schütze exportierte Dateien: Sie können personenbezogene Daten enthalten.",
      ],
      "dash.localeNote": [
        "Idioma de interfaz (experimental). Los datos originales y los diagnósticos externos desconocidos no se traducen.",
        "Interface language (experimental). Original data and unknown external diagnostics are not translated.",
        "Langue de l’interface (expérimentale). Les données d’origine et les diagnostics externes inconnus ne sont pas traduits.",
        "Oberflächensprache (experimentell). Originaldaten und unbekannte externe Diagnosen werden nicht übersetzt.",
      ],
      "period.last30": [
        "Últimos 30 días",
        "Last 30 days",
        "30 derniers jours",
        "Letzte 30 Tage",
      ],
      "period.current": [
        "Mes en curso",
        "Current month",
        "Mois en cours",
        "Aktueller Monat",
      ],
      "period.all": [
        "Todo el rango importado",
        "Entire imported range",
        "Toute la période importée",
        "Gesamter importierter Zeitraum",
      ],
      "kpi.average": [
        "Nota media",
        "Average rating",
        "Note moyenne",
        "Durchschnitt",
      ],
      "kpi.googleTotal": [
        "Total reseñas Google",
        "Total Google reviews",
        "Nombre total d’avis Google",
        "Google-Rezensionen gesamt",
      ],
      "kpi.googleScore": [
        "Puntuación Google",
        "Google rating",
        "Note Google",
        "Google-Bewertung",
      ],
      "kpi.storeGoal": [
        "Objetivo tienda",
        "Store target",
        "Objectif magasin",
        "Geschäftsziel",
      ],
      "kpi.low": ["Alertas ≤3★", "Alerts ≤3★", "Alertes ≤3★", "Warnungen ≤3★"],
      "kpi.audit": ["A revisar", "To review", "À vérifier", "Zu prüfen"],
      "kpi.observed": [
        "Reseñas observadas · cobertura no verificada",
        "Observed reviews · coverage unverified",
        "Avis observés · couverture non vérifiée",
        "Beobachtete Rezensionen · Abdeckung nicht verifiziert",
      ],
      "kpi.allPeriod": [
        "Todas las reseñas del periodo",
        "All reviews in the period",
        "Tous les avis de la période",
        "Alle Rezensionen im Zeitraum",
      ],
      "kpi.periodReviews": [
        "Reseñas del periodo",
        "Period reviews",
        "Avis de la période",
        "Rezensionen im Zeitraum",
      ],
      "kpi.periodRating": [
        "Nota del periodo",
        "Period rating",
        "Note de la période",
        "Bewertung im Zeitraum",
      ],
      "kpi.googleUnavailable": [
        "Dato global no disponible",
        "Global data unavailable",
        "Donnée globale indisponible",
        "Gesamtwert nicht verfügbar",
      ],
      "kpi.exclusions": ["Excluidas", "Excluded", "Exclues", "Ausgeschlossen"],
      "kpi.exclusionsHint": [
        "Edición, varios comerciales u otras causas",
        "Edited, multiple staff or other reasons",
        "Modification, plusieurs commerciaux ou autres motifs",
        "Bearbeitung, mehrere Mitarbeitende oder andere Gründe",
      ],
      "filter.excludedEdited": [
        "Excluidas por edición",
        "Excluded: edited",
        "Exclues : modification",
        "Ausgeschlossen: bearbeitet",
      ],
      "filter.excludedMultiple": [
        "Excluidas del ranking: varios comerciales",
        "Excluded from ranking: multiple staff",
        "Hors classement : plusieurs commerciaux",
        "Nicht im Ranking: mehrere Mitarbeitende",
      ],
      "filter.excludedOther": [
        "Otras exclusiones del cómputo",
        "Other exclusions from metrics",
        "Autres exclusions des calculs",
        "Andere Ausschlüsse von der Berechnung",
      ],
      "filter.computable": [
        "Computables del periodo",
        "Eligible period reviews",
        "Avis comptabilisés de la période",
        "Zählbare Rezensionen im Zeitraum",
      ],
      "filter.exclusionsAll": [
        "Todas las exclusiones",
        "All exclusions",
        "Toutes les exclusions",
        "Alle Ausschlüsse",
      ],
      "review.exclusionsNote": [
        "Las exclusiones agrupan reseñas no computables y reseñas fuera del ranking por varios comerciales o configuración. Estas últimas siguen contando para la tienda. Las alertas y las reseñas a revisar pueden solaparse con otros filtros.",
        "Exclusions group ineligible reviews and reviews outside the ranking due to multiple staff or settings. The latter still count for the store. Alerts and reviews to check may overlap with other filters.",
        "Les exclusions regroupent les avis non comptabilisés et les avis hors classement en raison de plusieurs commerciaux ou de la configuration. Ces derniers comptent toujours pour le magasin. Les alertes et les avis à vérifier peuvent recouper d’autres filtres.",
        "Ausschlüsse umfassen nicht zählbare Rezensionen und Rezensionen außerhalb des Rankings aufgrund mehrerer Mitarbeitender oder der Konfiguration. Letztere zählen weiterhin für das Geschäft. Warnungen und zu prüfende Rezensionen können sich mit anderen Filtern überschneiden.",
      ],
      "kpi.listing": [
        "Ficha Google",
        "Google listing",
        "Fiche Google",
        "Google-Eintrag",
      ],
      "kpi.session": [
        "Revisión durante esta sesión",
        "Review during this session",
        "Vérification pendant cette session",
        "Prüfung in dieser Sitzung",
      ],
      "kpi.one": [
        "Un comercial computable",
        "One eligible staff member",
        "Un commercial comptabilisé",
        "Ein zählbarer Mitarbeitender",
      ],
      "kpi.storeOnly": [
        "Computan solo para tienda",
        "Count only for the store",
        "Comptent uniquement pour le magasin",
        "Zählen nur für das Geschäft",
      ],
      "kpi.noName": [
        "Sin nombre o alias reconocido",
        "No recognised name or alias",
        "Aucun nom ni alias reconnu",
        "Kein erkannter Name oder Alias",
      ],
      "kpi.auditOnly": [
        "Visibles sólo para auditoría",
        "Shown for audit only",
        "Visibles uniquement pour l’audit",
        "Nur zur Prüfung sichtbar",
      ],
      "kpi.missing": [
        "{count} posibles ausentes",
        "{count} possibly missing",
        "{count} potentiellement absents",
        "{count} möglicherweise fehlend",
      ],
      "kpi.noGoal": [
        "No aplica al rango completo",
        "Not applicable to the full range",
        "Sans objet pour la période complète",
        "Nicht für den Gesamtzeitraum anwendbar",
      ],
      "gen.reviewOne": [
        "{count} reseña",
        "{count} review",
        "{count} avis",
        "{count} Rezension",
      ],
      "gen.reviewMany": [
        "{count} reseñas",
        "{count} reviews",
        "{count} avis",
        "{count} Rezensionen",
      ],
      "gen.untitledStore": [
        "Tienda sin título",
        "Untitled store",
        "Magasin sans titre",
        "Geschäft ohne Titel",
      ],
      "gen.unknownCaptureDate": [
        "fecha desconocida",
        "unknown date",
        "date inconnue",
        "unbekanntes Datum",
      ],
      "gen.consolidatedSummary": [
        "{captures} capturas consolidadas · {current} reseñas actuales · {missing} posibles ausentes · {review} a revisar",
        "{captures} consolidated snapshots · {current} current reviews · {missing} possibly missing · {review} to review",
        "{captures} captures consolidées · {current} avis actuels · {missing} potentiellement absents · {review} à vérifier",
        "{captures} zusammengeführte Erfassungen · {current} aktuelle Rezensionen · {missing} möglicherweise fehlend · {review} zu prüfen",
      ],
      "gen.compatible": [
        "Compatible · {count} comerciales",
        "Compatible · {count} salespeople",
        "Compatible · {count} conseillers",
        "Kompatibel · {count} Mitarbeitende",
      ],
      "gen.importSummary": [
        "{files} archivos · {stores} tiendas · {captures} capturas",
        "{files} files · {stores} stores · {captures} snapshots",
        "{files} fichiers · {stores} magasins · {captures} captures",
        "{files} Dateien · {stores} Geschäfte · {captures} Erfassungen",
      ],
      "gen.invalidConfig": [
        "Configuración no válida. Corrígela o retírala.",
        "Invalid configuration. Correct or remove it.",
        "Configuration non valide. Corrigez-la ou retirez-la.",
        "Ungültige Konfiguration. Korrigieren oder entfernen.",
      ],
      "gen.invalidConfigDetail": [
        "Configuración no válida: {detail}",
        "Invalid configuration: {detail}",
        "Configuration non valide : {detail}",
        "Ungültige Konfiguration: {detail}",
      ],
      "gen.generateError": [
        "No se pudo generar el dashboard: {detail}",
        "Could not generate the dashboard: {detail}",
        "Impossible de générer le tableau de bord : {detail}",
        "Dashboard konnte nicht erstellt werden: {detail}",
      ],
      "gen.downloaded": [
        "Descargado: {name}",
        "Downloaded: {name}",
        "Téléchargé : {name}",
        "Heruntergeladen: {name}",
      ],
      "gen.restoreConfirm": [
        "¿Restaurar {store}: {count} reseñas, con la configuración y el histórico de la copia?",
        "Restore {store}: {count} reviews, with the settings and history from the backup?",
        "Restaurer {store} : {count} avis, avec la configuration et l’historique de la sauvegarde ?",
        "{store}: {count} Rezensionen mit Einstellungen und Verlauf aus der Sicherung wiederherstellen?",
      ],
      "gen.restoreReady": [
        "Restauración preparada. Abre el HTML descargado.",
        "Restore prepared. Open the downloaded HTML.",
        "Restauration préparée. Ouvrez le fichier HTML téléchargé.",
        "Wiederherstellung vorbereitet. Heruntergeladene HTML-Datei öffnen.",
      ],
      "gen.restoreError": [
        "No se pudo restaurar la copia: {detail}",
        "Could not restore the backup: {detail}",
        "Impossible de restaurer la sauvegarde : {detail}",
        "Sicherung konnte nicht wiederhergestellt werden: {detail}",
      ],
      "gen.selectStoreError": [
        "Se han detectado varias tiendas. Elige una tienda para generar su dashboard.",
        "Multiple stores detected. Choose a store to generate its dashboard.",
        "Plusieurs magasins détectés. Choisissez un magasin pour générer son tableau de bord.",
        "Mehrere Geschäfte erkannt. Ein Geschäft zur Dashboard-Erstellung auswählen.",
      ],
      "gen.selectCaptureNotice": [
        "Se han detectado varias capturas. Puedes consolidarlas o usar una captura completa sin mezclar tiendas.",
        "Multiple snapshots detected. You can consolidate them or use a full snapshot without mixing stores.",
        "Plusieurs captures détectées. Vous pouvez les consolider ou utiliser une capture complète sans mélanger les magasins.",
        "Mehrere Erfassungen erkannt. Zusammenführen oder eine vollständige Erfassung verwenden, ohne Geschäfte zu mischen.",
      ],
      "gen.configStoreError": [
        "La configuración cargada parece ser de otra tienda. Puedes continuar sin configuración o elegir otra tienda/archivo.",
        "The loaded settings appear to belong to another store. Continue without settings or choose another store/file.",
        "La configuration chargée semble appartenir à un autre magasin. Continuez sans configuration ou choisissez un autre magasin/fichier.",
        "Die geladenen Einstellungen scheinen zu einem anderen Geschäft zu gehören. Ohne Einstellungen fortfahren oder ein anderes Geschäft/eine andere Datei wählen.",
      ],
      "gen.duplicateConflict": [
        "La captura contiene duplicados con datos incompatibles.",
        "The snapshot contains duplicates with incompatible data.",
        "La capture contient des doublons aux données incompatibles.",
        "Die Erfassung enthält Duplikate mit inkompatiblen Daten.",
      ],
      "gen.storeConflict": [
        "Las capturas contienen identificadores de tienda incompatibles. Selecciona una captura individual.",
        "Snapshots contain incompatible store identifiers. Select an individual snapshot.",
        "Les captures contiennent des identifiants de magasin incompatibles. Sélectionnez une capture individuelle.",
        "Die Erfassungen enthalten inkompatible Geschäftskennungen. Eine einzelne Erfassung auswählen.",
      ],
      "gen.identityConflict": [
        "Identidad de reseña no verificable entre capturas: faltan IDs originales de Google. Selecciona una captura individual.",
        "Review identity cannot be verified across snapshots: original Google IDs are missing. Select an individual snapshot.",
        "Identité d’avis non vérifiable entre captures : des identifiants Google d’origine manquent. Sélectionnez une capture individuelle.",
        "Rezensionsidentität zwischen Erfassungen nicht verifizierbar: ursprüngliche Google-IDs fehlen. Eine einzelne Erfassung auswählen.",
      ],
      "gen.pending": ["Pendiente", "Pending", "En attente", "Ausstehend"],
      "gen.unloaded": [
        "Sin cargar",
        "Not loaded",
        "Non chargé",
        "Nicht geladen",
      ],
      "gen.configMismatch": [
        "No coincide con la tienda",
        "Does not match the store",
        "Ne correspond pas au magasin",
        "Stimmt nicht mit dem Geschäft überein",
      ],
      "gen.configWaiting": [
        "Cargada · pendiente de tienda",
        "Loaded · waiting for store",
        "Chargée · en attente du magasin",
        "Geladen · Geschäft ausstehend",
      ],
      "dash.jsonlNote": [
        "La copia JSONL incluye únicamente las observaciones de la última actualización incremental, no el histórico ni las filas de auditoría. Guarda el HTML para conservar todo el histórico, avisos y configuración. La cobertura de la copia no está verificada.",
        "The JSONL copy contains only observations from the latest incremental update, not history or audit rows. Save the HTML to retain all history, notices and settings. Coverage of this copy is unverified.",
        "La copie JSONL contient uniquement les observations de la dernière mise à jour incrémentale, pas l’historique ni les lignes d’audit. Enregistrez le HTML pour conserver tout l’historique, les alertes et la configuration. La couverture de la copie n’est pas vérifiée.",
        "Die JSONL-Kopie enthält nur Beobachtungen der letzten inkrementellen Aktualisierung, nicht den Verlauf oder Prüfzeilen. Speichern Sie das HTML, um Verlauf, Hinweise und Einstellungen zu behalten. Die Abdeckung der Kopie ist nicht verifiziert.",
      ],
      "dash.replaceNote": [
        "Para reemplazar el HTML anterior, activa en Chrome la opción de preguntar dónde guardar cada descarga y confirma la sustitución.",
        "To replace the previous HTML, enable Chrome’s option to ask where each download is saved and confirm replacement.",
        "Pour remplacer le HTML précédent, activez dans Chrome l’option demandant où enregistrer chaque téléchargement et confirmez le remplacement.",
        "Um das vorherige HTML zu ersetzen, aktivieren Sie in Chrome die Abfrage des Speicherorts für jeden Download und bestätigen Sie das Ersetzen.",
      ],
      "dash.configExportNote": [
        "Exportar configuración también aplica antes los cambios pendientes.",
        "Exporting settings also applies pending changes first.",
        "Exporter la configuration applique d’abord les modifications en attente.",
        "Beim Export der Einstellungen werden ausstehende Änderungen zuerst angewendet.",
      ],
      "gen.recommended": [
        "Rango recomendado:",
        "Recommended range:",
        "Période recommandée :",
        "Empfohlener Zeitraum:",
      ],
      "gen.recommendedNote": [
        "carga el mes en curso y los 2 meses anteriores completos para disponer de datos suficientes para comparaciones posteriores.",
        "load the current month and the previous two full months to have enough data for later comparisons.",
        "chargez le mois en cours et les deux mois précédents complets pour disposer de données suffisantes pour les comparaisons ultérieures.",
        "Laden Sie den aktuellen Monat und die beiden vorherigen vollständigen Monate, um genügend Daten für spätere Vergleiche zu haben.",
      ],
      "gen.fileNote": [
        "Exporta el dataset en JSONL si puedes; JSON también es compatible. Admite exportaciones del actor Apify",
        "Export the dataset as JSONL if possible; JSON is also supported. Accepts exports from the Apify actor",
        "Exportez si possible le dataset en JSONL ; JSON est également pris en charge. Accepte les exports de l’acteur Apify",
        "Exportieren Sie den Datensatz möglichst als JSONL; JSON wird ebenfalls unterstützt. Akzeptiert Exporte des Apify-Actors",
      ],
      "gen.fileNoteEnd": [
        ", listas JSON y",
        ", JSON lists and",
        ", les listes JSON et",
        ", JSON-Listen und",
      ],
    };

    function locale(value) {
      const normalized = ConfigCodec.normalizeLocale(value);
      return normalized === "en" ? "en-GB" : normalized;
    }

    // Keep the UI language and persisted locale even if Chrome lacks Intl data.
    function formatLocale(value) {
      const tag = locale(value);
      return Intl.NumberFormat.supportedLocalesOf([tag]).length &&
        Intl.DateTimeFormat.supportedLocalesOf([tag]).length
        ? tag
        : "es-ES";
    }

    function rawMessage(value, key) {
      if (!Object.hasOwn(MESSAGES, key)) return undefined;
      const index = BASE_LOCALES.indexOf(value);
      if (index >= 0) return MESSAGES[key][index];
      const catalog = Object.hasOwn(ADDITIONAL_MESSAGES, value)
        ? ADDITIONAL_MESSAGES[value]
        : null;
      return catalog && Object.hasOwn(catalog, key) ? catalog[key] : undefined;
    }

    function catalogCoverage(value) {
      const missing = Object.keys(MESSAGES).filter((key) => {
        const message = rawMessage(value, key);
        return typeof message !== "string" || !message.trim();
      });
      const extra = Object.hasOwn(ADDITIONAL_MESSAGES, value)
        ? Object.keys(ADDITIONAL_MESSAGES[value]).filter(
            (key) => !Object.hasOwn(MESSAGES, key),
          )
        : [];
      return { missing, extra };
    }

    function t(value, key, parameters = {}) {
      const normalized = ConfigCodec.normalizeLocale(value);
      const message =
        rawMessage(normalized, key) ?? rawMessage("es-ES", key) ?? key;
      return message.replace(/\{([a-zA-Z_][a-zA-Z_0-9]*)\}/g, (match, name) =>
        Object.hasOwn(parameters, name) ? String(parameters[name]) : match,
      );
    }

    function apiProgressMessage(value, event) {
      const format = (count) =>
        new Intl.NumberFormat(formatLocale(value)).format(count);
      if (event.phase === "download") {
        return t(value, "api.downloadProgress", {
          loaded: format(event.loaded),
          total: format(event.total),
        });
      }
      const keys = {
        settling: "api.settling",
        counting: "api.counting",
        validating: "api.validating",
      };
      return t(
        value,
        Object.hasOwn(keys, event.phase) ? keys[event.phase] : "api.querying",
      );
    }

    function apiCost(value, cost) {
      return cost === null
        ? t(value, "api.costUnknown")
        : new Intl.NumberFormat(formatLocale(value), {
            minimumFractionDigits: 5,
            maximumFractionDigits: 5,
          }).format(cost) + " USD";
    }

    function apiGeneratorPreview(value, store, file) {
      return t(value, "api.generatorPreview", {
        store: store.title || t(value, "api.storeFallback"),
        address: store.address || t(value, "api.addressUnknown"),
        count: new Intl.NumberFormat(formatLocale(value)).format(file.rowCount),
        cost: apiCost(value, file.cost),
      });
    }

    function apiUpdateResult(value, file, messageKey = "api.updateResult") {
      const format = (count) =>
        new Intl.NumberFormat(formatLocale(value)).format(count);
      const messages = [
        t(value, messageKey, {
          count: format(file.rowCount),
          cost: apiCost(value, file.cost),
        }),
      ];
      if (!file.requestedWindowKnown) {
        messages.push(t(value, "api.windowUnknown"));
      }
      if (file.limitReached) messages.push(t(value, "api.limitReached"));
      for (const [field, key] of [
        ["duplicates", "api.duplicates"],
        ["invalidDates", "api.invalidDates"],
        ["outsideWindow", "api.outsideWindow"],
      ]) {
        if (file[field]) {
          messages.push(t(value, key, { count: format(file[field]) }));
        }
      }
      return messages.join(" ");
    }

    function importLocation(value, location) {
      const match = /^(línea|elemento|reseña|objeto) (\d+)$/.exec(location);
      if (!match) return location;
      const keys = {
        línea: "importError.line",
        elemento: "importError.item",
        reseña: "importError.review",
        objeto: "importError.object",
      };
      return t(value, keys[match[1]], { number: match[2] });
    }

    function structuredDiagnostic(value, context) {
      const { kind, path, detail } = context;
      if (typeof detail !== "string") return null;
      if (kind === "configJson") {
        return t(value, "validation.json", { detail });
      }
      if (typeof path !== "string") return null;
      if (kind !== "config" && kind !== "import") return null;
      const prefix = kind === "config" ? "validation." : "importError.";
      const key = Object.keys(MESSAGES).find(
        (key) => key.startsWith(prefix) && t("es-ES", key) === detail,
      );
      if (key) return path + ": " + t(value, key);
      const patterns =
        kind === "config"
          ? [
              [/^estado no válido: ([\s\S]*)$/, "validation.status", ["value"]],
              [/^id duplicado: ([\s\S]*)$/, "validation.duplicate", ["value"]],
              [/^debe ser ([\s\S]*)$/, "validation.expected", ["value"]],
            ]
          : [
              [
                /^JSONL no válido en la línea (\d+) \(([\s\S]*)\)$/,
                "importError.jsonl",
                ["line", "detail"],
              ],
              [
                /^JSON no válido \(([\s\S]*)\)$/,
                "importError.json",
                ["detail"],
              ],
              [
                /^formato no compatible \(([\s\S]*)\)$/,
                "importError.format",
                ["value"],
              ],
              [
                /^(línea \d+|elemento \d+|reseña \d+|objeto \d+) debe ser un objeto$/,
                "importError.rowObject",
                ["location"],
              ],
              [
                /^(línea \d+|elemento \d+|reseña \d+|objeto \d+) no contiene placeId, cid, store\.id ni title \+ address para identificar la tienda$/,
                "importError.rowIdentity",
                ["location"],
              ],
            ];
      for (const [pattern, key, names] of patterns) {
        const match = pattern.exec(detail);
        if (!match) continue;
        const params = Object.fromEntries(
          names.map((name, index) => [
            name,
            name === "location"
              ? importLocation(value, match[index + 1])
              : match[index + 1],
          ]),
        );
        return path + ": " + t(value, key, params);
      }
      return null;
    }

    function diagnostic(value, message) {
      if (message && typeof message === "object") {
        if (message.diagnosticContext) {
          const localized = structuredDiagnostic(
            value,
            message.diagnosticContext,
          );
          if (localized !== null) return localized;
        }
        message = message.message;
      }
      if (typeof message !== "string" || !message) return message;
      const key = Object.keys(MESSAGES).find(
        (key) => key.startsWith("error.") && t("es-ES", key) === message,
      );
      if (key) return t(value, key);
      for (const uiKey of [
        "api.invalidRunId",
        "api.targetMissing",
        "api.consentRequired",
        "update.oneStore",
        "update.historyOneStore",
        "update.noReviews",
        "status.aliasRequired",
        "status.aliasBlocked",
        "status.personRequired",
      ]) {
        if (ConfigCodec.LOCALES.some((item) => t(item, uiKey) === message)) {
          return t(value, uiKey);
        }
      }
      return message;
    }

    function generatorDiagnostic(value, message) {
      for (const key of [
        "gen.selectStoreError",
        "gen.selectCaptureNotice",
        "gen.configStoreError",
        "gen.duplicateConflict",
        "gen.storeConflict",
        "gen.identityConflict",
      ]) {
        if (message === t("es-ES", key)) return t(value, key);
      }
      return diagnostic(value, message) || "";
    }

    function generatorReviewCount(value, count) {
      return t(value, count === 1 ? "gen.reviewOne" : "gen.reviewMany", {
        count: new Intl.NumberFormat(formatLocale(value)).format(count),
      });
    }

    function generatorStoreLabel(value, option) {
      const store = option.store;
      const title = store.title || store.id || t(value, "gen.untitledStore");
      const address = store.address ? " · " + store.address : "";
      const id = String(
        store.placeId || store.cid || store.id || option.store_id,
      );
      const shortId =
        id.length > 18 ? id.slice(0, 10) + "…" + id.slice(-5) : id;
      return [
        title + address,
        shortId,
        generatorReviewCount(value, option.row_count),
      ].join(" · ");
    }

    function generatorCaptureLabel(value, capture) {
      return [
        capture.source_file_name,
        generatorReviewCount(value, capture.row_count),
        capture.capture_finished_at ||
          capture.sort_timestamp ||
          capture.source_file_last_modified ||
          t(value, "gen.unknownCaptureDate"),
      ].join(" · ");
    }

    function releaseFooter(value, metadata) {
      const candidate = /^Candidato (v\d+\.\d+\.\d+)$/.exec(metadata.usageLabel);
      let usage = metadata.usageLabel;
      if (candidate) {
        usage = t(value, "release.candidate", { version: candidate[1] });
      } else if (usage === t("es-ES", "release.usage")) {
        usage = t(value, "release.usage");
      }
      return [
        metadata.appName,
        "v" + metadata.version,
        metadata.authorLine,
        usage,
      ].join(" · ");
    }

    function releaseInfo(value, metadata, fingerprint) {
      const candidate = /^Candidato (v\d+\.\d+\.\d+)$/.exec(metadata.channel);
      let channel = metadata.channel;
      if (candidate) {
        channel = t(value, "release.candidate", { version: candidate[1] });
      } else if (channel === t("es-ES", "release.usage")) {
        channel = t(value, "release.usage");
      }
      const displayedFingerprint =
        fingerprint === t("es-ES", "release.unassembled")
          ? t(value, "release.unassembled")
          : fingerprint;
      return {
        channel,
        fingerprint: displayedFingerprint,
        footer: releaseFooter(value, metadata),
        changes: metadata.changes.map((change) => {
          const key = Object.keys(MESSAGES).find(
            (key) =>
              key.startsWith("release.change.") && t("es-ES", key) === change,
          );
          return key ? t(value, key) : change;
        }),
      };
    }

    function applyStatic(doc, value) {
      doc.documentElement.lang = locale(value);
      for (const element of doc.querySelectorAll("[data-i18n]")) {
        element.textContent = t(value, element.getAttribute("data-i18n"));
      }
      for (const attr of ["aria-label", "placeholder"]) {
        for (const element of doc.querySelectorAll(
          "[data-i18n-" + attr + "]",
        )) {
          element.setAttribute(
            attr,
            t(value, element.getAttribute("data-i18n-" + attr)),
          );
        }
      }
    }

    function periodLabel(value, period) {
      const keys = {
        "last-30-days": "period.last30",
        "current-month": "period.current",
        all: "period.all",
      };
      if (Object.hasOwn(keys, period?.id)) {
        return t(value, keys[period.id]);
      }
      if (/^month:\d{4}-(?:0[1-9]|1[0-2])$/.test(period?.id || "")) {
        const date = new Date(period.id.slice(6) + "-01T00:00:00Z");
        const label = new Intl.DateTimeFormat(formatLocale(value), {
          month: "long",
          year: "numeric",
          timeZone: "UTC",
        }).format(date);
        return label.charAt(0).toUpperCase() + label.slice(1);
      }
      return period?.label || "";
    }

    return Object.freeze({
      keys: Object.freeze(Object.keys(MESSAGES)),
      apiGeneratorPreview,
      apiProgressMessage,
      apiUpdateResult,
      applyStatic,
      catalogCoverage,
      diagnostic,
      formatLocale,
      generatorCaptureLabel,
      generatorDiagnostic,
      generatorReviewCount,
      generatorStoreLabel,
      locale,
      periodLabel,
      releaseFooter,
      releaseInfo,
      t,
    });
  },
);
