# DevPad

Editor in stile VS Code per iPad: siti HTML/CSS/JS con anteprima live e Python/JES per le immagini, tutto nel browser, senza account e senza script esterni.

**▶ [Apri la demo](https://lxrelove.github.io/DevPad/)** · [Roadmap](https://github.com/users/lxrelove/projects/1) · [Release](https://github.com/lxrelove/DevPad/releases)

![Anteprima di DevPad: editor con tab e anteprima live](docs/preview.svg)

## Che cos'è

DevPad è una sola pagina web (`index.html`) con due modi di lavoro:

- **Siti**: scrivi HTML, CSS e JavaScript e vedi subito il risultato in una finta barra `localhost`, come in un editor vero.
- **Python/JES**: esercizi sulle immagini in stile JES (`makePicture`, `getPixels`, `show`, `pickAFile`…), con immagine di partenza, prima/dopo e console.

## Come funziona

- **Workspace (v0.4 alpha)**: più progetti sullo stesso dispositivo. Ogni progetto si crea da template **sito**, **Python** o **vuoto** e si può rinominare, duplicare ed eliminare.
- **Explorer**: cartelle e percorsi veri (es. `css/style.css`, `js/app.js`), breadcrumb del file aperto e tab separate dai file: chiudere una tab non elimina il file. Per spostare un file, rinominalo scrivendo il nuovo percorso.
- **Sito live**: l'anteprima segue i collegamenti relativi nelle cartelle (`css/…`, `js/…`, `../…`) e i link tra pagine HTML del progetto.
- **Salvataggio**: tutto resta nel browser (localStorage), senza server. Esporta/importa **ZIP** con le cartelle, oppure file **`.devpad` v2** di progetto o dell'intero workspace; l'import accetta anche i vecchi `.devpad` v1/v3.
- Su iPad: **Condividi → Aggiungi alla schermata Home** per aprirla a tutto schermo, come una app.

## Versioni

| Versione | Novità |
| --- | --- |
| **v0.4.0-alpha** | Fondamenta workspace: più progetti con template, Explorer con cartelle/percorsi/breadcrumb, tab separate, sposta rinominando il percorso, import/export ZIP, `.devpad` v2 compatibile con v1 |
| v0.3 | Siti live con finta barra localhost e console del sito |
| v0.2 | Tab, salvataggio automatico e file `.devpad` |
| v0.1 | Python/JES: immagini, esempi ed esercizi |

Dettagli e download nelle [release](https://github.com/lxrelove/DevPad/releases). Le prossime tappe sono nella [roadmap](https://github.com/users/lxrelove/projects/1).
