# DevPad

> **DevPad alpha v0.1.0** — primo prototipo pubblico. Funziona, ma è l'inizio: costruito piano piano, un pezzo alla volta.

**DevPad** is being built as a real VS Code-style editor for iPad. Its first feature is **JES**: Python image exercises in the browser. Live demo: https://lxrelove.github.io/devpad/

![DevPad preview](docs/preview.svg)

## Perché esiste

Su iPad manca un ambiente semplice per gli esercizi universitari con JES: scrivere Python, caricare una foto, modificare i pixel e vedere subito il risultato, senza PC.

L'idea è semplice:

- **Fuori:** interfaccia tipo VS Code, con file a sinistra, editor al centro, output sotto e anteprima a destra.
- **Dentro:** funzioni JES per le immagini, riscritte per il browser.
- **Nessuna installazione:** è una pagina web, apribile da Safari e aggiungibile alla Home dell'iPad.

## Cosa fa questa alpha

- Editor Python con esempio pronto in bianco e nero.
- Foto demo inclusa, oppure caricamento di una tua foto.
- Pulsante **Run** che esegue il codice e aggiorna l'anteprima immagine.
- Download del risultato come PNG.
- Zero script esterni: motore Python/JES incluso nella pagina, così non resta bloccato in caricamento.

### Funzioni JES disponibili

```python
pickAFile()
makePicture()
getPixels(pic)
getRed(pixel)    getGreen(pixel)    getBlue(pixel)
setRed(pixel, v) setGreen(pixel, v) setBlue(pixel, v)
getWidth(pic)    getHeight(pic)
show(pic)
```

### Esempio

```python
pic = makePicture(pickAFile())

for pixel in getPixels(pic):
    media = (getRed(pixel) + getGreen(pixel) + getBlue(pixel)) // 3
    setRed(pixel, media)
    setGreen(pixel, media)
    setBlue(pixel, media)

show(pic)
print("Fatto: immagine in bianco e nero")
```

## Come provarlo

1. Apri la [demo GitHub Pages](https://lxrelove.github.io/devpad/), oppure apri `index.html` nel browser.
2. Premi **Run**.
3. L'immagine demo diventa in bianco e nero e sotto compare l'output.
4. Premi **Carica foto**, scegli una tua immagine e premi di nuovo **Run**.
5. Premi **Scarica risultato** per salvare il PNG modificato.

Su iPad: apri la demo in Safari, tocca **Condividi → Aggiungi alla schermata Home**. Si aprirà a tutto schermo, come una app.

## Come funziona dentro

Tutto sta in un solo file, `index.html`:

- **Interfaccia:** HTML e CSS, layout tipo VS Code scuro, responsive per iPad e desktop.
- **Immagine:** la foto viene disegnata su un `canvas`; i pixel sono letti come dati RGBA.
- **Motore Python/JES:** un piccolo interprete incluso nella pagina esegue il sottoinsieme Python usato negli esercizi JES immagini: assegnazioni, cicli `for`, condizioni `if/else`, espressioni, `print()` e funzioni JES.
- **Anteprima:** `show(pic)` riscrive i pixel modificati sul canvas, così vedi subito l'effetto.

Perché un interprete piccolo invece di Python completo nel browser? Perché le versioni pesanti restavano bloccate in caricamento. Questa alpha privilegia una cosa: **premere Run e vedere il risultato subito**. Python più completo arriverà se servirà davvero.

## Limiti onesti dell'alpha

- Python è un sottoinsieme: niente import, classi o librerie esterne per ora.
- Solo immagini JES: suoni non ancora.
- Editor semplice: niente ancora tab multipli, temi o salvataggio progetti.
- HTML/CSS/JavaScript con anteprima live sono il prossimo passo, non ancora presenti.
- Git, C++ ed estensioni VS Code non ci sono.
- Offline totale su iPad da costruire e testare.

## Roadmap

1. **Alpha immagini** — questa versione: Python/JES, foto, Run, anteprima.
2. **Editor serio** — tab, temi, salvataggio locale, errori più chiari per studenti.
3. **Siti HTML/CSS/JavaScript** — editor a sinistra, anteprima live a destra tipo server locale simulato.
4. **Progetti** — più file, import/export ZIP, esempi pronti.
5. **Espansioni** — suoni JES, altri linguaggi uno alla volta, offline affidabile.

## Struttura

```text
devpad/
├── index.html        # tutta l'app alpha in un file
├── README.md         # questa guida
└── docs/
    └── preview.svg   # anteprima interfaccia
```
