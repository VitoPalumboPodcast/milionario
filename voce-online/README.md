# Voce online del Milionario

Il gioco legge le battute fisse dai file audio presenti. Domande, opzioni e frasi dinamiche possono usare Azure Speech tramite un Cloudflare Worker. Il Worker usa Diego per impostazione iniziale. Per scegliere Giuseppe, imposta `SPEECH_VOICE` a `it-IT-GiuseppeNeural`.

## Attivazione

1. Crea una risorsa Azure Speech e scegli il piano in base al traffico previsto. Tieni la chiave nel gestore dei segreti del Worker.
2. Dalla cartella `voce-online`, pubblica il Worker con `npx wrangler deploy`. Imposta `AZURE_SPEECH_KEY` con `npx wrangler secret put AZURE_SPEECH_KEY` e la regione della risorsa con `npx wrangler secret put AZURE_SPEECH_REGION`.
3. Nell’HTML del gioco, imposta il valore del meta tag `speech-endpoint` all’URL HTTPS del Worker seguito da `/sintesi`. Pubblica la pagina.
4. Avvia il gioco dalla pagina pubblica in Chrome e ascolta una domanda e le quattro risposte. Prova anche a bloccare la richiesta al Worker per verificare il passaggio a Riccardo.

Il gioco invia il testo da leggere al Worker e ad Azure. Le frasi possono includere il codice del concorrente. Usa codici privi di dati personali. Il Worker limita le dimensioni delle richieste e il traffico per indirizzo IP. Controlla il consumo anche dal pannello Azure, perché il limite del Worker è approssimativo.

Finché il meta tag resta vuoto, il gioco usa le voci disponibili nel browser e Riccardo.
