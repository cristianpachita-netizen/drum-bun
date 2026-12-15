// Țara obligatorie la plecare / sosire și refacerea gratuită a aceleiași rute, în cele 24 de limbi.
(function () {
const KEYS = ['field_country', 'country_choose', 'country_only_europe', 'err_country_required', 'err_place_not_found', 'route_pass_left', 'route_pass_info'];
const T = {
  ro: ['Țara', '— alege țara —', 'Drum bun face planuri doar în Europa.', 'Alege țara pentru fiecare localitate.', 'Nu am găsit „{place}” în {country}. Verifică numele și țara.', 'Ruta aceasta e deja plătită. Refaceri gratuite rămase: {n}', 'Un plan include și {n} refaceri gratuite pe aceeași rută (ex. ai uitat copiii sau ai ales alt combustibil).'],
  en: ['Country', '— choose a country —', 'Drum bun only makes plans within Europe.', 'Choose the country for each place.', 'We could not find “{place}” in {country}. Check the name and the country.', 'This route is already paid for. Free redos left: {n}', 'One plan also includes {n} free redos of the same route (e.g. you forgot the children or picked the wrong fuel).'],
  bg: ['Държава', '— избери държава —', 'Drum bun прави планове само в Европа.', 'Избери държавата за всяко място.', 'Не намерихме „{place}“ в {country}. Провери името и държавата.', 'Този маршрут вече е платен. Оставащи безплатни промени: {n}', 'Един план включва и {n} безплатни промени по същия маршрут (напр. забравил си децата или си избрал друго гориво).'],
  hr: ['Država', '— odaberi državu —', 'Drum bun izrađuje planove samo unutar Europe.', 'Odaberi državu za svako mjesto.', 'Nismo pronašli „{place}” ({country}). Provjeri naziv i državu.', 'Ova je ruta već plaćena. Preostale besplatne izmjene: {n}', 'Jedan plan uključuje i besplatne izmjene iste rute: {n} (npr. ako zaboraviš djecu ili odabereš krivo gorivo).'],
  cs: ['Země', '— vyber zemi —', 'Drum bun vytváří plány pouze v Evropě.', 'Vyber zemi pro každé místo.', 'Místo „{place}“ jsme nenašli ({country}). Zkontroluj název a zemi.', 'Tato trasa je už zaplacená. Zbývající úpravy zdarma: {n}', 'Jeden plán zahrnuje i úpravy stejné trasy zdarma: {n} (např. když zapomeneš na děti nebo zvolíš špatné palivo).'],
  da: ['Land', '— vælg land —', 'Drum bun laver kun planer i Europa.', 'Vælg land for hvert sted.', 'Vi kunne ikke finde “{place}” i {country}. Tjek navnet og landet.', 'Denne rute er allerede betalt. Gratis ændringer tilbage: {n}', 'Én plan omfatter også {n} gratis ændringer af samme rute (f.eks. hvis du glemte børnene eller valgte forkert brændstof).'],
  nl: ['Land', '— kies een land —', 'Drum bun maakt alleen plannen binnen Europa.', 'Kies het land voor elke plaats.', 'We konden ‘{place}’ niet vinden in {country}. Controleer de naam en het land.', 'Deze route is al betaald. Resterende gratis aanpassingen: {n}', 'Eén plan omvat ook {n} gratis aanpassingen van dezelfde route (bijv. kinderen vergeten of verkeerde brandstof gekozen).'],
  et: ['Riik', '— vali riik —', 'Drum bun koostab plaane ainult Euroopas.', 'Vali iga koha jaoks riik.', 'Me ei leidnud kohta „{place}” ({country}). Kontrolli nime ja riiki.', 'See marsruut on juba makstud. Tasuta muudatusi alles: {n}', 'Üks plaan sisaldab ka {n} tasuta muudatust samal marsruudil (nt unustasid lapsed või valisid vale kütuse).'],
  fi: ['Maa', '— valitse maa —', 'Drum bun tekee suunnitelmia vain Euroopassa.', 'Valitse maa jokaiselle paikalle.', 'Paikkaa ”{place}” ei löytynyt ({country}). Tarkista nimi ja maa.', 'Tämä reitti on jo maksettu. Ilmaisia muutoksia jäljellä: {n}', 'Yksi suunnitelma sisältää myös {n} ilmaista muutosta samalle reitille (esim. lapset unohtuivat tai polttoaine oli väärä).'],
  fr: ['Pays', '— choisissez un pays —', 'Drum bun crée des plans uniquement en Europe.', 'Choisissez le pays de chaque lieu.', 'Nous n’avons pas trouvé « {place} » ({country}). Vérifiez le nom et le pays.', 'Cet itinéraire est déjà payé. Modifications gratuites restantes : {n}', 'Un plan comprend aussi {n} modifications gratuites du même itinéraire (p. ex. enfants oubliés ou mauvais carburant).'],
  de: ['Land', '— Land wählen —', 'Drum bun erstellt nur Pläne innerhalb Europas.', 'Wähle für jeden Ort das Land.', 'Wir konnten „{place}“ nicht finden ({country}). Prüfe den Namen und das Land.', 'Diese Route ist bereits bezahlt. Verbleibende kostenlose Änderungen: {n}', 'Ein Plan enthält auch {n} kostenlose Änderungen derselben Route (z. B. Kinder vergessen oder falscher Kraftstoff).'],
  el: ['Χώρα', '— επίλεξε χώρα —', 'Το Drum bun φτιάχνει πλάνα μόνο στην Ευρώπη.', 'Επίλεξε τη χώρα για κάθε τοποθεσία.', 'Δεν βρήκαμε το «{place}» ({country}). Έλεγξε το όνομα και τη χώρα.', 'Αυτή η διαδρομή έχει ήδη πληρωθεί. Δωρεάν αλλαγές που απομένουν: {n}', 'Ένα πλάνο περιλαμβάνει και {n} δωρεάν αλλαγές στην ίδια διαδρομή (π.χ. ξέχασες τα παιδιά ή διάλεξες λάθος καύσιμο).'],
  hu: ['Ország', '— válassz országot —', 'A Drum bun csak Európán belül készít terveket.', 'Válaszd ki az országot minden helyhez.', 'Nem találtuk: „{place}” ({country}). Ellenőrizd a nevet és az országot.', 'Ez az útvonal már ki van fizetve. Hátralévő ingyenes módosítások: {n}', 'Egy terv {n} ingyenes módosítást is tartalmaz ugyanazon az útvonalon (pl. kimaradtak a gyerekek vagy rossz az üzemanyag).'],
  ga: ['Tír', '— roghnaigh tír —', 'Ní dhéanann Drum bun pleananna ach san Eoraip.', 'Roghnaigh an tír do gach áit.', 'Níor aimsíomar “{place}” ({country}). Seiceáil an t-ainm agus an tír.', 'Tá an bealach seo íoctha cheana. Athruithe saor in aisce fágtha: {n}', 'Áirítear le plean amháin athruithe saor in aisce ar an mbealach céanna: {n} (m.sh. má rinne tú dearmad ar na páistí nó má roghnaigh tú an breosla mícheart).'],
  it: ['Paese', '— scegli il paese —', 'Drum bun crea piani solo in Europa.', 'Scegli il paese per ogni località.', 'Non abbiamo trovato “{place}” ({country}). Controlla il nome e il paese.', 'Questo percorso è già pagato. Modifiche gratuite rimaste: {n}', 'Un piano include anche {n} modifiche gratuite dello stesso percorso (es. hai dimenticato i bambini o scelto il carburante sbagliato).'],
  lv: ['Valsts', '— izvēlies valsti —', 'Drum bun veido plānus tikai Eiropā.', 'Izvēlies valsti katrai vietai.', 'Neatradām “{place}” ({country}). Pārbaudi nosaukumu un valsti.', 'Šis maršruts jau ir apmaksāts. Atlikušās bezmaksas izmaiņas: {n}', 'Viens plāns ietver arī {n} bezmaksas izmaiņas tajā pašā maršrutā (piem., aizmirsi bērnus vai izvēlējies nepareizo degvielu).'],
  lt: ['Šalis', '— pasirinkite šalį —', 'Drum bun kuria planus tik Europoje.', 'Pasirinkite kiekvienos vietos šalį.', 'Neradome „{place}“ ({country}). Patikrinkite pavadinimą ir šalį.', 'Šis maršrutas jau apmokėtas. Liko nemokamų pakeitimų: {n}', 'Į vieną planą įeina ir nemokami to paties maršruto pakeitimai: {n} (pvz., pamiršote vaikus ar pasirinkote ne tą kurą).'],
  mt: ['Pajjiż', '— agħżel pajjiż —', 'Drum bun jagħmel pjanijiet fl-Ewropa biss.', 'Agħżel il-pajjiż għal kull post.', 'Ma sibniex “{place}” ({country}). Iċċekkja l-isem u l-pajjiż.', 'Din ir-rotta diġà tħallset. Bidliet b’xejn li fadal: {n}', 'Pjan wieħed jinkludi wkoll {n} bidliet b’xejn fuq l-istess rotta (eż. insejt it-tfal jew għażilt il-fjuwil ħażin).'],
  pl: ['Kraj', '— wybierz kraj —', 'Drum bun tworzy plany tylko w Europie.', 'Wybierz kraj dla każdego miejsca.', 'Nie znaleźliśmy „{place}” ({country}). Sprawdź nazwę i kraj.', 'Ta trasa jest już opłacona. Pozostałe darmowe poprawki: {n}', 'Jeden plan obejmuje też darmowe poprawki tej samej trasy: {n} (np. gdy zapomnisz o dzieciach lub wybierzesz złe paliwo).'],
  pt: ['País', '— escolha o país —', 'O Drum bun só cria planos na Europa.', 'Escolha o país de cada local.', 'Não encontrámos “{place}” ({country}). Verifique o nome e o país.', 'Este percurso já está pago. Alterações gratuitas restantes: {n}', 'Um plano inclui também {n} alterações gratuitas do mesmo percurso (p. ex. esqueceu-se das crianças ou escolheu o combustível errado).'],
  sk: ['Krajina', '— vyber krajinu —', 'Drum bun vytvára plány iba v Európe.', 'Vyber krajinu pre každé miesto.', 'Miesto „{place}“ sme nenašli ({country}). Skontroluj názov a krajinu.', 'Táto trasa je už zaplatená. Zostávajúce úpravy zadarmo: {n}', 'Jeden plán zahŕňa aj úpravy tej istej trasy zadarmo: {n} (napr. ak zabudneš na deti alebo zvolíš zlé palivo).'],
  sl: ['Država', '— izberi državo —', 'Drum bun pripravlja načrte samo v Evropi.', 'Izberi državo za vsak kraj.', 'Kraja »{place}« nismo našli ({country}). Preveri ime in državo.', 'Ta pot je že plačana. Preostale brezplačne spremembe: {n}', 'En načrt vključuje tudi brezplačne spremembe iste poti: {n} (npr. če pozabiš na otroke ali izbereš napačno gorivo).'],
  es: ['País', '— elige el país —', 'Drum bun solo crea planes en Europa.', 'Elige el país de cada lugar.', 'No encontramos «{place}» ({country}). Comprueba el nombre y el país.', 'Esta ruta ya está pagada. Cambios gratuitos restantes: {n}', 'Un plan incluye también {n} cambios gratuitos de la misma ruta (p. ej. olvidaste a los niños o elegiste mal el combustible).'],
  sv: ['Land', '— välj land —', 'Drum bun gör bara planer inom Europa.', 'Välj land för varje plats.', 'Vi hittade inte ”{place}” ({country}). Kontrollera namnet och landet.', 'Den här rutten är redan betald. Gratis ändringar kvar: {n}', 'En plan omfattar även {n} gratis ändringar av samma rutt (t.ex. om du glömde barnen eller valde fel bränsle).']
};
// Perioada de teste (TEST_DAILY_ROUTES pe server)
const TEST = {
  ro: 'Perioadă de teste — trasee gratuite rămase azi: {n} din {max}',
  en: 'Test period — free routes left today: {n} of {max}',
  bg: 'Тестов период — оставащи безплатни маршрути днес: {n} от {max}',
  hr: 'Testno razdoblje — preostale besplatne rute danas: {n} od {max}',
  cs: 'Testovací období — trasy zdarma zbývající dnes: {n} z {max}',
  da: 'Testperiode — gratis ruter tilbage i dag: {n} af {max}',
  nl: 'Testperiode — gratis routes over vandaag: {n} van {max}',
  et: 'Testperiood — tasuta marsruute täna alles: {n}/{max}',
  fi: 'Testijakso — ilmaisia reittejä jäljellä tänään: {n}/{max}',
  fr: 'Période de test — itinéraires gratuits restants aujourd’hui : {n} sur {max}',
  de: 'Testphase — heute verbleibende kostenlose Routen: {n} von {max}',
  el: 'Δοκιμαστική περίοδος — δωρεάν διαδρομές που απομένουν σήμερα: {n} από {max}',
  hu: 'Tesztidőszak — ma hátralévő ingyenes útvonalak: {n}/{max}',
  ga: 'Tréimhse thástála — bealaí saor in aisce fágtha inniu: {n} as {max}',
  it: 'Periodo di prova — percorsi gratuiti rimasti oggi: {n} su {max}',
  lv: 'Testa periods — šodien atlikušie bezmaksas maršruti: {n} no {max}',
  lt: 'Bandomasis laikotarpis — šiandien liko nemokamų maršrutų: {n} iš {max}',
  mt: 'Perjodu ta’ prova — rotot b’xejn li fadal illum: {n} minn {max}',
  pl: 'Okres testowy — darmowe trasy pozostałe na dziś: {n} z {max}',
  pt: 'Período de testes — percursos gratuitos restantes hoje: {n} de {max}',
  sk: 'Testovacie obdobie — trasy zadarmo zostávajúce dnes: {n} z {max}',
  sl: 'Testno obdobje — preostale brezplačne poti danes: {n} od {max}',
  es: 'Periodo de pruebas — rutas gratuitas restantes hoy: {n} de {max}',
  sv: 'Testperiod — gratis rutter kvar i dag: {n} av {max}'
};
if (typeof I18N === 'undefined') return;
for (const [l, v] of Object.entries(T)) {
  I18N[l] = Object.assign(I18N[l] || {}, Object.fromEntries(KEYS.map((k, i) => [k, v[i]])), { test_routes_left: TEST[l] });
}
})();
