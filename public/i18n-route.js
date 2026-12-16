// Țara obligatorie la plecare / sosire, rutele imposibile, refacerea gratuită a aceleiași rute și perioada de teste, în cele 24 de limbi.
(function () {
const KEYS = ["field_country","country_choose","err_country_required","err_place_not_found","route_pass_left","route_pass_info","test_routes_left","err_no_road_route","err_route_too_long"];
const T = {
  ro: [
    "Țara",
    "— alege țara —",
    "Alege țara pentru fiecare localitate.",
    "Nu am găsit „{place}” în {country}. Verifică numele și țara.",
    "Ruta aceasta e deja plătită. Refaceri gratuite rămase: {n}",
    "Un plan include și {n} refaceri gratuite pe aceeași rută (ex. ai uitat copiii sau ai ales alt combustibil).",
    "Perioadă de teste — trasee gratuite rămase azi: {n} din {max}",
    "Nu există drum cu mașina între {from} și {to}. Pentru locuri la care ajungi cu avionul, alege City break.",
    "Traseul are cam {hours} de ore de condus pe sens; maximul e {max}. Împarte-l în etape mai scurte."
  ],
  en: [
    "Country",
    "— choose a country —",
    "Choose the country for each place.",
    "We could not find “{place}” in {country}. Check the name and the country.",
    "This route is already paid for. Free redos left: {n}",
    "One plan also includes {n} free redos of the same route (e.g. you forgot the children or picked the wrong fuel).",
    "Test period — free routes left today: {n} of {max}",
    "There is no road between {from} and {to}. For places you reach by plane, choose City break.",
    "This route takes about {hours} hours of driving each way; the maximum is {max}. Split it into shorter stages."
  ],
  bg: [
    "Държава",
    "— избери държава —",
    "Избери държавата за всяко място.",
    "Не намерихме „{place}“ в {country}. Провери името и държавата.",
    "Този маршрут вече е платен. Оставащи безплатни промени: {n}",
    "Един план включва и {n} безплатни промени по същия маршрут (напр. забравил си децата или си избрал друго гориво).",
    "Тестов период — оставащи безплатни маршрути днес: {n} от {max}",
    "Няма път с кола между {from} и {to}. За места, до които се стига със самолет, избери City break.",
    "Маршрутът е около {hours} часа шофиране в едната посока; максимумът е {max}. Раздели го на по-кратки етапи."
  ],
  hr: [
    "Država",
    "— odaberi državu —",
    "Odaberi državu za svako mjesto.",
    "Nismo pronašli „{place}” ({country}). Provjeri naziv i državu.",
    "Ova je ruta već plaćena. Preostale besplatne izmjene: {n}",
    "Jedan plan uključuje i besplatne izmjene iste rute: {n} (npr. ako zaboraviš djecu ili odabereš krivo gorivo).",
    "Testno razdoblje — preostale besplatne rute danas: {n} od {max}",
    "Nema ceste između mjesta {from} i {to}. Za odredišta do kojih se leti odaberi City break.",
    "Ruta traje oko {hours} h vožnje u jednom smjeru; najviše je {max} h. Podijeli je na kraće etape."
  ],
  cs: [
    "Země",
    "— vyber zemi —",
    "Vyber zemi pro každé místo.",
    "Místo „{place}“ jsme nenašli ({country}). Zkontroluj název a zemi.",
    "Tato trasa je už zaplacená. Zbývající úpravy zdarma: {n}",
    "Jeden plán zahrnuje i úpravy stejné trasy zdarma: {n} (např. když zapomeneš na děti nebo zvolíš špatné palivo).",
    "Testovací období — trasy zdarma zbývající dnes: {n} z {max}",
    "Mezi místy {from} a {to} nevede silnice. Pro cíle, kam se létá, zvol City break.",
    "Trasa trvá asi {hours} h jízdy jedním směrem; maximum je {max} h. Rozděl ji na kratší etapy."
  ],
  da: [
    "Land",
    "— vælg land —",
    "Vælg land for hvert sted.",
    "Vi kunne ikke finde “{place}” i {country}. Tjek navnet og landet.",
    "Denne rute er allerede betalt. Gratis ændringer tilbage: {n}",
    "Én plan omfatter også {n} gratis ændringer af samme rute (f.eks. hvis du glemte børnene eller valgte forkert brændstof).",
    "Testperiode — gratis ruter tilbage i dag: {n} af {max}",
    "Der er ingen vej mellem {from} og {to}. Vælg City break til steder, du flyver til.",
    "Ruten tager ca. {hours} timers kørsel hver vej; maksimum er {max}. Del den op i kortere etaper."
  ],
  nl: [
    "Land",
    "— kies een land —",
    "Kies het land voor elke plaats.",
    "We konden ‘{place}’ niet vinden in {country}. Controleer de naam en het land.",
    "Deze route is al betaald. Resterende gratis aanpassingen: {n}",
    "Eén plan omvat ook {n} gratis aanpassingen van dezelfde route (bijv. kinderen vergeten of verkeerde brandstof gekozen).",
    "Testperiode — gratis routes over vandaag: {n} van {max}",
    "Er is geen weg tussen {from} en {to}. Kies City break voor plaatsen waar je heen vliegt.",
    "Deze route duurt ongeveer {hours} uur rijden per richting; het maximum is {max}. Splits hem in kortere etappes."
  ],
  et: [
    "Riik",
    "— vali riik —",
    "Vali iga koha jaoks riik.",
    "Me ei leidnud kohta „{place}” ({country}). Kontrolli nime ja riiki.",
    "See marsruut on juba makstud. Tasuta muudatusi alles: {n}",
    "Üks plaan sisaldab ka {n} tasuta muudatust samal marsruudil (nt unustasid lapsed või valisid vale kütuse).",
    "Testperiood — tasuta marsruute täna alles: {n}/{max}",
    "Kohtade {from} ja {to} vahel pole autoteed. Lennukiga sihtkohtade jaoks vali City break.",
    "Marsruut on umbes {hours} tundi sõitu ühes suunas; maksimum on {max}. Jaga see lühemateks etappideks."
  ],
  fi: [
    "Maa",
    "— valitse maa —",
    "Valitse maa jokaiselle paikalle.",
    "Paikkaa ”{place}” ei löytynyt ({country}). Tarkista nimi ja maa.",
    "Tämä reitti on jo maksettu. Ilmaisia muutoksia jäljellä: {n}",
    "Yksi suunnitelma sisältää myös {n} ilmaista muutosta samalle reitille (esim. lapset unohtuivat tai polttoaine oli väärä).",
    "Testijakso — ilmaisia reittejä jäljellä tänään: {n}/{max}",
    "Paikkojen {from} ja {to} välillä ei ole tietä. Valitse City break lentokohteisiin.",
    "Reitti on noin {hours} tuntia ajoa suuntaansa; enimmäismäärä on {max}. Jaa se lyhyempiin osuuksiin."
  ],
  fr: [
    "Pays",
    "— choisissez un pays —",
    "Choisissez le pays de chaque lieu.",
    "Nous n’avons pas trouvé « {place} » ({country}). Vérifiez le nom et le pays.",
    "Cet itinéraire est déjà payé. Modifications gratuites restantes : {n}",
    "Un plan comprend aussi {n} modifications gratuites du même itinéraire (p. ex. enfants oubliés ou mauvais carburant).",
    "Période de test — itinéraires gratuits restants aujourd’hui : {n} sur {max}",
    "Il n’y a pas de route entre {from} et {to}. Pour les lieux où l’on va en avion, choisissez City break.",
    "Cet itinéraire représente environ {hours} heures de conduite par trajet ; le maximum est {max}. Divisez-le en étapes plus courtes."
  ],
  de: [
    "Land",
    "— Land wählen —",
    "Wähle für jeden Ort das Land.",
    "Wir konnten „{place}“ nicht finden ({country}). Prüfe den Namen und das Land.",
    "Diese Route ist bereits bezahlt. Verbleibende kostenlose Änderungen: {n}",
    "Ein Plan enthält auch {n} kostenlose Änderungen derselben Route (z. B. Kinder vergessen oder falscher Kraftstoff).",
    "Testphase — heute verbleibende kostenlose Routen: {n} von {max}",
    "Zwischen {from} und {to} gibt es keine Straßenverbindung. Für Flugziele wähle City break.",
    "Die Route dauert etwa {hours} Stunden Fahrt pro Richtung; maximal sind {max} möglich. Teile sie in kürzere Etappen."
  ],
  el: [
    "Χώρα",
    "— επίλεξε χώρα —",
    "Επίλεξε τη χώρα για κάθε τοποθεσία.",
    "Δεν βρήκαμε το «{place}» ({country}). Έλεγξε το όνομα και τη χώρα.",
    "Αυτή η διαδρομή έχει ήδη πληρωθεί. Δωρεάν αλλαγές που απομένουν: {n}",
    "Ένα πλάνο περιλαμβάνει και {n} δωρεάν αλλαγές στην ίδια διαδρομή (π.χ. ξέχασες τα παιδιά ή διάλεξες λάθος καύσιμο).",
    "Δοκιμαστική περίοδος — δωρεάν διαδρομές που απομένουν σήμερα: {n} από {max}",
    "Δεν υπάρχει δρόμος ανάμεσα σε {from} και {to}. Για μέρη όπου πας με αεροπλάνο, διάλεξε City break.",
    "Η διαδρομή είναι περίπου {hours} ώρες οδήγησης ανά κατεύθυνση· το μέγιστο είναι {max}. Χώρισέ τη σε μικρότερα στάδια."
  ],
  hu: [
    "Ország",
    "— válassz országot —",
    "Válaszd ki az országot minden helyhez.",
    "Nem találtuk: „{place}” ({country}). Ellenőrizd a nevet és az országot.",
    "Ez az útvonal már ki van fizetve. Hátralévő ingyenes módosítások: {n}",
    "Egy terv {n} ingyenes módosítást is tartalmaz ugyanazon az útvonalon (pl. kimaradtak a gyerekek vagy rossz az üzemanyag).",
    "Tesztidőszak — ma hátralévő ingyenes útvonalak: {n}/{max}",
    "Nincs közút a következők között: {from} – {to}. Repülővel elérhető helyekhez válaszd a City break módot.",
    "Az útvonal kb. {hours} óra vezetés irányonként; a maximum {max}. Oszd rövidebb szakaszokra."
  ],
  ga: [
    "Tír",
    "— roghnaigh tír —",
    "Roghnaigh an tír do gach áit.",
    "Níor aimsíomar “{place}” ({country}). Seiceáil an t-ainm agus an tír.",
    "Tá an bealach seo íoctha cheana. Athruithe saor in aisce fágtha: {n}",
    "Áirítear le plean amháin athruithe saor in aisce ar an mbealach céanna: {n} (m.sh. má rinne tú dearmad ar na páistí nó má roghnaigh tú an breosla mícheart).",
    "Tréimhse thástála — bealaí saor in aisce fágtha inniu: {n} as {max}",
    "Níl aon bhóthar idir {from} agus {to}. Roghnaigh City break d’áiteanna a shroichtear ar eitleán.",
    "Tógann an bealach seo thart ar {hours} uair an chloig tiomána gach treo; is é {max} an t-uasmhéid. Roinn ina chéimeanna níos giorra é."
  ],
  it: [
    "Paese",
    "— scegli il paese —",
    "Scegli il paese per ogni località.",
    "Non abbiamo trovato “{place}” ({country}). Controlla il nome e il paese.",
    "Questo percorso è già pagato. Modifiche gratuite rimaste: {n}",
    "Un piano include anche {n} modifiche gratuite dello stesso percorso (es. hai dimenticato i bambini o scelto il carburante sbagliato).",
    "Periodo di prova — percorsi gratuiti rimasti oggi: {n} su {max}",
    "Non c’è una strada tra {from} e {to}. Per i luoghi raggiungibili in aereo scegli City break.",
    "Il percorso richiede circa {hours} ore di guida a tratta; il massimo è {max}. Dividilo in tappe più brevi."
  ],
  lv: [
    "Valsts",
    "— izvēlies valsti —",
    "Izvēlies valsti katrai vietai.",
    "Neatradām “{place}” ({country}). Pārbaudi nosaukumu un valsti.",
    "Šis maršruts jau ir apmaksāts. Atlikušās bezmaksas izmaiņas: {n}",
    "Viens plāns ietver arī {n} bezmaksas izmaiņas tajā pašā maršrutā (piem., aizmirsi bērnus vai izvēlējies nepareizo degvielu).",
    "Testa periods — šodien atlikušie bezmaksas maršruti: {n} no {max}",
    "Starp {from} un {to} nav autoceļa. Vietām, uz kurām lido, izvēlies City break.",
    "Maršruts ir aptuveni {hours} h braukšanas vienā virzienā; maksimums ir {max} h. Sadali to īsākos posmos."
  ],
  lt: [
    "Šalis",
    "— pasirinkite šalį —",
    "Pasirinkite kiekvienos vietos šalį.",
    "Neradome „{place}“ ({country}). Patikrinkite pavadinimą ir šalį.",
    "Šis maršrutas jau apmokėtas. Liko nemokamų pakeitimų: {n}",
    "Į vieną planą įeina ir nemokami to paties maršruto pakeitimai: {n} (pvz., pamiršote vaikus ar pasirinkote ne tą kurą).",
    "Bandomasis laikotarpis — šiandien liko nemokamų maršrutų: {n} iš {max}",
    "Tarp {from} ir {to} nėra automobilių kelio. Vietoms, į kurias skrendama, pasirinkite City break.",
    "Maršrutas trunka apie {hours} val. vairavimo į vieną pusę; daugiausia – {max} val. Padalykite jį į trumpesnius etapus."
  ],
  mt: [
    "Pajjiż",
    "— agħżel pajjiż —",
    "Agħżel il-pajjiż għal kull post.",
    "Ma sibniex “{place}” ({country}). Iċċekkja l-isem u l-pajjiż.",
    "Din ir-rotta diġà tħallset. Bidliet b’xejn li fadal: {n}",
    "Pjan wieħed jinkludi wkoll {n} bidliet b’xejn fuq l-istess rotta (eż. insejt it-tfal jew għażilt il-fjuwil ħażin).",
    "Perjodu ta’ prova — rotot b’xejn li fadal illum: {n} minn {max}",
    "M’hemmx triq bejn {from} u {to}. Għal postijiet fejn tmur bl-ajruplan, agħżel City break.",
    "Ir-rotta tieħu madwar {hours} siegħa sewqan kull direzzjoni; il-massimu huwa {max}. Aqsamha f’tappi iqsar."
  ],
  pl: [
    "Kraj",
    "— wybierz kraj —",
    "Wybierz kraj dla każdego miejsca.",
    "Nie znaleźliśmy „{place}” ({country}). Sprawdź nazwę i kraj.",
    "Ta trasa jest już opłacona. Pozostałe darmowe poprawki: {n}",
    "Jeden plan obejmuje też darmowe poprawki tej samej trasy: {n} (np. gdy zapomnisz o dzieciach lub wybierzesz złe paliwo).",
    "Okres testowy — darmowe trasy pozostałe na dziś: {n} z {max}",
    "Nie ma drogi między {from} a {to}. Dla miejsc, do których się leci, wybierz City break.",
    "Trasa to ok. {hours} godz. jazdy w jedną stronę; maksimum to {max}. Podziel ją na krótsze etapy."
  ],
  pt: [
    "País",
    "— escolha o país —",
    "Escolha o país de cada local.",
    "Não encontrámos “{place}” ({country}). Verifique o nome e o país.",
    "Este percurso já está pago. Alterações gratuitas restantes: {n}",
    "Um plano inclui também {n} alterações gratuitas do mesmo percurso (p. ex. esqueceu-se das crianças ou escolheu o combustível errado).",
    "Período de testes — percursos gratuitos restantes hoje: {n} de {max}",
    "Não há estrada entre {from} e {to}. Para locais aonde se vai de avião, escolha City break.",
    "O percurso tem cerca de {hours} horas de condução por sentido; o máximo é {max}. Divida-o em etapas mais curtas."
  ],
  sk: [
    "Krajina",
    "— vyber krajinu —",
    "Vyber krajinu pre každé miesto.",
    "Miesto „{place}“ sme nenašli ({country}). Skontroluj názov a krajinu.",
    "Táto trasa je už zaplatená. Zostávajúce úpravy zadarmo: {n}",
    "Jeden plán zahŕňa aj úpravy tej istej trasy zadarmo: {n} (napr. ak zabudneš na deti alebo zvolíš zlé palivo).",
    "Testovacie obdobie — trasy zadarmo zostávajúce dnes: {n} z {max}",
    "Medzi miestami {from} a {to} nevedie cesta. Pre ciele, kam sa letí, zvoľ City break.",
    "Trasa trvá asi {hours} h jazdy jedným smerom; maximum je {max} h. Rozdeľ ju na kratšie etapy."
  ],
  sl: [
    "Država",
    "— izberi državo —",
    "Izberi državo za vsak kraj.",
    "Kraja »{place}« nismo našli ({country}). Preveri ime in državo.",
    "Ta pot je že plačana. Preostale brezplačne spremembe: {n}",
    "En načrt vključuje tudi brezplačne spremembe iste poti: {n} (npr. če pozabiš na otroke ali izbereš napačno gorivo).",
    "Testno obdobje — preostale brezplačne poti danes: {n} od {max}",
    "Med krajema {from} in {to} ni ceste. Za cilje, kamor se leti, izberi City break.",
    "Pot traja približno {hours} h vožnje v eno smer; največ je {max} h. Razdeli jo na krajše etape."
  ],
  es: [
    "País",
    "— elige el país —",
    "Elige el país de cada lugar.",
    "No encontramos «{place}» ({country}). Comprueba el nombre y el país.",
    "Esta ruta ya está pagada. Cambios gratuitos restantes: {n}",
    "Un plan incluye también {n} cambios gratuitos de la misma ruta (p. ej. olvidaste a los niños o elegiste mal el combustible).",
    "Periodo de pruebas — rutas gratuitas restantes hoy: {n} de {max}",
    "No hay carretera entre {from} y {to}. Para lugares a los que se llega en avión, elige City break.",
    "La ruta supone unas {hours} horas de conducción por trayecto; el máximo es {max}. Divídela en etapas más cortas."
  ],
  sv: [
    "Land",
    "— välj land —",
    "Välj land för varje plats.",
    "Vi hittade inte ”{place}” ({country}). Kontrollera namnet och landet.",
    "Den här rutten är redan betald. Gratis ändringar kvar: {n}",
    "En plan omfattar även {n} gratis ändringar av samma rutt (t.ex. om du glömde barnen eller valde fel bränsle).",
    "Testperiod — gratis rutter kvar i dag: {n} av {max}",
    "Det finns ingen väg mellan {from} och {to}. För platser du flyger till, välj City break.",
    "Rutten tar cirka {hours} timmars körning per väg; max är {max}. Dela upp den i kortare etapper."
  ]
};
const CALENDAR = {
  "ro": "Adaugă în calendar",
  "en": "Add to calendar",
  "bg": "Добави в календара",
  "hr": "Dodaj u kalendar",
  "cs": "Přidat do kalendáře",
  "da": "Føj til kalender",
  "nl": "Toevoegen aan agenda",
  "et": "Lisa kalendrisse",
  "fi": "Lisää kalenteriin",
  "fr": "Ajouter au calendrier",
  "de": "Zum Kalender hinzufügen",
  "el": "Προσθήκη στο ημερολόγιο",
  "hu": "Hozzáadás a naptárhoz",
  "ga": "Cuir leis an bhféilire",
  "it": "Aggiungi al calendario",
  "lv": "Pievienot kalendāram",
  "lt": "Pridėti į kalendorių",
  "mt": "Żid mal-kalendarju",
  "pl": "Dodaj do kalendarza",
  "pt": "Adicionar ao calendário",
  "sk": "Pridať do kalendára",
  "sl": "Dodaj v koledar",
  "es": "Añadir al calendario",
  "sv": "Lägg till i kalendern"
}; // butonul care salvează programul ca fișier .ics
if (typeof I18N === 'undefined') return;
for (const [l, s] of Object.entries(CALENDAR)) I18N[l] = Object.assign(I18N[l] || {}, { add_to_calendar: s });
for (const [l, v] of Object.entries(T)) {
  I18N[l] = Object.assign(I18N[l] || {}, Object.fromEntries(KEYS.map((k, i) => [k, v[i]])));
}
})();
