# Cashopolis Upgrade Comparator

All'avvio e dopo **Reset** il calcolatore parte con **Population, City Bonus e
Coin a 0** e **nessun edificio precompilato**. L'esempio è facoltativo e va
caricato manualmente.

Comparatore semplice: inserisci la **Population** base mostrata nel popup del
gioco (es. 40.047), il **City Bonus %** "from buildings" (es. 36.35) e gli
**Upgrade Coins** disponibili, poi aggiungi le varie opzioni di upgrade (POP
dell'edificio, boost prima/dopo, costo in coins — tutto letto in game). Il
comparatore prova **ogni combinazione** e ti dice l'opzione migliore, con tutti
i risultati finali: perfetto per capire se conviene fare subito 2 upgrade
piccoli o puntare a uno più grosso ma più costoso.

## La formula (identica a quella del popup, senza engagement)

```
Your POP = Population × (1 + City Bonus)
```

Il gioco calcola `Taxed = Population × (1 + City Bonus) × (1 + Engagement)`,
dove **Engagement è +25%** e viene applicato solo quando l'attività lo attiva.
Dato che **non è sempre disponibile**, questo calcolatore **non lo conta mai**:
tutti i risultati sono confrontabili anche con l'engagement spento.

## Le regole che il comparatore implementa

| Regola del gioco | Come è modellata |
| --- | --- |
| Unire 2 edifici identici | crea **1** edificio con **2,5× la POP di uno dei due** (es. 2×1000 → 2500 POP): le stat dei due uniti vengono sostituite in tutto da quelle del nuovo |
| Edifici identici | il boost vale **una volta sola** per ogni tipo+livello distinto |
| 3+ edifici uguali | dopo 1 merge restano **L2 + L1**: due gruppi distinti, quindi il boost si applica **due volte** (uno migliorato) |
| Esattamente 2 edifici | il boost vecchio viene **sostituito** da quello nuovo |
| Livello migliorato già posseduto | nessun nuovo boost, solo POP base (e il vecchio boost sparisce se consumi gli ultimi due) |
| Boost % prima/dopo dell'upgrade | nessuna formula certa: inserisci **un** campo e l'altro si suggerisce con **+50%** (es. 1% → 1.5%), sempre modificabile |
| POP finale | `(Population + Δbase) × (1 + City Bonus% + Δboost%)`, boost additivi |
| Engagement +25% | **escluso dai calcoli** — non è sempre attivo |

## Funzionalità

- Setup città: **Population** base dal popup, **City Bonus %** (edifici), budget in **Upgrade Coins**.
- Anteprima in stile gioco: `Population × (1 + City Bonus) = Your POP`.
- Opzioni di upgrade: POP del singolo edificio, pezzi identici posseduti, boost prima/dopo con **autofill +50%** bidirezionale e modificabile, flag "livello già posseduto", costo in coins.
- **Opzione migliore** entro il budget con POP finale, guadagno e coins spesi.
- Confronto diretto di gruppi di qualsiasi dimensione: **1 vs 2, 3 vs 1, 3 vs 2, 2 vs 2** e combinazioni più grandi, entro il budget, usando il numero di edifici posseduti per ogni boost. Scegliendo la stessa dimensione, vengono confrontati il gruppo migliore e il secondo migliore.
- Tabella con il **risultato finale di ogni opzione** presa da sola.
- Top 10 combinazioni e box "vale la pena risparmiare?" per il meglio fuori budget.
- Ricerca esaustiva fino a 18 opzioni (il vincitore è esatto).
- Salvataggio automatico nel browser (`localStorage`): i dati vengono ripristinati al rientro sullo **stesso browser e dispositivo**; non sono sincronizzati tra dispositivi.

## Sviluppo

```bash
npm install
npm run dev      # sviluppo
npm run build    # build di produzione in dist/
```

Il build produce un `dist/index.html` autonomo (tutto inline), perfetto per l'hosting statico.

## Deploy su Render

1. Metti il progetto su GitHub.
2. In Render scegli **New → Static Site** e collega il repository.
3. Compila i campi così:

   | Campo | Valore |
   | --- | --- |
   | Build command | `npm ci && npm run build` |
   | Publish path | `./dist` |
   | Environment | `Node 22` |

   Oppure usa direttamente il blueprint `render.yaml` presente nel repo: Render lo
   rileva automaticamente e crea il servizio già configurato.

4. Al primo deploy Render assegna un dominio `onrender.com`; puoi poi collegare
   un dominio tuo.

Non serve alcun backend: tutto gira nel browser e i dati restano sul tuo
dispositivo.
