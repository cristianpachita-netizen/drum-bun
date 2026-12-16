// Textele paginii „Expediții”, pe limbi. Prețurile sunt în expeditions.js ({p1} {p2} {p3}).
// O limbă lipsă aici înseamnă doar că pagina nu există încă în limba aceea.
module.exports = {
  ro: {
    slug: 'expeditii', nav: 'Expediții',
    title: 'Expediții cu mașina de 30–360 de zile: plan la comandă',
    desc: 'Plan la comandă pentru expediții lungi cu mașina, de la 30 la 360 de zile: etape, vize, acte, anotimpuri, buget și fișier GPS. Trimite cererea gratuit.',
    h1: 'Expediții de 30 până la 360 de zile',
    lead: 'De la turul Scandinaviei până la Cape Town – Nordkapp. Ne spui de unde pleci, unde vrei să ajungi și cât timp ai, iar noi îți pregătim planul.',
    cta: 'Trimite o cerere',
    ideasH: 'Câteva idei de pornire',
    ideas: [
      ['Nordkapp și Scandinavia', 'De acasă până în capătul de nord al Europei și înapoi, cu fiordurile norvegiene și Laponia pe drum.', 45, 'Nordkapp'],
      ['Cape Town – Nordkapp', 'Din sudul Africii până în nordul Europei. Acum nu se poate trece prin Sudan pe un drum continuu, așa că pornim de la varianta prin vestul Africii.', 180, 'Nordkapp', 'Cape Town'],
      ['Drumul Mătăsii', 'Din Europa până în Asia Centrală. Traseul exact depinde de granițele deschise în perioada în care pleci.', 120, 'Samarkand']
    ],
    pick: 'Pornesc de aici',
    packH: 'Cât costă', vat: 'Prețuri orientative pentru un plan, cu TVA inclus. Nu includ vizele, cazarea, transportul sau asigurările.',
    packs: [['Europa mare', '30–60 de zile, numai în Europa'], ['Expediție', 'până la 120 de zile, pe orice continent'], ['Expediție lungă', '121–360 de zile, pe orice continent']],
    getH: 'Ce primești',
    get: [
      'Traseul pe etape, cu zile de odihnă și variante de ocolire',
      'Vizele și actele necesare pentru tine și pentru mașină, în ordinea în care trebuie făcute',
      'Anotimpul potrivit pentru fiecare zonă: ploi, zăpadă, căldură',
      'Bugetul pe țări: carburant, taxe, cazare, mâncare',
      'Hartă, PDF și fișier GPS',
      'O actualizare înainte de plecare'
    ],
    howH: 'Cum funcționează',
    how: ['Trimiți cererea. Nu plătești nimic.', 'Îți răspundem pe email, spunem dacă traseul se poate face și confirmăm prețul.', 'După ce cazi de acord, pregătim planul cu ajutorul AI, iar un om îl verifică înainte să ți-l trimitem.'],
    formH: 'Cererea ta',
    f: { from: 'De unde pleci', to: 'Unde vrei să ajungi', days: 'Câte zile ai (30–360)', when: 'Când vrei să pleci', whenPh: 'de ex. mai 2027', people: 'Câte persoane', vehicle: 'Cu ce mergi', email: 'Emailul tău', note: 'Ce ar trebui să mai știm', notePh: 'Locuri pe care vrei să le vezi, buget, experiență, țări pe care vrei să le eviți' },
    vehicles: { car: 'Mașină obișnuită', suv: 'Mașină 4x4', camper: 'Autorulotă sau camper', moto: 'Motocicletă', rent: 'Mașină închiriată' },
    send: 'Trimite cererea', sending: 'Se trimite…',
    privacy: 'Folosim datele doar ca să răspundem la cerere și le ștergem după cel mult 12 luni, sau mai devreme, dacă ne ceri la contact@drum-bun.eu.',
    ok: 'Am primit cererea. Îți răspundem la adresa {email}.',
    err: 'Cererea nu a putut fi trimisă. Încearcă din nou sau scrie-ne la contact@drum-bun.eu.',
    errFields: 'Verifică adresa de email, locurile și numărul de zile (între 30 și 360).',
    errLimit: 'Ai trimis deja mai multe cereri azi. Scrie-ne la contact@drum-bun.eu.',
    faqH: 'Întrebări frecvente',
    faq: [
      ['Este o excursie organizată?', 'Nu. Primești un plan, iar călătoria o faci pe cont propriu. Nu vindem cazare, transport sau vize și nu trimitem un ghid cu tine.'],
      ['Îmi garantați că granițele vor fi deschise?', 'Nu, asta nu poate garanta nimeni. Regulile și situația de siguranță se schimbă, de aceea trebuie să verifici recomandările oficiale de călătorie ale țării tale înainte de plecare și pe drum.'],
      ['Puteți refuza o cerere?', 'Da. Dacă traseul trece printr-o zonă prea periculoasă sau nu se poate face în timpul pe care îl ai, îți spunem și, dacă există, îți propunem o altă variantă.'],
      ['Când plătesc?', 'Doar după ce am discutat traseul și ai acceptat prețul. Cererea e gratuită și nu te obligă la nimic.']
    ]
  },
  en: {
    slug: 'expeditions', nav: 'Expeditions',
    title: 'Overland expeditions of 30–360 days: custom route plans',
    desc: 'Custom plans for long overland trips of 30 to 360 days: stages, visas, paperwork, seasons, budget and a GPS file. Sending a request is free.',
    h1: 'Expeditions of 30 to 360 days',
    lead: 'From a tour of Scandinavia to Cape Town – North Cape. Tell us where you start, where you want to go and how much time you have, and we will prepare the plan.',
    cta: 'Send a request',
    ideasH: 'A few ideas to start from',
    ideas: [
      ['North Cape and Scandinavia', 'From home to the northern edge of Europe and back, with the Norwegian fjords and Lapland on the way.', 45, 'North Cape'],
      ['Cape Town – North Cape', 'From the south of Africa to the north of Europe. Sudan cannot currently be crossed as part of one continuous drive, so we start from the western route through Africa.', 180, 'North Cape', 'Cape Town'],
      ['The Silk Road', 'From Europe to Central Asia. The exact route depends on which borders are open when you travel.', 120, 'Samarkand']
    ],
    pick: 'Start from this',
    packH: 'What it costs', vat: 'Indicative prices per plan, VAT included. Visas, accommodation, transport and insurance are not included.',
    packs: [['Grand Europe', '30–60 days, within Europe only'], ['Expedition', 'up to 120 days, on any continent'], ['Long expedition', '121–360 days, on any continent']],
    getH: 'What you get',
    get: [
      'The route in stages, with rest days and alternatives if a road is closed',
      'The visas and documents you and your vehicle need, in the order to arrange them',
      'The right season for each region: rain, snow, heat',
      'A budget by country: fuel, tolls, accommodation, food',
      'A map, a PDF and a GPS file',
      'One update before you leave'
    ],
    howH: 'How it works',
    how: ['You send the request. You pay nothing.', 'We reply by email, tell you whether the route is feasible and confirm the price.', 'Once you agree, we prepare the plan with the help of AI, and a person checks it before we send it to you.'],
    formH: 'Your request',
    f: { from: 'Where you start', to: 'Where you want to go', days: 'How many days you have (30–360)', when: 'When you want to leave', whenPh: 'e.g. May 2027', people: 'Number of people', vehicle: 'Your vehicle', email: 'Your email', note: 'Anything else we should know', notePh: 'Places you want to see, budget, experience, countries you would rather avoid' },
    vehicles: { car: 'Ordinary car', suv: '4x4', camper: 'Motorhome or campervan', moto: 'Motorcycle', rent: 'Rental car' },
    send: 'Send request', sending: 'Sending…',
    privacy: 'We use your details only to answer your request and delete them after 12 months at the latest, or sooner if you ask us at contact@drum-bun.eu.',
    ok: 'We have received your request. We will reply to {email}.',
    err: 'The request could not be sent. Please try again or write to contact@drum-bun.eu.',
    errFields: 'Please check the email address, the places and the number of days (30 to 360).',
    errLimit: 'You have already sent several requests today. Please write to contact@drum-bun.eu.',
    faqH: 'Frequently asked questions',
    faq: [
      ['Is this an organised tour?', 'No. You get a plan and travel independently. We do not sell accommodation, transport or visas, and no guide travels with you.'],
      ['Do you guarantee that borders will be open?', 'No, nobody can. Rules and the security situation change, so check your own government’s official travel advice before you leave and along the way.'],
      ['Can you turn down a request?', 'Yes. If the route crosses an area that is too dangerous, or cannot be done in the time you have, we will tell you and suggest an alternative if there is one.'],
      ['When do I pay?', 'Only after we have discussed the route and you have accepted the price. The request is free and commits you to nothing.']
    ]
  },
  fr: {
    slug: 'expeditions', nav: 'Expéditions',
    title: 'Expéditions en voiture de 30 à 360 jours : plan sur mesure',
    desc: 'Un plan sur mesure pour les grands voyages par la route, de 30 à 360 jours : étapes, visas, documents, saisons, budget et fichier GPS. Demande gratuite.',
    h1: 'Expéditions de 30 à 360 jours',
    lead: 'Du tour de la Scandinavie au trajet Le Cap – cap Nord. Dites-nous d’où vous partez, où vous voulez aller et de combien de temps vous disposez : nous préparons le plan.',
    cta: 'Envoyer une demande',
    ideasH: 'Quelques idées de départ',
    ideas: [
      ['Le cap Nord et la Scandinavie', 'De chez vous jusqu’à l’extrême nord de l’Europe, aller et retour, en passant par les fjords norvégiens et la Laponie.', 45, 'Cap Nord'],
      ['Le Cap – cap Nord', 'Du sud de l’Afrique au nord de l’Europe. La traversée du Soudan n’est pas possible actuellement sur un trajet continu : nous partons donc de la route de l’Afrique de l’Ouest.', 180, 'Cap Nord', 'Le Cap'],
      ['La route de la Soie', 'De l’Europe à l’Asie centrale. L’itinéraire exact dépend des frontières ouvertes au moment de votre voyage.', 120, 'Samarcande']
    ],
    pick: 'Partir de cette idée',
    packH: 'Combien ça coûte', vat: 'Prix indicatifs par plan, TVA comprise. Les visas, l’hébergement, le transport et les assurances ne sont pas inclus.',
    packs: [['Grande Europe', '30 à 60 jours, en Europe uniquement'], ['Expédition', 'jusqu’à 120 jours, sur tous les continents'], ['Longue expédition', '121 à 360 jours, sur tous les continents']],
    getH: 'Ce que vous recevez',
    get: [
      'L’itinéraire par étapes, avec des jours de repos et des solutions de rechange',
      'Les visas et les documents nécessaires pour vous et votre véhicule, dans l’ordre des démarches',
      'La bonne saison pour chaque région : pluies, neige, chaleur',
      'Le budget par pays : carburant, péages, hébergement, repas',
      'Une carte, un PDF et un fichier GPS',
      'Une mise à jour avant le départ'
    ],
    howH: 'Comment ça marche',
    how: ['Vous envoyez votre demande. Vous ne payez rien.', 'Nous vous répondons par e-mail, nous vous disons si l’itinéraire est réalisable et nous confirmons le prix.', 'Une fois votre accord donné, nous préparons le plan avec l’aide de l’IA, et une personne le vérifie avant l’envoi.'],
    formH: 'Votre demande',
    f: { from: 'D’où partez-vous', to: 'Où voulez-vous aller', days: 'Nombre de jours (30 à 360)', when: 'Quand voulez-vous partir', whenPh: 'par ex. mai 2027', people: 'Nombre de personnes', vehicle: 'Votre véhicule', email: 'Votre e-mail', note: 'Autres informations utiles', notePh: 'Lieux à voir, budget, expérience, pays que vous préférez éviter' },
    vehicles: { car: 'Voiture classique', suv: '4x4', camper: 'Camping-car ou van aménagé', moto: 'Moto', rent: 'Voiture de location' },
    send: 'Envoyer la demande', sending: 'Envoi en cours…',
    privacy: 'Nous utilisons vos données uniquement pour répondre à votre demande et les supprimons au plus tard après 12 mois, ou plus tôt sur simple demande à contact@drum-bun.eu.',
    ok: 'Nous avons bien reçu votre demande. Nous vous répondrons à l’adresse {email}.',
    err: 'La demande n’a pas pu être envoyée. Réessayez ou écrivez-nous à contact@drum-bun.eu.',
    errFields: 'Vérifiez l’adresse e-mail, les lieux et le nombre de jours (de 30 à 360).',
    errLimit: 'Vous avez déjà envoyé plusieurs demandes aujourd’hui. Écrivez-nous à contact@drum-bun.eu.',
    faqH: 'Questions fréquentes',
    faq: [
      ['Est-ce un voyage organisé ?', 'Non. Vous recevez un plan et vous voyagez par vos propres moyens. Nous ne vendons ni hébergement, ni transport, ni visa, et aucun guide ne vous accompagne.'],
      ['Garantissez-vous que les frontières seront ouvertes ?', 'Non, personne ne peut le garantir. Les règles et la situation sécuritaire évoluent : consultez les conseils aux voyageurs officiels de votre pays avant le départ et en cours de route.'],
      ['Pouvez-vous refuser une demande ?', 'Oui. Si l’itinéraire traverse une zone trop dangereuse ou n’est pas réalisable dans le temps dont vous disposez, nous vous le disons et nous vous proposons une autre solution, s’il en existe une.'],
      ['Quand faut-il payer ?', 'Seulement après avoir discuté de l’itinéraire et accepté le prix. La demande est gratuite et ne vous engage à rien.']
    ]
  },
  de: {
    slug: 'expeditionen', nav: 'Expeditionen',
    title: 'Expeditionen mit dem Auto, 30–360 Tage: Plan nach Maß',
    desc: 'Plan nach Maß für lange Reisen mit dem eigenen Fahrzeug, 30 bis 360 Tage: Etappen, Visa, Papiere, Reisezeit, Budget und GPS-Datei. Anfrage kostenlos.',
    h1: 'Expeditionen von 30 bis 360 Tagen',
    lead: 'Von der Skandinavien-Rundreise bis Kapstadt – Nordkap. Sag uns, wo du startest, wohin du willst und wie viel Zeit du hast, und wir bereiten den Plan vor.',
    cta: 'Anfrage senden',
    ideasH: 'Ein paar Ideen für den Anfang',
    ideas: [
      ['Nordkap und Skandinavien', 'Von zu Hause bis an den Nordrand Europas und zurück, mit den norwegischen Fjorden und Lappland auf dem Weg.', 45, 'Nordkap'],
      ['Kapstadt – Nordkap', 'Vom Süden Afrikas bis in den Norden Europas. Der Sudan lässt sich derzeit nicht auf einer durchgehenden Fahrt durchqueren, deshalb gehen wir von der Westroute durch Afrika aus.', 180, 'Nordkap', 'Kapstadt'],
      ['Die Seidenstraße', 'Von Europa nach Zentralasien. Die genaue Strecke hängt davon ab, welche Grenzen zu deiner Reisezeit offen sind.', 120, 'Samarkand']
    ],
    pick: 'Damit starten',
    packH: 'Was es kostet', vat: 'Richtpreise pro Plan, inklusive Mehrwertsteuer. Visa, Unterkunft, Transport und Versicherungen sind nicht enthalten.',
    packs: [['Großes Europa', '30–60 Tage, nur in Europa'], ['Expedition', 'bis 120 Tage, auf jedem Kontinent'], ['Lange Expedition', '121–360 Tage, auf jedem Kontinent']],
    getH: 'Was du bekommst',
    get: [
      'Die Route in Etappen, mit Ruhetagen und Ausweichstrecken',
      'Visa und Papiere für dich und dein Fahrzeug, in der Reihenfolge, in der du sie beantragen solltest',
      'Die passende Jahreszeit für jede Region: Regen, Schnee, Hitze',
      'Das Budget nach Ländern: Sprit, Maut, Unterkunft, Essen',
      'Karte, PDF und GPS-Datei',
      'Eine Aktualisierung vor der Abreise'
    ],
    howH: 'So funktioniert es',
    how: ['Du schickst die Anfrage. Das kostet nichts.', 'Wir antworten per E-Mail, sagen dir, ob die Route machbar ist, und bestätigen den Preis.', 'Wenn du einverstanden bist, erstellen wir den Plan mithilfe von KI, und ein Mensch prüft ihn, bevor du ihn bekommst.'],
    formH: 'Deine Anfrage',
    f: { from: 'Wo startest du', to: 'Wohin willst du', days: 'Wie viele Tage hast du (30–360)', when: 'Wann willst du los', whenPh: 'z. B. Mai 2027', people: 'Anzahl der Personen', vehicle: 'Dein Fahrzeug', email: 'Deine E-Mail', note: 'Was wir noch wissen sollten', notePh: 'Orte, die du sehen willst, Budget, Erfahrung, Länder, die du lieber meidest' },
    vehicles: { car: 'Normaler Pkw', suv: 'Geländewagen (4x4)', camper: 'Wohnmobil oder Campervan', moto: 'Motorrad', rent: 'Mietwagen' },
    send: 'Anfrage senden', sending: 'Wird gesendet …',
    privacy: 'Wir nutzen deine Angaben nur, um deine Anfrage zu beantworten, und löschen sie spätestens nach 12 Monaten oder früher, wenn du uns an contact@drum-bun.eu schreibst.',
    ok: 'Deine Anfrage ist angekommen. Wir antworten an {email}.',
    err: 'Die Anfrage konnte nicht gesendet werden. Versuch es noch einmal oder schreib uns an contact@drum-bun.eu.',
    errFields: 'Bitte prüf die E-Mail-Adresse, die Orte und die Anzahl der Tage (30 bis 360).',
    errLimit: 'Du hast heute schon mehrere Anfragen gesendet. Schreib uns an contact@drum-bun.eu.',
    faqH: 'Häufige Fragen',
    faq: [
      ['Ist das eine organisierte Reise?', 'Nein. Du bekommst einen Plan und reist auf eigene Faust. Wir verkaufen keine Unterkünfte, Transporte oder Visa, und es fährt kein Reiseleiter mit.'],
      ['Garantiert ihr, dass die Grenzen offen sind?', 'Nein, das kann niemand. Regeln und Sicherheitslage ändern sich. Prüf deshalb vor der Abreise und unterwegs die offiziellen Reisehinweise deines Landes.'],
      ['Könnt ihr eine Anfrage ablehnen?', 'Ja. Wenn die Route durch ein zu gefährliches Gebiet führt oder in deiner Zeit nicht zu schaffen ist, sagen wir dir das und schlagen eine Alternative vor, falls es eine gibt.'],
      ['Wann bezahle ich?', 'Erst wenn wir die Route besprochen haben und du den Preis akzeptiert hast. Die Anfrage ist kostenlos und verpflichtet dich zu nichts.']
    ]
  },
  es: {
    slug: 'expediciones', nav: 'Expediciones',
    title: 'Expediciones en coche de 30 a 360 días: plan a medida',
    desc: 'Un plan a medida para grandes viajes por carretera de 30 a 360 días: etapas, visados, documentos, estaciones, presupuesto y archivo GPS. Solicitud gratuita.',
    h1: 'Expediciones de 30 a 360 días',
    lead: 'Desde una vuelta por Escandinavia hasta Ciudad del Cabo – Cabo Norte. Dinos de dónde sales, adónde quieres llegar y cuánto tiempo tienes, y te preparamos el plan.',
    cta: 'Enviar una solicitud',
    ideasH: 'Algunas ideas para empezar',
    ideas: [
      ['Cabo Norte y Escandinavia', 'Desde casa hasta el extremo norte de Europa, ida y vuelta, pasando por los fiordos noruegos y Laponia.', 45, 'Cabo Norte'],
      ['Ciudad del Cabo – Cabo Norte', 'Del sur de África al norte de Europa. Ahora mismo no se puede cruzar Sudán en un viaje continuo por carretera, así que partimos de la ruta por África occidental.', 180, 'Cabo Norte', 'Ciudad del Cabo'],
      ['La Ruta de la Seda', 'De Europa a Asia Central. El recorrido exacto depende de las fronteras que estén abiertas cuando viajes.', 120, 'Samarcanda']
    ],
    pick: 'Partir de esta idea',
    packH: 'Cuánto cuesta', vat: 'Precios orientativos por plan, IVA incluido. No incluyen visados, alojamiento, transporte ni seguros.',
    packs: [['Gran Europa', 'de 30 a 60 días, solo en Europa'], ['Expedición', 'hasta 120 días, en cualquier continente'], ['Expedición larga', 'de 121 a 360 días, en cualquier continente']],
    getH: 'Qué recibes',
    get: [
      'La ruta por etapas, con días de descanso y alternativas',
      'Los visados y documentos que necesitáis tú y tu vehículo, en el orden en que conviene tramitarlos',
      'La mejor época para cada zona: lluvias, nieve, calor',
      'El presupuesto por países: combustible, peajes, alojamiento, comida',
      'Mapa, PDF y archivo GPS',
      'Una actualización antes de salir'
    ],
    howH: 'Cómo funciona',
    how: ['Envías la solicitud. No pagas nada.', 'Te respondemos por correo, te decimos si la ruta es viable y te confirmamos el precio.', 'Cuando estés de acuerdo, preparamos el plan con ayuda de la IA y una persona lo revisa antes de enviártelo.'],
    formH: 'Tu solicitud',
    f: { from: 'De dónde sales', to: 'Adónde quieres llegar', days: 'Cuántos días tienes (30–360)', when: 'Cuándo quieres salir', whenPh: 'p. ej., mayo de 2027', people: 'Número de personas', vehicle: 'Tu vehículo', email: 'Tu correo', note: 'Qué más deberíamos saber', notePh: 'Lugares que quieres ver, presupuesto, experiencia, países que prefieres evitar' },
    vehicles: { car: 'Coche normal', suv: 'Todoterreno (4x4)', camper: 'Autocaravana o furgoneta camper', moto: 'Moto', rent: 'Coche de alquiler' },
    send: 'Enviar solicitud', sending: 'Enviando…',
    privacy: 'Usamos tus datos solo para responder a la solicitud y los borramos como máximo a los 12 meses, o antes si nos lo pides en contact@drum-bun.eu.',
    ok: 'Hemos recibido tu solicitud. Te responderemos a {email}.',
    err: 'No se ha podido enviar la solicitud. Inténtalo de nuevo o escríbenos a contact@drum-bun.eu.',
    errFields: 'Revisa el correo, los lugares y el número de días (entre 30 y 360).',
    errLimit: 'Ya has enviado varias solicitudes hoy. Escríbenos a contact@drum-bun.eu.',
    faqH: 'Preguntas frecuentes',
    faq: [
      ['¿Es un viaje organizado?', 'No. Recibes un plan y viajas por tu cuenta. No vendemos alojamiento, transporte ni visados, y no te acompaña ningún guía.'],
      ['¿Garantizáis que las fronteras estarán abiertas?', 'No, nadie puede garantizarlo. Las normas y la situación de seguridad cambian, así que consulta las recomendaciones de viaje oficiales de tu país antes de salir y durante el camino.'],
      ['¿Podéis rechazar una solicitud?', 'Sí. Si la ruta pasa por una zona demasiado peligrosa o no se puede hacer en el tiempo que tienes, te lo decimos y, si la hay, te proponemos otra opción.'],
      ['¿Cuándo pago?', 'Solo después de hablar de la ruta y de que hayas aceptado el precio. La solicitud es gratuita y no te compromete a nada.']
    ]
  }
};
