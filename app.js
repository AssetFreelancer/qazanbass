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
  var comment = document.getElementById('comment');
  document.getElementById('close-cart').innerHTML = ICONS.close;

  function totals() {
    var count = 0, total = 0;
    Object.keys(cart).forEach(function (k) { count += cart[k]; total += cart[k] * catalog[k].price; });
    return { count: count, total: total };
  }

  var form = document.getElementById('checkout');
  var nameInput = document.getElementById('cust-name');
  var addrInput = document.getElementById('cust-address');
  var addrField = document.getElementById('address-field');
  var statusEl = document.getElementById('status');

  function mode() { return form.elements.mode.value; }

  // Непарные суррогаты (битые символы из вставленного текста) ломают encodeURIComponent: заменяем на «�»
  function clean(str) {
    var out = '';
    for (var i = 0; i < str.length; i++) {
      var c = str.charCodeAt(i);
      if (c >= 0xD800 && c <= 0xDBFF) {
        var d = str.charCodeAt(i + 1);
        if (d >= 0xDC00 && d <= 0xDFFF) { out += str.charAt(i) + str.charAt(i + 1); i++; }
        else out += '\uFFFD';
      } else if (c >= 0xDC00 && c <= 0xDFFF) out += '\uFFFD';
      else out += str.charAt(i);
    }
    return out;
  }

  function message() {
    var lines = ['Новый заказ с сайта ' + SITE.name + ':'];
    var n = 0;
    Object.keys(cart).forEach(function (k) {
      n++;
      lines.push(n + '. ' + catalog[k].name + ', ' + cart[k] + ' шт. × ' + fmt(catalog[k].price) + ' = ' + fmt(cart[k] * catalog[k].price));
    });
    var t = totals();
    var fee = Math.round(t.total * SITE.serviceFeePercent / 100);
    lines.push('Сумма блюд: ' + fmt(t.total));
    lines.push('Обслуживание ' + SITE.serviceFeePercent + '%: ' + fmt(fee));
    lines.push('Итого: ' + fmt(t.total + fee));
    lines.push('Имя: ' + nameInput.value.trim());
    lines.push('Получение: ' + (mode() === 'delivery' ? 'доставка' : 'самовывоз'));
    if (mode() === 'delivery') lines.push('Адрес: ' + addrInput.value.trim());
    var c = comment.value.trim();
    if (c) lines.push('Комментарий: ' + c);
    return clean(lines.join('\n'));
  }

  function setError(id, text) { document.getElementById(id).textContent = text; }

  // Проверка полей. Возвращает true, если заказ можно отправлять.
  function validate() {
    setError('err-cart', ''); setError('err-name', ''); setError('err-address', ''); statusEl.textContent = '';
    if (!totals().count) { setError('err-cart', 'Корзина пуста. Добавьте блюда из меню.'); return false; }
    if (!nameInput.value.trim()) { setError('err-name', 'Напишите, как вас зовут.'); nameInput.focus(); return false; }
    if (mode() === 'delivery' && !addrInput.value.trim()) { setError('err-address', 'Для доставки нужен адрес.'); addrInput.focus(); return false; }
    // В Telegram одно сообщение не длиннее 4096 знаков
    if (message().length > 3900) { setError('err-cart', 'Заказ слишком длинный для одного сообщения. Уберите часть блюд или отправьте заказ двумя частями.'); return false; }
    return true;
  }

  // Ссылки длиннее ~8000 знаков серверы могут отвергнуть: для больших заказов предлагаем копирование
  var MAX_LINK = 7500;
  function openLink(url) {
    if (url.length > MAX_LINK) {
      setError('err-cart', 'Заказ большой, ссылка в мессенджер может не открыться. Нажмите «Скопировать заказ» и вставьте его в чат.');
      return false;
    }
    var w = window.open(url, '_blank', 'noopener');
    if (!w) window.location.href = url;
    return true;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validate()) return;
    if (openLink('https://t.me/' + SITE.telegram + '?text=' + encodeURIComponent(message()))) {
      statusEl.textContent = 'Нажмите «Отправить» в Telegram. Пока вы этого не сделали, заказ не отправлен.';
    }
  });
  document.getElementById('order-wa').addEventListener('click', function () {
    if (!validate()) return;
    if (openLink('https://wa.me/' + SITE.whatsapp + '?text=' + encodeURIComponent(message()))) {
      statusEl.textContent = 'Нажмите «Отправить» в WhatsApp. Пока вы этого не сделали, заказ не отправлен.';
    }
  });
  document.getElementById('copy-order').addEventListener('click', function () {
    if (!validate()) return;
    var text = message();
    function done() { statusEl.textContent = 'Заказ скопирован. Вставьте его в чат с нами и нажмите «Отправить».'; }
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (err) {}
      document.body.removeChild(ta);
      if (ok) done(); else statusEl.textContent = 'Не удалось скопировать. Выделите текст заказа вручную.';
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
  });
  form.addEventListener('change', function (e) {
    if (e.target.name === 'mode') {
      var d = mode() === 'delivery';
      addrField.hidden = !d;
      addrInput.required = d;
      setError('err-address', '');
    }
  });
  nameInput.addEventListener('input', function () { setError('err-name', ''); });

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
  }

  function updateTotals() {
    var t = totals();
    // Любое изменение корзины делает прежние подсказки и статусы неактуальными
    document.getElementById('err-cart').textContent = '';
    document.getElementById('status').textContent = '';
    bar.hidden = t.count === 0;
    var lines = Object.keys(cart).length;
    barLabel.textContent = lines + '\u00a0' + plural(lines, 'позиция', 'позиции', 'позиций') + ', ' + fmt(t.total);
    if (dlg.open) { renderCart(); if (!t.count) { /* остаёмся в окне, показываем пустое состояние */ } }
  }

  document.getElementById('open-cart').addEventListener('click', function () { renderCart(); dlg.showModal(); });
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
