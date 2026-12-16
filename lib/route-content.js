// Paginile publice de trasee cu mașina (/ro/trasee/…): doar textul scris de noi.
// Distanțele vin din route-pages-data.json (OSRM), iar carburantul și vinietele din sursele aplicației, la zi.
// stops: câte unul pentru fiecare punct din `points`, în aceeași ordine. nights/tripDays: exemplul de călătorie.
module.exports = [
  {
    slug: 'bucuresti-viena', from: 'București', fc: 'RO', to: 'Viena', tc: 'AT', nights: 4, tripDays: 7,
    title: 'București – Viena cu mașina: km, viniete, cost și opriri',
    intro: 'Cel mai comod drum de la București la Viena trece prin Sibiu, Arad și Budapesta. E prea lung pentru o singură zi: împarte-l în două, cu noaptea la Arad sau la Budapesta.',
    road: 'București – Pitești – Sibiu – Deva – Arad – Nădlac – Szeged – Budapesta – Győr – Hegyeshalom – Viena',
    stops: [
      ['București', 'Pleacă devreme, înainte de ora 7, ca să ieși din oraș fără aglomerație.'],
      ['Sibiu', 'Piața Mare, Piața Mică și Podul Minciunilor, toate la câțiva pași. Bun pentru prânz.'],
      ['Arad', 'Ultimul oraș mare înainte de graniță, potrivit pentru noapte. Palatul Administrativ și faleza Mureșului.'],
      ['Budapesta', 'Bastionul Pescarilor, Parlamentul și băile termale. Merită cel puțin o jumătate de zi, dacă nu o noapte.'],
      ['Viena', 'Palatul Schönbrunn, Domul Sf. Ștefan, Hofburg și Naschmarkt. Trei sau patru nopți ajung pentru prima vizită.']
    ],
    days: [
      ['Ziua 1: București – Arad', 'Condus până la Sibiu, prânz și plimbare în centrul vechi, apoi autostrada A1 spre Arad. Cină și noapte la Arad.'],
      ['Ziua 2: Arad – Viena', 'Plecare dimineața, prânz la Budapesta, sosire la Viena spre seară.'],
      ['Zilele 3–5: Viena', 'Schönbrunn, centrul istoric, muzee și o seară la Prater sau într-un local tradițional din Grinzing.'],
      ['Zilele 6–7: întoarcerea', 'Același drum, cu noaptea la Budapesta, ca să vezi orașul și seara.']
    ],
    tips: [
      'În Austria, iarna, anvelopele de iarnă sunt obligatorii când drumul e cu zăpadă sau gheață (1 noiembrie – 15 aprilie).',
      'În Viena, parcarea pe stradă e cu plată și limitată ca timp în toate sectoarele. Lasă mașina la hotel sau într-o parcare P+R și folosește metroul.',
      'Vinieta austriacă digitală cumpărată online trebuie să aibă ziua de început aleasă corect. Verifică data înainte să plătești.'
    ],
    faq: [['Se poate face București – Viena într-o singură zi?', 'Se poate, dar nu e recomandat: numai condusul durează peste 12 ore, fără pauze și trafic. Două zile, cu o noapte pe drum, sunt mult mai sigure.'],
      ['Unde e cel mai bine să dormi pe drum?', 'La Arad, dacă vrei să împarți egal condusul, sau la Budapesta, dacă vrei să vizitezi ceva seara.']]
  },
  {
    slug: 'bucuresti-salonic', from: 'București', fc: 'RO', to: 'Salonic', tc: 'GR', nights: 5, tripDays: 7,
    title: 'București – Salonic cu mașina: km, viniete, cost și opriri',
    intro: 'Drumul spre Salonic și plajele din Halkidiki trece prin Giurgiu, Ruse și Sofia. Se poate face într-o zi lungă, dar o oprire la Veliko Tărnovo sau la Sofia îl face mult mai plăcut.',
    road: 'București – Giurgiu – Ruse – Veliko Tărnovo – Sofia – Kulata / Promachonas – Serres – Salonic',
    stops: [
      ['București', 'Pleacă foarte devreme vara: la podul Giurgiu–Ruse se face coadă în weekend.'],
      ['Veliko Tărnovo', 'Fosta capitală medievală a Bulgariei, cu cetatea Țareveț pe deal. Oprire de 2 ore.'],
      ['Sofia', 'Catedrala Aleksandr Nevski și bulevardul Vitosha. Bună pentru noapte, dacă împarți drumul în două.'],
      ['Salonic', 'Turnul Alb, faleza, piața Aristotel și taverne în Ladadika. De aici, plajele din Kassandra sunt la aproximativ o oră și jumătate.']
    ],
    days: [
      ['Ziua 1: București – Salonic', 'Plecare la 5–6 dimineața, pauză la Veliko Tărnovo, prânz la Sofia, sosire seara. Cu copii mici, dormi la Sofia.'],
      ['Zilele 2–5: Salonic și Halkidiki', 'O zi în oraș, apoi plajă în Kassandra sau Sithonia. O zi pentru Vergina sau poalele Olimpului, la Litochoro.'],
      ['Ziua 6: Salonic – Sofia', 'Drum scurt după-amiaza și noapte la Sofia.'],
      ['Ziua 7: Sofia – București', 'Cu oprire la Veliko Tărnovo, dacă n-ai văzut cetatea la dus.']
    ],
    tips: [
      'Din 1 octombrie 2026, România nu mai ia taxă de pod la Giurgiu. La întoarcere, partea bulgară taxează în continuare trecerea Ruse – Giurgiu, câțiva euro.',
      'În Grecia nu există vinietă: plătești la barieră pe autostradă. Ține la îndemână câțiva euro sau un card.',
      'În Bulgaria, vinieta e obligatorie și pe multe drumuri naționale, nu doar pe autostradă. Cumpăr-o înainte de graniță.'
    ],
    faq: [['Cât se face București – Salonic cu mașina?', 'Puțin peste 9 ore de condus, fără pauze și fără coada de la pod. Vara socotește 11–12 ore cu opriri.'],
      ['Mai sunt controale la granițe?', 'România, Bulgaria și Grecia sunt în spațiul Schengen, inclusiv pe uscat, din 1 ianuarie 2025. Pot apărea verificări prin sondaj, deci ia cu tine cartea de identitate sau pașaportul, și pentru copii.']]
  },
  {
    slug: 'cluj-budapesta', from: 'Cluj-Napoca', fc: 'RO', to: 'Budapesta', tc: 'HU', nights: 2, tripDays: 3,
    title: 'Cluj – Budapesta cu mașina: km, vinietă, cost și opriri',
    intro: 'Un weekend prelungit foarte ușor de făcut: o jumătate de zi de condus, cu opriri la Oradea și Debrețin, și două nopți la Budapesta.',
    road: 'Cluj-Napoca – Oradea – Debrețin – autostrada M35 / M3 – Budapesta',
    stops: [
      ['Cluj-Napoca', 'Dacă pleci vineri după prânz, ajungi la Budapesta seara.'],
      ['Oradea', 'Palate Art Nouveau restaurate, Pasajul Vulturul Negru și cetatea. Oprire bună pentru cafea sau prânz.'],
      ['Debrețin', 'Marea Biserică Reformată și zona pietonală. Cu copii, vara, parcul Nagyerdő și băile termale.'],
      ['Budapesta', 'Castelul Buda, Parlamentul, Bazilica Sf. Ștefan, băile Széchenyi și o croazieră seara pe Dunăre.']
    ],
    days: [
      ['Ziua 1: Cluj – Budapesta', 'Oprire la Oradea pentru plimbare și prânz, sosire după-amiaza. Seara, Dunărea luminată.'],
      ['Ziua 2: Budapesta', 'Dimineața Castelul Buda și Bastionul Pescarilor, după-amiaza băile Széchenyi, seara cartierul evreiesc.'],
      ['Ziua 3: întoarcerea', 'Piața Mare acoperită dimineața, apoi drumul spre casă, cu pauză la Debrețin.']
    ],
    tips: [
      'Vinieta maghiară (e-matrica) se leagă de numărul mașinii. Cumpăr-o doar de pe site-ul oficial sau din benzinării, altfel plătești comision.',
      'În centrul Budapestei parcarea e scumpă. Alege cazare cu parcare sau lasă mașina la o parcare P+R de lângă metrou.',
      'Ungaria e cu o oră în urmă față de România: la dus câștigi o oră, la întors o pierzi.'
    ],
    faq: [['Ai nevoie de vinietă pentru Cluj – Budapesta?', 'Da, de rovinietă în România și de e-matrica în Ungaria, dacă mergi pe autostradă. Prețurile de azi sunt în tabelul de mai sus.'],
      ['Ajung două nopți la Budapesta?', 'Da, pentru prima vizită. Cu trei nopți poți adăuga Szentendre sau Cotul Dunării.']]
  },
  {
    slug: 'arad-venetia', from: 'Arad', fc: 'RO', to: 'Veneția', tc: 'IT', nights: 3, tripDays: 6,
    title: 'Arad – Veneția cu mașina: km, viniete, cost și opriri',
    intro: 'Din vestul țării, Veneția e la o zi lungă de condus, aproape numai pe autostradă, prin Ungaria și Slovenia. Cu o noapte la Ljubljana sau la Balaton, drumul devine parte din vacanță.',
    road: 'Arad – Nădlac – Szeged – Budapesta – lacul Balaton – Maribor – Ljubljana – Trieste – Veneția',
    stops: [
      ['Arad', 'Pleacă dimineața devreme. Dacă vii din Timișoara, intri pe același traseu.'],
      ['Budapesta', 'Autostrada ocolește orașul. Intră doar dacă ai timp pentru o plimbare și prânz.'],
      ['Siófok, lacul Balaton', 'Plajă și promenadă vara, pauză liniștită în restul anului.'],
      ['Ljubljana', 'Podul Triplu, castelul și terasele de pe malul râului. Cea mai bună noapte pe drum.'],
      ['Veneția', 'Piața San Marco, Palatul Dogilor, podul Rialto și insulele Murano și Burano.']
    ],
    days: [
      ['Ziua 1: Arad – Ljubljana', 'Pauze la Budapesta și Balaton, cină și plimbare seara la Ljubljana.'],
      ['Ziua 2: Ljubljana – Veneția', 'Dimineața peștera Postojna sau castelul Predjama, după-amiaza sosire la Veneția.'],
      ['Zilele 3–4: Veneția', 'San Marco dimineața devreme, apoi Cannaregio și Dorsoduro, iar a doua zi insulele.'],
      ['Zilele 5–6: întoarcerea', 'Cu noapte la lacul Balaton sau la Budapesta.']
    ],
    tips: [
      'În Veneția nu se circulă cu mașina. Dormi la Mestre și ia trenul sau autobuzul, ori lasă mașina într-o parcare de la Piazzale Roma sau Tronchetto.',
      'În unele zile, vizitatorii de o zi plătesc o taxă de acces în Veneția. Verifică pe site-ul oficial al orașului înainte de plecare.',
      'În Italia plătești autostrada la barieră, după distanță. Între Trieste și Veneția socotește în jur de 11 € pe sens.',
      'În Slovenia, iarna (15 noiembrie – 15 martie), echipamentul de iarnă e obligatoriu.'
    ],
    faq: [['Câte viniete îți trebuie până la Veneția?', 'Trei: rovinieta, e-matrica maghiară și vinieta slovenă. În Italia se plătește la barieră.'],
      ['E mai bine prin Austria sau prin Slovenia?', 'Prin Slovenia e mai scurt din Arad. Prin Austria are sens doar dacă vrei să oprești la Viena sau la Graz.']]
  },
  {
    slug: 'bucuresti-sibiu', from: 'București', fc: 'RO', to: 'Sibiu', tc: 'RO', nights: 2, tripDays: 3,
    title: 'București – Sibiu cu mașina: km, cost, opriri și program de weekend',
    intro: 'Unul dintre cele mai frumoase weekenduri din țară: Curtea de Argeș, Valea Oltului și Sibiul medieval, cu varianta Transfăgărășan vara.',
    road: 'București – autostrada A1 – Pitești – Curtea de Argeș – Valea Oltului – Sibiu',
    stops: [
      ['București', 'Vineri seara drumul spre Pitești e aglomerat. Sâmbătă, înainte de 8, e mult mai liber.'],
      ['Pitești', 'Pauză scurtă de cafea, la capătul primei părți de autostradă.'],
      ['Curtea de Argeș', 'Mănăstirea ridicată de Neagoe Basarab și legenda Meșterului Manole. Oprire de o oră.'],
      ['Călimănești – Cozia', 'Mănăstirea Cozia, pe malul Oltului, și ștrandurile termale din Călimănești-Căciulata.'],
      ['Sibiu', 'Piața Mare, Podul Minciunilor, Turnul Sfatului și Muzeul ASTRA, unul dintre cele mai mari muzee în aer liber din Europa.']
    ],
    days: [
      ['Ziua 1: București – Sibiu', 'Opriri la Curtea de Argeș și Cozia, sosire după-amiaza și seară în centrul vechi.'],
      ['Ziua 2: Sibiu și împrejurimi', 'Dimineața Muzeul ASTRA, după-amiaza Cisnădioara sau Păltiniș.'],
      ['Ziua 3: întoarcerea', 'Vara, peste Transfăgărășan, pe la Bâlea Lac și Vidraru. În restul anului, pe Valea Oltului.']
    ],
    tips: [
      'Transfăgărășanul e deschis de obicei doar vara, aproximativ din iulie până în octombrie. Verifică la CNAIR înainte de plecare.',
      'Pe Valea Oltului, traficul și restricțiile pot lungi mult drumul, mai ales vinerea și duminica.',
      'Rovinieta e obligatorie și pe drumurile naționale, nu doar pe autostradă.'
    ],
    faq: [['Cât se face București – Sibiu cu mașina?', 'Aproape 4 ore fără pauze și trafic. Cu opriri la Curtea de Argeș și Cozia, socotește 6–7 ore.'],
      ['Ce faci la Sibiu cu copiii?', 'Muzeul ASTRA, grădina zoologică din Dumbrava Sibiului și urcarea în Turnul Sfatului.']]
  }
];
