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
  'berlin': { base: '/images/germania/berlin/brandenburg_gate', label: 'Poarta Brandenburg, Berlin', disabled: true },
  'brandenburg': { base: '/images/germania/berlin/brandenburg_gate', label: 'Poarta Brandenburg', disabled: true },
  'poarta brandenburg': { base: '/images/germania/berlin/brandenburg_gate', label: 'Poarta Brandenburg', disabled: true },
  'brandenburger tor': { base: '/images/germania/berlin/brandenburg_gate', label: 'Brandenburger Tor', disabled: true },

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
  // ── DESTINAȚII NOI GENERATE AUTOMAT ──────────────────────────

  // === PERU ===
  'cusco': { base: '/images/peru/cusco/machu_picchu', label: 'Machu Picchu, Cusco' },
  'machu picchu': { base: '/images/peru/cusco/machu_picchu', label: 'Machu Picchu, Cusco' },
  'machu picchu cusco': { base: '/images/peru/cusco/machu_picchu', label: 'Machu Picchu, Cusco' },

  // === BRAZILIA ===
  'rio de janeiro': { base: '/images/brazilia/rio-de-janeiro/cristo_redentor', label: 'Cristo Redentor, Rio De Janeiro' },
  'cristo redentor': { base: '/images/brazilia/rio-de-janeiro/cristo_redentor', label: 'Cristo Redentor, Rio De Janeiro' },
  'cristo redentor rio de janeiro': { base: '/images/brazilia/rio-de-janeiro/cristo_redentor', label: 'Cristo Redentor, Rio De Janeiro' },

  // === ARGENTINA ===
  'iguazu': { base: '/images/argentina/iguazu/iguazu', label: 'Cascadele Iguazu, Iguazu' },
  'cascadele iguazu': { base: '/images/argentina/iguazu/iguazu', label: 'Cascadele Iguazu, Iguazu' },
  'cascadele iguazu iguazu': { base: '/images/argentina/iguazu/iguazu', label: 'Cascadele Iguazu, Iguazu' },

  // === COLUMBIA ===
  'cartagena': { base: '/images/columbia/cartagena/cartagena', label: 'Orașul Vechi Cartagena, Cartagena' },
  'orașul vechi cartagena': { base: '/images/columbia/cartagena/cartagena', label: 'Orașul Vechi Cartagena, Cartagena' },
  'orasul vechi cartagena': { base: '/images/columbia/cartagena/cartagena', label: 'Orașul Vechi Cartagena, Cartagena' },
  'orasul vechi cartagena cartagena': { base: '/images/columbia/cartagena/cartagena', label: 'Orașul Vechi Cartagena, Cartagena' },

  // === CHILE ===
  'patagonia': { base: '/images/chile/patagonia/torres_del_paine', label: 'Torres del Paine, Patagonia' },
  'torres del paine': { base: '/images/chile/patagonia/torres_del_paine', label: 'Torres del Paine, Patagonia' },
  'torres del paine patagonia': { base: '/images/chile/patagonia/torres_del_paine', label: 'Torres del Paine, Patagonia' },

  // === BOLIVIA ===
  'uyuni': { base: '/images/bolivia/uyuni/salar_uyuni', label: 'Salar de Uyuni, Uyuni' },
  'salar de uyuni': { base: '/images/bolivia/uyuni/salar_uyuni', label: 'Salar de Uyuni, Uyuni' },
  'salar de uyuni uyuni': { base: '/images/bolivia/uyuni/salar_uyuni', label: 'Salar de Uyuni, Uyuni' },

  // === URUGUAY ===
  'colonia': { base: '/images/uruguay/colonia/colonia_del_sacramento', label: 'Colonia del Sacramento, Colonia' },
  'colonia del sacramento': { base: '/images/uruguay/colonia/colonia_del_sacramento', label: 'Colonia del Sacramento, Colonia' },
  'colonia del sacramento colonia': { base: '/images/uruguay/colonia/colonia_del_sacramento', label: 'Colonia del Sacramento, Colonia' },

  // === ARGENTINA ===
  'el calafate': { base: '/images/argentina/el-calafate/perito_moreno', label: 'Ghețarul Perito Moreno, El Calafate' },
  'ghețarul perito moreno': { base: '/images/argentina/el-calafate/perito_moreno', label: 'Ghețarul Perito Moreno, El Calafate' },
  'ghetarul perito moreno': { base: '/images/argentina/el-calafate/perito_moreno', label: 'Ghețarul Perito Moreno, El Calafate' },
  'ghetarul perito moreno el calafate': { base: '/images/argentina/el-calafate/perito_moreno', label: 'Ghețarul Perito Moreno, El Calafate' },

  // === CHILE ===
  'valparaiso': { base: '/images/chile/valparaiso/valparaiso', label: 'Valparaíso, Valparaiso' },
  'valparaíso': { base: '/images/chile/valparaiso/valparaiso', label: 'Valparaíso, Valparaiso' },
  'valparaiso valparaiso': { base: '/images/chile/valparaiso/valparaiso', label: 'Valparaíso, Valparaiso' },

  // === BOLIVIA ===
  'lacul titicaca': { base: '/images/bolivia/lacul-titicaca/isla_del_sol', label: 'Insula Soarelui, Lacul Titicaca' },
  'insula soarelui': { base: '/images/bolivia/lacul-titicaca/isla_del_sol', label: 'Insula Soarelui, Lacul Titicaca' },
  'insula soarelui lacul titicaca': { base: '/images/bolivia/lacul-titicaca/isla_del_sol', label: 'Insula Soarelui, Lacul Titicaca' },

  // === CAMBODGIA ===
  'siem reap': { base: '/images/cambodgia/siem-reap/angkor_wat', label: 'Angkor Wat, Siem Reap' },
  'angkor wat': { base: '/images/cambodgia/siem-reap/angkor_wat', label: 'Angkor Wat, Siem Reap' },
  'angkor wat siem reap': { base: '/images/cambodgia/siem-reap/angkor_wat', label: 'Angkor Wat, Siem Reap' },

  // === INDONEZIA ===
  'ubud': { base: '/images/indonezia/ubud/bali_rice_terraces', label: 'Terasele de Orez Tegallalang, Ubud' },
  'terasele de orez tegallalang': { base: '/images/indonezia/ubud/bali_rice_terraces', label: 'Terasele de Orez Tegallalang, Ubud' },
  'terasele de orez tegallalang ubud': { base: '/images/indonezia/ubud/bali_rice_terraces', label: 'Terasele de Orez Tegallalang, Ubud' },

  // === TURCIA ===
  'goreme': { base: '/images/turcia/goreme/cappadocia', label: 'Cappadocia, Goreme' },
  'cappadocia': { base: '/images/turcia/goreme/cappadocia', label: 'Cappadocia, Goreme' },
  'cappadocia goreme': { base: '/images/turcia/goreme/cappadocia', label: 'Cappadocia, Goreme' },

  // === VIETNAM ===
  'quang ninh': { base: '/images/vietnam/quang-ninh/halong_bay', label: 'Golful Halong, Quang Ninh' },
  'golful halong': { base: '/images/vietnam/quang-ninh/halong_bay', label: 'Golful Halong, Quang Ninh' },
  'golful halong quang ninh': { base: '/images/vietnam/quang-ninh/halong_bay', label: 'Golful Halong, Quang Ninh' },

  // === INDONEZIA ===
  'magelang': { base: '/images/indonezia/magelang/borobudur', label: 'Borobudur, Magelang' },
  'borobudur': { base: '/images/indonezia/magelang/borobudur', label: 'Borobudur, Magelang' },
  'borobudur magelang': { base: '/images/indonezia/magelang/borobudur', label: 'Borobudur, Magelang' },

  // === SINGAPORE ===
  'singapore': { base: '/images/singapore/singapore/marina_bay', label: 'Marina Bay Sands, Singapore' },
  'marina bay sands': { base: '/images/singapore/singapore/marina_bay', label: 'Marina Bay Sands, Singapore' },
  'marina bay sands singapore': { base: '/images/singapore/singapore/marina_bay', label: 'Marina Bay Sands, Singapore' },

  // === VIETNAM ===
  'hoi an': { base: '/images/vietnam/hoi-an/hoi_an', label: 'Orașul Vechi Hoi An, Hoi An' },
  'orașul vechi hoi an': { base: '/images/vietnam/hoi-an/hoi_an', label: 'Orașul Vechi Hoi An, Hoi An' },
  'orasul vechi hoi an': { base: '/images/vietnam/hoi-an/hoi_an', label: 'Orașul Vechi Hoi An, Hoi An' },
  'orasul vechi hoi an hoi an': { base: '/images/vietnam/hoi-an/hoi_an', label: 'Orașul Vechi Hoi An, Hoi An' },

  // === MYANMAR ===
  'bagan': { base: '/images/myanmar/bagan/bagan', label: 'Templele Bagan, Bagan' },
  'templele bagan': { base: '/images/myanmar/bagan/bagan', label: 'Templele Bagan, Bagan' },
  'templele bagan bagan': { base: '/images/myanmar/bagan/bagan', label: 'Templele Bagan, Bagan' },

  // === FILIPINE ===
  'el nido': { base: '/images/filipine/el-nido/palawan', label: 'Palawan, El Nido' },
  'palawan': { base: '/images/filipine/el-nido/palawan', label: 'Palawan, El Nido' },
  'palawan el nido': { base: '/images/filipine/el-nido/palawan', label: 'Palawan, El Nido' },

  // === IORDANIA ===
  'wadi musa': { base: '/images/iordania/wadi-musa/petra', label: 'Petra, Wadi Musa' },
  'petra': { base: '/images/iordania/wadi-musa/petra', label: 'Petra, Wadi Musa' },
  'petra wadi musa': { base: '/images/iordania/wadi-musa/petra', label: 'Petra, Wadi Musa' },

  // === AUSTRIA ===
  'viena': { base: '/images/austria/viena/vienna_stephansdom', label: 'Viena, Viena' },
  'graz': { base: '/images/austria/graz/graz_schlossberg', label: 'Graz, Graz' },
  'linz': { base: '/images/austria/linz/linz_danube', label: 'Linz, Linz' },
  'innsbruck': { base: '/images/austria/innsbruck/innsbruck_golden_roof', label: 'Innsbruck, Innsbruck' },
  'zell am see': { base: '/images/austria/zell-am-see/zell_am_see', label: 'Zell am See, Zell Am See' },
  'kitzbuhel': { base: '/images/austria/kitzbuhel/kitzbuhel', label: 'Kitzbühel, Kitzbuhel' },
  'kitzbühel': { base: '/images/austria/kitzbuhel/kitzbuhel', label: 'Kitzbühel, Kitzbuhel' },
  'kitzbuhel kitzbuhel': { base: '/images/austria/kitzbuhel/kitzbuhel', label: 'Kitzbühel, Kitzbuhel' },

  // === BELGIA ===
  'bruxelles': { base: '/images/belgia/bruxelles/brussels_grand_place', label: 'Bruxelles, Bruxelles' },
  'ghent': { base: '/images/belgia/ghent/ghent_graslei', label: 'Ghent, Ghent' },
  'liege': { base: '/images/belgia/liege/liege_meuse', label: 'Liège, Liege' },
  'liège': { base: '/images/belgia/liege/liege_meuse', label: 'Liège, Liege' },
  'liege liege': { base: '/images/belgia/liege/liege_meuse', label: 'Liège, Liege' },
  'leuven': { base: '/images/belgia/leuven/leuven_town_hall', label: 'Leuven, Leuven' },
  'namur': { base: '/images/belgia/namur/namur_citadel', label: 'Namur, Namur' },

  // === CEHIA ===
  'cesky krumlov': { base: '/images/cehia/cesky-krumlov/cesky_krumlov', label: 'Český Krumlov, Cesky Krumlov' },
  'český krumlov': { base: '/images/cehia/cesky-krumlov/cesky_krumlov', label: 'Český Krumlov, Cesky Krumlov' },
  'cesky krumlov cesky krumlov': { base: '/images/cehia/cesky-krumlov/cesky_krumlov', label: 'Český Krumlov, Cesky Krumlov' },
  'brno': { base: '/images/cehia/brno/brno_petrov', label: 'Brno, Brno' },
  'olomouc': { base: '/images/cehia/olomouc/olomouc_holy_trinity', label: 'Olomouc, Olomouc' },
  'ceske budejovice': { base: '/images/cehia/ceske-budejovice/ceske_budejovice_square', label: 'České Budějovice, Ceske Budejovice' },
  'české budějovice': { base: '/images/cehia/ceske-budejovice/ceske_budejovice_square', label: 'České Budějovice, Ceske Budejovice' },
  'ceske budejovice ceske budejovice': { base: '/images/cehia/ceske-budejovice/ceske_budejovice_square', label: 'České Budějovice, Ceske Budejovice' },

  // === CROATIA ===
  'zagreb': { base: '/images/croatia/zagreb/zagreb_cathedral', label: 'Zagreb, Zagreb' },
  'split': { base: '/images/croatia/split/split_diocletian', label: 'Split, Split' },
  'dubrovnik': { base: '/images/croatia/dubrovnik/dubrovnik_old_city', label: 'Dubrovnik, Dubrovnik' },
  'rovinj': { base: '/images/croatia/rovinj/rovinj_harbor', label: 'Rovinj, Rovinj' },
  'hvar': { base: '/images/croatia/hvar/hvar_town', label: 'Hvar, Hvar' },
  'plitvice': { base: '/images/croatia/plitvice/plitvice_lakes', label: 'Lacurile Plitvice, Plitvice' },
  'lacurile plitvice': { base: '/images/croatia/plitvice/plitvice_lakes', label: 'Lacurile Plitvice, Plitvice' },
  'lacurile plitvice plitvice': { base: '/images/croatia/plitvice/plitvice_lakes', label: 'Lacurile Plitvice, Plitvice' },
  'zadar': { base: '/images/croatia/zadar/zadar_sea_organ', label: 'Zadar, Zadar' },

  // === MUNTENEGRU ===
  'kotor': { base: '/images/muntenegru/kotor/kotor_old_town', label: 'Kotor, Kotor' },

  // === DANEMARCA ===
  'aarhus': { base: '/images/danemarca/aarhus/aarhus_old_town', label: 'Aarhus, Aarhus' },

  // === ESTONIA ===
  'tallinn': { base: '/images/estonia/tallinn/tallinn_old_town', label: 'Tallinn, Tallinn' },
  'tartu': { base: '/images/estonia/tartu/tartu_town_hall', label: 'Tartu, Tartu' },

  // === FINLANDA ===
  'helsinki': { base: '/images/finlanda/helsinki/helsinki_cathedral', label: 'Helsinki, Helsinki' },
  'tampere': { base: '/images/finlanda/tampere/tampere_rapids', label: 'Tampere, Tampere' },
  'turku': { base: '/images/finlanda/turku/turku_castle', label: 'Turku, Turku' },

  // === FRANTA ===
  'marseille': { base: '/images/franta/marseille/marseille_vieux_port', label: 'Marseille, Marseille' },
  'lyon': { base: '/images/franta/lyon/lyon_fourviere', label: 'Lyon, Lyon' },
  'nice': { base: '/images/franta/nice/nice_promenade', label: 'Nice, Nice' },
  'strasbourg': { base: '/images/franta/strasbourg/strasbourg_petite_france', label: 'Strasbourg, Strasbourg' },
  'bordeaux': { base: '/images/franta/bordeaux/bordeaux_water_mirror', label: 'Bordeaux, Bordeaux' },
  'toulouse': { base: '/images/franta/toulouse/toulouse_capitole', label: 'Toulouse, Toulouse' },
  'mont saint michel': { base: '/images/franta/mont-saint-michel/mont_saint_michel', label: 'Mont Saint-Michel, Mont Saint Michel' },
  'mont saint-michel': { base: '/images/franta/mont-saint-michel/mont_saint_michel', label: 'Mont Saint-Michel, Mont Saint Michel' },
  'mont saint-michel mont saint michel': { base: '/images/franta/mont-saint-michel/mont_saint_michel', label: 'Mont Saint-Michel, Mont Saint Michel' },
  'colmar': { base: '/images/franta/colmar/colmar_little_venice', label: 'Colmar, Colmar' },
  'annecy': { base: '/images/franta/annecy/annecy_canal', label: 'Annecy, Annecy' },
  'carcassonne': { base: '/images/franta/carcassonne/carcassonne_citadel', label: 'Carcassonne, Carcassonne' },
  'avignon': { base: '/images/franta/avignon/avignon_palace', label: 'Avignon, Avignon' },
  'versailles': { base: '/images/franta/versailles/versailles_gardens', label: 'Versailles, Versailles' },
  'eze': { base: '/images/franta/eze/eze_village', label: 'Èze, Eze' },
  'èze': { base: '/images/franta/eze/eze_village', label: 'Èze, Eze' },
  'eze eze': { base: '/images/franta/eze/eze_village', label: 'Èze, Eze' },
  'honfleur': { base: '/images/franta/honfleur/honfleur_harbor', label: 'Honfleur, Honfleur' },
  'gordes': { base: '/images/franta/gordes/gordes_village', label: 'Gordes, Gordes' },

  // === GERMANIA ===
  'hamburg': { base: '/images/germania/hamburg/hamburg_speicherstadt', label: 'Hamburg, Hamburg' },
  'munich': { base: '/images/germania/munich/munich_marienplatz', label: 'München, Munich' },
  'münchen': { base: '/images/germania/munich/munich_marienplatz', label: 'München, Munich' },
  'munchen': { base: '/images/germania/munich/munich_marienplatz', label: 'München, Munich' },
  'munchen munich': { base: '/images/germania/munich/munich_marienplatz', label: 'München, Munich' },
  'cologne': { base: '/images/germania/cologne/cologne_cathedral', label: 'Köln, Cologne' },
  'köln': { base: '/images/germania/cologne/cologne_cathedral', label: 'Köln, Cologne' },
  'koln': { base: '/images/germania/cologne/cologne_cathedral', label: 'Köln, Cologne' },
  'koln cologne': { base: '/images/germania/cologne/cologne_cathedral', label: 'Köln, Cologne' },
  'frankfurt': { base: '/images/germania/frankfurt/frankfurt_romer', label: 'Frankfurt, Frankfurt' },
  'heidelberg': { base: '/images/germania/heidelberg/heidelberg_castle', label: 'Heidelberg, Heidelberg' },
  'rothenburg': { base: '/images/germania/rothenburg/rothenburg_ob_der_tauber', label: 'Rothenburg ob der Tauber, Rothenburg' },
  'rothenburg ob der tauber': { base: '/images/germania/rothenburg/rothenburg_ob_der_tauber', label: 'Rothenburg ob der Tauber, Rothenburg' },
  'rothenburg ob der tauber rothenburg': { base: '/images/germania/rothenburg/rothenburg_ob_der_tauber', label: 'Rothenburg ob der Tauber, Rothenburg' },
  'bamberg': { base: '/images/germania/bamberg/bamberg_little_venice', label: 'Bamberg, Bamberg' },
  'dresden': { base: '/images/germania/dresden/dresden_frauenkirche', label: 'Dresden, Dresden' },
  'freiburg': { base: '/images/germania/freiburg/freiburg_minster', label: 'Freiburg im Breisgau, Freiburg' },
  'freiburg im breisgau': { base: '/images/germania/freiburg/freiburg_minster', label: 'Freiburg im Breisgau, Freiburg' },
  'freiburg im breisgau freiburg': { base: '/images/germania/freiburg/freiburg_minster', label: 'Freiburg im Breisgau, Freiburg' },
  'nuremberg': { base: '/images/germania/nuremberg/nuremberg_castle', label: 'Nürnberg, Nuremberg' },
  'nürnberg': { base: '/images/germania/nuremberg/nuremberg_castle', label: 'Nürnberg, Nuremberg' },
  'nurnberg': { base: '/images/germania/nuremberg/nuremberg_castle', label: 'Nürnberg, Nuremberg' },
  'nurnberg nuremberg': { base: '/images/germania/nuremberg/nuremberg_castle', label: 'Nürnberg, Nuremberg' },
  'regensburg': { base: '/images/germania/regensburg/regensburg_stone_bridge', label: 'Regensburg, Regensburg' },
  'trier': { base: '/images/germania/trier/trier_porta_nigra', label: 'Trier, Trier' },
  'lubeck': { base: '/images/germania/lubeck/lubeck_holstentor', label: 'Lübeck, Lubeck' },
  'lübeck': { base: '/images/germania/lubeck/lubeck_holstentor', label: 'Lübeck, Lubeck' },
  'lubeck lubeck': { base: '/images/germania/lubeck/lubeck_holstentor', label: 'Lübeck, Lubeck' },
  'weimar': { base: '/images/germania/weimar/weimar_goethe', label: 'Weimar, Weimar' },
  'konstanz': { base: '/images/germania/konstanz/constance_lake', label: 'Konstanz, Konstanz' },

  // === GRECIA ===
  'thessaloniki': { base: '/images/grecia/thessaloniki/thessaloniki_white_tower', label: 'Thessaloniki, Thessaloniki' },
  'mykonos': { base: '/images/grecia/mykonos/mykonos_windmills', label: 'Mykonos, Mykonos' },
  'rhodes': { base: '/images/grecia/rhodes/rhodes_old_city', label: 'Rodos, Rhodes' },
  'rodos': { base: '/images/grecia/rhodes/rhodes_old_city', label: 'Rodos, Rhodes' },
  'rodos rhodes': { base: '/images/grecia/rhodes/rhodes_old_city', label: 'Rodos, Rhodes' },
  'corfu': { base: '/images/grecia/corfu/corfu_old_town', label: 'Corfu, Corfu' },
  'meteora': { base: '/images/grecia/meteora/meteora_monasteries', label: 'Meteora, Meteora' },
  'heraklion': { base: '/images/grecia/heraklion/heraklion_crete', label: 'Heraklion, Heraklion' },

  // === IRLANDA ===
  'dublin': { base: '/images/irlanda/dublin/dublin_trinity', label: 'Dublin, Dublin' },
  'galway': { base: '/images/irlanda/galway/galway_quay', label: 'Galway, Galway' },

  // === ITALIA ===
  'milan': { base: '/images/italia/milan/milan_duomo', label: 'Milano, Milan' },
  'milano': { base: '/images/italia/milan/milan_duomo', label: 'Milano, Milan' },
  'milano milan': { base: '/images/italia/milan/milan_duomo', label: 'Milano, Milan' },
  'florenta': { base: '/images/italia/florenta/florence_ponte_vecchio', label: 'Florența, Florenta' },
  'florența': { base: '/images/italia/florenta/florence_ponte_vecchio', label: 'Florența, Florenta' },
  'florenta florenta': { base: '/images/italia/florenta/florence_ponte_vecchio', label: 'Florența, Florenta' },
  'napoli': { base: '/images/italia/napoli/naples_vesuvius', label: 'Napoli, Napoli' },
  'amalfi': { base: '/images/italia/amalfi/amalfi_cliffside', label: 'Amalfi, Amalfi' },
  'positano': { base: '/images/italia/positano/positano_village', label: 'Positano, Positano' },
  'cinque terre': { base: '/images/italia/cinque-terre/cinque_terre_vernazza', label: 'Cinque Terre, Cinque Terre' },
  'capri': { base: '/images/italia/capri/capri_faraglioni', label: 'Capri, Capri' },
  'bellagio': { base: '/images/italia/bellagio/bellagio_lake_como', label: 'Bellagio, Bellagio' },
  'siena': { base: '/images/italia/siena/siena_piazza_campo', label: 'Siena, Siena' },
  'san gimignano': { base: '/images/italia/san-gimignano/san_gimignano_towers', label: 'San Gimignano, San Gimignano' },
  'pisa': { base: '/images/italia/pisa/pisa_leaning_tower', label: 'Pisa, Pisa' },
  'assisi': { base: '/images/italia/assisi/assisi_basilica', label: 'Assisi, Assisi' },
  'portofino': { base: '/images/italia/portofino/portofino_harbor', label: 'Portofino, Portofino' },
  'matera': { base: '/images/italia/matera/matera_sassi', label: 'Matera, Matera' },
  'alberobello': { base: '/images/italia/alberobello/alberobello_trulli', label: 'Alberobello, Alberobello' },
  'bologna': { base: '/images/italia/bologna/bologna_piazza_maggiore', label: 'Bologna, Bologna' },
  'verona': { base: '/images/italia/verona/verona_arena', label: 'Verona, Verona' },
  'torino': { base: '/images/italia/torino/torino_mole', label: 'Torino, Torino' },
  'palermo': { base: '/images/italia/palermo/palermo_cathedral', label: 'Palermo, Palermo' },
  'sirmione': { base: '/images/italia/sirmione/lake_garda_sirmione', label: 'Lacul Garda - Sirmione, Sirmione' },
  'lacul garda - sirmione': { base: '/images/italia/sirmione/lake_garda_sirmione', label: 'Lacul Garda - Sirmione, Sirmione' },
  'lacul garda - sirmione sirmione': { base: '/images/italia/sirmione/lake_garda_sirmione', label: 'Lacul Garda - Sirmione, Sirmione' },

  // === LETONIA ===
  'riga': { base: '/images/letonia/riga/riga_old_town', label: 'Riga, Riga' },

  // === LITUANIA ===
  'vilnius': { base: '/images/lituania/vilnius/vilnius_old_town', label: 'Vilnius, Vilnius' },
  'kaunas': { base: '/images/lituania/kaunas/kaunas_old_town', label: 'Kaunas, Kaunas' },

  // === LUXEMBURG ===
  'luxemburg': { base: '/images/luxemburg/luxemburg/luxembourg_city_fortress', label: 'Luxemburg, Luxemburg' },

  // === MALTA ===
  'valletta': { base: '/images/malta/valletta/valletta_grand_harbour', label: 'Valletta, Valletta' },

  // === MAREA-BRITANIE ===
  'edinburgh': { base: '/images/marea-britanie/edinburgh/edinburgh_castle', label: 'Edinburgh, Edinburgh' },
  'bath': { base: '/images/marea-britanie/bath/bath_roman_city', label: 'Bath, Bath' },
  'oxford': { base: '/images/marea-britanie/oxford/oxford_spires', label: 'Oxford, Oxford' },
  'cambridge': { base: '/images/marea-britanie/cambridge/cambridge_kings_college', label: 'Cambridge, Cambridge' },
  'york': { base: '/images/marea-britanie/york/york_minster', label: 'York, York' },
  'windsor': { base: '/images/marea-britanie/windsor/windsor_castle', label: 'Windsor, Windsor' },
  'brighton': { base: '/images/marea-britanie/brighton/brighton_pier', label: 'Brighton, Brighton' },
  'liverpool': { base: '/images/marea-britanie/liverpool/liverpool_waterfront', label: 'Liverpool, Liverpool' },
  'glasgow': { base: '/images/marea-britanie/glasgow/glasgow_cathedral', label: 'Glasgow, Glasgow' },
  'bristol': { base: '/images/marea-britanie/bristol/bristol_clifton_bridge', label: 'Bristol, Bristol' },

  // === NORVEGIA ===
  'oslo': { base: '/images/norvegia/oslo/oslo_opera_fjord', label: 'Oslo, Oslo' },
  'bergen': { base: '/images/norvegia/bergen/bergen_bryggen', label: 'Bergen, Bergen' },
  'tromso': { base: '/images/norvegia/tromso/tromso_arctic', label: 'Tromsø, Tromso' },
  'tromsø': { base: '/images/norvegia/tromso/tromso_arctic', label: 'Tromsø, Tromso' },
  'tromsø tromso': { base: '/images/norvegia/tromso/tromso_arctic', label: 'Tromsø, Tromso' },
  'geiranger': { base: '/images/norvegia/geiranger/geiranger_fjord', label: 'Fjordul Geiranger, Geiranger' },
  'fjordul geiranger': { base: '/images/norvegia/geiranger/geiranger_fjord', label: 'Fjordul Geiranger, Geiranger' },
  'fjordul geiranger geiranger': { base: '/images/norvegia/geiranger/geiranger_fjord', label: 'Fjordul Geiranger, Geiranger' },
  'flam': { base: '/images/norvegia/flam/flam_valley', label: 'Flåm, Flam' },
  'flåm': { base: '/images/norvegia/flam/flam_valley', label: 'Flåm, Flam' },
  'flam flam': { base: '/images/norvegia/flam/flam_valley', label: 'Flåm, Flam' },

  // === OLANDA ===
  'rotterdam': { base: '/images/olanda/rotterdam/rotterdam_erasmus', label: 'Rotterdam, Rotterdam' },
  'haga': { base: '/images/olanda/haga/the_hague_peace', label: 'Haga, Haga' },
  'utrecht': { base: '/images/olanda/utrecht/utrecht_dom_tower', label: 'Utrecht, Utrecht' },
  'delft': { base: '/images/olanda/delft/delft_old_church', label: 'Delft, Delft' },
  'lisse': { base: '/images/olanda/lisse/keukenhof_tulips', label: 'Keukenhof, Lisse' },
  'keukenhof': { base: '/images/olanda/lisse/keukenhof_tulips', label: 'Keukenhof, Lisse' },
  'keukenhof lisse': { base: '/images/olanda/lisse/keukenhof_tulips', label: 'Keukenhof, Lisse' },
  'kinderdijk': { base: '/images/olanda/kinderdijk/kinderdijk_windmills', label: 'Kinderdijk, Kinderdijk' },

  // === POLONIA ===
  'varsovia': { base: '/images/polonia/varsovia/warsaw_old_town', label: 'Varșovia, Varsovia' },
  'varșovia': { base: '/images/polonia/varsovia/warsaw_old_town', label: 'Varșovia, Varsovia' },
  'varsovia varsovia': { base: '/images/polonia/varsovia/warsaw_old_town', label: 'Varșovia, Varsovia' },
  'cracovia': { base: '/images/polonia/cracovia/krakow_wawel', label: 'Cracovia, Cracovia' },
  'gdansk': { base: '/images/polonia/gdansk/gdansk_long_lane', label: 'Gdańsk, Gdansk' },
  'gdańsk': { base: '/images/polonia/gdansk/gdansk_long_lane', label: 'Gdańsk, Gdansk' },
  'gdansk gdansk': { base: '/images/polonia/gdansk/gdansk_long_lane', label: 'Gdańsk, Gdansk' },
  'wroclaw': { base: '/images/polonia/wroclaw/wroclaw_market', label: 'Wrocław, Wroclaw' },
  'wrocław': { base: '/images/polonia/wroclaw/wroclaw_market', label: 'Wrocław, Wroclaw' },
  'wrocław wroclaw': { base: '/images/polonia/wroclaw/wroclaw_market', label: 'Wrocław, Wroclaw' },
  'torun': { base: '/images/polonia/torun/torun_old_city', label: 'Toruń, Torun' },
  'toruń': { base: '/images/polonia/torun/torun_old_city', label: 'Toruń, Torun' },
  'torun torun': { base: '/images/polonia/torun/torun_old_city', label: 'Toruń, Torun' },
  'zakopane': { base: '/images/polonia/zakopane/zakopane_tatras', label: 'Zakopane, Zakopane' },

  // === PORTUGALIA ===
  'lisabona': { base: '/images/portugalia/lisabona/lisbon_alfama', label: 'Lisabona, Lisabona' },
  'porto': { base: '/images/portugalia/porto/porto_ribeira', label: 'Porto, Porto' },
  'sintra': { base: '/images/portugalia/sintra/sintra_pena_palace', label: 'Sintra, Sintra' },
  'obidos': { base: '/images/portugalia/obidos/obidos_castle', label: 'Óbidos, Obidos' },
  'óbidos': { base: '/images/portugalia/obidos/obidos_castle', label: 'Óbidos, Obidos' },
  'obidos obidos': { base: '/images/portugalia/obidos/obidos_castle', label: 'Óbidos, Obidos' },
  'evora': { base: '/images/portugalia/evora/evora_temple', label: 'Évora, Evora' },
  'évora': { base: '/images/portugalia/evora/evora_temple', label: 'Évora, Evora' },
  'evora evora': { base: '/images/portugalia/evora/evora_temple', label: 'Évora, Evora' },
  'funchal': { base: '/images/portugalia/funchal/funchal_madeira', label: 'Funchal, Funchal' },
  'lagos portugal': { base: '/images/portugalia/lagos-portugal/lagos_algarve', label: 'Lagos, Lagos Portugal' },
  'lagos': { base: '/images/portugalia/lagos-portugal/lagos_algarve', label: 'Lagos, Lagos Portugal' },
  'lagos lagos portugal': { base: '/images/portugalia/lagos-portugal/lagos_algarve', label: 'Lagos, Lagos Portugal' },

  // === ROMANIA ===
  'bucuresti': { base: '/images/romania/bucuresti/bucharest_old_center', label: 'București, Bucuresti' },
  'bucurești': { base: '/images/romania/bucuresti/bucharest_old_center', label: 'București, Bucuresti' },
  'bucuresti bucuresti': { base: '/images/romania/bucuresti/bucharest_old_center', label: 'București, Bucuresti' },
  'cluj': { base: '/images/romania/cluj/cluj_central_square', label: 'Cluj-Napoca, Cluj' },
  'cluj-napoca': { base: '/images/romania/cluj/cluj_central_square', label: 'Cluj-Napoca, Cluj' },
  'cluj-napoca cluj': { base: '/images/romania/cluj/cluj_central_square', label: 'Cluj-Napoca, Cluj' },
  'timisoara': { base: '/images/romania/timisoara/timisoara_union_square', label: 'Timișoara, Timisoara' },
  'timișoara': { base: '/images/romania/timisoara/timisoara_union_square', label: 'Timișoara, Timisoara' },
  'timisoara timisoara': { base: '/images/romania/timisoara/timisoara_union_square', label: 'Timișoara, Timisoara' },
  'iasi': { base: '/images/romania/iasi/iasi_palace_culture', label: 'Iași, Iasi' },
  'iași': { base: '/images/romania/iasi/iasi_palace_culture', label: 'Iași, Iasi' },
  'iasi iasi': { base: '/images/romania/iasi/iasi_palace_culture', label: 'Iași, Iasi' },
  'sibiu': { base: '/images/romania/sibiu/sibiu_large_square', label: 'Sibiu, Sibiu' },
  'sighisoara': { base: '/images/romania/sighisoara/sighisoara_citadel', label: 'Sighișoara, Sighisoara' },
  'sighișoara': { base: '/images/romania/sighisoara/sighisoara_citadel', label: 'Sighișoara, Sighisoara' },
  'sighisoara sighisoara': { base: '/images/romania/sighisoara/sighisoara_citadel', label: 'Sighișoara, Sighisoara' },
  'constanta': { base: '/images/romania/constanta/constanta_casino', label: 'Constanța, Constanta' },
  'constanța': { base: '/images/romania/constanta/constanta_casino', label: 'Constanța, Constanta' },
  'constanta constanta': { base: '/images/romania/constanta/constanta_casino', label: 'Constanța, Constanta' },
  'tulcea': { base: '/images/romania/tulcea/danube_delta', label: 'Delta Dunării, Tulcea' },
  'delta dunării': { base: '/images/romania/tulcea/danube_delta', label: 'Delta Dunării, Tulcea' },
  'delta dunarii': { base: '/images/romania/tulcea/danube_delta', label: 'Delta Dunării, Tulcea' },
  'delta dunarii tulcea': { base: '/images/romania/tulcea/danube_delta', label: 'Delta Dunării, Tulcea' },

  // === SERBIA ===
  'belgrad': { base: '/images/serbia/belgrad/belgrade_kalemegdan', label: 'Belgrad, Belgrad' },
  'novi sad': { base: '/images/serbia/novi-sad/novi_sad_fortress', label: 'Novi Sad, Novi Sad' },

  // === SLOVACIA ===
  'bratislava': { base: '/images/slovacia/bratislava/bratislava_castle', label: 'Bratislava, Bratislava' },

  // === SLOVENIA ===
  'bled': { base: '/images/slovenia/bled/lake_bled_island', label: 'Lacul Bled, Bled' },
  'lacul bled': { base: '/images/slovenia/bled/lake_bled_island', label: 'Lacul Bled, Bled' },
  'lacul bled bled': { base: '/images/slovenia/bled/lake_bled_island', label: 'Lacul Bled, Bled' },
  'bohinj': { base: '/images/slovenia/bohinj/lake_bohinj', label: 'Lacul Bohinj, Bohinj' },
  'lacul bohinj': { base: '/images/slovenia/bohinj/lake_bohinj', label: 'Lacul Bohinj, Bohinj' },
  'lacul bohinj bohinj': { base: '/images/slovenia/bohinj/lake_bohinj', label: 'Lacul Bohinj, Bohinj' },

  // === SPANIA ===
  'madrid': { base: '/images/spania/madrid/madrid_royal_palace', label: 'Madrid, Madrid' },
  'sevilla': { base: '/images/spania/sevilla/seville_alcazar', label: 'Sevilla, Sevilla' },
  'granada': { base: '/images/spania/granada/granada_alhambra', label: 'Granada, Granada' },
  'toledo': { base: '/images/spania/toledo/toledo_skyline', label: 'Toledo, Toledo' },
  'cordoba': { base: '/images/spania/cordoba/cordoba_mezquita', label: 'Córdoba, Cordoba' },
  'córdoba': { base: '/images/spania/cordoba/cordoba_mezquita', label: 'Córdoba, Cordoba' },
  'cordoba cordoba': { base: '/images/spania/cordoba/cordoba_mezquita', label: 'Córdoba, Cordoba' },
  'san sebastian': { base: '/images/spania/san-sebastian/san_sebastian_concha', label: 'San Sebastián, San Sebastian' },
  'san sebastián': { base: '/images/spania/san-sebastian/san_sebastian_concha', label: 'San Sebastián, San Sebastian' },
  'san sebastian san sebastian': { base: '/images/spania/san-sebastian/san_sebastian_concha', label: 'San Sebastián, San Sebastian' },
  'bilbao': { base: '/images/spania/bilbao/bilbao_guggenheim', label: 'Bilbao, Bilbao' },
  'palma': { base: '/images/spania/palma/palma_cathedral', label: 'Palma de Mallorca, Palma' },
  'palma de mallorca': { base: '/images/spania/palma/palma_cathedral', label: 'Palma de Mallorca, Palma' },
  'palma de mallorca palma': { base: '/images/spania/palma/palma_cathedral', label: 'Palma de Mallorca, Palma' },
  'ronda': { base: '/images/spania/ronda/ronda_gorge_bridge', label: 'Ronda, Ronda' },
  'salamanca': { base: '/images/spania/salamanca/salamanca_plaza_mayor', label: 'Salamanca, Salamanca' },
  'segovia': { base: '/images/spania/segovia/segovia_aqueduct', label: 'Segovia, Segovia' },
  'tenerife': { base: '/images/spania/tenerife/tenerife_teide', label: 'Tenerife, Tenerife' },

  // === SUEDIA ===
  'stockholm': { base: '/images/suedia/stockholm/stockholm_gamla_stan', label: 'Stockholm, Stockholm' },
  'gothenburg': { base: '/images/suedia/gothenburg/gothenburg_harbor', label: 'Göteborg, Gothenburg' },
  'göteborg': { base: '/images/suedia/gothenburg/gothenburg_harbor', label: 'Göteborg, Gothenburg' },
  'goteborg': { base: '/images/suedia/gothenburg/gothenburg_harbor', label: 'Göteborg, Gothenburg' },
  'goteborg gothenburg': { base: '/images/suedia/gothenburg/gothenburg_harbor', label: 'Göteborg, Gothenburg' },
  'malmo': { base: '/images/suedia/malmo/malmo_oresund', label: 'Malmö, Malmo' },
  'malmö': { base: '/images/suedia/malmo/malmo_oresund', label: 'Malmö, Malmo' },
  'malmo malmo': { base: '/images/suedia/malmo/malmo_oresund', label: 'Malmö, Malmo' },

  // === ELVETIA ===
  'zurich': { base: '/images/elvetia/zurich/zurich_lake_view', label: 'Zürich, Zurich' },
  'zürich': { base: '/images/elvetia/zurich/zurich_lake_view', label: 'Zürich, Zurich' },
  'zurich zurich': { base: '/images/elvetia/zurich/zurich_lake_view', label: 'Zürich, Zurich' },
  'geneva': { base: '/images/elvetia/geneva/geneva_jet_d_eau', label: 'Geneva, Geneva' },
  'lucerna': { base: '/images/elvetia/lucerna/lucerne_chapel_bridge', label: 'Lucerna, Lucerna' },
  'bern': { base: '/images/elvetia/bern/bern_old_city', label: 'Bern, Bern' },
  'interlaken': { base: '/images/elvetia/interlaken/interlaken_jungfrau', label: 'Interlaken, Interlaken' },
  'zermatt': { base: '/images/elvetia/zermatt/zermatt_matterhorn', label: 'Zermatt, Zermatt' },
  'grindelwald': { base: '/images/elvetia/grindelwald/grindelwald_eiger', label: 'Grindelwald, Grindelwald' },
  'montreux': { base: '/images/elvetia/montreux/montreux_chillon', label: 'Montreux, Montreux' },
  'lugano': { base: '/images/elvetia/lugano/lugano_swiss_italy', label: 'Lugano, Lugano' },

  // === ARGENTINA ===
  'buenos aires': { base: '/images/argentina/buenos-aires/buenos_aires_caminito', label: 'Buenos Aires, Buenos Aires' },
  'bariloche': { base: '/images/argentina/bariloche/bariloche_lake', label: 'Bariloche, Bariloche' },
  'salta': { base: '/images/argentina/salta/salta_cathedral', label: 'Salta, Salta' },

  // === BRAZILIA ===
  'rio de janeiro': { base: '/images/brazilia/rio-de-janeiro/rio_de_janeiro_bay', label: 'Rio de Janeiro, Rio De Janeiro' },
  'salvador': { base: '/images/brazilia/salvador/salvador_pelourinho', label: 'Salvador, Salvador' },
  'ouro preto': { base: '/images/brazilia/ouro-preto/ouro_preto_baroque', label: 'Ouro Preto, Ouro Preto' },

  // === CHILE ===
  'valparaiso city': { base: '/images/chile/valparaiso-city/valparaiso_hills', label: 'Valparaíso, Valparaiso City' },
  'valparaíso': { base: '/images/chile/valparaiso-city/valparaiso_hills', label: 'Valparaíso, Valparaiso City' },
  'valparaiso': { base: '/images/chile/valparaiso-city/valparaiso_hills', label: 'Valparaíso, Valparaiso City' },
  'valparaiso valparaiso city': { base: '/images/chile/valparaiso-city/valparaiso_hills', label: 'Valparaíso, Valparaiso City' },
  'san pedro atacama': { base: '/images/chile/san-pedro-atacama/atacama_desert', label: 'Deșertul Atacama, San Pedro Atacama' },
  'deșertul atacama': { base: '/images/chile/san-pedro-atacama/atacama_desert', label: 'Deșertul Atacama, San Pedro Atacama' },
  'desertul atacama': { base: '/images/chile/san-pedro-atacama/atacama_desert', label: 'Deșertul Atacama, San Pedro Atacama' },
  'desertul atacama san pedro atacama': { base: '/images/chile/san-pedro-atacama/atacama_desert', label: 'Deșertul Atacama, San Pedro Atacama' },

  // === COLUMBIA ===
  'medellin': { base: '/images/columbia/medellin/medellin_city', label: 'Medellín, Medellin' },
  'medellín': { base: '/images/columbia/medellin/medellin_city', label: 'Medellín, Medellin' },
  'medellin medellin': { base: '/images/columbia/medellin/medellin_city', label: 'Medellín, Medellin' },
  'cartagena city': { base: '/images/columbia/cartagena-city/cartagena_old_city', label: 'Cartagena, Cartagena City' },
  'cartagena': { base: '/images/columbia/cartagena-city/cartagena_old_city', label: 'Cartagena, Cartagena City' },
  'cartagena cartagena city': { base: '/images/columbia/cartagena-city/cartagena_old_city', label: 'Cartagena, Cartagena City' },

  // === ECUADOR ===
  'quito': { base: '/images/ecuador/quito/quito_colonial', label: 'Quito, Quito' },

  // === MEXIC ===
  'mexico city': { base: '/images/mexic/mexico-city/mexico_city_zocalo', label: 'Mexico City, Mexico City' },
  'guanajuato': { base: '/images/mexic/guanajuato/guanajuato_city', label: 'Guanajuato, Guanajuato' },
  'oaxaca': { base: '/images/mexic/oaxaca/oaxaca_colonial', label: 'Oaxaca, Oaxaca' },
  'chichen itza': { base: '/images/mexic/chichen-itza/chichen_itza_pyramid', label: 'Chichén Itzá, Chichen Itza' },
  'chichén itzá': { base: '/images/mexic/chichen-itza/chichen_itza_pyramid', label: 'Chichén Itzá, Chichen Itza' },
  'chichen itza chichen itza': { base: '/images/mexic/chichen-itza/chichen_itza_pyramid', label: 'Chichén Itzá, Chichen Itza' },
  'tulum': { base: '/images/mexic/tulum/tulum_ruins_sea', label: 'Tulum, Tulum' },

  // === PERU ===
  'cusco city': { base: '/images/peru/cusco-city/cusco_plaza_armas', label: 'Cusco, Cusco City' },
  'cusco': { base: '/images/peru/cusco-city/cusco_plaza_armas', label: 'Cusco, Cusco City' },
  'cusco cusco city': { base: '/images/peru/cusco-city/cusco_plaza_armas', label: 'Cusco, Cusco City' },
  'lima': { base: '/images/peru/lima/lima_miraflores', label: 'Lima, Lima' },

  // === URUGUAY ===
  'montevideo': { base: '/images/uruguay/montevideo/montevideo_rambla', label: 'Montevideo, Montevideo' },

  // === CHINA ===
  'beijing': { base: '/images/china/beijing/great_wall_china', label: 'Marele Zid Chinezesc, Beijing' },
  'marele zid chinezesc': { base: '/images/china/beijing/great_wall_china', label: 'Marele Zid Chinezesc, Beijing' },
  'marele zid chinezesc beijing': { base: '/images/china/beijing/great_wall_china', label: 'Marele Zid Chinezesc, Beijing' },
  'beijing city': { base: '/images/china/beijing-city/beijing_forbidden_city', label: 'Beijing, Beijing City' },
  'beijing': { base: '/images/china/beijing-city/beijing_forbidden_city', label: 'Beijing, Beijing City' },
  'beijing beijing city': { base: '/images/china/beijing-city/beijing_forbidden_city', label: 'Beijing, Beijing City' },
  'shanghai': { base: '/images/china/shanghai/shanghai_bund', label: 'Shanghai, Shanghai' },
  'guilin': { base: '/images/china/guilin/guilin_li_river', label: 'Guilin, Guilin' },
  'hong kong': { base: '/images/china/hong-kong/hong_kong_harbour', label: 'Hong Kong, Hong Kong' },
  'lijiang': { base: '/images/china/lijiang/lijiang_old_town', label: 'Lijiang, Lijiang' },

  // === INDIA ===
  'jaipur': { base: '/images/india/jaipur/jaipur_hawa_mahal', label: 'Jaipur, Jaipur' },
  'udaipur': { base: '/images/india/udaipur/udaipur_lake_palace', label: 'Udaipur, Udaipur' },
  'alleppey': { base: '/images/india/alleppey/kerala_backwaters', label: 'Kerala, Alleppey' },
  'kerala': { base: '/images/india/alleppey/kerala_backwaters', label: 'Kerala, Alleppey' },
  'kerala alleppey': { base: '/images/india/alleppey/kerala_backwaters', label: 'Kerala, Alleppey' },
  'varanasi': { base: '/images/india/varanasi/varanasi_ghats', label: 'Varanasi, Varanasi' },
  'mysore': { base: '/images/india/mysore/mysore_palace', label: 'Mysore, Mysore' },

  // === INDONEZIA ===
  'tanah lot': { base: '/images/indonezia/tanah-lot/bali_tanah_lot', label: 'Bali - Tanah Lot, Tanah Lot' },
  'bali - tanah lot': { base: '/images/indonezia/tanah-lot/bali_tanah_lot', label: 'Bali - Tanah Lot, Tanah Lot' },
  'bali - tanah lot tanah lot': { base: '/images/indonezia/tanah-lot/bali_tanah_lot', label: 'Bali - Tanah Lot, Tanah Lot' },
  'yogyakarta': { base: '/images/indonezia/yogyakarta/yogyakarta_prambanan', label: 'Yogyakarta, Yogyakarta' },
  'komodo': { base: '/images/indonezia/komodo/komodo_pink_beach', label: 'Insulele Komodo, Komodo' },
  'insulele komodo': { base: '/images/indonezia/komodo/komodo_pink_beach', label: 'Insulele Komodo, Komodo' },
  'insulele komodo komodo': { base: '/images/indonezia/komodo/komodo_pink_beach', label: 'Insulele Komodo, Komodo' },

  // === IORDANIA ===
  'wadi rum': { base: '/images/iordania/wadi-rum/wadi_rum_desert', label: 'Wadi Rum, Wadi Rum' },

  // === JAPONIA ===
  'tokyo': { base: '/images/japonia/tokyo/tokyo_mount_fuji', label: 'Tokyo, Tokyo' },
  'arashiyama': { base: '/images/japonia/arashiyama/kyoto_arashiyama', label: 'Kyoto - Bamboo Grove, Arashiyama' },
  'kyoto - bamboo grove': { base: '/images/japonia/arashiyama/kyoto_arashiyama', label: 'Kyoto - Bamboo Grove, Arashiyama' },
  'kyoto - bamboo grove arashiyama': { base: '/images/japonia/arashiyama/kyoto_arashiyama', label: 'Kyoto - Bamboo Grove, Arashiyama' },
  'osaka': { base: '/images/japonia/osaka/osaka_castle_sakura', label: 'Osaka, Osaka' },
  'hakone': { base: '/images/japonia/hakone/hakone_fuji_lake', label: 'Hakone, Hakone' },
  'nara': { base: '/images/japonia/nara/nara_deer_temple', label: 'Nara, Nara' },

  // === NEPAL ===
  'kathmandu': { base: '/images/nepal/kathmandu/kathmandu_boudhanath', label: 'Kathmandu, Kathmandu' },
  'pokhara': { base: '/images/nepal/pokhara/pokhara_machapuchare', label: 'Pokhara, Pokhara' },

  // === SINGAPORE ===
  'singapore gardens': { base: '/images/singapore/singapore-gardens/singapore_supertrees', label: 'Singapore - Gardens by the Bay, Singapore Gardens' },
  'singapore - gardens by the bay': { base: '/images/singapore/singapore-gardens/singapore_supertrees', label: 'Singapore - Gardens by the Bay, Singapore Gardens' },
  'singapore - gardens by the bay singapore gardens': { base: '/images/singapore/singapore-gardens/singapore_supertrees', label: 'Singapore - Gardens by the Bay, Singapore Gardens' },

  // === SRI-LANKA ===
  'sigiriya': { base: '/images/sri-lanka/sigiriya/sigiriya_lion_rock', label: 'Sigiriya, Sigiriya' },

  // === TAILANDA ===
  'bangkok': { base: '/images/tailanda/bangkok/bangkok_wat_arun', label: 'Bangkok, Bangkok' },
  'chiang mai': { base: '/images/tailanda/chiang-mai/chiang_mai_doi_suthep', label: 'Chiang Mai, Chiang Mai' },
  'phi phi island': { base: '/images/tailanda/phi-phi-island/phi_phi_islands', label: 'Insulele Phi Phi, Phi Phi Island' },
  'insulele phi phi': { base: '/images/tailanda/phi-phi-island/phi_phi_islands', label: 'Insulele Phi Phi, Phi Phi Island' },
  'insulele phi phi phi phi island': { base: '/images/tailanda/phi-phi-island/phi_phi_islands', label: 'Insulele Phi Phi, Phi Phi Island' },

  // === TURCIA ===
  'istanbul city': { base: '/images/turcia/istanbul-city/istanbul_hagia_sophia', label: 'Istanbul, Istanbul City' },
  'istanbul': { base: '/images/turcia/istanbul-city/istanbul_hagia_sophia', label: 'Istanbul, Istanbul City' },
  'istanbul istanbul city': { base: '/images/turcia/istanbul-city/istanbul_hagia_sophia', label: 'Istanbul, Istanbul City' },
  'ephesus': { base: '/images/turcia/ephesus/ephesus_ruins', label: 'Efes, Ephesus' },
  'efes': { base: '/images/turcia/ephesus/ephesus_ruins', label: 'Efes, Ephesus' },
  'efes ephesus': { base: '/images/turcia/ephesus/ephesus_ruins', label: 'Efes, Ephesus' },
  'pamukkale': { base: '/images/turcia/pamukkale/pamukkale_terraces', label: 'Pamukkale, Pamukkale' },

  // === VIETNAM ===
  'hanoi': { base: '/images/vietnam/hanoi/hanoi_hoan_kiem', label: 'Hanoi, Hanoi' },
  'hue': { base: '/images/vietnam/hue/hue_imperial_city', label: 'Hue, Hue' },
  'sapa': { base: '/images/vietnam/sapa/sapa_terraces', label: 'Sapa, Sapa' },

  // === MAROC ===
  'marrakech': { base: '/images/maroc/marrakech/marrakech_medina', label: 'Marrakech, Marrakech' },
  'chefchaouen': { base: '/images/maroc/chefchaouen/chefchaouen_blue_city', label: 'Chefchaouen, Chefchaouen' },
  'fes': { base: '/images/maroc/fes/fes_medina', label: 'Fes, Fes' },

  // === AFRICA-DE-SUD ===
  'cape town': { base: '/images/africa-de-sud/cape-town/cape_town_table_mountain', label: 'Cape Town, Cape Town' },

  // === TANZANIA ===
  'zanzibar': { base: '/images/tanzania/zanzibar/zanzibar_stone_town', label: 'Zanzibar, Zanzibar' },

  // === ISRAEL ===
  'ierusalim': { base: '/images/israel/ierusalim/jerusalem_old_city', label: 'Ierusalim, Ierusalim' },

  // === AUSTRALIA ===
  'sydney': { base: '/images/australia/sydney/sydney_opera_house', label: 'Sydney, Sydney' },
  'melbourne': { base: '/images/australia/melbourne/melbourne_laneways', label: 'Melbourne, Melbourne' },

  // === NOUA-ZEELANDA ===
  'queenstown': { base: '/images/noua-zeelanda/queenstown/queenstown_wakatipu', label: 'Queenstown, Queenstown' },
  'milford sound': { base: '/images/noua-zeelanda/milford-sound/milford_sound', label: 'Milford Sound, Milford Sound' },

  // === SCENERY ===
  'lac alpin': { base: '/images/scenery/lac-alpin/scenery_alpine_lake', label: 'Lac Alpin, Lac Alpin' },
  'plaja tropicala': { base: '/images/scenery/plaja-tropicala/scenery_tropical_beach', label: 'Plajă Tropicală, Plaja Tropicala' },
  'plajă tropicală': { base: '/images/scenery/plaja-tropicala/scenery_tropical_beach', label: 'Plajă Tropicală, Plaja Tropicala' },
  'plaja tropicala plaja tropicala': { base: '/images/scenery/plaja-tropicala/scenery_tropical_beach', label: 'Plajă Tropicală, Plaja Tropicala' },
  'padure toamna': { base: '/images/scenery/padure-toamna/scenery_autumn_forest', label: 'Pădure de Toamnă, Padure Toamna' },
  'pădure de toamnă': { base: '/images/scenery/padure-toamna/scenery_autumn_forest', label: 'Pădure de Toamnă, Padure Toamna' },
  'padure de toamna': { base: '/images/scenery/padure-toamna/scenery_autumn_forest', label: 'Pădure de Toamnă, Padure Toamna' },
  'padure de toamna padure toamna': { base: '/images/scenery/padure-toamna/scenery_autumn_forest', label: 'Pădure de Toamnă, Padure Toamna' },
  'lavanda': { base: '/images/scenery/lavanda/scenery_lavender_fields', label: 'Câmpuri de Lavandă, Lavanda' },
  'câmpuri de lavandă': { base: '/images/scenery/lavanda/scenery_lavender_fields', label: 'Câmpuri de Lavandă, Lavanda' },
  'campuri de lavanda': { base: '/images/scenery/lavanda/scenery_lavender_fields', label: 'Câmpuri de Lavandă, Lavanda' },
  'campuri de lavanda lavanda': { base: '/images/scenery/lavanda/scenery_lavender_fields', label: 'Câmpuri de Lavandă, Lavanda' },
  'ciresi': { base: '/images/scenery/ciresi/scenery_cherry_blossom_park', label: 'Cireși în Floare, Ciresi' },
  'cireși în floare': { base: '/images/scenery/ciresi/scenery_cherry_blossom_park', label: 'Cireși în Floare, Ciresi' },
  'ciresi in floare': { base: '/images/scenery/ciresi/scenery_cherry_blossom_park', label: 'Cireși în Floare, Ciresi' },
  'ciresi in floare ciresi': { base: '/images/scenery/ciresi/scenery_cherry_blossom_park', label: 'Cireși în Floare, Ciresi' },
  'munti iarna': { base: '/images/scenery/munti-iarna/scenery_snowy_mountains', label: 'Munți Înzăpeziți, Munti Iarna' },
  'munți înzăpeziți': { base: '/images/scenery/munti-iarna/scenery_snowy_mountains', label: 'Munți Înzăpeziți, Munti Iarna' },
  'munti inzapeziti': { base: '/images/scenery/munti-iarna/scenery_snowy_mountains', label: 'Munți Înzăpeziți, Munti Iarna' },
  'munti inzapeziti munti iarna': { base: '/images/scenery/munti-iarna/scenery_snowy_mountains', label: 'Munți Înzăpeziți, Munti Iarna' },
  'toscana': { base: '/images/scenery/toscana/scenery_tuscan_hills', label: 'Dealurile Toscane, Toscana' },
  'dealurile toscane': { base: '/images/scenery/toscana/scenery_tuscan_hills', label: 'Dealurile Toscane, Toscana' },
  'dealurile toscane toscana': { base: '/images/scenery/toscana/scenery_tuscan_hills', label: 'Dealurile Toscane, Toscana' },
  'mediterana': { base: '/images/scenery/mediterana/scenery_mediterranean_coast', label: 'Coastă Mediteraneană, Mediterana' },
  'coastă mediteraneană': { base: '/images/scenery/mediterana/scenery_mediterranean_coast', label: 'Coastă Mediteraneană, Mediterana' },
  'coasta mediteraneana': { base: '/images/scenery/mediterana/scenery_mediterranean_coast', label: 'Coastă Mediteraneană, Mediterana' },
  'coasta mediteraneana mediterana': { base: '/images/scenery/mediterana/scenery_mediterranean_coast', label: 'Coastă Mediteraneană, Mediterana' },
  'vie toamna': { base: '/images/scenery/vie-toamna/scenery_vineyard_sunset', label: 'Vie la Apus, Vie Toamna' },
  'vie la apus': { base: '/images/scenery/vie-toamna/scenery_vineyard_sunset', label: 'Vie la Apus, Vie Toamna' },
  'vie la apus vie toamna': { base: '/images/scenery/vie-toamna/scenery_vineyard_sunset', label: 'Vie la Apus, Vie Toamna' },
  'fiord': { base: '/images/scenery/fiord/scenery_norwegian_fjord', label: 'Fiord Norvegian, Fiord' },
  'fiord norvegian': { base: '/images/scenery/fiord/scenery_norwegian_fjord', label: 'Fiord Norvegian, Fiord' },
  'fiord norvegian fiord': { base: '/images/scenery/fiord/scenery_norwegian_fjord', label: 'Fiord Norvegian, Fiord' },
  'cascada': { base: '/images/scenery/cascada/scenery_tropical_waterfall', label: 'Cascadă Tropicală, Cascada' },
  'cascadă tropicală': { base: '/images/scenery/cascada/scenery_tropical_waterfall', label: 'Cascadă Tropicală, Cascada' },
  'cascada tropicala': { base: '/images/scenery/cascada/scenery_tropical_waterfall', label: 'Cascadă Tropicală, Cascada' },
  'cascada tropicala cascada': { base: '/images/scenery/cascada/scenery_tropical_waterfall', label: 'Cascadă Tropicală, Cascada' },
  'desert apus': { base: '/images/scenery/desert-apus/scenery_desert_dunes', label: 'Apus în Deșert, Desert Apus' },
  'apus în deșert': { base: '/images/scenery/desert-apus/scenery_desert_dunes', label: 'Apus în Deșert, Desert Apus' },
  'apus in desert': { base: '/images/scenery/desert-apus/scenery_desert_dunes', label: 'Apus în Deșert, Desert Apus' },
  'apus in desert desert apus': { base: '/images/scenery/desert-apus/scenery_desert_dunes', label: 'Apus în Deșert, Desert Apus' },
  'canal toamna': { base: '/images/scenery/canal-toamna/scenery_autumn_canal', label: 'Canal la Toamnă, Canal Toamna' },
  'canal la toamnă': { base: '/images/scenery/canal-toamna/scenery_autumn_canal', label: 'Canal la Toamnă, Canal Toamna' },
  'canal la toamna': { base: '/images/scenery/canal-toamna/scenery_autumn_canal', label: 'Canal la Toamnă, Canal Toamna' },
  'canal la toamna canal toamna': { base: '/images/scenery/canal-toamna/scenery_autumn_canal', label: 'Canal la Toamnă, Canal Toamna' },
  'pajiste': { base: '/images/scenery/pajiste/scenery_spring_meadow', label: 'Pajiște de Primăvară, Pajiste' },
  'pajiște de primăvară': { base: '/images/scenery/pajiste/scenery_spring_meadow', label: 'Pajiște de Primăvară, Pajiste' },
  'pajiste de primavara': { base: '/images/scenery/pajiste/scenery_spring_meadow', label: 'Pajiște de Primăvară, Pajiste' },
  'pajiste de primavara pajiste': { base: '/images/scenery/pajiste/scenery_spring_meadow', label: 'Pajiște de Primăvară, Pajiste' },
  'ocean apus': { base: '/images/scenery/ocean-apus/scenery_ocean_sunset', label: 'Apus pe Ocean, Ocean Apus' },
  'apus pe ocean': { base: '/images/scenery/ocean-apus/scenery_ocean_sunset', label: 'Apus pe Ocean, Ocean Apus' },
  'apus pe ocean ocean apus': { base: '/images/scenery/ocean-apus/scenery_ocean_sunset', label: 'Apus pe Ocean, Ocean Apus' },
  'vale cetoasa': { base: '/images/scenery/vale-cetoasa/scenery_misty_valley', label: 'Vale Cețoasă, Vale Cetoasa' },
  'vale cețoasă': { base: '/images/scenery/vale-cetoasa/scenery_misty_valley', label: 'Vale Cețoasă, Vale Cetoasa' },
  'vale cetoasa vale cetoasa': { base: '/images/scenery/vale-cetoasa/scenery_misty_valley', label: 'Vale Cețoasă, Vale Cetoasa' },
  'strada medievala': { base: '/images/scenery/strada-medievala/scenery_cobblestone_street', label: 'Stradă Medievală, Strada Medievala' },
  'stradă medievală': { base: '/images/scenery/strada-medievala/scenery_cobblestone_street', label: 'Stradă Medievală, Strada Medievala' },
  'strada medievala strada medievala': { base: '/images/scenery/strada-medievala/scenery_cobblestone_street', label: 'Stradă Medievală, Strada Medievala' },
  'sat iarna': { base: '/images/scenery/sat-iarna/scenery_snowy_village', label: 'Sat de Iarnă, Sat Iarna' },
  'sat de iarnă': { base: '/images/scenery/sat-iarna/scenery_snowy_village', label: 'Sat de Iarnă, Sat Iarna' },
  'sat de iarna': { base: '/images/scenery/sat-iarna/scenery_snowy_village', label: 'Sat de Iarnă, Sat Iarna' },
  'sat de iarna sat iarna': { base: '/images/scenery/sat-iarna/scenery_snowy_village', label: 'Sat de Iarnă, Sat Iarna' },
  'vela': { base: '/images/scenery/vela/scenery_sailing_sunset', label: 'Velă pe Mare, Vela' },
  'velă pe mare': { base: '/images/scenery/vela/scenery_sailing_sunset', label: 'Velă pe Mare, Vela' },
  'vela pe mare': { base: '/images/scenery/vela/scenery_sailing_sunset', label: 'Velă pe Mare, Vela' },
  'vela pe mare vela': { base: '/images/scenery/vela/scenery_sailing_sunset', label: 'Velă pe Mare, Vela' },
  'gradina tropicala': { base: '/images/scenery/gradina-tropicala/scenery_tropical_garden', label: 'Grădină Tropicală, Gradina Tropicala' },
  'grădină tropicală': { base: '/images/scenery/gradina-tropicala/scenery_tropical_garden', label: 'Grădină Tropicală, Gradina Tropicala' },
  'gradina tropicala gradina tropicala': { base: '/images/scenery/gradina-tropicala/scenery_tropical_garden', label: 'Grădină Tropicală, Gradina Tropicala' },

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
// Modul "strict" (default true) face match doar exact pe cuvinte întregi din normalizat,
// evitând false positive ca "Budapest" → "paris" pentru că "par" e prefix.
function findImageFor(text, options) {
  if (!text) return null;
  const opts = options || {};
  const strict = opts.strict !== false; // default strict
  const normalized = normalizeForMatch(text);
  if (!normalized) return null;

  // 1) Match direct (cuvântul exact normalizat — egalitate stricta)
  if (IMAGE_MAP[normalized]) {
    const m = IMAGE_MAP[normalized];
    if (m.disabled) return null; // imagini marcate cu defecte (text greșit etc.)
    return {
      square: m.base + '_square.webp',
      horizontal: m.base + '_horizontal.webp',
      vertical: m.base + '_vertical.webp',
      label: m.label
    };
  }

  // 2) Match pe cuvinte întregi — split text în cuvinte, vedem dacă vreunul e cheie
  // Asta e mai sigur decât includes() — "budapest" NU se va potrivi cu "paris"
  const words = normalized.split(/\s+/);
  for (const w of words) {
    if (w.length >= 4 && IMAGE_MAP[w]) {
      const m = IMAGE_MAP[w];
      if (m.disabled) continue;
      return {
        square: m.base + '_square.webp',
        horizontal: m.base + '_horizontal.webp',
        vertical: m.base + '_vertical.webp',
        label: m.label
      };
    }
  }

  // 3) Match parțial doar dacă strict=false (folosit doar în atracții)
  // Și doar dacă potrivirea e suficient de specifică (cheia să fie >= 5 caractere)
  if (!strict) {
    for (const key in IMAGE_MAP) {
      if (key.length < 5) continue; // evităm "roma", "paris" prea scurte
      if (normalized.includes(key)) {
        const m = IMAGE_MAP[key];
        if (m.disabled) continue;
        return {
          square: m.base + '_square.webp',
          horizontal: m.base + '_horizontal.webp',
          vertical: m.base + '_vertical.webp',
          label: m.label
        };
      }
    }
  }

  return null;
}

// Caută imagini pentru un plan: primește lista de orașe + atracții și returnează prima imagine găsită
function findCoverImageForPlan(plan) {
  if (!plan) return null;
  // Strategie: căutăm DOAR pe numele orașelor (NU pe atracții/hoteluri — confuzii ca "Párisi Hotel")
  // Și DOAR pentru orașe cu coordonate confirmate (au fost geocodate efectiv).

  if (plan.cities && Array.isArray(plan.cities)) {
    // Sărim peste origine (primul) pentru roundtrip
    const startIdx = plan.cities.length > 1 ? 1 : 0;
    for (let i = startIdx; i < plan.cities.length; i++) {
      const c = plan.cities[i];
      if (c.name && c.lat != null && c.lng != null) {
        const found = findImageFor(c.name, { strict: true });
        if (found) return found;
      }
    }
  }
  return null;
}

// Pentru un oraș specific, caută cea mai potrivită imagine
function findImageForCity(city) {
  if (!city) return null;
  // STRICT: căutăm DOAR pe numele orașului (nu pe atracții — ar putea fi hotel cu nume confuz)
  // Asta evită false-positive ca "Párisi Udvar Hotel Budapest" → match cu Paris
  if (city.name) {
    const found = findImageFor(city.name, { strict: true });
    if (found) return found;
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
