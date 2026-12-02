# gcp-developer

Quiz per prepararsi alla certificazione Google Cloud Professional Cloud Developer. Vue 3 + Vite, pubblicato su GitHub Pages e installabile sul telefono come app (PWA).

## Funzionalità

- Dopo ogni risposta, giusta o sbagliata: **keyword** per riconoscere la domanda al volo, **perché è giusta**, **perché le altre no** e, se serve, un avviso quando la risposta ufficiale è discussa.
- Modalità: domande casuali, mai viste, da ripassare (sbagliate l'ultima volta). I progressi restano salvati nel browser.
- Domande a risposta multipla ("Choose two") con selezione e conferma.
- **Glossario** sempre accessibile (pulsante in basso a destra): servizi GCP per argomento, con una riga di ripasso e keyword, e ricerca. I contenuti sono in `src/data/glossary.json`.
- Dark mode automatica, funziona anche offline una volta aperta.

## Dati

| File | Contenuto |
|------|-----------|
| `domande.md` | Domande sorgente (dallo scraper) |
| `data/explanations.json` | Spiegazioni per id domanda: `keyword`, `why`, `trap`, opzionali `note` e `disputed` |
| `data/answer-overrides.json` | Risposte corrette per le domande in cui lo scraper non le ha catturate (testo esatto delle opzioni) |
| `data/reconstructed-options.json` | Opzioni riscritte a mano per le domande in cui erano immagini (in app con l'etichetta "Opzioni ricostruite") |

`node build.js` unisce tutto in `public/data/questions.json` (viene eseguito anche da `npm run build`). Le domande con opzioni illeggibili (immagini) vengono escluse in automatico.

## Sviluppo

```bash
npm install
npm run dev
```

## Installarla sul telefono

Apri il sito GitHub Pages dal telefono → menu Condividi (iOS) o ⋮ (Android) → **Aggiungi a schermata Home**.
