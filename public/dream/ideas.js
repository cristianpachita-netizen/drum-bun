// Pagina AI: trimite cererea, arată destinațiile și, la cerere, programul pe zile pentru una dintre ele
(function () {
  var T = window.IDEAS.T, countries = new Intl.DisplayNames([T.l], { type: 'region' });
  var $ = function (id) { return document.getElementById(id); }, f = $('ask'), b = f.querySelector('button[type=submit]');
  var money = new Intl.NumberFormat(T.l, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function say(text, bad) { $('say').className = bad ? 'bad' : ''; $('say').textContent = text; }
  var busy = false;

  function program(j, i, btn) {
    if (busy) return;
    busy = true; btn.disabled = true; btn.textContent = T.going;
    var box = $('prog'); box.hidden = false; box.textContent = ''; box.append(el('p', '', T.programWait)); box.scrollIntoView({ behavior: 'smooth' });
    var d = { lang: T.l, from: j.from.name, city: i.city, title: i.name, how: i.how, cc: i.cc, at: i.at, hours: i.hours, style: i.cost.style, sights: i.sights, places: i.places || [], by: j.q.by,
      days: j.q.days, budget: j.q.budget, adults: j.q.adults, children: j.q.children, month: j.q.month, wish: j.q.wish, shop: j.q.shop, rain: j.q.rain };
    fetch('/api/ideas/program', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) })
      .then(function (r) { return r.json().then(function (x) { if (!r.ok) throw x; return x; }); })
      .then(function (p) {
        box.textContent = '';
        box.append(el('span', 'kind', countries.of(i.cc) + ' · ' + i.km.toLocaleString(T.l) + ' km · ~' + i.hours.toLocaleString(T.l) + ' h'), el('h2', '', i.name));
        p.days.forEach(function (day, n) {
          var ol = el('ol');
          day.items.forEach(function (x) {
            var li = el('li'), t = el('time', '', x.time), body = el('div');
            body.append(el('b', '', x.what));
            if (x.place && x.place.toLowerCase() !== x.what.toLowerCase()) body.append(el('span', 'where', x.place));
            body.append(x.text);
            li.append(t, body); ol.append(li);
          });
          box.append(el('h3', '', T.day.replace('{n}', n + 1) + ' · ' + day.title), ol);
        });
        if (p.stays && p.stays.length) {
          var st = el('ul', 'stays');
          p.stays.forEach(function (x) {
            var li = el('li'); li.append(el('b', '', x.name), el('small', '', [x.kind, x.stars ? '★'.repeat(x.stars) : '', x.km.toLocaleString(T.l) + ' km'].filter(Boolean).join(' · ')), x.why);
            st.append(li);
          });
          box.append(el('h3', '', T.stay), st);
        }
        if (p.rain && p.rain.length) { var rn = el('ul', 'stays'); p.rain.forEach(function (x) { var li = el('li'); li.append(el('b', '', x.name), x.text); rn.append(li); }); box.append(el('h3', '', '☔ ' + T.rainH), rn); }
        if (p.tips.length) { var ul = el('ul'); p.tips.forEach(function (x) { ul.append(el('li', '', x)); }); box.append(el('h3', '', T.tips), ul); }
        box.append(el('p', 'note', T.programNote));
        box.scrollIntoView({ behavior: 'smooth' });
      })
      .catch(function (x) { box.textContent = ''; var p = el('p', '', T[x && x.code] || T.failed); p.style.color = '#a3261c'; box.append(p); })
      .then(function () { busy = false; btn.disabled = false; btn.textContent = T.program; });
  }
  function card(j, i) {
    var c = el('article', 'find'), t = el('div'), list = el('dl', 'costs'), a = el('button', 'btn', T.program), credit = el('p', 'credit');
    a.type = 'button';
    if (i.photo) {
      var img = el('img'); img.src = i.photo.url; img.alt = i.photo.of; c.append(img);
      var lic = el('a', '', i.photo.license); lic.href = i.photo.page; lic.target = '_blank'; lic.rel = 'noopener';
      credit.append(T.photo + ': ' + i.photo.of + ', ' + i.photo.author + ', ', lic);
    }
    t.append(el('span', 'kind', countries.of(i.cc) + ' · ' + i.km.toLocaleString(T.l) + ' km · ~' + i.hours.toLocaleString(T.l) + ' h'), el('h2', '', i.name), el('p', '', i.why));
    if (i.how && j.q.by !== 'car') t.append(el('p', 'how', i.how));
    if (i.sights.length) { var see = el('ul', 'see'); i.sights.forEach(function (s) { see.append(el('li', '', s.name)); }); t.append(el('h3', '', T.fun), see); }
    [[T.lodging, i.cost.lodging], [T.food, i.cost.food], [T.fun, i.cost.fun], [T.fuel, i.cost.fuel], [T.tickets, i.cost.tickets]].forEach(function (r) {
      if (r[1]) list.append(el('dt', '', r[0]), el('dd', '', money.format(r[1])));
    });
    // Estimate, shown as a range: real prices checked in December 2026 were within about -15% / +20% of it
    var lo = Math.round(i.cost.total * 0.85 / 10) * 10, hi = Math.round(i.cost.total * 1.2 / 10) * 10;
    list.append(el('dt', 'sum', T.total), el('dd', 'sum', money.format(lo) + ' – ' + money.format(hi)));
    a.addEventListener('click', function () { program(j, i, a); });
    t.append(list, a, credit); c.append(t);
    return c;
  }

  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = { lang: T.l }; new FormData(f).forEach(function (v, k) { d[k] = v; });
    b.disabled = true; b.textContent = T.going; $('out').hidden = true; $('prog').hidden = true; say(T.wait); $('say').scrollIntoView({ behavior: 'smooth', block: 'center' });
    fetch('/api/ideas', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw j; return j; }); })
      .then(function (j) {
        if (!j.ideas.length) return say(T.none, true);
        say(''); $('finds').textContent = '';
        j.ideas.forEach(function (i) { $('finds').append(card(j, i)); });
        $('note').textContent = (j.q.by === 'car' ? T.noteCar : T.notePublic) + ' ' + T.note;
        $('out').hidden = false; $('out').scrollIntoView({ behavior: 'smooth' });
      })
      .catch(function (j) { say(T[j && j.code] || T.failed, true); })
      .then(function () { b.disabled = false; b.textContent = T.go; });
  });
})();
