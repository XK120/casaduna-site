// Casa Duna – small enhancements. The site works without JavaScript; this adds the menu, tabs, lightbox and form helpers.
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
    dlg.setAttribute('aria-label', 'Photo viewer');
    dlg.innerHTML = '<div class="lightbox__bar">' +
      '<button type="button" class="lightbox__btn" data-step="-1" aria-label="Previous photo">&#8592;</button>' +
      '<button type="button" class="lightbox__btn" data-step="1" aria-label="Next photo">&#8594;</button>' +
      '<button type="button" class="lightbox__btn" data-close aria-label="Close">Close</button></div>' +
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
})();
