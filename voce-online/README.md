# Integrazioni vocali precedenti del Milionario

Il gioco attuale usa le voci italiane offerte dal browser e Riccardo. Le integrazioni con servizi vocali esterni restano come riferimento. Le istruzioni qui sotto descrivono la configurazione precedente.

Le battute fisse vengono lette dai file audio già presenti. Un servizio Cloudflare Worker può sintetizzare al momento le domande, le opzioni e le altre frasi variabili. Se il servizio non risponde entro il tempo previsto, la pagina prova Riccardo.

## Attivazione con ElevenLabs

1. Crea una chiave nel tuo account ElevenLabs con accesso alla sintesi vocale e un limite di crediti adeguato alla prova. Verifica le condizioni del piano per il sito pubblico e, se richiesta, aggiungi l’attribuzione a ElevenLabs alla pagina del gioco.
2. Dalla cartella `voce-online`, pubblica il Worker con `npx wrangler deploy`. Imposta la chiave con `npx wrangler secret put ELEVENLABS_API_KEY`.
3. Il Worker usa George come voce iniziale e il modello Flash v2.5 in italiano. Puoi provare un'altra voce maschile disponibile nel piano impostando `ELEVENLABS_VOICE_ID` in `wrangler.toml` e pubblicando il Worker aggiornato.
4. Nell’HTML del gioco, imposta il valore del meta tag `speech-endpoint` all’URL HTTPS del Worker seguito da `/sintesi`. Pubblica la pagina.
5. Con Chrome, Edge e uno smartphone, avvia una partita e ascolta una domanda, le quattro risposte, la conferma e il verdetto. Prova anche a bloccare la richiesta al Worker per verificare il passaggio a Riccardo.

Il gioco invia il testo da leggere al Worker e a ElevenLabs. Le frasi possono includere il codice del concorrente. Usa codici privi di dati personali. Il Worker limita le dimensioni delle richieste e il traffico per indirizzo IP. Controlla il consumo anche nel pannello del fornitore, perché il limite del Worker è approssimativo.

Finché il meta tag resta vuoto, il gioco usa le voci disponibili nel browser e Riccardo.

## Configurazione Azure esistente

Per usare Azure, imposta `SPEECH_PROVIDER = "azure"` e aggiungi i segreti `AZURE_SPEECH_KEY` e `AZURE_SPEECH_REGION`. Il valore facoltativo di `SPEECH_VOICE` può essere `it-IT-DiegoNeural` o `it-IT-GiuseppeNeural`. Il valore iniziale è Diego.
