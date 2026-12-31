// QAZANBASS: рисует меню из menu.js, собирает заказ и открывает WhatsApp.
(function () {
  var SITE = window.SITE, MENU = window.MENU;
  if (!SITE || !MENU) return;

  var ICONS = {
    plus: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    minus: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg>',
    trash: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
    close: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'
  };

  var KEY = 'qazanbass-cart-v1';
  var cart = {};   // ключ блюда -> количество
  var catalog = {}; // ключ блюда -> { name, price }
  var controls = {}; // ключ блюда -> элементы, которые надо обновлять

  function fmt(n) { return n.toLocaleString('ru-RU') + '\u00a0₸'; }
  function plural(n, a, b, c) {
    var m = n % 10, h = n % 100;
    if (h >= 11 && h <= 14) return c;
    return m === 1 ? a : (m >= 2 && m <= 4 ? b : c);
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  // Сохранение заказа в браузере, чтобы он не пропадал при обновлении страницы
  function load() {
    try {
      var raw = JSON.parse(localStorage.getItem(KEY) || '{}');
      if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('bad cart');
      Object.keys(raw).forEach(function (k) {
        var q = raw[k];
        if (Object.prototype.hasOwnProperty.call(catalog, k) && typeof q === 'number' && isFinite(q) && Math.floor(q) === q && q > 0 && q <= 50) cart[k] = q;
      });
    } catch (e) {
      cart = {};
      try { localStorage.removeItem(KEY); } catch (e2) {}
    }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} }

  function change(key, delta) {
    var q = (cart[key] || 0) + delta;
    if (q <= 0) delete cart[key]; else cart[key] = Math.min(q, 50);
    save();
    updateControl(key);
    updateTotals();
  }

  // Кнопка «плюс» или счётчик у блюда
  function updateControl(key) {
    var box = controls[key];
    if (!box) return;
    var q = cart[key] || 0;
    box.textContent = '';
    if (q === 0) {
      var add = el('button', 'icon-btn add');
      add.type = 'button';
      add.innerHTML = ICONS.plus;
      add.setAttribute('aria-label', 'Добавить в заказ: ' + catalog[key].name);
      add.addEventListener('click', function () { change(key, 1); focusIn(key, '.step-plus'); });
      box.appendChild(add);
    } else {
      box.appendChild(stepper(key));
    }
  }
  function focusIn(key, sel) {
    var node = controls[key] && controls[key].querySelector(sel);
    if (node) node.focus();
  }
  function stepper(key) {
    var s = el('span', 'stepper');
    var minus = el('button', 'step step-minus'); minus.type = 'button'; minus.innerHTML = ICONS.minus;
    minus.setAttribute('aria-label', 'Убрать одну порцию: ' + catalog[key].name);
    var out = el('output', null, String(cart[key]));
    var plus = el('button', 'step step-plus'); plus.type = 'button'; plus.innerHTML = ICONS.plus;
    plus.setAttribute('aria-label', 'Добавить ещё одну порцию: ' + catalog[key].name);
    minus.addEventListener('click', function () {
      change(key, -1);
      if (!cart[key]) focusIn(key, '.add');
      else focusIn(key, '.step-minus');
    });
    plus.addEventListener('click', function () { change(key, 1); focusIn(key, '.step-plus'); });
    s.appendChild(minus); s.appendChild(out); s.appendChild(plus);
    return s;
  }

  // Меню
  var tabsEl = document.getElementById('tabs');
  var panelsEl = document.getElementById('panels');

  function buildBuy(item, key, price) {
    var buy = el('div', 'dish-buy');
    buy.appendChild(el('span', 'price', fmt(price)));
    var slot = el('span', 'slot');
    buy.appendChild(slot);
    catalog[key] = { name: item.name + (item.price2 ? ' (' + fmt(price) + ')' : ''), price: price };
    controls[key] = slot;
    return buy;
  }

  MENU.forEach(function (sec, i) {
    var tab = el('button', 'tab', sec.title);
    tab.type = 'button'; tab.id = 'tab-' + sec.id;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', 'panel-' + sec.id);
    tabsEl.appendChild(tab);

    var panel = el('div', 'panel');
    panel.id = 'panel-' + sec.id;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    sec.groups.forEach(function (g) {
      var wrap = el('div', 'group');
      wrap.appendChild(el('h3', null, g.title));
      var ul = el('ul', 'dishes');
      g.items.forEach(function (item) {
        var li = el('li', 'dish');
        li.appendChild(el('span', 'dish-name', item.name));
        var right = el('div');
        right.appendChild(buildBuy(item, item.id, item.price));
        if (item.price2) right.appendChild(buildBuy(item, item.id + '#2', item.price2));
        li.appendChild(right);
        if (item.note) li.appendChild(el('span', 'dish-note', item.note));
        ul.appendChild(li);
      });
      wrap.appendChild(ul);
      panel.appendChild(wrap);
    });
    panelsEl.appendChild(panel);
  });

  function selectTab(index, focus) {
    var tabs = tabsEl.children, panels = panelsEl.children;
    for (var i = 0; i < tabs.length; i++) {
      var on = i === index;
      tabs[i].setAttribute('aria-selected', on ? 'true' : 'false');
      tabs[i].tabIndex = on ? 0 : -1;
      panels[i].hidden = !on;
    }
    if (focus) tabs[index].focus();
  }
  tabsEl.addEventListener('click', function (e) {
    var t = e.target.closest('.tab');
    if (t) selectTab(Array.prototype.indexOf.call(tabsEl.children, t));
  });
  tabsEl.addEventListener('keydown', function (e) {
    var n = tabsEl.children.length, cur = Array.prototype.findIndex.call(tabsEl.children, function (t) { return t.getAttribute('aria-selected') === 'true'; });
    if (e.key === 'ArrowRight') { e.preventDefault(); selectTab((cur + 1) % n, true); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); selectTab((cur - 1 + n) % n, true); }
  });
  selectTab(0);

  document.getElementById('fee').textContent = 'Обслуживание ' + SITE.serviceFeePercent + '% добавляется к сумме заказа, как в меню кафе.';

  // Заказ
  var bar = document.getElementById('cartbar');
  var barLabel = document.getElementById('cartbar-label');
  var dlg = document.getElementById('cart');
  var list = document.getElementById('cart-list');
  var empty = document.getElementById('cart-empty');
  var sum = document.getElementById('cart-sum');
  var send = document.getElementById('send');
  var comment = document.getElementById('comment');
  document.getElementById('close-cart').innerHTML = ICONS.close;

  function totals() {
    var count = 0, total = 0;
    Object.keys(cart).forEach(function (k) { count += cart[k]; total += cart[k] * catalog[k].price; });
    return { count: count, total: total };
  }

  function message() {
    var lines = ['Здравствуйте! Хочу заказать в ' + SITE.name + ':'];
    Object.keys(cart).forEach(function (k) {
      lines.push('- ' + catalog[k].name + ' x' + cart[k] + ' = ' + fmt(cart[k] * catalog[k].price));
    });
    var t = totals();
    lines.push('Сумма блюд: ' + fmt(t.total) + ' (плюс обслуживание ' + SITE.serviceFeePercent + '%).');
    var c = comment.value.trim();
    if (c) lines.push('Комментарий: ' + c);
    return lines.join('\n');
  }

  function renderCart() {
    var t = totals();
    list.textContent = '';
    Object.keys(cart).forEach(function (k) {
      var li = el('li');
      li.appendChild(el('span', 'dish-name', catalog[k].name));
      li.appendChild(el('span', 'line-sum', cart[k] + ' × ' + fmt(catalog[k].price) + ' = ' + fmt(cart[k] * catalog[k].price)));
      var s = el('span', 'stepper');
      var minus = el('button', 'step'); minus.type = 'button'; minus.innerHTML = ICONS.minus;
      minus.setAttribute('aria-label', 'Убрать одну порцию: ' + catalog[k].name);
      var plus = el('button', 'step'); plus.type = 'button'; plus.innerHTML = ICONS.plus;
      plus.setAttribute('aria-label', 'Добавить ещё одну порцию: ' + catalog[k].name);
      minus.addEventListener('click', function () { change(k, -1); });
      plus.addEventListener('click', function () { change(k, 1); });
      s.appendChild(minus); s.appendChild(el('output', null, String(cart[k]))); s.appendChild(plus);
      li.appendChild(s);
      var del = el('button', 'step del'); del.type = 'button'; del.innerHTML = ICONS.trash;
      del.setAttribute('aria-label', 'Удалить из заказа: ' + catalog[k].name);
      del.addEventListener('click', function () { change(k, -cart[k]); });
      li.appendChild(del);
      list.appendChild(li);
    });
    var fee = Math.round(t.total * SITE.serviceFeePercent / 100);
    sum.textContent = '';
    if (t.count) {
      [['Сумма блюд', fmt(t.total)], ['Обслуживание ' + SITE.serviceFeePercent + '%', fmt(fee)]].forEach(function (r) {
        var d = el('div'); d.appendChild(el('span', null, r[0])); d.appendChild(el('span', null, r[1])); sum.appendChild(d);
      });
      var tot = el('div', 'total'); tot.appendChild(el('span', null, 'Итого')); tot.appendChild(el('span', null, fmt(t.total + fee)));
      sum.appendChild(tot);
    }
    empty.hidden = t.count > 0;
    send.classList.toggle('disabled', !t.count);
    send.setAttribute('aria-disabled', t.count ? 'false' : 'true');
    send.href = t.count ? 'https://wa.me/' + SITE.whatsapp + '?text=' + encodeURIComponent(message()) : '#';
  }

  function updateTotals() {
    var t = totals();
    bar.hidden = t.count === 0;
    var lines = Object.keys(cart).length;
    barLabel.textContent = lines + '\u00a0' + plural(lines, 'позиция', 'позиции', 'позиций') + ', ' + fmt(t.total);
    if (dlg.open) { renderCart(); if (!t.count) { /* остаёмся в окне, показываем пустое состояние */ } }
  }

  document.getElementById('open-cart').addEventListener('click', function () { renderCart(); dlg.showModal(); });
  comment.addEventListener('input', renderCart);
  send.addEventListener('click', function (e) { if (!totals().count) e.preventDefault(); });
  document.getElementById('clear-cart').addEventListener('click', function () {
    Object.keys(cart).forEach(function (k) { delete cart[k]; updateControl(k); });
    save(); updateTotals();
  });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });

  // Кнопка «Собрать заказ» на первом экране ведёт к меню
  document.getElementById('start-order').addEventListener('click', function () {
    setTimeout(function () { var t = tabsEl.querySelector('[aria-selected="true"]'); if (t) t.focus({ preventScroll: true }); }, 400);
  });

  Object.keys(catalog).forEach(updateControl);
  load();
  Object.keys(catalog).forEach(updateControl);
  updateTotals();
})();
