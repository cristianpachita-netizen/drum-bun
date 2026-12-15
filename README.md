# Drum bun · v0.6

Planificator inteligent de călătorii pentru toată lumea, disponibil în **toate cele 24 de limbi oficiale UE**, cu bugetare detaliată pentru grupuri și PDF elegant.

## Ce e nou în v0.6

👥 **Buget pentru grup** — câmpuri separate pentru **adulți** și **copii**. Modelul calculează corect: combustibil per vehicul, mâncare și activități per persoană cu copiii la ~60-70% / 50%, cazarea optimizată pentru numărul de camere necesare. Vezi și defalcarea pe persoană (per adult) când e relevantă.

🎨 **PDF redesign complet** — design elegant alb-clasic cu accente verzi discrete. Header cu logo, badge-uri rotunjite, carduri pentru statistici, narrative ca un quote stilizat, tabel buget cu rânduri alternative, comparație nivele side-by-side, fuel savings ca cards cu badge-uri colorate (GAS/EV/GAS+EV), program pe zile, fiecare oraș cu numerotare în cerc verde. Footer cu linia accent, brand, dată și paginare pe fiecare pagină.

🗣 **24 limbi UE COMPLETE** — în v0.5 doar 6 limbi aveau UI tradus, restul cădeau pe engleză. Acum **toate cele 24** au UI complet: bulgară, cehă, croată, daneză, engleză, estonă, finlandeză, franceză, germană, greacă, irlandeză, italiană, letonă, lituaniană, maghiară, malteză, neerlandeză, poloneză, portugheză, română, slovacă, slovenă, spaniolă, suedeză.

## Tot ce poate (păstrat din v0.5)

- 🌍 **Toată lumea** — alegi țara la plecare și la sosire (prețurile oficiale la combustibil și vinietele sunt doar pentru Europa), multi-valută automat
- 💰 **Bugetare detaliată** — total min/max, 5 categorii, comparație 3 niveluri
- ⛽ **Economii combustibil & încărcare** — benzinării și stații EV recomandate pe traseu
- 📍 **Adrese exacte sau obiective** (Stadion, Berlin Hauptbahnhof, Plaza Mayor)
- 🕒 **Adaptare automată la timp** — drum direct / excursie zi / o noapte / road trip
- 🗺 **Hartă Leaflet** cu pin-uri colorate și traseu
- ⊙ **Două moduri** — A→B sau "în jurul meu"

## Cerințe

- **Node.js 18+** ([nodejs.org](https://nodejs.org/))
- **API key Anthropic** ([console.anthropic.com](https://console.anthropic.com/))

## Instalare & pornire

```powershell
# Windows (PowerShell)
cd drumul-bun
npm install
$env:ANTHROPIC_API_KEY="sk-ant-xxxxx_cheia_ta"
npm start
```

```bash
# Mac/Linux
cd drumul-bun
npm install
ANTHROPIC_API_KEY=sk-ant-xxxxx_cheia_ta npm start
```

Apoi deschide browser-ul la **http://localhost:3000** (NU file:///...)

## Câmpurile noi

- **Adulți**: 1-10 (default 2)
- **Copii**: 0-10 (default 0)

Calculele se ajustează automat:
- *Combustibil* — fix per mașină, nu se înmulțește cu persoane
- *Mâncare* — total × persoane, copiii la ~60-70%
- *Cazare* — optimizat pentru grup (1-2 camere sau o cameră familială)
- *Activități/atracții* — per persoană, copiii adesea cu reduceri 50% sau gratis
- *Total* — pentru ÎNTREGUL grup; vezi și ≈ pe adult dacă sunt 2+ adulți

## Exemple de teste

- **Arad → Viena, 48 ore, 2 adulți + 2 copii, limba română** — road trip de familie cu cazare optimizată
- **Madrid → Barcelona, 12 ore, 1 adult, limba spaniolă** — excursie solo de o zi
- **Berlin → Praga, 36 ore, 2 adulți, limba germană** — cross-border cu prețuri locale
- **Lisboa → Porto, 24 ore, 2 adulți + 1 copil, limba portugheză** — overnight cu camera familie

## Cost API

Un plan complet costă ~$0.05-0.10 din creditul Anthropic. Creditul gratuit la înregistrare ($5) îți ajunge pentru câteva zeci de planuri.

## Structură fișiere

```
drumul-bun/
├── package.json
├── server.js              # backend Node.js + Express
├── README.md
└── public/
    ├── index.html         # React app + UI + PDF generator
    └── translations.js    # 24 limbi UE COMPLETE + mapare valute
```

## Limitări de știut

- Prețurile sunt informative — bazate pe estimări sezoniere, nu live
- Geocoding Nominatim are limită ~1 req/sec — primul plan poate dura 2-3s în plus
- PDF-ul folosește fontul Helvetica standard din jsPDF: suportă perfect română, germană, franceză, italiană, spaniolă, poloneză, cehă etc. (Latin extended). Pentru **greacă, bulgară (chirilică) și malteză cu diacritice exotice** unele caractere pot să apară ca pătrățele — limită cunoscută a jsPDF fără font embedded; conținutul HTML din browser e mereu OK.
- Pentru rute foarte lungi cross-continent (3000+ km), modelul poate fi optimist cu timpul de condus
