/* Vadesi — fatura paneli
   Tüm veriler tarayıcının localStorage'ında tutulur. Sunucu yok. */
(function () {
  'use strict';

  var STORAGE_KEY = 'vadesi.bills.v1';

  var $ = function (sel, scope) { return (scope || document).querySelector(sel); };
  var $$ = function (sel, scope) { return Array.prototype.slice.call((scope || document).querySelectorAll(sel)); };

  /* ---------------- Kategoriler & ikonlar ---------------- */
  var ICONS = {
    bolt: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M13.5 2.5 5 13.8h5.4l-1 7.7L19 9.9h-5.4l-.1-7.4Z"/></svg>',
    water: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 3s6 6.3 6 10.3A6 6 0 0 1 6 13.3C6 9.3 12 3 12 3Z"/></svg>',
    gas: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 3c3 3.5 5.3 6 5.3 9.1a5.3 5.3 0 0 1-10.6 0C6.7 9 9 6.5 12 3Z"/><path d="M12 12.4a2.4 2.4 0 0 0-2.4 2.4"/></svg>',
    internet: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M3 9a15 15 0 0 1 18 0"/><path d="M6.4 12.6a10 10 0 0 1 11.2 0"/><path d="M9.8 16.1a5 5 0 0 1 4.4 0"/><circle cx="12" cy="19.3" r="1.1" fill="currentColor" stroke="none"/></svg>',
    phone: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="6.5" y="2.5" width="11" height="19" rx="2.6"/><path d="M10.8 18.5h2.4" stroke-linecap="round"/></svg>',
    rent: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 10.5 12 3.5l8.5 7"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5.5h4V20"/></svg>',
    sub: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.7"/><path d="m10.2 8.4 5.6 3.6-5.6 3.6z"/></svg>',
    other: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z"/><path d="M9 8h6M9 12h4"/></svg>',
    search: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.3"/><path d="m15.5 15.5 5 5"/></svg>',
    check: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.3 4.3L19 7"/></svg>',
    alert: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 8v5"/><circle cx="12" cy="16.6" r=".9" fill="currentColor" stroke="none"/><path d="M10.3 3.9 2.9 17.2A2 2 0 0 0 4.6 20h14.8a2 2 0 0 0 1.7-2.8L13.7 3.9a2 2 0 0 0-3.4 0Z"/></svg>'
  };

  var CATEGORIES = {
    elektrik: { label: 'Elektrik', icon: 'bolt', cls: 'cat-electric' },
    su: { label: 'Su', icon: 'water', cls: 'cat-water' },
    dogalgaz: { label: 'Doğalgaz', icon: 'gas', cls: 'cat-gas' },
    internet: { label: 'İnternet', icon: 'internet', cls: 'cat-internet' },
    telefon: { label: 'Telefon', icon: 'phone', cls: 'cat-phone' },
    kira: { label: 'Kira', icon: 'rent', cls: 'cat-rent' },
    abonelik: { label: 'Abonelik', icon: 'sub', cls: 'cat-sub' },
    diger: { label: 'Diğer', icon: 'other', cls: 'cat-other' }
  };

  /* ---------------- Yardımcılar ---------------- */
  var numberFmt = new Intl.NumberFormat('tr-TR', {
    minimumFractionDigits: 2, maximumFractionDigits: 2
  });
  var money = {
    format: function (value) { return numberFmt.format(Number(value) || 0) + ' ₺'; }
  };
  var dateFmt = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short' });
  var dateFmtYear = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' });

  function pad(n) { return n < 10 ? '0' + n : String(n); }

  function toISO(d) {
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  function todayISO() { return toISO(new Date()); }

  function parseISO(iso) {
    var p = String(iso).split('-');
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  }

  function isISO(iso) { return /^\d{4}-\d{2}-\d{2}$/.test(String(iso)); }

  function addDays(iso, n) {
    var d = parseISO(iso);
    d.setDate(d.getDate() + n);
    return toISO(d);
  }

  function daysLeft(iso) {
    var a = parseISO(iso).getTime();
    var b = parseISO(todayISO()).getTime();
    return Math.round((a - b) / 86400000);
  }

  function nextDate(iso, repeat) {
    var next = addPeriod(iso, repeat);
    var guard = 0;
    // Gecikmiş bir fatura ödendiğinde sonraki kayıt geçmişte kalmasın.
    while (daysLeft(next) <= 0 && guard < 120) {
      next = addPeriod(next, repeat);
      guard += 1;
    }
    return next;
  }

  function addPeriod(iso, repeat) {
    var p = iso.split('-').map(Number);
    if (repeat === 'yearly') return toISO(new Date(p[0] + 1, p[1] - 1, p[2]));
    var target = new Date(p[0], p[1], 1); // p[1] 1-based → sonraki ay
    var lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
    target.setDate(Math.min(p[2], lastDay));
    return toISO(target);
  }

  function formatDue(iso) {
    var d = parseISO(iso);
    return (d.getFullYear() === new Date().getFullYear() ? dateFmt : dateFmtYear).format(d);
  }

  function esc(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  /* ---------------- Depolama ---------------- */
  var storageOK = true;
  try {
    localStorage.setItem('vadesi.test', '1');
    localStorage.removeItem('vadesi.test');
  } catch (err) {
    storageOK = false;
  }

  function load() {
    if (!storageOK) return [];
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var data = JSON.parse(raw);
      if (!Array.isArray(data)) return [];
      return data.filter(function (b) {
        return b && typeof b.id === 'string' && isISO(b.due);
      }).map(function (b) {
        return {
          id: b.id,
          title: String(b.title || 'Fatura').slice(0, 60),
          category: CATEGORIES[b.category] ? b.category : 'diger',
          amount: Number(b.amount) || 0,
          due: b.due,
          repeat: ['none', 'monthly', 'yearly'].indexOf(b.repeat) > -1 ? b.repeat : 'none',
          status: b.status === 'paid' ? 'paid' : 'open',
          paidAt: isISO(b.paidAt) ? b.paidAt : null
        };
      });
    } catch (err) {
      return [];
    }
  }

  function save() {
    if (!storageOK) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(bills));
    } catch (err) {
      toast('Kayıt yazılamadı: tarayıcı depolaması dolu olabilir.', { danger: true });
    }
  }

  /* ---------------- Durum ---------------- */
  var bills = load();
  var filters = { q: '', cat: 'all', status: 'all', sort: 'due' };

  var els = {
    list: $('#bill-list'),
    empty: $('#empty'),
    paidSection: $('#paid-section'),
    paidList: $('#paid-list'),
    openCount: $('#open-count'),
    statTotal: $('#stat-total'),
    statTotalSub: $('#stat-total-sub'),
    statWeek: $('#stat-week'),
    statWeekSub: $('#stat-week-sub'),
    statOverdue: $('#stat-overdue'),
    statOverdueSub: $('#stat-overdue-sub'),
    statPaid: $('#stat-paid'),
    statPaidSub: $('#stat-paid-sub'),
    q: $('#q'),
    catFilter: $('#cat-filter'),
    statusFilter: $('#status-filter'),
    sort: $('#sort'),
    modal: $('#bill-modal'),
    form: $('#bill-form'),
    formError: $('#form-error'),
    billId: $('#bill-id'),
    fTitle: $('#f-title'),
    fCat: $('#f-cat'),
    fAmount: $('#f-amount'),
    fDue: $('#f-due'),
    fRepeat: $('#f-repeat'),
    modalTitle: $('#bill-modal-title'),
    modalSub: $('#bill-modal-sub'),
    formSubmit: $('#form-submit'),
    confirmModal: $('#confirm-modal'),
    confirmTitle: $('#confirm-title'),
    confirmText: $('#confirm-text'),
    confirmOk: $('#confirm-ok'),
    confirmCancel: $('#confirm-cancel'),
    toastStack: $('#toast-stack'),
    clearAll: $('#clear-all')
  };

  /* ---------------- Durum hesaplama ---------------- */
  function statusOf(bill) {
    if (bill.status === 'paid') return { key: 'paid', label: 'Ödendi' };
    var d = daysLeft(bill.due);
    if (d < 0) return { key: 'overdue', label: Math.abs(d) + ' gün gecikti', tone: 'danger' };
    if (d === 0) return { key: 'today', label: 'Bugün son gün', tone: 'warn' };
    if (d === 1) return { key: 'soon', label: 'Yarın son gün', tone: 'warn' };
    if (d <= 7) return { key: 'soon', label: d + ' gün kaldı', tone: 'warn' };
    return { key: 'later', label: d + ' gün kaldı', tone: 'soft' };
  }

  function statusPill(bill) {
    var st = statusOf(bill);
    if (st.key === 'paid') return '<span class="pill pill-ok">' + ICONS.check + ' Ödendi</span>';
    if (st.tone === 'danger') return '<span class="pill pill-danger">' + st.label + '</span>';
    if (st.tone === 'warn') return '<span class="pill pill-warn">' + st.label + '</span>';
    return '<span class="pill pill-soft">' + st.label + '</span>';
  }

  /* ---------------- Render ---------------- */
  function matchesQuery(bill, q) {
    if (!q) return true;
    var cat = CATEGORIES[bill.category] || CATEGORIES.diger;
    return (bill.title + ' ' + cat.label).toLocaleLowerCase('tr').indexOf(q) > -1;
  }

  function sortList(list) {
    var arr = list.slice();
    if (filters.sort === 'amount') {
      arr.sort(function (a, b) { return b.amount - a.amount; });
    } else if (filters.sort === 'name') {
      arr.sort(function (a, b) {
        return a.title.localeCompare(b.title, 'tr', { sensitivity: 'base' });
      });
    } else {
      arr.sort(function (a, b) { return a.due < b.due ? -1 : a.due > b.due ? 1 : 0; });
    }
    return arr;
  }

  function rowHTML(bill, isPaid) {
    var cat = CATEGORIES[bill.category] || CATEGORIES.diger;
    var st = statusOf(bill);
    var repeatLabel = bill.repeat === 'monthly' ? 'Aylık' : bill.repeat === 'yearly' ? 'Yıllık' : '';
    var meta;
    if (isPaid) {
      meta = (bill.paidAt ? 'Ödendi ' + formatDue(bill.paidAt) : 'Ödendi') +
        (repeatLabel ? ' · ' + repeatLabel : '');
    } else {
      meta = formatDue(bill.due) + (repeatLabel ? ' · ' + repeatLabel : '');
    }

    return '<article class="bill is-' + st.key + '" data-id="' + esc(bill.id) + '">' +
      '<span class="cat-dot ' + cat.cls + '" aria-hidden="true">' + ICONS[cat.icon] + '</span>' +
      '<div class="bill-main">' +
        '<h3 class="bill-title">' + esc(bill.title) + '</h3>' +
        '<p class="bill-meta"><span>' + cat.label + '</span><span class="sep">·</span><span>' + esc(meta) + '</span></p>' +
      '</div>' +
      '<div class="bill-amount">' + money.format(bill.amount) + '</div>' +
      '<div class="bill-status">' + statusPill(bill) + '</div>' +
      '<div class="bill-actions">' +
        (!isPaid
          ? '<button class="btn btn-sm btn-quiet" type="button" data-act="pay" data-id="' + esc(bill.id) + '">Ödendi</button>'
          : '') +
        '<button class="icon-btn" type="button" data-act="edit" data-id="' + esc(bill.id) + '" aria-label="' + esc(bill.title) + ' faturasını düzenle" title="Düzenle">' +
          '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3Z"/><path d="m14.5 5.5 4 4"/></svg>' +
        '</button>' +
        '<button class="icon-btn danger" type="button" data-act="del" data-id="' + esc(bill.id) + '" aria-label="' + esc(bill.title) + ' faturasını sil" title="Sil">' +
          '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9.5 7V4.8h5V7M6.5 7l.9 12.2h9.2L17.5 7"/><path d="M10.5 11v4.5M13.5 11v4.5"/></svg>' +
        '</button>' +
      '</div>' +
    '</article>';
  }

  function emptyHTML(mode) {
    if (mode === 'first') {
      return '<span class="empty-icon">' + ICONS.other + '</span>' +
        '<h3>Henüz fatura eklemedin</h3>' +
        '<p>İlk faturanı ekle ya da örnek verilerle panelin nasıl çalıştığını gör. Kayıt olmak gerekmiyor.</p>' +
        '<div class="empty-actions">' +
          '<button class="btn btn-primary" type="button" data-act="add">Fatura ekle</button>' +
          '<button class="btn btn-ghost" type="button" data-act="samples">Örnek verilerle dene</button>' +
        '</div>';
    }
    return '<span class="empty-icon">' + ICONS.search + '</span>' +
      '<h3>Bu filtrede fatura yok</h3>' +
      '<p>Arama kelimesini veya filtreleri değiştirerek tekrar dene.</p>' +
      '<div class="empty-actions"><button class="btn btn-ghost" type="button" data-act="reset-filters">Filtreleri temizle</button></div>';
  }

  function render() {
    var today = todayISO();
    var open = bills.filter(function (b) { return b.status !== 'paid'; });
    var paid = bills.filter(function (b) { return b.status === 'paid'; });

    /* Özet */
    var total = open.reduce(function (sum, b) { return sum + b.amount; }, 0);
    var weekList = open.filter(function (b) { var d = daysLeft(b.due); return d >= 0 && d <= 7; });
    var week = weekList.reduce(function (sum, b) { return sum + b.amount; }, 0);
    var overdueList = open.filter(function (b) { return daysLeft(b.due) < 0; });
    var overdue = overdueList.reduce(function (sum, b) { return sum + b.amount; }, 0);
    var month = today.slice(0, 7);
    var paidThisMonth = paid.filter(function (b) { return (b.paidAt || '').slice(0, 7) === month; });
    var paidSum = paidThisMonth.reduce(function (sum, b) { return sum + b.amount; }, 0);

    els.statTotal.textContent = money.format(total);
    els.statTotalSub.textContent = open.length ? open.length + ' açık fatura' : 'Ödeme bekleyen fatura yok';
    els.statWeek.textContent = money.format(week);
    els.statWeekSub.textContent = weekList.length ? weekList.length + ' fatura bu hafta' : 'Bu hafta ödenecek yok';
    els.statOverdue.textContent = money.format(overdue);
    els.statOverdueSub.textContent = overdueList.length ? overdueList.length + ' fatura gecikmiş' : 'Gecikmiş ödeme yok';
    els.statPaid.textContent = money.format(paidSum);
    els.statPaidSub.textContent = paidThisMonth.length ? paidThisMonth.length + ' fatura bu ay ödendi' : 'Henüz ödeme işaretlenmedi';

    /* Filtrelenmiş açık faturalar */
    var q = filters.q.trim().toLocaleLowerCase('tr');
    var visible = open.filter(function (b) {
      if (!matchesQuery(b, q)) return false;
      if (filters.cat !== 'all' && b.category !== filters.cat) return false;
      if (filters.status !== 'all') {
        var d = daysLeft(b.due);
        if (filters.status === 'overdue' && d >= 0) return false;
        if (filters.status === 'today' && d !== 0) return false;
        if (filters.status === 'soon' && !(d >= 1 && d <= 7)) return false;
        if (filters.status === 'later' && d <= 7) return false;
      }
      return true;
    });
    visible = sortList(visible);

    els.openCount.textContent = visible.length + ' fatura';
    els.list.innerHTML = visible.map(function (b) { return rowHTML(b, false); }).join('');

    /* Boş durum */
    if (!bills.length) {
      els.empty.hidden = false;
      els.empty.innerHTML = emptyHTML('first');
      els.list.hidden = true;
    } else if (!visible.length) {
      els.empty.hidden = false;
      els.empty.innerHTML = emptyHTML('filter');
      els.list.hidden = true;
    } else {
      els.empty.hidden = true;
      els.list.hidden = false;
    }

    /* Ödenenler */
    var paidVisible = paid.filter(function (b) {
      if (!matchesQuery(b, q)) return false;
      if (filters.cat !== 'all' && b.category !== filters.cat) return false;
      return true;
    }).sort(function (a, b) {
      return (b.paidAt || b.due) < (a.paidAt || a.due) ? -1 : 1;
    });

    els.paidSection.hidden = paidVisible.length === 0;
    els.paidList.innerHTML = paidVisible.map(function (b) { return rowHTML(b, true); }).join('');

    els.clearAll.hidden = bills.length === 0;
  }

  /* ---------------- Toast ---------------- */
  function toast(message, opts) {
    opts = opts || {};
    while (els.toastStack.children.length > 2) els.toastStack.removeChild(els.toastStack.firstChild);

    var el = document.createElement('div');
    el.className = 'toast' + (opts.danger ? ' is-danger' : '');

    var icon = document.createElement('span');
    icon.innerHTML = opts.danger ? ICONS.alert : ICONS.check;
    icon.style.display = 'inline-flex';
    icon.style.flex = 'none';

    var text = document.createElement('span');
    text.textContent = message;

    el.appendChild(icon);
    el.appendChild(text);

    var timer;
    var remove = function () {
      clearTimeout(timer);
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      setTimeout(function () { el.remove(); }, 220);
    };

    if (opts.action) {
      var action = document.createElement('button');
      action.type = 'button';
      action.className = 'toast-action';
      action.textContent = opts.action.label;
      action.addEventListener('click', function () {
        remove();
        opts.action.run();
      });
      el.appendChild(action);
    }

    el.style.transition = 'opacity .22s ease, transform .22s ease';
    els.toastStack.appendChild(el);
    timer = setTimeout(remove, opts.action ? 6500 : 4200);
  }

  /* ---------------- Katmanlar (modal) ---------------- */
  var lastFocus = null;

  function syncBodyLock() {
    var anyOpen = !els.modal.hidden || !els.confirmModal.hidden;
    document.body.style.overflow = anyOpen ? 'hidden' : '';
  }

  function openBillModal(bill) {
    lastFocus = document.activeElement;
    els.form.reset();
    els.formError.hidden = true;

    if (bill) {
      els.billId.value = bill.id;
      els.fTitle.value = bill.title;
      els.fCat.value = bill.category;
      els.fAmount.value = String(bill.amount);
      els.fDue.value = bill.due;
      els.fRepeat.value = bill.repeat;
      els.modalTitle.textContent = 'Faturayı düzenle';
      els.modalSub.textContent = 'Bilgileri güncelle, kaydet. Değişiklik anında listeye yansır.';
      els.formSubmit.textContent = 'Güncelle';
    } else {
      els.billId.value = '';
      els.fDue.value = addDays(todayISO(), 7);
      els.modalTitle.textContent = 'Fatura ekle';
      els.modalSub.textContent = 'Son ödeme tarihi ve tutarı gir; gerisini Vadesi takip etsin.';
      els.formSubmit.textContent = 'Kaydet';
    }

    els.modal.hidden = false;
    syncBodyLock();
    setTimeout(function () { els.fTitle.focus(); }, 40);
  }

  function closeBillModal() {
    els.modal.hidden = true;
    syncBodyLock();
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  }

  var confirmResolver = null;

  function confirmDialog(opts) {
    return new Promise(function (resolve) {
      confirmResolver = resolve;
      els.confirmTitle.textContent = opts.title || 'Emin misin?';
      els.confirmText.textContent = opts.text || '';
      els.confirmOk.textContent = opts.ok || 'Sil';
      els.confirmOk.className = 'btn ' + (opts.safe ? 'btn-primary' : 'btn-danger');
      els.confirmModal.hidden = false;
      syncBodyLock();
      setTimeout(function () { els.confirmOk.focus(); }, 40);
    });
  }

  function settleConfirm(value) {
    els.confirmModal.hidden = true;
    syncBodyLock();
    if (confirmResolver) {
      confirmResolver(value);
      confirmResolver = null;
    }
  }

  /* ---------------- Kaydet ---------------- */
  function submitForm(e) {
    e.preventDefault();
    var title = els.fTitle.value.trim();
    var amount = Number(String(els.fAmount.value).replace(',', '.'));
    var due = els.fDue.value;
    var category = els.fCat.value;
    var repeat = els.fRepeat.value;

    if (!title) return showFormError('Faturaya bir ad ver.');
    if (!isFinite(amount) || amount < 0) return showFormError('Geçerli bir tutar gir.');
    if (!isISO(due)) return showFormError('Son ödeme tarihini seç.');

    var id = els.billId.value;
    if (id) {
      var existing = bills.find(function (b) { return b.id === id; });
      if (existing) {
        existing.title = title.slice(0, 60);
        existing.amount = amount;
        existing.due = due;
        existing.category = category;
        existing.repeat = repeat;
        toast('Fatura güncellendi.');
      }
    } else {
      bills.push({
        id: uid(),
        title: title.slice(0, 60),
        amount: amount,
        due: due,
        category: category,
        repeat: repeat,
        status: 'open',
        paidAt: null
      });
      toast('Fatura eklendi.');
    }

    save();
    render();
    closeBillModal();
  }

  function showFormError(msg) {
    els.formError.textContent = msg;
    els.formError.hidden = false;
  }

  /* ---------------- Eylemler ---------------- */
  function payBill(id) {
    var bill = bills.find(function (b) { return b.id === id; });
    if (!bill) return;

    bill.status = 'paid';
    bill.paidAt = todayISO();

    var message = bill.title + ' ödendi olarak işaretlendi.';
    var nextId = null;

    if (bill.repeat !== 'none') {
      nextId = uid();
      bills.push({
        id: nextId,
        title: bill.title,
        amount: bill.amount,
        due: nextDate(bill.due, bill.repeat),
        category: bill.category,
        repeat: bill.repeat,
        status: 'open',
        paidAt: null
      });
      message += ' Sonraki dönem oluşturuldu.';
    }

    save();
    render();
    toast(message, {
      action: {
        label: 'Geri al',
        run: function () {
          var b = bills.find(function (x) { return x.id === id; });
          if (b) { b.status = 'open'; b.paidAt = null; }
          if (nextId) bills = bills.filter(function (x) { return x.id !== nextId; });
          save();
          render();
          toast('İşlem geri alındı.');
        }
      }
    });
  }

  function deleteBill(id) {
    var index = bills.findIndex(function (b) { return b.id === id; });
    if (index === -1) return;
    var removed = bills[index];
    bills.splice(index, 1);
    save();
    render();
    toast('"' + removed.title + '" silindi.', {
      danger: true,
      action: {
        label: 'Geri al',
        run: function () {
          bills.splice(Math.min(index, bills.length), 0, removed);
          save();
          render();
        }
      }
    });
  }

  /* Örnek veriler */
  function sampleBills() {
    var t = todayISO();
    var defs = [
      ['Elektrik', 'elektrik', 1240, 3, 'monthly'],
      ['İnternet', 'internet', 449, 1, 'monthly'],
      ['Su', 'su', 320, -2, 'monthly'],
      ['Doğalgaz', 'dogalgaz', 890, 12, 'monthly'],
      ['Telefon', 'telefon', 299, 6, 'monthly'],
      ['Kira', 'kira', 15000, 4, 'monthly'],
      ['Netflix', 'abonelik', 149.99, 19, 'monthly']
    ];
    return defs.map(function (d) {
      return {
        id: uid(),
        title: d[0],
        category: d[1],
        amount: d[2],
        due: addDays(t, d[3]),
        repeat: d[4],
        status: 'open',
        paidAt: null
      };
    });
  }

  /* ---------------- Olaylar ---------------- */
  els.form.addEventListener('submit', submitForm);

  $$('[data-close-modal]').forEach(function (btn) {
    btn.addEventListener('click', closeBillModal);
  });

  els.modal.addEventListener('mousedown', function (e) {
    if (e.target === els.modal) closeBillModal();
  });

  els.confirmCancel.addEventListener('click', function () { settleConfirm(false); });
  els.confirmOk.addEventListener('click', function () { settleConfirm(true); });
  els.confirmModal.addEventListener('mousedown', function (e) {
    if (e.target === els.confirmModal) settleConfirm(false);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (!els.confirmModal.hidden) { settleConfirm(false); return; }
    if (!els.modal.hidden) closeBillModal();
  });

  $('#add-bill').addEventListener('click', function () { openBillModal(null); });

  els.list.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-act]');
    if (!btn) return;
    var id = btn.getAttribute('data-id');
    var act = btn.getAttribute('data-act');
    if (act === 'pay') payBill(id);
    if (act === 'edit') {
      var bill = bills.find(function (b) { return b.id === id; });
      if (bill) openBillModal(bill);
    }
    if (act === 'del') deleteBill(id);
  });

  els.paidList.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-act]');
    if (!btn) return;
    var id = btn.getAttribute('data-id');
    var act = btn.getAttribute('data-act');
    if (act === 'edit') {
      var bill = bills.find(function (b) { return b.id === id; });
      if (bill) openBillModal(bill);
    }
    if (act === 'del') deleteBill(id);
  });

  els.empty.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-act]');
    if (!btn) return;
    var act = btn.getAttribute('data-act');
    if (act === 'add') openBillModal(null);
    if (act === 'samples') {
      bills = sampleBills();
      save();
      render();
      toast('Örnek faturalar yüklendi. Dilediğini düzenleyebilirsin.');
    }
    if (act === 'reset-filters') {
      filters = { q: '', cat: 'all', status: 'all', sort: 'due' };
      els.q.value = '';
      els.catFilter.value = 'all';
      els.statusFilter.value = 'all';
      els.sort.value = 'due';
      render();
    }
  });

  $('#clear-paid').addEventListener('click', function () {
    var count = bills.filter(function (b) { return b.status === 'paid'; }).length;
    if (!count) return;
    confirmDialog({
      title: 'Ödenenleri temizle',
      text: count + ' ödenmiş fatura kaydı silinecek. Bekleyen faturalar etkilenmez.',
      ok: 'Temizle'
    }).then(function (ok) {
      if (!ok) return;
      bills = bills.filter(function (b) { return b.status !== 'paid'; });
      save();
      render();
      toast('Ödenen kayıtlar temizlendi.');
    });
  });

  $('#clear-all').addEventListener('click', function () {
    if (!bills.length) {
      toast('Temizlenecek kayıt yok.');
      return;
    }
    confirmDialog({
      title: 'Tüm kayıtları sil',
      text: 'Bu tarayıcıdaki ' + bills.length + ' fatura kaydının tamamı silinecek. Bu işlem geri alınamaz.',
      ok: 'Tümünü sil'
    }).then(function (ok) {
      if (!ok) return;
      bills = [];
      save();
      render();
      toast('Tüm kayıtlar silindi.');
    });
  });

  els.q.addEventListener('input', function () {
    filters.q = els.q.value;
    render();
  });

  els.catFilter.addEventListener('change', function () {
    filters.cat = els.catFilter.value;
    render();
  });

  els.statusFilter.addEventListener('change', function () {
    filters.status = els.statusFilter.value;
    render();
  });

  els.sort.addEventListener('change', function () {
    filters.sort = els.sort.value;
    render();
  });

  /* ---------------- Başlat ---------------- */
  if (!storageOK) {
    toast('Tarayıcı depolaması kapalı görünüyor. Kayıtlar bu sekme kapanınca silinir.', { danger: true, duration: 8000 });
  }

  render();
})();
