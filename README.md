# DevPad

> Editor in stile VS Code per iPad: siti HTML/CSS/JS con anteprima live e Python/JES per le immagini, tutto nel browser.

![Anteprima di DevPad: editor con i tab del sito e anteprima live](docs/preview.svg)

**▶ [Apri la demo](https://lxrelove.github.io/devpad/)** — funziona in Safari su iPad e nei browser desktop. Su iPad: **Condividi → Aggiungi alla schermata Home** per aprirla a tutto schermo, come una app.

## Che cos’è

DevPad è un editor di codice che vive in una sola pagina web, senza account e senza server. Ha due modi di lavoro:

- **Siti web** — tre tab collegati (`index.html`, `style.css`, `script.js`) e un’anteprima che si aggiorna mentre scrivi.
- **Python/JES** — esercizi sulle immagini: scrivi il codice, premi **Run** e vedi subito la foto trasformata.

Il lavoro resta nel browser (bozza automatica) e si salva scaricando file. **Zero script, font e librerie esterne:** tutto è incluso nella pagina.

## Come funziona

### Siti HTML/CSS/JS

1. Apri **Apri sito HTML/CSS/JS** in Esplora: trovi i tre tab già collegati tra loro.
2. Modifica uno dei tre file: l’anteprima su **localhost simulato** si aggiorna mentre scrivi, unendo HTML, CSS e JS.
3. Con **Pausa**, **Ricarica** ed **Espandi** controlli l’anteprima; le larghezze **Intera**, **Tablet 768** e **Telefono 390** mostrano come si adatta il sito. La **console del sito** sotto l’anteprima mostra `console.log` ed errori JavaScript.
4. **Scarica sito** salva tutto in un unico file HTML; **Salva file** scarica il singolo tab (`.html`, `.css` o `.js`).

L’editor evidenzia la sintassi, chiude da solo tag e parentesi e conosce gli snippet: `!` + Tab crea la pagina HTML base collegata a `style.css` e `script.js`; un tag o uno snippet + Tab lo espande (per esempio `div`, `flex`, `log`).

### Python/JES

1. Apri un esempio JES in Esplora, oppure **Carica foto** per usare una tua immagine.
2. Premi **Run**: l’interprete incluso esegue il sottoinsieme Python degli esercizi JES (`pickAFile`, `makePicture`, `getPixels`, `getRed`/`setRed`, `show`, `print` e simili) e aggiorna immagine e output. Riparte sempre dalla foto originale.
3. **Salva .py** scarica il file attivo; **Salva progetto** scarica un `.devpad` con tutti i tab aperti, che **Apri…** sa riaprire.

In entrambi i modi: tab multipli con pallino arancione per le modifiche non salvate, rinomina/duplica/chiudi, cerca e sostituisci, barra di stato e scorciatoie da tastiera (il pulsante ⌨ le elenca dentro l’app).

## Limiti

- Python è il sottoinsieme JES per le immagini: niente classi, librerie o `import` veri; i suoni non ci sono.
- Il localhost è simulato nel browser: nessun server vero, e dall’anteprima i link esterni e l’invio dei form non partono.
- Il salvataggio scarica file: il browser non scrive direttamente nelle cartelle. La bozza automatica resta solo in questo browser.

## Struttura

```text
devpad/
├── index.html      # tutta l’app in un file (zero script esterni)
├── README.md       # questa pagina
└── docs/
    └── preview.svg # anteprima dell’interfaccia
```

Versioni e novità stanno nella [pagina delle release](https://github.com/lxrelove/devpad/releases).
