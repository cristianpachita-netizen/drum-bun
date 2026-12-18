// Pagina AI: trimite cererea și arată cele trei destinații
(function () {
  var T = window.IDEAS.T, DAYS = window.IDEAS.DAYS, countries = new Intl.DisplayNames([T.l], { type: 'region' });
  var $ = function (id) { return document.getElementById(id); }, f = $('ask'), b = f.querySelector('button[type=submit]');
  var money = new Intl.NumberFormat(T.l, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function say(text, bad) { $('say').className = bad ? 'bad' : ''; $('say').textContent = text; }
  function limits() { var d = DAYS[f.by.value]; f.days.min = d[0]; f.days.max = d[1]; if (+f.days.value > d[1]) f.days.value = d[1]; if (+f.days.value < d[0]) f.days.value = d[0]; }
  f.querySelectorAll('[name=by]').forEach(function (x) { x.addEventListener('change', limits); });

  function planner(j, i) {
    var q = { from: j.from.name, fc: j.from.cc, to: i.city, tc: i.cc, nights: j.q.days - 1, adults: j.q.adults, children: j.q.children, budget: i.cost.style };
    if (j.q.wish) q.wish = j.q.wish;
    if (j.q.by === 'plane') { q.mode = 'citybreak'; q.from = i.city; q.fc = i.cc; delete q.to; delete q.tc; }
    return (T.l === 'en' ? '/' : '/' + T.l) + '?' + new URLSearchParams(q);
  }
  function card(j, i) {
    var c = el('article', 'find'), t = el('div'), list = el('dl', 'costs'), a = el('a', 'btn', T.plan), credit = el('p', 'credit');
    if (i.photo) {
      var img = el('img'); img.src = i.photo.url; img.alt = i.photo.of; c.append(img);
      var lic = el('a', '', i.photo.license); lic.href = i.photo.page; lic.target = '_blank'; lic.rel = 'noopener';
      credit.append(T.photo + ': ' + i.photo.of + ', ' + i.photo.author + ', ', lic);
    }
    t.append(el('span', 'kind', countries.of(i.cc) + (i.km ? ' · ' + i.km.toLocaleString(T.l) + ' km · ~' + i.hours.toLocaleString(T.l) + ' h' : '')), el('h2', '', i.name), el('p', '', i.why));
    if (i.sights.length) { var see = el('ul', 'see'); i.sights.forEach(function (s) { see.append(el('li', '', s)); }); t.append(el('h3', '', T.fun), see); }
    [[T.lodging, i.cost.lodging], [T.food, i.cost.food], [T.fun, i.cost.fun], [T.fuel, i.cost.fuel]].forEach(function (r) {
      if (r[1]) list.append(el('dt', '', r[0]), el('dd', '', money.format(r[1])));
    });
    list.append(el('dt', 'sum', T.total), el('dd', 'sum', '~' + money.format(i.cost.total)));
    a.href = planner(j, i); t.append(list, a, credit); c.append(t);
    return c;
  }

  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = { lang: T.l }; new FormData(f).forEach(function (v, k) { d[k] = v; });
    b.disabled = true; b.textContent = T.going; $('out').hidden = true; say(T.wait); $('say').scrollIntoView({ behavior: 'smooth', block: 'center' });
    fetch('/api/ideas', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw j; return j; }); })
      .then(function (j) {
        if (!j.ideas.length) return say(T.none, true);
        say(''); $('finds').textContent = '';
        j.ideas.forEach(function (i) { $('finds').append(card(j, i)); });
        $('note').textContent = (j.q.by === 'car' ? T.noteCar : T.notePlane) + ' ' + T.note;
        $('out').hidden = false; $('out').scrollIntoView({ behavior: 'smooth' });
      })
      .catch(function (j) { say(T[j && j.code] || T.failed, true); })
      .then(function () { b.disabled = false; b.textContent = T.go; });
  });
  limits();
})();
