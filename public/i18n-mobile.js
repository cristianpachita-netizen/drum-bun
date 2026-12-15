// Instalarea pe telefon: butonul (Android / Chrome) și indicația pentru iPhone, în cele 24 de limbi.
(function () {
const T = {
  ro: ['Instalează aplicația', 'Pe iPhone: apasă Distribuie ⎙, apoi „Adaugă pe ecranul principal”.'],
  en: ['Install the app', 'On iPhone: tap Share ⎙, then “Add to Home Screen”.'],
  bg: ['Инсталирай приложението', 'На iPhone: натиснете Споделяне ⎙, после „Добави към началния екран“.'],
  hr: ['Instaliraj aplikaciju', 'Na iPhoneu: dodirnite Dijeli ⎙, zatim „Dodaj na početni zaslon”.'],
  cs: ['Nainstalovat aplikaci', 'Na iPhonu: klepněte na Sdílet ⎙ a pak „Přidat na plochu“.'],
  da: ['Installer appen', 'På iPhone: tryk på Del ⎙ og derefter “Føj til hjemmeskærm”.'],
  nl: ['App installeren', 'Op iPhone: tik op Deel ⎙ en dan op ‘Zet op beginscherm’.'],
  et: ['Paigalda rakendus', 'iPhone’is: puuduta Jaga ⎙, seejärel „Lisa avakuvale”.'],
  fi: ['Asenna sovellus', 'iPhonessa: napauta Jaa ⎙ ja sitten ”Lisää Koti-valikkoon”.'],
  fr: ['Installer l’application', 'Sur iPhone : touchez Partager ⎙, puis « Sur l’écran d’accueil ».'],
  de: ['App installieren', 'Auf dem iPhone: Teilen ⎙ antippen, dann „Zum Home-Bildschirm“.'],
  el: ['Εγκατάσταση εφαρμογής', 'Σε iPhone: πατήστε Κοινοποίηση ⎙ και μετά «Προσθήκη στην οθόνη Αφετηρίας».'],
  hu: ['Alkalmazás telepítése', 'iPhone-on: koppints a Megosztás ⎙ gombra, majd a „Főképernyőhöz adás” pontra.'],
  ga: ['Suiteáil an aip', 'Ar iPhone: tapáil Comhroinn ⎙, ansin “Cuir leis an Scáileán Baile”.'],
  it: ['Installa l’app', 'Su iPhone: tocca Condividi ⎙, poi “Aggiungi alla schermata Home”.'],
  lv: ['Instalēt lietotni', 'iPhone ierīcē: pieskarieties Kopīgot ⎙, pēc tam “Pievienot sākuma ekrānam”.'],
  lt: ['Įdiegti programėlę', '„iPhone“: bakstelėkite Bendrinti ⎙, tada „Pridėti prie pradžios ekrano“.'],
  mt: ['Installa l-app', 'Fuq iPhone: agħfas Share ⎙, imbagħad “Add to Home Screen”.'],
  pl: ['Zainstaluj aplikację', 'Na iPhonie: stuknij Udostępnij ⎙, potem „Do ekranu początkowego”.'],
  pt: ['Instalar a aplicação', 'No iPhone: toque em Partilhar ⎙ e depois em “Adicionar ao ecrã principal”.'],
  sk: ['Nainštalovať aplikáciu', 'Na iPhone: ťuknite na Zdieľať ⎙ a potom „Pridať na plochu“.'],
  sl: ['Namesti aplikacijo', 'Na iPhonu: tapnite Deli ⎙, nato »Dodaj na začetni zaslon«.'],
  es: ['Instalar la app', 'En iPhone: toca Compartir ⎙ y luego «Añadir a pantalla de inicio».'],
  sv: ['Installera appen', 'På iPhone: tryck på Dela ⎙ och sedan ”Lägg till på hemskärmen”.']
};
if (typeof I18N === 'undefined') return;
for (const [l, [install, ios]] of Object.entries(T)) {
  I18N[l] = Object.assign(I18N[l] || {}, { install_app: install, ios_install_hint: ios });
}
})();
