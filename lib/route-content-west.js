// Trasee pentru Franța, Germania și Spania, scrise direct în limba țării (vezi route-content.js pentru format).
// tolls: taxe de autostradă pentru autoturism, dus (one) și întors (back), în euro. Verificate pe TOLLS_CHECKED.
// tollNotes: [explicație, sursă]. backKm: când întoarcerea e pe alt drum (circuit).
const TOLLS_CHECKED = '2026-12-16';
const VINCI = 'https://public-content.vinci-autoroutes.com/PDF/Tarifs-peage-asf/ASF-Guide-tarifaire-2026-maj062026.pdf';
const COFIROUTE = 'https://public-content.vinci-autoroutes.com/PDF/Tarifs-peage-Cofiroute/Cofiroute-Guide-tarifaire-2026.pdf';
const ARRETE = 'https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000053417592';
const ADAC_BRENNER = 'https://www.adac.de/fahrzeugwelt/maut-vignette/oesterreich/maut-oesterreich-kaufen/digitale-streckenmaut-a13-brenner/';

const fr = [
  {
    slug: 'paris-barcelone', from: 'Paris', fc: 'FR', to: 'Barcelone', tc: 'ES', nights: 3, tripDays: 6,
    title: 'Paris – Barcelone en voiture : péages, carburant et étapes',
    intro: 'Par Clermont-Ferrand et l’A75, la route de Paris à Barcelone est belle et moins chère que par la vallée du Rhône : l’A75 est gratuite, à l’exception du viaduc de Millau. Comptez deux jours, avec une nuit en Aveyron ou en Auvergne.',
    road: 'Paris – Orléans – Bourges – Clermont-Ferrand – Millau – Béziers – Perpignan – Le Perthus – Gérone – Barcelone',
    tolls: { FR: { one: 69.2, back: 69.2 }, ES: { one: 0, back: 0 } },
    tollNotes: [
      ['Paris – Clermont-Ferrand (A10/A71) : environ 43,40 €', 'https://ulys.com/prix-du-peage/paris-clermont-ferrand/'],
      ['Viaduc de Millau (A75) : 11,30 €, ou 13,80 € du 15 juin au 15 septembre', ARRETE],
      ['Béziers – Le Perthus (A9) : environ 14,50 €', 'https://www.lebaladin.fr/peages-france-espagne-prix-par-itineraire/'],
      ['Espagne : l’AP-7 est gratuite entre la frontière et Barcelone depuis septembre 2021']
    ],
    stops: [
      ['Paris', 'Partez avant 7 h, ou la veille au soir, pour éviter les bouchons à la sortie de la ville.'],
      ['Clermont-Ferrand', 'La cathédrale en pierre de lave et, à une demi-heure, le puy de Dôme. Une bonne pause déjeuner.'],
      ['Millau', 'Le viaduc culmine à 343 m. L’aire du Viaduc offre un beau point de vue. La ville convient bien pour la nuit, à deux pas des gorges du Tarn.'],
      ['Perpignan', 'Le palais des rois de Majorque et les ruelles du centre. Dernière pause avant la frontière.'],
      ['Barcelone', 'La Sagrada Família, le parc Güell, le quartier gothique et la plage de la Barceloneta. Réservez les visites de Gaudí à l’avance.']
    ],
    days: [
      ['Jour 1 : Paris – Millau', 'Déjeuner à Clermont-Ferrand, traversée du Massif central par l’A75, soirée et nuit à Millau.'],
      ['Jour 2 : Millau – Barcelone', 'Pause à Perpignan ou à Collioure, arrivée à Barcelone dans l’après-midi.'],
      ['Jours 3 et 4 : Barcelone', 'Une journée Gaudí, puis le quartier gothique, la Boqueria et Montjuïc.'],
      ['Jours 5 et 6 : le retour', 'Par le même chemin, avec une nuit à Clermont-Ferrand, ou à Narbonne si vous voulez profiter de la mer.']
    ],
    tips: [
      'Barcelone a une zone à faibles émissions, active du lundi au vendredi de 7 h à 20 h. Une voiture immatriculée en France doit être enregistrée en ligne avant d’y circuler : la vignette Crit’Air ne suffit pas. Faites la démarche environ trois semaines avant le départ, sur le site officiel de la ville.',
      'L’A75 passe à plus de 1 000 m d’altitude. Du 1er novembre au 31 mars, des pneus hiver (marquage 3PMSF) ou des chaînes sont obligatoires sur une partie du parcours. Regardez aussi la météo.',
      'À Barcelone, ne laissez rien de visible dans la voiture et préférez un parking fermé.'
    ],
    faq: [
      ['Vaut-il mieux passer par Millau ou par Lyon ?', 'Par Millau si vous partez de l’ouest ou du centre de Paris et que vous cherchez un trajet calme et moins cher. Par Lyon, l’autoroute est payante presque partout et souvent très chargée en été.'],
      ['Peut-on faire Paris – Barcelone en une journée ?', 'C’est possible à deux conducteurs, mais il faut compter près de 11 heures de conduite sans les pauses. Une nuit en route est plus sûre et plus agréable.']
    ]
  },
  {
    slug: 'lyon-florence', from: 'Lyon', fc: 'FR', to: 'Florence', tc: 'IT', nights: 3, tripDays: 6,
    title: 'Lyon – Florence en voiture : péages, tunnel du Fréjus et étapes',
    intro: 'Environ 9 heures de route séparent Lyon de Florence, par les Alpes et la côte ligure. Le plus gros poste de dépense n’est pas le carburant mais les péages, à cause du tunnel du Fréjus : mieux vaut les prévoir.',
    road: 'Lyon – Chambéry – Modane – tunnel du Fréjus – Turin – Gênes – La Spezia – Lucques – Florence',
    tolls: { FR: { one: 83.3, back: 41.5 }, IT: { one: 52.7, back: 52.7 } },
    tollNotes: [
      ['Lyon – Chambéry (A43) : 13,40 €', 'https://traficendirect.fr/route/a43'],
      ['Chambéry – Aiton : environ 4,20 €, puis Aiton – Modane : 10,20 €', ARRETE],
      ['Tunnel du Fréjus : 55,50 € l’aller simple, 69,20 € l’aller-retour valable 7 jours', 'https://traficendirect.fr/guide/tunnel-du-frejus'],
      ['Bardonnèche – Turin (A32) : environ 13 €', 'https://www.sitaf.it/tariffe-e-abbonamenti-a32/'],
      ['Turin – Florence : environ 39,70 €', 'https://calcolopercorso.it/it/distanza/Torino/Firenze']
    ],
    stops: [
      ['Lyon', 'En hiver, le samedi, évitez les départs de 7 h à 11 h : c’est l’heure des départs vers les stations de ski.'],
      ['Chambéry', 'La fontaine des Éléphants et le vieux centre, pour un café avant la montagne.'],
      ['Turin', 'La Mole Antonelliana, le Musée égyptien et les cafés historiques. Une très bonne étape pour la nuit.'],
      ['Gênes', 'Le vieux port, l’aquarium et les palais de la Strada Nuova. Goûtez la focaccia.'],
      ['Florence', 'Le Duomo, les Offices, le Ponte Vecchio et la vue depuis le Piazzale Michelangelo.']
    ],
    days: [
      ['Jour 1 : Lyon – Turin', 'Départ en fin de matinée, passage du Fréjus, soirée et apéritif à Turin.'],
      ['Jour 2 : Turin – Florence', 'Déjeuner à Gênes, pause à Lucques sur les remparts, arrivée en fin de journée.'],
      ['Jours 3 et 4 : Florence', 'Les Offices et le Duomo le premier jour, puis l’Oltrarno ou une escapade dans le Chianti.'],
      ['Jours 5 et 6 : le retour', 'Par la côte, avec une nuit à Gênes ou à Turin.']
    ],
    tips: [
      'Prenez tout de suite l’aller-retour au tunnel du Fréjus si vous rentrez dans les 7 jours : il ne coûte que 13,70 € de plus que l’aller simple.',
      'Le centre de Florence est une zone à trafic limité (ZTL), surveillée par caméras. Laissez la voiture à l’extérieur ou demandez à votre hôtel de déclarer la plaque.',
      'Le tunnel du Fréjus ferme certaines nuits pour travaux. Vérifiez le calendrier sur sftrf.fr avant un départ tardif.'
    ],
    faq: [
      ['Comment payer moins de péage entre Lyon et Florence ?', 'L’aller-retour au Fréjus est la première économie. L’été, le col du Mont-Cenis permet d’éviter le tunnel gratuitement, pour environ une heure de plus. Il est fermé l’hiver, en général de mi-novembre à mi-mai.'],
      ['Fréjus ou Mont-Blanc ?', 'Depuis Lyon, le Fréjus est plus direct. Le Mont-Blanc a surtout un intérêt si vous partez de Genève ou d’Annecy.']
    ]
  },
  {
    slug: 'paris-saint-malo', from: 'Paris', fc: 'FR', to: 'Saint-Malo', tc: 'FR', nights: 2, tripDays: 4, backKm: 419, // dusul ocolește pe la Mont-Saint-Michel
    title: 'Paris – Saint-Malo en voiture : péage, étapes et week-end',
    intro: 'Un long week-end facile à organiser : Chartres, Rennes, le Mont-Saint-Michel, puis les remparts de Saint-Malo. Côté péage, la bonne nouvelle est que les voies rapides sont gratuites en Bretagne.',
    road: 'Paris – Chartres – Le Mans – Laval – Rennes – Saint-Malo, avec un détour par le Mont-Saint-Michel',
    tolls: { FR: { one: 32.3, back: 32.3 } },
    tollNotes: [
      ['Paris – La Gravelle (A11/A81) : 32,30 €', COFIROUTE],
      ['De La Gravelle à Rennes et Saint-Malo : gratuit']
    ],
    stops: [
      ['Paris', 'Le vendredi, partez avant 15 h ou après 20 h.'],
      ['Chartres', 'La cathédrale et ses vitraux, classés au patrimoine mondial, à un peu plus d’une heure de Paris.'],
      ['Rennes', 'Les maisons à pans de bois, le Parlement de Bretagne et, le samedi matin, le marché des Lices.'],
      ['Mont-Saint-Michel', 'Côté Normandie, mais tout près. Venez tôt le matin ou en fin de journée, quand les groupes sont repartis.'],
      ['Saint-Malo', 'Le tour des remparts, les plages et les grandes marées, parmi les plus fortes d’Europe.']
    ],
    days: [
      ['Jour 1 : Paris – Rennes', 'Visite de la cathédrale de Chartres, déjeuner, puis soirée dans le centre de Rennes.'],
      ['Jour 2 : Mont-Saint-Michel et Saint-Malo', 'Le Mont le matin, déjeuner d’huîtres à Cancale, arrivée à Saint-Malo.'],
      ['Jour 3 : la Côte d’Émeraude', 'Les remparts, Dinard, puis le cap Fréhel ou la cité médiévale de Dinan.'],
      ['Jour 4 : le retour', 'Dernière promenade sur la plage et route directe vers Paris.']
    ],
    tips: [
      'Au Mont-Saint-Michel, le parking est payant et se trouve à environ 2,5 km. La navette jusqu’au Mont est gratuite.',
      'Consultez les horaires des marées avant de partir : la mer change complètement le paysage et commande l’accès au Fort National et au Grand Bé.',
      'En été, il est presque impossible de se garer intra-muros à Saint-Malo. Utilisez les parkings extérieurs.'
    ],
    faq: [
      ['Combien coûte le péage entre Paris et Saint-Malo ?', '32,30 € pour une voiture, payés à La Gravelle. Ensuite, la route est gratuite jusqu’à Saint-Malo.'],
      ['Deux nuits suffisent-elles ?', 'Oui pour Saint-Malo et ses environs. Avec une ou deux nuits de plus, continuez vers la Côte de Granit rose.']
    ]
  }
];

const de = [
  {
    slug: 'muenchen-venedig', from: 'München', fc: 'DE', to: 'Venedig', tc: 'IT', nights: 3, tripDays: 5,
    title: 'München – Venedig mit dem Auto: Maut, Sprit und Stopps',
    intro: 'Über den Brenner sind es von München nach Venedig rund sechseinhalb Stunden Fahrt. Mit einem Stopp in Bozen und einer Nacht in Verona wird aus der Anreise schon der erste Urlaubstag.',
    road: 'München – Kufstein – Innsbruck – Brenner – Bozen – Trient – Verona – Padua – Venedig',
    tolls: { AT: { one: 12.5, back: 12.5 }, IT: { one: 25.5, back: 25.5 } },
    tollNotes: [
      ['Brennerautobahn A13: 12,50 € pro Fahrt, zusätzlich zur Vignette (Tarif 2026)', ADAC_BRENNER],
      ['Brenner – Verona (A22): 16,80 €', 'https://www.fuel-prices.eu/tolls/italy/brenner-pass-a22-it-side/it/'],
      ['Verona – Venedig (A4): rund 8,70 €', 'https://www.italien.de/info/anreise/maut']
    ],
    stops: [
      ['München', 'An Ferienwochenenden am besten vor 6 Uhr starten. Samstags staut es sich am Brenner oft schon am Vormittag.'],
      ['Innsbruck', 'Das Goldene Dachl und die Altstadt, gut für ein zweites Frühstück.'],
      ['Bozen', 'Laubengasse, Waltherplatz und der Ötzi im Südtiroler Archäologiemuseum.'],
      ['Verona', 'Die Arena, die Piazza delle Erbe und ein Glas Valpolicella am Abend. Ideal für eine Zwischenübernachtung.'],
      ['Venedig', 'Markusplatz, Dogenpalast und Rialtobrücke, dazu die Inseln Murano und Burano.']
    ],
    days: [
      ['Tag 1: München – Verona', 'Mittagessen in Bozen, am Nachmittag weiter nach Verona, Abend in der Altstadt.'],
      ['Tag 2: Verona – Venedig', 'Vormittags Verona, unterwegs ein Halt in Padua, nachmittags Ankunft in Venedig.'],
      ['Tage 3 und 4: Venedig', 'Früh am Morgen zum Markusplatz, danach Dorsoduro und Cannaregio. Am zweiten Tag die Inseln.'],
      ['Tag 5: Rückfahrt', 'Direkt über den Brenner. Wer Zeit hat, fährt durch die Dolomiten über Cortina d’Ampezzo zurück.']
    ],
    tips: [
      'In Venedig fahren keine Autos. Parken Sie in Mestre und nehmen Sie den Zug oder die Tram, oder stellen Sie das Auto auf dem Tronchetto oder am Piazzale Roma ab.',
      'An bestimmten Tagen zahlen Tagesgäste in Venedig eine Zugangsgebühr. Wer in Venedig übernachtet, zahlt nicht, muss die Befreiung aber online beantragen. Die Termine stehen auf der offiziellen Seite der Stadt.',
      'Die Luegbrücke kurz vor dem Brenner wird voraussichtlich bis 2030 neu gebaut und ist an vielen Tagen nur einspurig befahrbar. Schauen Sie vor der Abfahrt in den Fahrkalender der ASFINAG.',
      'Viele italienische Altstädte sind verkehrsbeschränkte Zonen (ZTL) mit Kameras, auch Verona. Ohne Genehmigung nicht hineinfahren.'
    ],
    faq: [
      ['Brauche ich eine Vignette für München – Venedig?', 'Ja, für die Autobahnen in Österreich. Für die Brennerautobahn kommt die Streckenmaut hinzu. In Italien zahlen Sie an der Mautstelle nach Strecke.'],
      ['Gibt es eine Strecke ohne Brenner?', 'Ja, über die Felbertauernstraße oder die Tauernautobahn. Beide sind ebenfalls mautpflichtig und lohnen sich vor allem, wenn auf dem Brenner Stau ist oder Sie östlich von München starten.']
    ]
  },
  {
    slug: 'berlin-prag-wien', from: 'Berlin', fc: 'DE', to: 'Wien', tc: 'AT', nights: 3, tripDays: 6, via: 'Prag',
    title: 'Berlin – Prag – Wien mit dem Auto: Vignetten, Kosten, Stopps',
    intro: 'Drei Hauptstädte auf einer Strecke, dazu Dresden und Brünn: Berlin – Prag – Wien ist eine der schönsten Städtetouren in Mitteleuropa. Außer den beiden Vignetten fällt keine Maut an.',
    road: 'Berlin – Dresden – Ústí nad Labem – Prag – Brünn – Mikulov – Wien',
    tollNotes: [['Tschechien und Österreich: nur die Vignette, keine zusätzliche Maut auf dieser Strecke']],
    stops: [
      ['Berlin', 'Wer morgens vor 7 Uhr losfährt, ist zum zweiten Frühstück in Dresden.'],
      ['Dresden', 'Frauenkirche, Zwinger und Brühlsche Terrasse liegen nur wenige Gehminuten auseinander.'],
      ['Prag', 'Karlsbrücke am frühen Morgen, Burg, Kleinseite und ein Abend in Vinohrady. Zwei Nächte lohnen sich.'],
      ['Brünn', 'Die Villa Tugendhat (unbedingt vorab reservieren), die Festung Spielberg (Špilberk) und viele gute Cafés.'],
      ['Wien', 'Schönbrunn, Stephansdom, Hofburg und ein Nachmittag im Kaffeehaus.']
    ],
    days: [
      ['Tag 1: Berlin – Prag', 'Mittagspause und Altstadtrundgang in Dresden, abends Ankunft in Prag.'],
      ['Tag 2: Prag', 'Karlsbrücke und Burg am Vormittag, Altstadt und Josefstadt am Nachmittag.'],
      ['Tag 3: Prag – Wien', 'Mittagessen in Brünn, Ankunft in Wien am späten Nachmittag.'],
      ['Tage 4 und 5: Wien', 'Schönbrunn und die Innenstadt, danach Museen, Naschmarkt und Prater.'],
      ['Tag 6: Rückfahrt', 'Rund acht Stunden reine Fahrzeit. Entspannter wird es mit einer weiteren Nacht in Dresden.']
    ],
    tips: [
      'Die tschechische Vignette gibt es nur digital. Kaufen Sie sie auf der offiziellen Seite edalnice.cz, andere Anbieter verlangen Aufschläge.',
      'In Prag sind viele Straßen für Anwohner reserviert (blaue Zonen). Nutzen Sie ein P+R-Parkhaus an der Metro.',
      'In Wien ist das Parken auf der Straße in allen Bezirken gebührenpflichtig und zeitlich begrenzt. Auch hier ist P+R die günstigere Lösung.',
      'In Tschechien gilt die Null-Promille-Grenze am Steuer.'
    ],
    faq: [
      ['Welche Vignetten brauche ich für Berlin – Prag – Wien?', 'Zwei: eine für Tschechien und eine für Österreich. In Deutschland ist die Autobahn für Pkw kostenlos. Die aktuellen Preise stehen in der Tabelle oben.'],
      ['Wie viele Tage sollte ich einplanen?', 'Mindestens fünf, besser sechs oder sieben. So bleiben zwei Nächte für Prag und drei für Wien.']
    ]
  },
  {
    slug: 'frankfurt-gardasee', from: 'Frankfurt am Main', short: 'Frankfurt', fc: 'DE', to: 'Riva del Garda', toShort: 'Gardasee', tc: 'IT', nights: 5, tripDays: 7,
    title: 'Frankfurt – Gardasee mit dem Auto: Maut, Sprit und Stopps',
    intro: 'Gut acht Stunden reine Fahrzeit liegen zwischen Frankfurt und Riva am Nordufer des Gardasees. Mit Kindern oder bei Abfahrt am Nachmittag ist eine Übernachtung in Tirol die angenehmere Lösung.',
    road: 'Frankfurt – Würzburg – Ulm – Füssen – Fernpass – Innsbruck – Brenner – Bozen – Rovereto – Riva del Garda',
    tolls: { AT: { one: 12.5, back: 12.5 }, IT: { one: 13, back: 13 } },
    tollNotes: [
      ['Brennerautobahn A13: 12,50 € pro Fahrt, zusätzlich zur Vignette (Tarif 2026)', ADAC_BRENNER],
      ['Brenner – Rovereto Sud / Lago di Garda Nord (A22): 13,00 €', 'https://gardasee.top/anreise-verkehr/maut-vignette-gardasee/'],
      ['Weiter bis Affi, für das Süd- und Ostufer: 15,80 € statt 13,00 €', 'https://www.gardasee.de/anreise/maut']
    ],
    stops: [
      ['Frankfurt', 'Freitagnachmittag meiden. Wer vor 5 Uhr startet, kommt meist gut über den Fernpass.'],
      ['Ulm', 'Das Münster mit seinem 161,5 Meter hohen Turm und das Fischerviertel an der Donau.'],
      ['Innsbruck', 'Die Altstadt mit dem Goldenen Dachl. Ein guter Ort für eine Zwischenübernachtung.'],
      ['Bozen', 'Mittagspause unter den Lauben und der erste Espresso des Urlaubs.'],
      ['Riva del Garda', 'Seepromenade, Surfer bei Torbole und die alte Ponalestraße mit Blick über den See.']
    ],
    days: [
      ['Tag 1: Frankfurt – Innsbruck', 'Pause in Ulm, abends Spaziergang durch die Innsbrucker Altstadt.'],
      ['Tag 2: Innsbruck – Riva', 'Vormittags über den Brenner, Mittagessen in Bozen, nachmittags am See.'],
      ['Tage 3 bis 6: Gardasee', 'Malcesine und die Seilbahn auf den Monte Baldo, Limone mit dem Schiff, ein Tag in Verona und ein Tag am Strand.'],
      ['Tag 7: Rückfahrt', 'Früh starten, dann ist der Brenner noch frei. Planen Sie mit Pausen rund zehn Stunden ein.']
    ],
    tips: [
      'Die österreichische Vignette brauchen Sie ab der Autobahn bei Imst oder Innsbruck. Für den Brenner kommt die Streckenmaut hinzu.',
      'Für Riva, Torbole und Limone nehmen Sie die Ausfahrt Rovereto Sud, für Bardolino, Lazise und Peschiera die Ausfahrt Affi.',
      'Der Fernpass ist an Ferienwochenenden oft überlastet. Die Strecke über München und Kufstein ist etwas länger, aber durchgehend Autobahn.',
      'Die Luegbrücke kurz vor dem Brenner wird voraussichtlich bis 2030 neu gebaut und ist an vielen Tagen nur einspurig befahrbar. Schauen Sie vor der Abfahrt in den Fahrkalender der ASFINAG.',
      'Die Uferstraßen sind im Sommer voll. Für Ausflüge nach Limone oder Malcesine ist das Schiff meist entspannter.'
    ],
    faq: [
      ['Was kostet die Maut von Frankfurt an den Gardasee?', 'Bis Riva zahlen Sie pro Richtung 12,50 € am Brenner und 13,00 € auf der A22. Dazu kommt die österreichische Vignette, die 10 Tage gilt und damit für eine Woche Urlaub hin und zurück reicht.'],
      ['Kann man in einem Tag durchfahren?', 'Ja, mit zwei Fahrern und frühem Start. Planen Sie einschließlich Pausen und Verkehr zehn bis elf Stunden ein.']
    ]
  }
];

const es = [
  {
    slug: 'madrid-lisboa', from: 'Madrid', fc: 'ES', to: 'Lisboa', tc: 'PT', nights: 3, tripDays: 5,
    title: 'Madrid – Lisboa en coche: peajes, gasolina y paradas',
    intro: 'De Madrid a Lisboa hay unas siete horas de conducción, y el camino merece la pena: Trujillo, Mérida y Évora están casi en la ruta. En España no se paga nada; los peajes empiezan al cruzar a Portugal.',
    road: 'Madrid – Talavera de la Reina – Trujillo – Mérida – Badajoz – Elvas – Évora – Lisboa',
    tolls: { ES: { one: 0, back: 0 }, PT: { one: 21.35, back: 19.1 } },
    tollNotes: [
      ['A-5 de Madrid a Badajoz: gratis'],
      ['Frontera – Lisboa (A6/A2 y puente 25 de Abril): 21,35 € a la ida', 'https://simula.pt/simuladores/simulador_portagens'],
      ['A la vuelta, 19,10 €: el puente solo se paga en sentido Lisboa']
    ],
    stops: [
      ['Madrid', 'Los viernes y en vísperas de puente, sal antes de las 14 h o después de las 21 h.'],
      ['Trujillo', 'La plaza Mayor, el castillo y un desayuno con queso extremeño, como la torta del Casar o el de los Ibores.'],
      ['Mérida', 'El teatro romano, el puente y el Museo Nacional de Arte Romano. Perfecta para dormir a mitad de camino.'],
      ['Évora', 'El templo romano, la capilla de los Huesos y la cocina del Alentejo.'],
      ['Lisboa', 'Alfama, Belém, los miradores y una tarde en Sintra o Cascais.']
    ],
    days: [
      ['Día 1: Madrid – Mérida', 'Comida y paseo por Trujillo. Por la tarde, el teatro romano de Mérida.'],
      ['Día 2: Mérida – Lisboa', 'Mañana en Évora, comida alentejana y llegada a Lisboa por la tarde.'],
      ['Días 3 y 4: Lisboa', 'Un día para Alfama, la Baixa y el Chiado; otro para Belém y Sintra.'],
      ['Día 5: la vuelta', 'Directo a Madrid por la A6 portuguesa y la A-5, con parada para comer en Elvas o Badajoz.']
    ],
    tips: [
      'En la A6 y la A2 portuguesas hay cabinas donde puedes pagar con tarjeta o en efectivo. No entres en los carriles verdes de Via Verde si no llevas un dispositivo compatible.',
      'Algunas autopistas portuguesas solo tienen peaje electrónico. Si vas a moverte por el país, infórmate antes sobre cómo pagar con matrícula española.',
      'En Portugal es una hora menos que en la España peninsular.',
      'En el centro de Lisboa, las calles son estrechas y aparcar es difícil. Deja el coche en un aparcamiento y muévete en metro o tranvía.'
    ],
    faq: [
      ['¿Cuánto se paga de peaje de Madrid a Lisboa?', 'Unos 21 € a la ida y unos 19 € a la vuelta para un turismo, todo en Portugal. La A-5 española es gratuita.'],
      ['¿Se puede ir a Lisboa sin pagar peajes?', 'Sí, pero no basta con tomar la N4 desde Elvas, por Estremoz y Montemor-o-Novo: los puentes 25 de Abril y Vasco da Gama son de pago en sentido Lisboa. Para no pagar nada hay que cruzar el Tajo por el puente de Vila Franca de Xira, al norte de la ciudad. Tardarás bastante más, pero atravesarás los pueblos del Alentejo.']
    ]
  },
  {
    slug: 'barcelona-niza', from: 'Barcelona', fc: 'ES', to: 'Niza', tc: 'FR', nights: 3, tripDays: 5,
    title: 'Barcelona – Niza en coche: peajes, gasolina y paradas',
    intro: 'Siete horas de conducción por la costa mediterránea, de la Costa Brava a la Costa Azul. En Cataluña la autopista es gratuita, pero en Francia los peajes suman casi 60 € por trayecto: conviene incluirlos en el presupuesto.',
    road: 'Barcelona – Girona – La Jonquera – Perpiñán – Narbona – Montpellier – Arlés – Aix-en-Provence – Niza',
    tolls: { ES: { one: 0, back: 0 }, FR: { one: 57.7, back: 57.7 } },
    tollNotes: [
      ['AP-7 de Barcelona a la frontera: gratis desde septiembre de 2021'],
      ['Le Perthus – Arlés (A9/A54): 31,30 €', VINCI],
      ['Arlés – Aix: 5,20 €; Aix – Niza (A8): 21,20 €', VINCI]
    ],
    stops: [
      ['Barcelona', 'Sal temprano: los fines de semana de verano, la AP-7 se llena a media mañana.'],
      ['Girona', 'La judería, la catedral y las casas de colores sobre el Onyar.'],
      ['Narbona', 'La catedral de San Justo y el mercado de Les Halles, ideal para comer.'],
      ['Aix-en-Provence', 'El Cours Mirabeau, los mercados y el taller de Cézanne. Muy buena opción para pasar la noche.'],
      ['Niza', 'El Paseo de los Ingleses, el casco antiguo y las vistas desde la colina del Castillo.']
    ],
    days: [
      ['Día 1: Barcelona – Aix-en-Provence', 'Café en Girona, comida en Narbona y noche en Aix.'],
      ['Día 2: Aix – Niza', 'Mañana de mercado en Aix y llegada a Niza por la tarde.'],
      ['Días 3 y 4: Niza y la Costa Azul', 'Un día en la ciudad y otro entre Èze, Mónaco y Villefranche-sur-Mer, mejor en tren.'],
      ['Día 5: la vuelta', 'Unas siete horas de conducción. Si puedes, haz noche en Arlés o en Montpellier.']
    ],
    tips: [
      'En los peajes franceses puedes pagar con tarjeta. Evita los carriles reservados con la letra «t», que son para el telepeaje.',
      'El límite en las autopistas francesas es de 130 km/h, y de 110 km/h cuando llueve.',
      'Varias ciudades francesas limitan el acceso a los coches más contaminantes. Consulta en la web oficial si necesitas el distintivo Crit’Air.',
      'En la Costa Azul, aparcar en verano es caro. El tren de la costa une Niza, Mónaco y Antibes.'
    ],
    faq: [
      ['¿Cuánto cuestan los peajes de Barcelona a Niza?', 'Unos 58 € por trayecto para un turismo, todos en Francia.'],
      ['¿Se puede hacer en un solo día?', 'Sí, son unas siete horas sin paradas. Pero con una noche en Aix-en-Provence o Arlés, el viaje gana mucho.']
    ]
  },
  {
    slug: 'madrid-sevilla-granada', from: 'Madrid', fc: 'ES', to: 'Granada', tc: 'ES', nights: 2, tripDays: 5, via: 'Sevilla', backKm: 417,
    title: 'Madrid – Sevilla – Granada en coche: ruta de 5 días y coste',
    intro: 'Córdoba, Sevilla y Granada en un solo viaje, sin pagar ni un peaje. La ruta baja por la A-4, cruza Andalucía por la A-92 y vuelve a Madrid por Jaén.',
    road: 'Madrid – Despeñaperros – Córdoba – Sevilla – Antequera – Granada, y vuelta por Jaén',
    tolls: { ES: { one: 0, back: 0 } },
    tollNotes: [['A-4, A-92 y A-44: autovías gratuitas']],
    stops: [
      ['Madrid', 'Sal antes de las 8 h y llegarás a Córdoba a la hora de comer.'],
      ['Córdoba', 'La Mezquita-Catedral, la judería y un salmorejo. Tres o cuatro horas dan para lo esencial.'],
      ['Sevilla', 'El Real Alcázar, la Giralda, Triana y la plaza de España. Dos noches como mínimo.'],
      ['Granada', 'La Alhambra, el Albaicín al atardecer y las tapas con cada consumición.']
    ],
    days: [
      ['Día 1: Madrid – Córdoba – Sevilla', 'Comida y visita en Córdoba. Llegada a Sevilla al final de la tarde.'],
      ['Día 2: Sevilla', 'El Alcázar a primera hora, la catedral y la Giralda. Por la noche, Triana.'],
      ['Día 3: Sevilla – Granada', 'Parada en Antequera para ver los dólmenes o El Torcal. Tarde en el Albaicín.'],
      ['Día 4: Granada', 'La Alhambra y el Generalife. Por la tarde, baños árabes o Sacromonte.'],
      ['Día 5: Granada – Madrid', 'Unas cuatro horas y media de conducción. Con tiempo, desvíate a Úbeda y Baeza.']
    ],
    tips: [
      'Compra las entradas de la Alhambra con semanas de antelación y solo en la web oficial: se agotan, sobre todo en primavera y otoño.',
      'El centro de Granada, el de Córdoba y el de Sevilla tienen calles de acceso restringido con cámaras. Pregunta en el hotel cómo llegar antes de entrar.',
      'Granada tiene además una zona de bajas emisiones activa las 24 horas: los coches sin etiqueta ambiental de la DGT matriculados fuera de la ciudad no pueden entrar, salvo excepciones.',
      'En julio y agosto se superan a menudo los 40 °C en Córdoba y Sevilla. Las mejores épocas son de marzo a mayo y de octubre a noviembre.'
    ],
    faq: [
      ['¿Hay peajes entre Madrid, Sevilla y Granada?', 'No. Toda la ruta va por autovías gratuitas.'],
      ['¿Cuántos días hacen falta?', 'Cinco días permiten ver lo principal sin prisas. Con siete puedes añadir Ronda, Cádiz o los pueblos blancos.']
    ]
  }
];

module.exports = { fr, de, es, TOLLS_CHECKED };
