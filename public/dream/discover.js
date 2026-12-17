// Căutarea din pagina Discover: harta, filtrele și cardurile
(function () {
  var T = window.DISCOVER.T, KINDS = window.DISCOVER.KINDS, map, layer, data;
  var $ = function (id) { return document.getElementById(id); }, f = $('seek'), b = f.querySelector('button');
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function link(href, text) { var a = el('a', '', text); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a; }
  function say(text, bad) { $('say').className = bad ? 'bad' : ''; $('say').textContent = text; }

  function show(kind) {
    $('kinds').querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x.dataset.k === kind)); });
    $('finds').textContent = '';
    if (layer) layer.clearLayers();
    data.places.forEach(function (p) {
      if (kind && p.kind !== kind) return;
      var c = el('article', 'find'), img = el('img'), t = el('div'), links = el('p', 'links'), credit = el('p', 'credit');
      img.src = p.photo.url; img.alt = p.name; img.loading = 'lazy';
      links.append(link('https://www.google.com/maps/search/?api=1&query=' + p.at.join(), T.map), link(p.source, T.article));
      credit.append(T.photo + ': ' + p.photo.author + ', ', link(p.photo.page, p.photo.license));
      t.append(el('span', 'kind', T.kinds[p.kind] + ' · ' + p.km + ' km'), el('h2', '', p.name), el('p', '', p.text), links, credit);
      c.append(img, t); $('finds').append(c);
      if (layer) L.circleMarker(p.at, { radius: 8, color: '#fff', weight: 2, fillColor: '#1557c0', fillOpacity: 1 }).addTo(layer)
        .bindTooltip(el('span', '', p.name)).on('click', function () { c.scrollIntoView({ behavior: 'smooth', block: 'center' }); });
    });
  }

  function draw() {
    $('out').hidden = false;
    if (window.L) {
      if (!map) {
        map = L.map('map', { scrollWheelZoom: false }); map.attributionControl.setPrefix(false);
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' }).addTo(map);
        layer = L.featureGroup().addTo(map);
      }
      map.fitBounds(L.latLngBounds(data.places.map(function (p) { return p.at; }).concat([data.center])), { padding: [30, 30] });
    }
    $('kinds').textContent = '';
    [''].concat(KINDS).forEach(function (k) {
      var n = data.places.filter(function (p) { return !k || p.kind === k; }).length;
      if (!n) return;
      var x = el('button', '', (k ? T.kinds[k] : T.all) + ' ' + n); x.type = 'button'; x.dataset.k = k;
      x.onclick = function () { show(k); }; $('kinds').append(x);
    });
    show('');
  }

  f.addEventListener('submit', function (e) {
    e.preventDefault();
    b.disabled = true; b.textContent = T.going; $('out').hidden = true; say(T.wait);
    history.replaceState(null, '', location.pathname + '?' + new URLSearchParams({ city: f.city.value, radius: f.radius.value }));
    fetch('/api/discover', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ city: f.city.value, radius: f.radius.value, lang: T.l }) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw j; return j; }); })
      .then(function (j) {
        data = j;
        if (!j.places.length) return say(T.none, true);
        say(T.around.replace('{x}', j.found)); draw();
      })
      .catch(function (j) { say(T[j && j.code] || T.failed, true); })
      .then(function () { b.disabled = false; b.textContent = T.go; });
  });

  var q = new URLSearchParams(location.search);
  if (['25', '50', '80'].includes(q.get('radius'))) f.radius.value = q.get('radius');
  if (q.get('city')) { f.city.value = q.get('city'); f.requestSubmit(); }
})();
