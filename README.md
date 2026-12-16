# Wicked Plan · Edizione italiana

Questa edizione di [Wicked Plan](https://github.com/mazsola739/wicked-plan) di R. Rika raccoglie 60 giochi di logica, memoria, strategia e bluff. È un progetto amatoriale indipendente ispirato a *The Devil’s Plan*. Non è affiliato a Netflix né ai produttori della serie.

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

**GitHub Pages** può mostrare il catalogo, le regole e le schermate iniziali. Per fare mosse e giocare una partita completa serve il server Rust. La pubblicazione statica richiede l’attivazione di Pages con GitHub Actions e l’avvio manuale del flusso di lavoro.

## Verifiche

| Comando | Controllo |
| --- | --- |
| `bun scripts/check-italian.mjs` | Titoli, guide, schede, segnaposto e messaggi dinamici |
| `bun run test` | Regole, bot, vocabolario italiano della Torre di parole e server |
| `bun run typecheck` | Tipi TypeScript |
| `bunx biome ci .` | Formattazione e analisi statica |

## Crediti

Codice originale di [R. Rika](https://mazsola739.github.io/mazsola739/), importato da [mazsola739/wicked-plan](https://github.com/mazsola739/wicked-plan/tree/e62e585c3cdc9e5a9d3ef69191456c40b687b155) con [licenza MIT](LICENSE). Le guide italiane descrivono le regole dell’adattamento digitale. Le schede del programma riassumono i resoconti originali e possono contenere lacune.
