# francescodellaccio.github.io
Sito accademico bilingue di Francesco Dell’Accio, disponibile su [GitHub Pages](https://francescodellaccio.github.io/).

## Anteprima e modifiche

Aprire `index.html` in un browser. Le sette pagine contengono già il testo inglese, i link e le immagini. JavaScript gestisce la lingua italiana, i filtri, la navigazione dagli indirizzi precedenti e le funzioni interattive. Il PDF del curriculum e i collegamenti esterni richiedono Internet.

| File | Cosa modificare |
| --- | --- |
| `data/sections.json` | Titolo inglese, titolo italiano e descrizione di ciascuna sezione |
| `build.cjs` | Modello HTML, URL di base, dati Person, Open Graph e generazione della sitemap |
| `pages/*.html` | Frammenti delle sette sezioni, con testi inglesi e italiani |
| `css/site.css` | Stili e layout responsive |
| `js/site.js` | Navigazione, lingua, filtri e archivi |
| `images/` | Ritratto PNG, superficie e icona SVG |
| `data/publications.json` | Schede della pagina Pubblicazioni, in ordine di visualizzazione |

Dopo ogni modifica ai sorgenti HTML, ai dati o al generatore, eseguire `node build.cjs` e includere nel commit le modifiche ai sette file HTML nella radice, a `robots.txt` e a `sitemap.xml`. Questi file vengono sovrascritti a ogni generazione. Il generatore usa solo moduli standard di Node.js. Per CSS, immagini e logica basta ricaricare la pagina.

La home usa come URL canonico la radice del dominio. Ogni altra sezione ha un file HTML autonomo. I vecchi link come `#/publications/A78` aprono `publications.html#A78`. Gli attributi `data-route` nei frammenti generano i link HTML. Il campo `sameAs` del profilo Schema.org deriva dai link Google Scholar, ORCID e IRIS della home.

Mantenere gli attributi `data-en` e `data-it`, le due versioni degli archivi e gli identificatori usati nei collegamenti interni. Per aggiungere una pubblicazione duplicare una scheda JSON, assegnare un `id` univoco e aggiornare `search`, `year`, `topic` e `html`. I campi sono stringhe e il contenuto è HTML di fiducia. Conservare le entità HTML negli attributi e il segnaposto `<!-- bibliography -->` in `pages/publications.html`. Aggiornare separatamente eventuali estratti in home, rimandi di ricerca, archivi del CV e opzioni dei filtri.

## Controlli

Eseguire `node seo-test.cjs` per controllare i contenuti senza JavaScript, i metadati, la navigazione mobile e un vecchio collegamento a una citazione. Per controllare la versione pubblicata eseguire `node seo-test.cjs https://francescodellaccio.github.io/`.

Con Microsoft Edge e il pacchetto Node.js `playwright` disponibili, eseguire `node test.cjs`. Il test apre le sette sezioni a 1366 e 390 pixel, cambia lingua, verifica le immagini, i filtri bibliografici e gli archivi. Usa come esempi la ricerca “Bagley”, l’anno 2026 e la categoria `journal`. Per salvare le impronte dei testi visibili e delle schermate usare `node test.cjs risultati.json` e tenere il file fuori dal commit.

## GitHub Pages

La sorgente di pubblicazione è la radice del ramo `main` in **Settings → Pages → Deploy from a branch**. Il file `.nojekyll` permette di servire i file statici direttamente. Dopo il push verificare l’esito in **Actions** e aprire [Pubblicazioni](https://francescodellaccio.github.io/publications.html). Il commit `49119d4` conserva la versione originale in un unico file.
