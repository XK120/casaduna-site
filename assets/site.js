// Casa Duna – small enhancements. The site works without JavaScript; this adds the menu, tabs, lightbox and form helpers.
/* Language table: English by default, Spanish when <html lang="es"> */
var LANG = (document.documentElement.lang || 'en').slice(0, 2) === 'es' ? 'es' : 'en';
var LOC = LANG === 'es' ? 'es-MX' : 'en-US';
var TX = {
  en: {
    photoViewer: 'Photo viewer', prev: 'Previous photo', next: 'Next photo', close: 'Close',
    months: ['January','February','March','April','May','June','July','August','September','October','November','December'],
    dow: ['Mo','Tu','We','Th','Fr','Sa','Su'],
    checkout: ', check out', available: ', available', booked: ', booked', closed: ', closed for the season', unavailable: ', not available for this stay',
    tapArrival: 'Tap your <strong>arrival</strong> date to start.',
    arriving: function (a) { return 'Arriving <strong>' + a + '</strong>. Now tap your <strong>departure</strong> date.'; },
    range: function (a, b, n) { return '<strong>' + a + ' to ' + b + '</strong>, ' + n + ' night' + (n === 1 ? '' : 's') + '. Looks open!'; },
    added: ' We\u2019ve added them to the form below.',
    updated: function (s) { return 'Updated ' + s + ' from our booking calendar.'; },
    connecting: 'Booked dates are being connected and will appear shortly. <a href="inquire.html">Send us your dates</a> and we\'ll confirm.',
    calFail: 'The calendar couldn\'t load just now. <a href="inquire.html">Send us your dates</a> and we\'ll check for you.',
    dirs: ['north', 'north-northeast', 'northeast', 'east-northeast', 'east', 'east-southeast', 'southeast', 'south-southeast', 'south', 'south-southwest', 'southwest', 'west-southwest', 'west', 'west-northwest', 'northwest', 'north-northwest'],
    mood: ['Calm. Perfect for paddling.', 'Light breeze.', 'Foil and light-wind kiting.', 'Great kiting wind.', 'Strong. Experienced riders only.'],
    windNow: function (dir, gust, mood) { return 'From the ' + dir + ', gusting ' + gust + '. ' + mood; },
    windFail: 'The forecast couldn\'t load just now. <a href="https://www.windy.com/24.050/-109.950?24.050,-109.950,11" rel="noopener">See it on Windy</a>.'
  },
  es: {
    photoViewer: 'Visor de fotos', prev: 'Foto anterior', next: 'Foto siguiente', close: 'Cerrar',
    months: ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'],
    dow: ['Lu','Ma','Mi','Ju','Vi','Sá','Do'],
    checkout: ', salida', available: ', disponible', booked: ', reservado', closed: ', cerrado por la temporada', unavailable: ', no disponible para esta estancia',
    tapArrival: 'Toque su fecha de <strong>llegada</strong> para comenzar.',
    arriving: function (a) { return 'Llegada: <strong>' + a + '</strong>. Ahora toque su fecha de <strong>salida</strong>.'; },
    range: function (a, b, n) { return '<strong>' + a + ' al ' + b + '</strong>, ' + n + ' noche' + (n === 1 ? '' : 's') + '. ¡Hay disponibilidad!'; },
    added: ' Ya las agregamos al formulario de abajo.',
    updated: function (s) { return 'Actualizado el ' + s + ' desde nuestro calendario de reservaciones.'; },
    connecting: 'Estamos conectando las fechas reservadas y aparecerán en breve. <a href="inquire.html">Envíenos sus fechas</a> y se las confirmamos.',
    calFail: 'No pudimos cargar el calendario en este momento. <a href="inquire.html">Envíenos sus fechas</a> y las revisamos por usted.',
    dirs: ['norte', 'norte-noreste', 'noreste', 'este-noreste', 'este', 'este-sureste', 'sureste', 'sur-sureste', 'sur', 'sur-suroeste', 'suroeste', 'oeste-suroeste', 'oeste', 'oeste-noroeste', 'noroeste', 'norte-noroeste'],
    mood: ['Calma. Perfecta para remar.', 'Brisa ligera.', 'Foil y kitesurf con poco viento.', 'Excelente viento para kitesurf.', 'Fuerte. Solo para riders con experiencia.'],
    windNow: function (dir, gust, mood) { return 'Del ' + dir + ', con ráfagas de ' + gust + '. ' + mood; },
    windFail: 'No pudimos cargar el pronóstico en este momento. <a href="https://www.windy.com/24.050/-109.950?24.050,-109.950,11" rel="noopener">Véalo en Windy</a>.'
  }
};
var T = TX[LANG];
(function () {
  // Phone menu
  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.nav-toggle');
  if (header && toggle) {
    toggle.addEventListener('click', function () {
      var open = header.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // Tabs (floor plans)
  document.querySelectorAll('[role="tablist"]').forEach(function (list) {
    var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
    function select(tab) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
    }
    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { select(tab); });
      tab.addEventListener('keydown', function (e) {
        var n = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!n) return;
        var next = tabs[(i + n + tabs.length) % tabs.length];
        select(next); next.focus();
      });
    });
  });

  // Lightbox for any [data-full] button
  var items = Array.prototype.slice.call(document.querySelectorAll('[data-full]'));
  if (items.length && window.HTMLDialogElement) {
    var dlg = document.createElement('dialog');
    dlg.className = 'lightbox';
    dlg.setAttribute('aria-label', T.photoViewer);
    dlg.innerHTML = '<div class="lightbox__bar">' +
      '<button type="button" class="lightbox__btn" data-step="-1" aria-label="' + T.prev + '">&#8592;</button>' +
      '<button type="button" class="lightbox__btn" data-step="1" aria-label="' + T.next + '">&#8594;</button>' +
      '<button type="button" class="lightbox__btn" data-close aria-label="' + T.close + '">' + T.close + '</button></div>' +
      '<img alt=""><p class="lightbox__caption"></p>';
    document.body.appendChild(dlg);
    var img = dlg.querySelector('img'), cap = dlg.querySelector('.lightbox__caption'), current = 0;
    function show(i) {
      current = (i + items.length) % items.length;
      var it = items[current];
      img.src = it.getAttribute('data-full');
      img.alt = it.getAttribute('data-caption') || '';
      cap.textContent = it.getAttribute('data-caption') || '';
    }
    items.forEach(function (it, i) {
      it.addEventListener('click', function () { show(i); dlg.showModal(); });
    });
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg || e.target.hasAttribute('data-close')) dlg.close();
      var step = e.target.getAttribute('data-step');
      if (step) show(current + parseInt(step, 10));
    });
    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') show(current + 1);
      if (e.key === 'ArrowLeft') show(current - 1);
    });
  }

  // Inquiry form: send guests to our own thank-you page, keep departure after arrival
  document.querySelectorAll('form.inquiry').forEach(function (form) {
    var next = form.querySelector('input[name="_next"]');
    if (next) next.value = new URL('thanks.html', window.location.href).href;
    var url = form.querySelector('input[name="_url"]');
    if (url) url.value = window.location.href;
    var arrive = form.querySelector('input[name="arrival"]');
    var depart = form.querySelector('input[name="departure"]');
    if (arrive && depart) {
      var today = new Date().toISOString().slice(0, 10);
      arrive.min = today; depart.min = today;
      arrive.addEventListener('change', function () {
        depart.min = arrive.value || today;
        if (depart.value && depart.value <= arrive.value) depart.value = '';
      });
    }
  });

  // Prefill the inquiry form from ?arrival=&departure= (set by the availability calendar)
  (function () {
    var q = new URLSearchParams(window.location.search);
    ['arrival', 'departure'].forEach(function (k) {
      var v = q.get(k), el = document.querySelector('form.inquiry [name="' + k + '"]');
      if (v && el && /^[\d-]+$/.test(v)) el.value = v;
    });
  })();

  // Availability calendar (reads data/availability.json, which holds booked dates only)
  var box = document.querySelector('[data-availability]');
  if (box) {
    var MONTHS = T.months;
    var DOW = T.dow;
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var iso = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
    var addDays = function (d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; };
    var nice = function (s) { var d = parse(s); return d.toLocaleDateString(LOC, { weekday: 'short', day: 'numeric' }); };
    function parse(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }

    var monthsEl = box.querySelector('.avail__months');
    var statusEl = box.querySelector('.avail__status');
    var goBtn = box.querySelector('.avail__go');
    var clearBtn = box.querySelector('.avail__clear');
    var prev = box.querySelector('[data-prev]'), next = box.querySelector('[data-next]');
    var data, booked = {}, today, first, offset = 0, perPage = 3, maxOffset = 15, start = null, end = null;

    function closed(d) {
      if (!data || !data.closed) return false;
      var m = d.getMonth() + 1, day = d.getDate(), f = data.closed.from, t = data.closed.to;
      var v = m * 100 + day, a = f[0] * 100 + f[1], b = t[0] * 100 + t[1];
      return a <= b ? (v >= a && v <= b) : (v >= a || v <= b);
    }
    function state(d) {
      var k = iso(d);
      if (d < today) return 'past';
      if (booked[k]) return 'booked';
      if (closed(d)) return 'closed';
      return 'open';
    }
    // Last date a guest could check out on, if they arrive on `s`
    function lastCheckout(s) {
      var d = addDays(s, 1);
      for (var i = 0; i < 120; i++) {
        if (state(addDays(d, -1)) !== 'open' && i > 0) return addDays(d, -1);
        if (state(d) !== 'open') return d;
        d = addDays(d, 1);
      }
      return d;
    }

    function render() {
      monthsEl.innerHTML = '';
      var limit = start && !end ? lastCheckout(parse(start)) : null;
      for (var m = 0; m < perPage; m++) {
        var base = new Date(first.getFullYear(), first.getMonth() + offset + m, 1);
        var wrap = document.createElement('div');
        var title = document.createElement('p');
        title.className = 'month__title';
        title.textContent = (LANG === 'es' ? MONTHS[base.getMonth()].charAt(0).toUpperCase() + MONTHS[base.getMonth()].slice(1) : MONTHS[base.getMonth()]) + ' ' + base.getFullYear();
        var grid = document.createElement('div');
        grid.className = 'month__grid';
        DOW.forEach(function (n) { var h = document.createElement('span'); h.className = 'month__dow'; h.textContent = n; grid.appendChild(h); });
        var lead = (base.getDay() + 6) % 7;
        for (var i = 0; i < lead; i++) grid.appendChild(document.createElement('span'));
        var days = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate();
        for (var dd = 1; dd <= days; dd++) {
          var d = new Date(base.getFullYear(), base.getMonth(), dd), k = iso(d), st = state(d);
          var label = d.toLocaleDateString(LOC, { weekday: 'long', month: 'long', day: 'numeric' });
          var cell, pickable;
          if (start && !end) pickable = d > parse(start) && d <= limit;
          else pickable = st === 'open';
          if (pickable) {
            cell = document.createElement('button');
            cell.type = 'button';
            cell.setAttribute('data-date', k);
            cell.setAttribute('aria-label', label + (start && !end ? T.checkout : T.available));
          } else {
            cell = document.createElement('span');
            cell.setAttribute('aria-label', label + (st === 'booked' ? T.booked : st === 'closed' ? T.closed : st === 'past' ? '' : T.unavailable));
          }
          cell.className = 'day is-' + st;
          if (start && !end && pickable && st !== 'open') cell.className = 'day is-checkout';
          if (k === start) cell.className += ' is-start';
          if (k === end) cell.className += ' is-end';
          if (start && end && k > start && k < end) cell.className += ' is-range';
          cell.textContent = dd;
          grid.appendChild(cell);
        }
        wrap.appendChild(title); wrap.appendChild(grid); monthsEl.appendChild(wrap);
      }
      prev.disabled = offset <= 0;
      next.disabled = offset >= maxOffset;
      if (!start) {
        statusEl.innerHTML = T.tapArrival;
      } else if (!end) {
        statusEl.innerHTML = T.arriving(nice(start));
      } else {
        var nights = Math.round((parse(end) - parse(start)) / 864e5);
        statusEl.innerHTML = T.range(nice(start), nice(end), nights);
      }
      goBtn.hidden = !(start && end);
      clearBtn.hidden = !start;
      if (start && end) goBtn.href = 'inquire.html?arrival=' + start + '&departure=' + end;
      // On the booking page, drop the chosen dates straight into the form
      var f = document.querySelector('form.inquiry');
      if (f) {
        goBtn.hidden = true;
        var a = f.querySelector('[name="arrival"]'), d = f.querySelector('[name="departure"]');
        if (a && d) {
          if (start) { a.value = start; d.value = end || ''; }
          if (start && end) statusEl.innerHTML += T.added;
        }
      }
    }

    monthsEl.addEventListener('click', function (e) {
      var k = e.target.getAttribute && e.target.getAttribute('data-date');
      if (!k) return;
      if (!start || end) { start = k; end = null; }
      else end = k;
      render();
    });
    clearBtn.addEventListener('click', function () {
      start = end = null;
      document.querySelectorAll('form.inquiry [name="arrival"], form.inquiry [name="departure"]').forEach(function (el) { el.value = ''; });
      render();
    });
    prev.addEventListener('click', function () { offset = Math.max(0, offset - perPage); render(); });
    next.addEventListener('click', function () { offset = Math.min(maxOffset, offset + perPage); render(); });

    fetch(box.getAttribute('data-availability'), { cache: 'no-cache' })
      .then(function (r) { return r.json(); })
      .then(function (json) {
        data = json;
        (json.booked || []).forEach(function (k) { booked[k] = true; });
        var now = new Date(); today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        first = new Date(today.getFullYear(), today.getMonth(), 1);
        maxOffset = Math.max(0, (json.months_ahead || 18) - perPage);
        if (json.updated) {
          var u = box.querySelector('.avail__updated');
          u.textContent = T.updated(new Date(json.updated).toLocaleString(LOC, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }));
        }
        render();
        if (!json.updated) statusEl.innerHTML = T.connecting;
      })
      .catch(function () {
        statusEl.innerHTML = T.calFail;
      });
  }
})();

/* Wind forecast (Open-Meteo, no key). Renders 72 hours of bars plus a "right now" reading. */
(function () {
  var root = document.getElementById('wind-widget');
  if (!root) return;
  var q = function (n) { return root.querySelector('[data-wind="' + n + '"]'); };
  var dirs = T.dirs;
  function color(k) { return k >= 25 ? '#D19A3A' : k >= 15 ? '#0F5C6B' : k >= 12 ? '#6FB1BF' : '#E4E7E6'; }
  function mood(k) {
    return T.mood[k < 8 ? 0 : k < 12 ? 1 : k < 15 ? 2 : k < 25 ? 3 : 4];
  }
  var url = 'https://api.open-meteo.com/v1/forecast?latitude=' + root.dataset.lat + '&longitude=' + root.dataset.lon +
    '&hourly=wind_speed_10m,wind_gusts_10m&current=wind_speed_10m,wind_gusts_10m,wind_direction_10m' +
    '&wind_speed_unit=kn&timezone=America%2FMazatlan&forecast_days=4';
  fetch(url).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
    var c = d.current, h = d.hourly;
    var now = Math.round(c.wind_speed_10m), gust = Math.round(c.wind_gusts_10m);
    q('speed').textContent = now;
    q('arrow').removeAttribute('hidden');
    q('needle').setAttribute('transform', 'rotate(' + ((c.wind_direction_10m + 180) % 360) + ' 50 50)');
    q('dir').textContent = T.windNow(dirs[Math.round(c.wind_direction_10m / 22.5) % 16], gust, mood(c.wind_speed_10m));
    var start = h.time.indexOf(c.time.slice(0, 13) + ':00');
    if (start < 0) start = 0;
    var end = Math.min(start + 72, h.time.length), max = 30;
    for (var i = start; i < end; i++) max = Math.max(max, h.wind_speed_10m[i]);
    var bars = q('bars'), days = q('days'), html = '', dh = '', last = '', run = 0;
    for (i = start; i < end; i++) {
      var v = h.wind_speed_10m[i], t = h.time[i], day = t.slice(0, 10);
      html += '<i title="' + new Date(t).toLocaleString(LOC, { weekday: 'short', hour: 'numeric' }) + ': ' + Math.round(v) + ' kn" style="height:' + Math.max(2, (v / max) * 100) + '%;background:' + color(v) + '"></i>';
      if (day !== last) { if (last) dh += '<span style="width:' + (run / (end - start) * 100) + '%">' + lab(last) + '</span>'; last = day; run = 0; }
      run++;
    }
    dh += '<span style="width:' + (run / (end - start) * 100) + '%">' + lab(last) + '</span>';
    function lab(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]).toLocaleDateString(LOC, { weekday: 'short', day: 'numeric' }); }
    bars.innerHTML = html; days.innerHTML = dh;
  }).catch(function () {
    q('dir').innerHTML = T.windFail;
  });
})();
