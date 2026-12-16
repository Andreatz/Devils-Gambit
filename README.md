# Devil's Gambit · Edizione italiana

Questa edizione del [gioco originale](https://github.com/mazsola739/wicked-plan) di R. Rika raccoglie 60 giochi di logica, memoria, strategia e bluff. È un progetto amatoriale indipendente ispirato a *The Devil’s Plan*. Non è affiliato a Netflix né ai produttori della serie.

La pagina si apre in italiano. Puoi scegliere **IT** o **EN** nella barra in alto. Il browser ricorda la preferenza. La ricerca riconosce i titoli italiani e quelli inglesi.

- [Guide alle 60 sfide](apps/web/src/locales/it/howto)
- [Stagione 1](docs/show/it/season-1.md) · [Stagione 2](docs/show/it/season-2.md) · [Stagione 3](docs/show/it/season-3.md)
- [Schede originali complete in inglese](docs/show)

## Avvio in locale

Installa [Bun](https://bun.sh) e [Rust](https://rustup.rs). Dalla cartella principale esegui

```sh
bun install --frozen-lockfile
bun run dev
```

Apri [localhost:5173](http://localhost:5173). Il comando avvia la pagina React e il server Rust. Il server gestisce regole, bot, timer e informazioni segrete tramite WebSocket.

Per usare la versione compilata esegui `bun run build` e poi `bun run server`. Apri [localhost:8787](http://localhost:8787).

## GitHub Pages

[Gioca dal browser](https://andreatz.github.io/Devils-Gambit/). Le regole Rust vengono eseguite in WebAssembly in un worker dedicato. Ogni scheda gestisce la propria partita, compresi i bot e i timer. Ricaricando la pagina si perde la partita corrente.

Il workflow `Test and deploy` pubblica solo `apps/web/dist` dopo i controlli su `main`. In **Settings → Pages** la sorgente è **GitHub Actions**. Per provare la stessa versione in locale esegui

```sh
rustup target add wasm32-unknown-unknown
bun run build:pages
python3 -m http.server 8080 --directory apps/web/dist
```

Apri [localhost:8080](http://localhost:8080).

## Verifiche

| Comando | Controllo |
| --- | --- |
| `bun scripts/check-italian.mjs` | Titoli, guide, schede, segnaposto e messaggi dinamici |
| `bun run test` | Regole, bot, vocabolario italiano della Torre di parole e server |
| `bun run typecheck` | Tipi TypeScript |
| `bunx biome ci .` | Formattazione e analisi statica |

## Crediti

Codice originale di [R. Rika](https://mazsola739.github.io/mazsola739/), importato da [mazsola739/wicked-plan](https://github.com/mazsola739/wicked-plan/tree/e62e585c3cdc9e5a9d3ef69191456c40b687b155) con [licenza MIT](LICENSE). Le guide italiane descrivono le regole dell’adattamento digitale. Le schede del programma riassumono i resoconti originali e possono contenere lacune.
