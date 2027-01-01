# Le mie finanze

App personale per entrate, spese, conti, rate e investimenti. Si installa sul telefono, funziona offline e sincronizza i dati tra dispositivi con Firebase.

Nel repository c'è solo il codice: i dati stanno nel database Firebase e li può leggere solo l'account indicato in `firestore.rules`.

- `config.js`: valori del progetto Firebase (non sono segreti). Se è vuoto, l'app salva i dati solo nel browser.
- `firestore.rules`: regole da incollare in Firebase, con la propria email.
- `index.html`: interfaccia e calcoli. `archivio.js`: accesso e salvataggio. `sw.js`: uso offline.
- `titoli.json`: codici degli ETF di cui scaricare il prezzo (pubblici; le quote possedute stanno solo nel database). `.github/`: job che pubblica i prezzi sul ramo `prezzi`.
- `lib/`: Firebase JS SDK (licenza Apache 2.0). `font/`: Red Hat Display e Text (licenza SIL OFL 1.1).

Quando cambi un file, aumenta il numero di versione in `sw.js`.
