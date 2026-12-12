# Manuale utente — Google Reviews Dashboard

> Versione v0.2.0, preparata per la distribuzione stabile. Il candidato ha superato la verifica in Chrome di riferimento (#10); non sono state eseguite una revisione linguistica madrelingua esaustiva né una validazione di installazioni specifiche. Pubblicazione e artefatto finale: #12.

## 1. Avvio rapido

Usa Google Chrome e il file `generar_dashboard.html` della build autorizzata. Aprilo direttamente come file locale (`file://`). Non servono Node, Python, server, estensioni o installazioni aggiuntive. Importazioni manuali ed esportazioni funzionano offline. Apify è facoltativo.

Inizia con la [demo fittizia](../demo/README.md). Scarica i due file di esempio senza trasformarli. Seleziona JSONL/JSON come origine, importa `reviews.jsonl` e, facoltativamente, `config.json`. Premi **Genera dashboard**, apri l'HTML scaricato e seleziona **Intero intervallo importato**. Risultati attesi: 5 recensioni conteggiate, media di 3,8 stelle e 2 escluse dai calcoli del negozio (3 nell’indicatore delle esclusioni, inclusa la menzione multipla). Le date della demo sono fisse.

## 2. Generare una dashboard

1. Seleziona uno o più file JSONL o JSON compatibili con Apify. CSV non è supportato.
2. Se vengono rilevati più negozi, scegline uno. Ogni dashboard riguarda un solo negozio.
3. Importa facoltativamente il JSON di configurazione del negozio. Se l'identità non coincide, cambia negozio o prosegui senza configurazione. Non forzare la corrispondenza.
4. Il consolidamento delle acquisizioni è la modalità predefinita. Puoi scegliere l'ultima acquisizione o una specifica acquisizione completa. Le osservazioni con lo stesso ID vengono riconciliate; quelle precedenti non presenti nell'ultima acquisizione possono diventare registrazioni di audit. I duplicati contraddittori all'interno di un'acquisizione vengono bloccati.
5. Controlla il riepilogo, premi **Genera dashboard**, salva e apri `dashboard_tienda_<store_id>.html`.

Le schermate condivise mostrano r51 (`f5e0d64634fe24bb`) con la demo fittizia in spagnolo. Per il software di questo candidato, consulta [LICENSE](../../LICENSE.md); i dati CC BY hanno condizioni separate.

![Generatore con file demo fittizi](../images/generator-files.webp)

Senza configurazione, gli obiettivi mensili sono 200 recensioni per il negozio e 20 per ogni addetto alle vendite. Il riconoscimento automatico dei nomi è indicativo: verifica sempre gli addetti e i relativi alias.

Le nuove importazioni richiedono il `reviewId` originale di ogni recensione. Le righe senza ID verificabile vengono omesse e segnalate; non attestano una copertura completa. Un’acquisizione senza ID validi viene rifiutata. I backup completi precedenti conservano gli ID locali come non verificati, senza promuoverli automaticamente.

## 3. Leggere il report

Il periodo iniziale comprende gli ultimi 30 giorni di calendario, oggi incluso. Puoi scegliere il mese corrente, un mese presente nei dati o Intero intervallo importato. Gli obiettivi mensili non vengono riproporzionati; per l'intero intervallo non viene mostrato il confronto con l'obiettivo mensile del negozio. La classifica mantiene l'obiettivo mensile e la percentuale di ogni commerciale; gli avvisi continuano a confrontare il relativo conteggio con tale obiettivo. Le date mancanti o non valide possono apparire nell'intero intervallo, ma non nei periodi delimitati.

Per il calcolo dei periodi, le date e ore con fuso orario sono interpretate in Europe/Madrid; le date civili senza fuso vengono conservate. Se si confronta il mese in corso con quello precedente, si considera l’intero mese precedente, non lo stesso numero di giorni.

- Riepilogo: recensioni conteggiate, valutazione media, distribuzione e obiettivi del periodo. Le metriche globali di Google, se disponibili, appartengono all'acquisizione e non al calcolo del periodo.
- Classifica: esattamente un addetto idoneo rilevato riceve credito individuale. Più menzioni idonee contano per il negozio senza duplicare il credito individuale. Gli addetti idonei con zero recensioni restano visibili.
- Recensioni: filtra quelle identificate, non identificate, con più menzioni, fuori classifica e i record di audit. Leggi il testo prima di correggere l'attribuzione. Una corrispondenza automatica non dimostra identità né prestazioni. Le schede delle recensioni del periodo e di monitoraggio aprono l’esploratore con il filtro corrispondente, mantenendo il periodo. I filtri distinguono modifica, più addetti, configurazione della classifica e altri motivi; le menzioni multiple contano per il negozio, non per la classifica.
- Avvisi: recensioni conteggiate fino a 3 stelle e avvisi di sessione. Le recensioni modificate o altrimenti escluse rimangono visibili, ma non contano. Una possibile assenza non conferma la rimozione da parte di Google. Nel consolidamento i record precedenti di audit non contano; nell'aggiornamento incrementale la sola assenza non elimina automaticamente il credito precedente.
- I confronti utilizzano le recensioni conteggiabili disponibili, incluso lo storico conservato. La copertura incerta è indicata nel riepilogo, nella classifica e nel JPG; senza dati precedenti conteggiabili non si deducono zero né differenza. Un'acquisizione parziale non dimostra un calo.

![Riepilogo e indicatori della demo fittizia](../images/dashboard-summary.webp)

![Classifica addetti della demo fittizia](../images/dashboard-ranking.webp)

## 4. Configurazione degli addetti

Apri la configurazione. Aggiungi addetti e alias separati da virgole (varianti, soprannomi o forme concordate). Imposta gli obiettivi del negozio e individuali. Premi **Applica tutte le modifiche** prima di verificare i risultati. Puoi correggere l'attribuzione anche dall'esploratore delle recensioni.

Attivo e in classifica: idoneo al credito individuale, visibile anche a zero. Attivo fuori classifica: identificabile, ma senza credito individuale. Ignorato: non viene attribuito a questa identità né ricreato automaticamente. Unisci gli alias in una destinazione attiva senza duplicare gli obiettivi. Ignorare o riattivare un gruppo esistente conserva l'unione; non unire persone diverse soltanto perché hanno lo stesso nome.

I nomi composti ambigui richiedono verifica manuale. La configurazione esplicita ha priorità sul catalogo. Non usare la classifica automatica come valutazione lavorativa definitiva.

Cambia la lingua dell'interfaccia o il tema grafico nella configurazione e applica le modifiche. La v0.2.0 offre sei lingue di interfaccia sperimentali. Il candidato r55, successivo alla v0.2.0 (#52), aggiunge valenciano, catalano, basco e galiziano (dieci lingue in totale). In r55, se Chrome non supporta i formati regionali Intl richiesti, date e numeri usano es-ES, senza modificare la preferenza linguistica né il fuso orario di analisi Europe/Madrid. Non modificano i dati originali delle recensioni. Il tema riguarda l'HTML e il JPG, non i calcoli. Sono disponibili cinque temi: blu (predefinito), giallo, verde, arancione caldo e viola.

![Configurazione addetti, lingua e tema](../images/dashboard-config.webp)

## 5. Aggiornare i dati ed estendere lo storico

In **Aggiorna dati**, usa **Importa JSON/JSONL** per una nuova acquisizione dello stesso negozio. Controlla l'anteprima e premi **Applica aggiornamento** oppure scarta. Il report non cambia prima della conferma. Gli aggiornamenti per ID conservano le osservazioni precedenti non ricevute e le esclusioni stabilite; non presumere una copertura completa.

Per i file precedenti, usa **Estendi storico (più JSON/JSONL)**. Il lotto viene validato e applicato insieme. Un'osservazione precedente non sovrascrive una più recente né modifica le metriche globali dell'ultima acquisizione. Sono necessarie date e identità affidabili. ID locali ambigui, conflitti di identità o duplicati contraddittori possono bloccare il lotto per proteggere gli indicatori. Non modificare gli ID per forzare l'importazione.

![Anteprima dell'aggiornamento incrementale dei dati](../images/dashboard-update.webp)

## 6. Acquisizione facoltativa tramite Apify (online)

Usa il tuo account, un token personale e soltanto negozi e dati che sei autorizzato a trattare. Verifica le condizioni di Google e Apify. Non condividere token né dati personali. Consulta la [documentazione ufficiale di Apify](https://docs.apify.com/integrations/api) per gestire il token.

Nel generatore, seleziona Apify come origine e inserisci un link Google Maps o un Place ID. Nella dashboard la destinazione è legata al negozio e non è modificabile. I valori iniziali sono 90 giorni di calendario, massimo 600 recensioni e limite richiesto di 0,75 USD. Verificali e adattali. I campi accettano 1–365 giorni, 1–5000 recensioni e 0,01–10 USD. La lingua di acquisizione è distinta dalla lingua dell'interfaccia: il fornitore attuale richiede `es`, senza stabilire la lingua reale dei testi.

Prima di premere **Ottieni recensioni**, verifica prezzi correnti, account, destinazione, intervallo, numero massimo e limite richiesto in USD, quindi conferma il consenso. Possono esserci costi anche con poche o nessuna recensione; il costo finale è comunicato dal servizio oppure sconosciuto. Non sono garantiti costo esatto e copertura. Non aggirare una verifica preliminare (preflight) fallita.

Segui l'avanzamento. Se la connessione si interrompe dopo l'avvio, non ripetere il POST: verifica l'esecuzione nel tuo account. Con un Run ID esistente e il token corrispondente, **Recupera risultati** scarica i risultati senza avviare un'altra esecuzione. L'annullamento è limitato alle esecuzioni avviate e controllate dalla sessione; chiudere la scheda non annulla l'esecuzione remota. Gestisci le altre esecuzioni da Apify.

Nel generatore premi **Conferma negozio e usa recensioni** prima di generare. Nella dashboard controlla l'anteprima e applica l'aggiornamento. Se l'API non funziona, conserva i dati esistenti e importa manualmente. Non disattivare CORS e non usare proxy pubblici. Il token rimane in memoria e non viene salvato in HTML, configurazione o backup.

## 7. Salvare, esportare e ripristinare

| File | Utilizzo |
| --- | --- |
| HTML della dashboard | Dati e configurazione; premi Salva dashboard aggiornata e verifica il download prima di chiudere. |
| Configurazione JSON | Addetti, alias, obiettivi e preferenze; non contiene lo storico delle recensioni. |
| JSONL delle recensioni osservate | Osservazioni dell'ultima acquisizione/aggiornamento; non è un backup completo dello storico. |
| Backup completo JSON | Storico, provenienza, avvisi e configurazione; ripristina solo nel generatore aggiornato. |
| Classifica JPG | Immagine del periodo e tema; non è un backup. Può contenere nomi e metriche: condividi soltanto con autorizzazione. |

L’esportazione della configurazione applica prima le modifiche di configurazione in sospeso. Non sostituisce il salvataggio dell’HTML aggiornato né un backup JSON completo per conservare recensioni e storico.

Applica le modifiche e salva l'HTML aggiornato. Chrome usa il normale download; i file non vengono sovrascritti automaticamente. Per sostituire un file precedente, attiva la richiesta della destinazione di salvataggio e verifica il nome. Riapri il file scaricato prima di eliminare una copia precedente. Il browser non conserva autonomamente le modifiche della sessione.

Per ripristinare, apri il generatore aggiornato, seleziona il backup JSON della dashboard nella sezione di ripristino completo, premi **Ripristina e genera dashboard**, conferma il riepilogo e apri il nuovo HTML. Non importare un backup come acquisizione di recensioni. Conserva copie private e verifica identità, conteggi e configurazione.

![Esportazione JPG della classifica](../images/ranking-export-jpg.webp)

![Ripristino del backup completo JSON nel generatore](../images/generator-restore.webp)

## 8. Risoluzione dei problemi e privacy

- Nessun record nel periodo: scegli Intero intervallo importato e controlla date e copertura.
- Configurazione incompatibile o acquisizione rifiutata: verifica negozio, date, formato, ID e limiti. Non forzare l'importazione né rimuovere le esclusioni per aumentare i numeri.
- Recensione non identificata o attribuita male: verifica alias e stato, applica le modifiche; non trattare possibili cognomi come nomi propri composti accertati.
- Errore API, autorizzazioni, quota o CORS: conserva il file locale, verifica l'account e importa manualmente. Non avviare estrazioni a pagamento solo per testare.
- Modifiche perse: apri l'HTML salvato corretto o ripristina un backup completo. La configurazione da sola non recupera le recensioni.
- Link individuale Google: disponibile solo per identificatori compatibili; formato non ufficiale che potrebbe non funzionare. Aprirlo è un'azione online esplicita.
- Per segnalare un problema, annota versione, revisione e impronta dalle informazioni. Fornisci soltanto conteggi ed errori privi di dati riservati, mai token, Run ID, nomi, indirizzi, recensioni o file di produzione.

I file rimangono locali salvo azioni online esplicite. Proteggi HTML, JSONL, JSON e JPG scaricati: possono contenere dati personali. Non caricare dati reali su GitHub né distribuire file dei negozi senza autorizzazione. Consulta [licenza](../../LICENSE.md), [provenienza dei nomi](../NAME_CATALOG_SOURCES.md) e [accettazione Chrome](../SMOKE_TEST.md). Il codice sorgente è disponibile sotto licenza, non open source secondo OSI; ciò non autorizza l'uso da parte di qualsiasi azienda.
