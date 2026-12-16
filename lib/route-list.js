// Cele nouă trasee europene, aceleași în toate limbile. Textele sunt în route-texts/<limbă>.json.
// tolls: taxe de autostradă pentru autoturism, dus (one) și întors (back), în euro, verificate pe TOLLS_CHECKED.
// tollUrls: sursa fiecărui rând din tollNotes, în aceeași ordine. backKm: când întoarcerea e pe alt drum.
// Tarifele franceze se schimbă pe 1 februarie, cele austriece și italiene pe 1 ianuarie: reverifică-le atunci,
// și aici, și în texte (tollNotes, sfaturi, întrebări).
const TOLLS_CHECKED = '2026-12-16';
const ROUTES = [
  {
    id: 'paris-barcelone', fc: 'FR', tc: 'ES', nights: 3, tripDays: 6,
    tolls: {FR: {one: 69.2, back: 69.2}, ES: {one: 0, back: 0}},
    tollUrls: [
      'https://ulys.com/prix-du-peage/paris-clermont-ferrand/',
      'https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000053417592',
      'https://www.lebaladin.fr/peages-france-espagne-prix-par-itineraire/',
      null
    ]
  },
  {
    id: 'lyon-florence', fc: 'FR', tc: 'IT', nights: 3, tripDays: 6,
    tolls: {FR: {one: 83.3, back: 41.5}, IT: {one: 52.7, back: 52.7}},
    tollUrls: [
      'https://traficendirect.fr/route/a43',
      'https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000053417592',
      'https://traficendirect.fr/guide/tunnel-du-frejus',
      'https://www.sitaf.it/tariffe-e-abbonamenti-a32/',
      'https://calcolopercorso.it/it/distanza/Torino/Firenze'
    ]
  },
  {
    id: 'paris-saint-malo', fc: 'FR', tc: 'FR', nights: 2, tripDays: 4, backKm: 419,
    tolls: {FR: {one: 32.3, back: 32.3}},
    tollUrls: [
      'https://public-content.vinci-autoroutes.com/PDF/Tarifs-peage-Cofiroute/Cofiroute-Guide-tarifaire-2026.pdf',
      null
    ]
  },
  {
    id: 'muenchen-venedig', fc: 'DE', tc: 'IT', nights: 3, tripDays: 5,
    tolls: {AT: {one: 12.5, back: 12.5}, IT: {one: 25.5, back: 25.5}},
    tollUrls: [
      'https://www.adac.de/fahrzeugwelt/maut-vignette/oesterreich/maut-oesterreich-kaufen/digitale-streckenmaut-a13-brenner/',
      'https://www.fuel-prices.eu/tolls/italy/brenner-pass-a22-it-side/it/',
      'https://www.italien.de/info/anreise/maut'
    ]
  },
  {
    id: 'berlin-prag-wien', fc: 'DE', tc: 'AT', nights: 3, tripDays: 6,
    tollUrls: [
      null
    ]
  },
  {
    id: 'frankfurt-gardasee', fc: 'DE', tc: 'IT', nights: 5, tripDays: 7,
    tolls: {AT: {one: 12.5, back: 12.5}, IT: {one: 13, back: 13}},
    tollUrls: [
      'https://www.adac.de/fahrzeugwelt/maut-vignette/oesterreich/maut-oesterreich-kaufen/digitale-streckenmaut-a13-brenner/',
      'https://gardasee.top/anreise-verkehr/maut-vignette-gardasee/',
      'https://www.gardasee.de/anreise/maut'
    ]
  },
  {
    id: 'madrid-lisboa', fc: 'ES', tc: 'PT', nights: 3, tripDays: 5,
    tolls: {ES: {one: 0, back: 0}, PT: {one: 21.35, back: 19.1}},
    tollUrls: [
      null,
      'https://simula.pt/simuladores/simulador_portagens',
      null
    ]
  },
  {
    id: 'barcelona-niza', fc: 'ES', tc: 'FR', nights: 3, tripDays: 5,
    tolls: {ES: {one: 0, back: 0}, FR: {one: 57.7, back: 57.7}},
    tollUrls: [
      null,
      'https://public-content.vinci-autoroutes.com/PDF/Tarifs-peage-asf/ASF-Guide-tarifaire-2026-maj062026.pdf',
      'https://public-content.vinci-autoroutes.com/PDF/Tarifs-peage-asf/ASF-Guide-tarifaire-2026-maj062026.pdf'
    ]
  },
  {
    id: 'madrid-sevilla-granada', fc: 'ES', tc: 'ES', nights: 2, tripDays: 5, backKm: 417,
    tolls: {ES: {one: 0, back: 0}},
    tollUrls: [
      null
    ]
  }
];
// Traseele care pleacă din țara cititorului apar primele
const HOME = { fr: 'FR', de: 'DE', es: 'ES' };
module.exports = { ROUTES, HOME, TOLLS_CHECKED };
