# francescodellaccio.github.io
Sito accademico bilingue di Francesco Dell’Accio, disponibile su [GitHub Pages](https://francescodellaccio.github.io/).

## Anteprima e modifiche

Aprire `index.html` in un browser con JavaScript attivo. Le pagine e le immagini funzionano anche senza server locale. Il PDF del curriculum e i collegamenti esterni richiedono Internet.

| File | Cosa modificare |
| --- | --- |
| `index.html` | Metadati, icona e caricamento delle risorse |
| `pages/*.html` | Frammenti delle sette sezioni, con testi inglesi e italiani |
| `css/site.css` | Stili e layout responsive |
| `js/site.js` | Navigazione, lingua, filtri, archivi e indirizzo del PDF |
| `images/` | Ritratto PNG, superficie e icona SVG |
| `data/publications.json` | Schede della pagina Pubblicazioni, in ordine di visualizzazione |
| `js/content.js` | File generato per il caricamento locale e online |

Dopo aver modificato i frammenti HTML o la bibliografia, eseguire `node build.cjs` dalla radice con Node.js e includere anche `js/content.js` nel commit. Il generatore usa solo moduli standard. Per CSS, immagini e logica basta ricaricare la pagina.

Mantenere gli attributi `data-en` e `data-it`, le due versioni degli archivi e gli identificatori usati nei collegamenti interni. Per aggiungere una pubblicazione duplicare una scheda JSON, assegnare un `id` univoco e aggiornare `search`, `year`, `topic` e `html`. I campi sono stringhe e il contenuto è HTML di fiducia. Conservare le entità HTML negli attributi e il segnaposto `<!-- bibliography -->` in `pages/publications.html`. Aggiornare separatamente eventuali estratti in home, rimandi di ricerca, archivi del CV e opzioni dei filtri.

## Controlli

Con Microsoft Edge e il pacchetto Node.js `playwright` disponibili, eseguire `node test.cjs`. Il test apre le sette sezioni a 1366 e 390 pixel, cambia lingua, verifica le immagini, i filtri bibliografici e gli archivi. Usa come esempi la ricerca “Bagley”, l’anno 2026 e la categoria `journal`. Per salvare le impronte dei testi visibili e delle schermate usare `node test.cjs risultati.json` e tenere il file fuori dal commit.

## GitHub Pages

La sorgente di pubblicazione è la radice del ramo `main` in **Settings → Pages → Deploy from a branch**. Il file `.nojekyll` permette di servire i file statici direttamente. Dopo il push verificare l’esito in **Actions** e aprire [Pubblicazioni](https://francescodellaccio.github.io/#/publications). Il commit `49119d4` conserva la versione originale in un unico file.
