# DevPad

> **DevPad alpha v0.2.0** — editor serio: tab multipli, salvataggio vero, cerca e sostituisci. La prima funzione resta JES: esercizi Python sulle immagini, nel browser.

**DevPad** is a VS Code-style editor for iPad. v0.2 alpha adds a real multi-tab editor — unsaved-change dot, rename / duplicate / close with confirmation, find & replace, line/column/save status bar, keyboard shortcuts, single `.py` saving and reopenable `.devpad` projects — while keeping Python/JES image exercises with live preview and **zero external scripts**. Live demo: https://lxrelove.github.io/devpad/

![DevPad v0.2 preview: tab multipli, pallino non salvato, barra di stato e anteprima JES](docs/preview.svg)

## Perché esiste

Su iPad manca un ambiente semplice per gli esercizi universitari con JES: scrivere Python, caricare una foto, modificare i pixel e vedere subito il risultato, senza PC.

L'idea è semplice:

- **Fuori:** interfaccia tipo VS Code, con file a sinistra, editor al centro, output sotto e anteprima a destra.
- **Dentro:** funzioni JES per le immagini, riscritte per il browser.
- **Nessuna installazione:** è una pagina web, apribile da Safari e aggiungibile alla Home dell'iPad.

## Cosa fa la v0.2 alpha

### Editor

- **Tab multipli:** apri più file insieme e passa dall'uno all'altro. All'avvio trovi già `bianco_e_nero.py` e `negativo.py` aperti.
- **Esempi JES pronti** nella barra laterale: bianco e nero, negativo, solo rosso, luminosità. Un clic e si aprono in una scheda.
- **File nuovi** con **＋ Nuovo** (o il `＋` accanto alle schede): nasce un `senza-titolo-N.py` con lo scheletro JES già scritto.
- **Pallino non salvato:** il `●` arancione sulla scheda e in Esplora segnala le modifiche non ancora salvate. Compare anche nella barra di stato e nel titolo della pagina.
- **Rinomina, Duplica, Chiudi scheda** dai pulsanti sopra l'editor (rinomina anche con doppio clic sulla scheda). Chiudere un file non salvato chiede conferma.
- **Numeri di riga**, indentazione automatica dopo i due punti, `Tab` / `Shift+Tab` per indentare.
- **Cerca e sostituisci** nel file attivo, con conteggio delle occorrenze e opzione maiuscole/minuscole.
- **Barra di stato** in basso: riga e colonna del cursore, stato di salvataggio del file attivo (con l'ora dell'ultimo salvataggio) e ora dell'ultima bozza nel browser.
- **Bozza automatica:** il lavoro resta nel browser (localStorage) e lo ritrovi riaprendo la pagina. **Ripristina esempi** in Esplora per ripartire da zero.

### Salvataggio

- **Salva .py:** scarica il singolo file attivo con il suo nome. Il pallino sparisce.
- **Salva progetto:** scarica un file `.devpad` con tutti i file aperti e la scheda attiva. Tutti i pallini spariscono.
- **Apri…:** riapre un progetto `.devpad` (ripristina schede e scheda attiva) oppure un singolo file `.py` in una nuova scheda. Se hai modifiche non salvate, chiede conferma prima di sostituire le schede.

Il formato `.devpad` è JSON semplice e leggibile:

```json
{
  "app": "DevPad",
  "version": 2,
  "active": "bianco_e_nero.py",
  "files": [
    { "name": "bianco_e_nero.py", "content": "pic = makePicture(pickAFile())\n..." }
  ]
}
```

### Python / JES e foto

- **Run** esegue la scheda attiva e aggiorna l'anteprima. Riparte sempre dalla foto originale, così puoi riprovare senza ricaricarla.
- Foto demo inclusa, oppure **Carica foto** con una tua immagine (quelle grandi vengono ridotte per restare veloci su iPad). **Scarica risultato** salva il PNG modificato.
- Errori con **numero di riga**: la riga incriminata viene selezionata nell'editor.
- **Zero script esterni:** il motore Python/JES è incluso nella pagina, così non resta bloccato in caricamento e non dipende da CDN.

### Scorciatoie

| Tasti | Azione |
| --- | --- |
| `Ctrl/Cmd + S` | Salva il file attivo come `.py` |
| `Ctrl/Cmd + Shift + S` | Salva il progetto `.devpad` |
| `Ctrl/Cmd + O` | Apri un `.py` o un progetto `.devpad` |
| `Alt + N` | Nuovo file |
| `Alt + W` | Chiudi la scheda attiva (con conferma se non salvata) |
| `Ctrl/Cmd + F` | Cerca nel file |
| `Ctrl/Cmd + H` | Cerca e sostituisci |
| `Ctrl/Cmd + Invio` | Run |
| `Tab` / `Shift+Tab` | Indenta / riduci indentazione |
| `Esc` | Chiudi cerca o la finestra delle scorciatoie |

Su iPad alcune combinazioni possono essere intercettate dal browser: i pulsanti in alto fanno le stesse cose. Il pulsante **⌨** mostra l'elenco dentro l'app.

## Funzioni JES disponibili

```python
pickAFile()
makePicture()
makeEmptyPicture(larghezza, altezza)
getPixels(pic)          getPixel(pic, x, y)
getRed(pixel)           getGreen(pixel)          getBlue(pixel)
setRed(pixel, v)        setGreen(pixel, v)       setBlue(pixel, v)
getWidth(pic)           getHeight(pic)
getX(pixel)             getY(pixel)
show(pic)
```

## Esempio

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
2. Premi **Run**: l'immagine demo diventa in bianco e nero e sotto compare l'output.
3. Apri la scheda `negativo.py` (o un altro esempio in Esplora) e premi di nuovo **Run**.
4. Modifica il codice: compare il pallino arancione. Premi **Salva .py** e il pallino sparisce.
5. Premi **Salva progetto**, poi ricarica la pagina o chiudi le schede e riapri il file `.devpad` con **Apri…**: ritrovi tutto com'era.
6. Premi **Carica foto**, scegli una tua immagine, premi **Run**, poi **Scarica risultato** per il PNG.

Su iPad: apri la demo in Safari, tocca **Condividi → Aggiungi alla schermata Home**. Si aprirà a tutto schermo, come una app.

## Come funziona dentro

Tutto sta in un solo file, `index.html`, senza script, font o librerie esterne:

- **Interfaccia:** HTML e CSS, layout tipo VS Code scuro, responsive per iPad e desktop (su schermi stretti Esplora si apre con ☰ e l'anteprima va sotto).
- **Editor:** stato dei file in memoria (`nome`, `contenuto`, `contenuto salvato`): il pallino è la differenza tra gli ultimi due. Bozza in `localStorage`, salvataggi come download di file `.py` / `.devpad`.
- **Immagine:** la foto viene disegnata su un `canvas`; i pixel sono letti come dati RGBA.
- **Motore Python/JES:** un piccolo interprete incluso nella pagina esegue il sottoinsieme Python usato negli esercizi JES: assegnazioni, `for`, `while`, `if/elif/else`, funzioni `def`, espressioni, `print()` e funzioni JES.
- **Anteprima:** `show(pic)` riscrive i pixel modificati sul canvas, così vedi subito l'effetto.

Perché un interprete piccolo invece di Python completo nel browser? Perché le versioni pesanti restano bloccate in caricamento su iPad, e qui conta **premere Run e vedere il risultato subito**. Python più completo arriverà se servirà davvero.

## Limiti onesti dell'alpha

- Python è un sottoinsieme: niente classi, librerie esterne o `import` veri per ora (le righe `import` vengono ignorate senza errore).
- Solo immagini JES: suoni non ancora.
- Il salvataggio scarica file: il browser non può scrivere direttamente nelle cartelle dell'iPad. La bozza automatica resta solo in questo browser.
- Temi e colorazione della sintassi non ci sono ancora.
- HTML/CSS/JavaScript con anteprima live sono il prossimo passo, non ancora presenti.
- Git, C++ ed estensioni VS Code non ci sono.
- Offline totale su iPad da costruire e testare.

## Roadmap

1. ~~Alpha immagini~~ — Python/JES, foto, Run, anteprima. ✅ v0.1
2. ~~Editor serio~~ — tab multipli, pallino non salvato, rinomina/duplica/chiudi, cerca e sostituisci, barra di stato, scorciatoie, salvataggio `.py` e progetto `.devpad`. ✅ v0.2
3. **Siti HTML/CSS/JavaScript** — editor a sinistra, anteprima live a destra tipo server locale simulato.
4. **Progetti più grandi** — import/export ZIP, più esempi pronti, temi.
5. **Espansioni** — suoni JES, altri linguaggi uno alla volta, offline affidabile.

## Struttura

```text
devpad/
├── index.html        # tutta l'app alpha in un file (zero script esterni)
├── README.md         # questa guida
└── docs/
    └── preview.svg   # anteprima dell'interfaccia v0.2
```
