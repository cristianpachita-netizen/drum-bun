// === MEILAMOR IMAGE MAPPING ===
// Hartă: numele orașului sau atracției → căi de imagini
// Format: { square, horizontal, vertical } pentru fiecare locație
// Folosim normalizare (lowercase, fără diacritice) la matching

const IMAGE_MAP = {
  // === ROMANIA ===
  'sinaia': { base: '/images/romania/sinaia/peles_castle', label: 'Castelul Peleș, Sinaia' },
  'peles': { base: '/images/romania/sinaia/peles_castle', label: 'Castelul Peleș, Sinaia' },
  'castelul peles': { base: '/images/romania/sinaia/peles_castle', label: 'Castelul Peleș, Sinaia' },
  'brasov': { base: '/images/romania/brasov/bran_castle', label: 'Castelul Bran, Brașov' },
  'bran': { base: '/images/romania/brasov/bran_castle', label: 'Castelul Bran' },
  'castelul bran': { base: '/images/romania/brasov/bran_castle', label: 'Castelul Bran' },

  // === FRANTA ===
  'paris': { base: '/images/franta/paris/eiffel_tower', label: 'Turnul Eiffel, Paris' },
  'eiffel': { base: '/images/franta/paris/eiffel_tower', label: 'Turnul Eiffel' },
  'turnul eiffel': { base: '/images/franta/paris/eiffel_tower', label: 'Turnul Eiffel' },
  'tour eiffel': { base: '/images/franta/paris/eiffel_tower', label: 'Tour Eiffel' },
  'pont des arts': { base: '/images/franta/paris/pont_des_arts', label: 'Pont des Arts, Paris' },
  'sacre coeur': { base: '/images/franta/paris/sacre_coeur', label: 'Sacré-Cœur, Paris' },
  'sacre-coeur': { base: '/images/franta/paris/sacre_coeur', label: 'Sacré-Cœur, Paris' },
  'basilica sacre coeur': { base: '/images/franta/paris/sacre_coeur', label: 'Sacré-Cœur' },
  'montmartre': { base: '/images/franta/paris/sacre_coeur', label: 'Montmartre (Sacré-Cœur)' },

  // === CEHIA ===
  'praga': { base: '/images/cehia/praga/charles_bridge', label: 'Podul Carol, Praga' },
  'prague': { base: '/images/cehia/praga/charles_bridge', label: 'Charles Bridge, Prague' },
  'charles bridge': { base: '/images/cehia/praga/charles_bridge', label: 'Charles Bridge, Prague' },
  'podul carol': { base: '/images/cehia/praga/charles_bridge', label: 'Podul Carol, Praga' },
  'prague castle': { base: '/images/cehia/praga/prague_castle', label: 'Castelul Praga' },
  'castelul praga': { base: '/images/cehia/praga/prague_castle', label: 'Castelul Praga' },
  'pražský hrad': { base: '/images/cehia/praga/prague_castle', label: 'Pražský hrad' },

  // === AUSTRIA ===
  'viena': { base: '/images/austria/viena/schonbrunn', label: 'Palatul Schönbrunn, Viena' },
  'vienna': { base: '/images/austria/viena/schonbrunn', label: 'Schönbrunn Palace, Vienna' },
  'wien': { base: '/images/austria/viena/schonbrunn', label: 'Schloss Schönbrunn, Wien' },
  'schonbrunn': { base: '/images/austria/viena/schonbrunn', label: 'Palatul Schönbrunn' },
  'schönbrunn': { base: '/images/austria/viena/schonbrunn', label: 'Palatul Schönbrunn' },

  // === GERMANIA ===
  'bavaria': { base: '/images/germania/bavaria/neuschwanstein', label: 'Castelul Neuschwanstein, Bavaria' },
  'bayern': { base: '/images/germania/bavaria/neuschwanstein', label: 'Schloss Neuschwanstein, Bayern' },
  'neuschwanstein': { base: '/images/germania/bavaria/neuschwanstein', label: 'Castelul Neuschwanstein' },
  'castelul neuschwanstein': { base: '/images/germania/bavaria/neuschwanstein', label: 'Castelul Neuschwanstein' },
  'fussen': { base: '/images/germania/bavaria/neuschwanstein', label: 'Füssen (Neuschwanstein)' },
  'füssen': { base: '/images/germania/bavaria/neuschwanstein', label: 'Füssen (Neuschwanstein)' },
  'berlin': { base: '/images/germania/berlin/brandenburg_gate', label: 'Poarta Brandenburg, Berlin' },
  'brandenburg': { base: '/images/germania/berlin/brandenburg_gate', label: 'Poarta Brandenburg' },
  'poarta brandenburg': { base: '/images/germania/berlin/brandenburg_gate', label: 'Poarta Brandenburg' },
  'brandenburger tor': { base: '/images/germania/berlin/brandenburg_gate', label: 'Brandenburger Tor' },

  // === DANEMARCA ===
  'copenhaga': { base: '/images/danemarca/copenhaga/nyhavn', label: 'Nyhavn, Copenhaga' },
  'copenhagen': { base: '/images/danemarca/copenhaga/nyhavn', label: 'Nyhavn, Copenhagen' },
  'kobenhavn': { base: '/images/danemarca/copenhaga/nyhavn', label: 'Nyhavn, København' },
  'københavn': { base: '/images/danemarca/copenhaga/nyhavn', label: 'Nyhavn, København' },
  'nyhavn': { base: '/images/danemarca/copenhaga/nyhavn', label: 'Nyhavn' },

  // === GRECIA ===
  'atena': { base: '/images/grecia/atena/acropolis', label: 'Acropola, Atena' },
  'athens': { base: '/images/grecia/atena/acropolis', label: 'Acropolis, Athens' },
  'athina': { base: '/images/grecia/atena/acropolis', label: 'Ακρόπολη, Αθήνα' },
  'acropolis': { base: '/images/grecia/atena/acropolis', label: 'Acropola' },
  'acropola': { base: '/images/grecia/atena/acropolis', label: 'Acropola' },
  'parthenon': { base: '/images/grecia/atena/acropolis', label: 'Parthenon' },
  'santorini': { base: '/images/grecia/santorini/santorini', label: 'Santorini' },
  'thira': { base: '/images/grecia/santorini/santorini', label: 'Thira, Santorini' },
  'oia': { base: '/images/grecia/santorini/santorini', label: 'Oia, Santorini' },

  // === ITALIA ===
  'roma': { base: '/images/italia/roma/colosseum', label: 'Colosseum, Roma' },
  'rome': { base: '/images/italia/roma/colosseum', label: 'Colosseum, Rome' },
  'colosseum': { base: '/images/italia/roma/colosseum', label: 'Colosseum' },
  'colosseo': { base: '/images/italia/roma/colosseum', label: 'Colosseo' },
  'colosseul': { base: '/images/italia/roma/colosseum', label: 'Colosseul' },
  'trevi': { base: '/images/italia/roma/trevi_fountain', label: 'Fontana di Trevi, Roma' },
  'fontana di trevi': { base: '/images/italia/roma/trevi_fountain', label: 'Fontana di Trevi' },
  'fontana trevi': { base: '/images/italia/roma/trevi_fountain', label: 'Fontana Trevi' },
  'venetia': { base: '/images/italia/venetia/venice_canal', label: 'Veneția, canalele' },
  'venice': { base: '/images/italia/venetia/venice_canal', label: 'Venice canals' },
  'venezia': { base: '/images/italia/venetia/venice_canal', label: 'Venezia, i canali' },
  'rialto': { base: '/images/italia/venetia/rialto_bridge', label: 'Podul Rialto, Veneția' },
  'podul rialto': { base: '/images/italia/venetia/rialto_bridge', label: 'Podul Rialto' },
  'ponte di rialto': { base: '/images/italia/venetia/rialto_bridge', label: 'Ponte di Rialto' },

  // === MAREA BRITANIE ===
  'londra': { base: '/images/marea-britanie/londra/big_ben', label: 'Big Ben, Londra' },
  'london': { base: '/images/marea-britanie/londra/big_ben', label: 'Big Ben, London' },
  'big ben': { base: '/images/marea-britanie/londra/big_ben', label: 'Big Ben' },
  'westminster': { base: '/images/marea-britanie/londra/big_ben', label: 'Westminster (Big Ben)' },
  'tower bridge': { base: '/images/marea-britanie/londra/tower_bridge', label: 'Tower Bridge, London' },
  'podul tower': { base: '/images/marea-britanie/londra/tower_bridge', label: 'Tower Bridge' },

  // === OLANDA ===
  'amsterdam': { base: '/images/olanda/amsterdam/amsterdam_canals', label: 'Canalele Amsterdam' },
  'canalele amsterdam': { base: '/images/olanda/amsterdam/amsterdam_canals', label: 'Canalele Amsterdam' },
  'amsterdam canals': { base: '/images/olanda/amsterdam/amsterdam_canals', label: 'Amsterdam canals' },

  // === SPANIA ===
  'barcelona': { base: '/images/spania/barcelona/sagrada_familia', label: 'Sagrada Família, Barcelona' },
  'sagrada familia': { base: '/images/spania/barcelona/sagrada_familia', label: 'Sagrada Família' },
  'sagrada família': { base: '/images/spania/barcelona/sagrada_familia', label: 'Sagrada Família' },
  'park guell': { base: '/images/spania/barcelona/park_guell', label: 'Park Güell, Barcelona' },
  'park güell': { base: '/images/spania/barcelona/park_guell', label: 'Park Güell, Barcelona' },
  'parc guell': { base: '/images/spania/barcelona/park_guell', label: 'Parc Güell' },
  'parc güell': { base: '/images/spania/barcelona/park_guell', label: 'Parc Güell' },

  // === NON-EU (pentru viitor) ===
  'new york': { base: '/images/sua/new-york/brooklyn_bridge', label: 'Brooklyn Bridge, New York' },
  'new-york': { base: '/images/sua/new-york/brooklyn_bridge', label: 'Brooklyn Bridge, New York' },
  'brooklyn': { base: '/images/sua/new-york/brooklyn_bridge', label: 'Brooklyn Bridge' },
  'brooklyn bridge': { base: '/images/sua/new-york/brooklyn_bridge', label: 'Brooklyn Bridge' },
  'kyoto': { base: '/images/japonia/kyoto/kyoto_temple', label: 'Templu, Kyoto' },
  'kyoto temple': { base: '/images/japonia/kyoto/kyoto_temple', label: 'Templu Kyoto' },
  'agra': { base: '/images/india/agra/taj_mahal', label: 'Taj Mahal, Agra' },
  'taj mahal': { base: '/images/india/agra/taj_mahal', label: 'Taj Mahal' },
};

// Normalizare text pentru matching (lowercase, fără diacritice, fără spații duble)
function normalizeForMatch(s) {
  if (!s) return '';
  return s.toString()
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '') // elimină diacritice
    .replace(/[ș]/g, 's').replace(/[ț]/g, 't')
    .replace(/[^a-z0-9 -]/g, ' ') // doar litere, spații, cratimă
    .replace(/\s+/g, ' ')
    .trim();
}

// Caută o imagine potrivită pentru un text dat (nume oraș sau atracție)
// Returnează { square: '/path.webp', horizontal: '/path.webp', vertical: '/path.webp', label: '...' } sau null
function findImageFor(text) {
  if (!text) return null;
  const normalized = normalizeForMatch(text);
  if (!normalized) return null;

  // 1) Match direct (cuvântul exact)
  if (IMAGE_MAP[normalized]) {
    const m = IMAGE_MAP[normalized];
    return {
      square: m.base + '_square.webp',
      horizontal: m.base + '_horizontal.webp',
      vertical: m.base + '_vertical.webp',
      label: m.label
    };
  }

  // 2) Match parțial — căutăm o cheie din mapping inclusă în text sau invers
  for (const key in IMAGE_MAP) {
    if (normalized.includes(key) || key.includes(normalized)) {
      const m = IMAGE_MAP[key];
      return {
        square: m.base + '_square.webp',
        horizontal: m.base + '_horizontal.webp',
        vertical: m.base + '_vertical.webp',
        label: m.label
      };
    }
  }

  return null;
}

// Caută imagini pentru un plan: primește lista de orașe + atracții și returnează prima imagine găsită
function findCoverImageForPlan(plan) {
  if (!plan) return null;
  // Încercăm întâi în ordine: destinația principală, apoi orașele intermediare, apoi atracțiile
  const candidates = [];

  // Cities (orașe vizitate) — DOAR cele cu coordonate confirmate (au fost geocodate efectiv)
  // Asta evită să folosim un oraș menționat doar în descriere dar nu și pe hartă
  if (plan.cities && Array.isArray(plan.cities)) {
    // Sărim peste origine (primul) pentru roundtrip
    const startIdx = plan.cities.length > 1 ? 1 : 0;
    for (let i = startIdx; i < plan.cities.length; i++) {
      const c = plan.cities[i];
      // Numai orașe care au efectiv coordonate
      if (c.name && c.lat != null && c.lng != null) {
        candidates.push(c.name);
        // Adaugă și nume de atracții din categorii
        if (c.categories) {
          for (const cat in c.categories) {
            const arr = c.categories[cat];
            if (Array.isArray(arr)) {
              for (const p of arr) {
                if (p && p.name) candidates.push(p.name);
              }
            }
          }
        }
      }
    }
  }

  // Caută prima potrivire
  for (const candidate of candidates) {
    const found = findImageFor(candidate);
    if (found) return found;
  }
  return null;
}

// Pentru un oraș specific, caută cea mai potrivită imagine
function findImageForCity(city) {
  if (!city) return null;
  // Încearcă prima dată numele orașului
  if (city.name) {
    const found = findImageFor(city.name);
    if (found) return found;
  }
  // Apoi caută în atracțiile orașului
  if (city.categories) {
    for (const cat in city.categories) {
      const arr = city.categories[cat];
      if (Array.isArray(arr)) {
        for (const p of arr) {
          if (p && p.name) {
            const found = findImageFor(p.name);
            if (found) return found;
          }
        }
      }
    }
  }
  return null;
}

// Expune global
window.MEILAMOR_IMAGES = {
  map: IMAGE_MAP,
  findImageFor,
  findCoverImageForPlan,
  findImageForCity,
  normalizeForMatch
};
