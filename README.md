# DevPad

Editor in stile VS Code per iPad: siti HTML/CSS/JS con anteprima live e Python/JES per le immagini, tutto nel browser, senza account e senza script esterni.

**▶ [Apri la demo](https://lxrelove.github.io/DevPad/)** · [Roadmap](https://github.com/users/lxrelove/projects/1) · [Release](https://github.com/lxrelove/DevPad/releases)

![Anteprima di DevPad: editor con tab e anteprima live](docs/preview.svg)

## Che cos'è

DevPad è una sola pagina web (`index.html`) con due modi di lavoro:

- **Siti**: scrivi HTML, CSS e JavaScript e vedi subito il risultato in una finta barra `localhost`, come in un editor vero.
- **Python/JES**: esercizi sulle immagini in stile JES (`makePicture`, `getPixels`, `show`, `pickAFile`…), con immagine di partenza, prima/dopo e console.

## Come funziona

- **Workspace**: più progetti sullo stesso dispositivo. Ogni progetto si crea da template **sito**, **Python** o **vuoto** e si può rinominare, duplicare ed eliminare.
- **Explorer**: cartelle e percorsi veri (es. `css/style.css`, `js/app.js`), breadcrumb del file aperto e tab separate dai file: chiudere una tab non elimina il file. Per spostare un file, rinominalo scrivendo il nuovo percorso.
- **Sito live**: l'anteprima segue i collegamenti relativi nelle cartelle (`css/…`, `js/…`, `../…`) e i link tra pagine HTML del progetto.
- **Salvataggio**: tutto resta nel browser (localStorage), senza server. Esporta/importa **ZIP** con le cartelle, oppure file **`.devpad` v2** di progetto o dell'intero workspace; l'import accetta anche i vecchi `.devpad` v1/v3.
- Su iPad: **Condividi → Aggiungi alla schermata Home** per aprirla a tutto schermo, come una app.


## Struttura

- `index.html` — interfaccia
- `css/app.css` — stile
- `js/core.js` — editor, Python/JES e anteprima sito
- `js/workspace.js` — progetti, cartelle ed Explorer
- `js/zip.js` — import/export ZIP e `.devpad`
- `js/boot.js` — avvio e compatibilità
