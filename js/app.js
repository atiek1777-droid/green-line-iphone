(() => {
const C = window.GL_CONFIG;
const $ = (s, r = document) => r.querySelector(s);
const store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
const ic = (n, c = '') => `<svg class="ic ${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const num = n => new Intl.NumberFormat('en-US').format(n);
const money = n => `${num(n)} ${C.currency}`;
const esc = s => String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const item = id => C.items.find(i => i.id === id);
const cat = id => C.cats.find(c => c.id === id);
let cart = store.get('gl_cart', {});
let muted = true, lastCount = count0();
function count0() { return Object.values(store.get('gl_cart', {})).reduce((a, b) => a + b, 0); }

/* ---------- sound ---------- */
const AC = window.AudioContext || window.webkitAudioContext; let actx;
let soundOn = store.get('gl_snd', true);
const SFX = {
  tick: [[880, 0, .05, 'triangle', .09]],
  nav: [[700, 0, .05, 'sine', .1], [940, .04, .06, 'sine', .08]],
  add: [[660, 0, .09, 'sine', .2], [990, .08, .16, 'sine', .2]],
  rem: [[440, 0, .08, 'triangle', .16], [330, .07, .1, 'triangle', .12]],
  open: [[520, 0, .08, 'sine', .15], [780, .07, .12, 'sine', .15]],
  ok: [[523, 0, .13, 'sine', .2], [659, .12, .13, 'sine', .2], [784, .24, .13, 'sine', .2], [1047, .36, .35, 'sine', .22]],
  err: [[300, 0, .12, 'square', .08], [240, .1, .16, 'square', .08]]
};
function sfx(n) {
  if (!soundOn || !AC || !SFX[n]) return;
  try {
    actx = actx || new AC(); if (actx.state === 'suspended') actx.resume();
    const t = actx.currentTime;
    SFX[n].forEach(([f, d0, d, ty, v]) => {
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = ty; o.frequency.setValueAtTime(f, t + d0);
      g.gain.setValueAtTime(.0001, t + d0); g.gain.exponentialRampToValueAtTime(v, t + d0 + .01); g.gain.exponentialRampToValueAtTime(.0001, t + d0 + d);
      o.connect(g); g.connect(actx.destination); o.start(t + d0); o.stop(t + d0 + d + .03);
    });
  } catch {}
}
document.addEventListener('click', e => {
  const t = e.target.closest('a,button'); if (!t || t.dataset.a || t.id === 'snd' || t.id === 'sndT') return;
  sfx(t.closest('.nav') ? 'nav' : 'tick');
}, true);

const UA = navigator.userAgent || '';
const isIOS = /iPad|iPhone|iPod/.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const standalone = window.navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
const maps = isIOS
  ? `https://maps.apple.com/?q=${encodeURIComponent(C.mapsQuery)}`
  : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(C.mapsQuery)}`;
const waLink = txt => C.whatsapp ? `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(txt)}` : '';
const count = () => Object.values(cart).reduce((a, b) => a + b, 0);
const save = () => { store.set('gl_cart', cart); renderTop(); };
let lockY = 0;
const lockScroll = () => { if (document.body.classList.contains('lock')) return; lockY = window.scrollY; document.body.style.top = `-${lockY}px`; document.body.classList.add('lock'); };
const unlockScroll = () => { if (!document.body.classList.contains('lock')) return; document.body.classList.remove('lock'); document.body.style.top = ''; window.scrollTo(0, lockY); };
const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2200); };

function renderTop() {
  $('#top').innerHTML = `
    <div class="brand"><img src="assets/logo.jpg" alt="" width="50" height="40"><div><b>${C.short}</b><small>${C.location}</small></div></div>
    <button class="iconbtn" id="sndT" aria-label="${soundOn ? 'إيقاف المؤثرات الصوتية' : 'تشغيل المؤثرات الصوتية'}" aria-pressed="${soundOn}">${ic(soundOn ? 'vol' : 'mute')}</button>
    <button class="iconbtn" id="cartBtn" aria-label="سلة الطلب، ${count()} عناصر">${ic('cart')}<span class="badge${count() > lastCount ? ' bump' : ''}" ${count() ? '' : 'hidden'}>${count()}</span></button>`;
  lastCount = count();
  $('#cartBtn').onclick = () => { sfx('open'); openCart(); };
  $('#sndT').onclick = () => { soundOn = !soundOn; store.set('gl_snd', soundOn); renderTop(); sfx('ok'); };
}
function renderNav(r) {
  const t = [['home', 'الرئيسية', 'home'], ['services', 'الخدمات', 'wash'], ['orders', 'طلباتي', 'list'], ['contact', 'تواصل', 'phone']];
  $('#nav').innerHTML = `<div class="nav-in">${t.map(([k, l, i]) => `<a href="#/${k}" ${r === k ? 'aria-current="page"' : ''}>${ic(i)}<span>${l}</span></a>`).join('')}</div>`;
}

/* ---------- screens ---------- */
function installTip() {
  if (!isIOS || standalone || store.get('gl_tip', false)) return '';
  return `<div class="tip" id="tip"><p>لتثبيت التطبيق على جوالك: اضغط زر المشاركة <svg class="ic sh" aria-hidden="true"><use href="#i-share"/></svg> في أسفل المتصفح، ثم اختر <b>«إضافة إلى الشاشة الرئيسية»</b>.</p><button id="tipX" aria-label="إغلاق التلميح">${ic('x')}</button></div>`;
}
function home() {
  return `
  <section class="hero" aria-label="فيديو تعريفي بالمغسلة">
    <video id="promo" src="assets/promo.mp4" poster="assets/img/poster.jpg" autoplay muted loop playsinline preload="metadata"></video>
    <button class="snd" id="snd" aria-label="تشغيل الصوت">${ic('mute')}</button>
    <div class="hero-in">
      <span class="pill">${ic('pin')}${C.location}</span>
      <h1>${C.short}<span>${C.tagline}</span></h1>
      <div class="led short" style="margin-top:10px"></div>
      <div class="hero-act"><a class="btn" href="#/services">تصفح الخدمات</a>${C.whatsapp ? `<a class="wabtn" href="${waLink('السلام عليكم، أرغب في الاستفسار عن خدماتكم')}" target="_blank" rel="noopener" aria-label="تواصل عبر واتساب">${ic('wa')}</a>` : ''}</div>
    </div>
  </section>
  ${installTip()}
  <section class="sec">
    <h2>خدماتنا</h2>
    <p class="lead">اختر الخدمة وأضفها إلى سلة الطلب.</p>
    <div class="tiles">${C.cats.map((c, n) => `<a class="tile rise" style="--i:${n}" href="#/services/${c.id}">${ic(c.icon)}<b>${c.name}</b></a>`).join('')}</div>
  </section>
  <section class="sec">
    <h2>من مكان العمل</h2>
    <div class="gal" tabindex="0" aria-label="صور من المغسلة">${C.gallery.map((g, n) => `<figure class="rise" style="--i:${n}"><img src="assets/img/${g.src}" alt="${g.cap}" loading="lazy"><figcaption>${g.cap}</figcaption></figure>`).join('')}</div>
  </section>
  <section class="sec">
    <div class="about">
      <h2 style="margin:0">خدمتكم بكل احترافية</h2>
      <div class="led short"></div>
      <p class="lead" style="margin:0">بنشر متكامل، مغسلة سيارات، تلميع، زينة وإكسسوارات، وأسواق متكاملة لخدمتكم بكل احترافية.</p>
      <a class="btn ghost" href="${maps}" target="_blank" rel="noopener">${ic('pin')}موقعنا على الخريطة</a>
    </div>
  </section>`;
}

function cardHTML(i, rise = false, n = 0) {
  const q = cart[i.id] || 0, c = cat(i.cat);
  return `<article class="card${rise ? ' rise' : ''}" ${rise ? `style="--i:${n}"` : ''} data-id="${i.id}">
    <div class="ico">${ic(c.icon)}</div>
    <div class="tx"><b>${i.name}</b><small>${i.desc}</small>
      ${i.price == null ? '<div class="price q">السعر عند المعاينة</div>' : `<div class="price">${money(i.price)}</div>`}</div>
    ${q ? `<div class="step" role="group" aria-label="كمية ${i.name}"><button data-a="inc" aria-label="زيادة">${ic('plus')}</button><b aria-live="polite">${q}</b><button data-a="dec" aria-label="إنقاص">${ic('minus')}</button></div>`
        : `<button class="add" data-a="inc" aria-label="إضافة ${i.name}">${ic('plus')}إضافة</button>`}
  </article>`;
}
function services(sel) {
  sel = cat(sel) ? sel : 'all';
  const c = cat(sel), list = C.items.filter(i => sel === 'all' || i.cat === sel);
  return `
  <section class="banner"><img src="assets/img/${c ? c.img : 'facade.jpg'}" alt=""><div><h1>${c ? c.name : 'جميع الخدمات'}</h1><div class="led short"></div></div></section>
  <div class="chips" role="group" aria-label="تصنيف الخدمات">
    <button class="chip" data-cat="all" aria-pressed="${sel === 'all'}">الكل</button>
    ${C.cats.map(k => `<button class="chip" data-cat="${k.id}" aria-pressed="${sel === k.id}">${k.name}</button>`).join('')}
  </div>
  <div class="list" id="list">${list.map((i, n) => cardHTML(i, true, n)).join('')}</div>`;
}
function orders() {
  const o = store.get('gl_orders', []);
  if (!o.length) return `<div class="page-h"><h1>طلباتي</h1></div><div class="empty">${ic('list')}<b>لا توجد طلبات بعد</b><span class="note">اختر خدمة وأرسل طلبك، وسيظهر هنا.</span><a class="btn" href="#/services">تصفح الخدمات</a></div>`;
  return `<div class="page-h"><h1>طلباتي</h1></div><div class="list">${o.map(r => `
    <article class="ord"><header><b>طلب #${r.no}</b><span class="tag">${r.sent ? 'تم فتح واتساب' : 'محفوظ على الجهاز'}</span></header>
    <small class="note">${new Date(r.at).toLocaleString('ar-SA-u-ca-gregory-nu-latn', { dateStyle: 'medium', timeStyle: 'short' })}</small>
    <ul>${r.lines.map(l => `<li>${esc(l)}</li>`).join('')}</ul>
    <b>${r.total ? `الإجمالي: ${money(r.total)}` : 'السعر يحدد عند المعاينة'}</b></article>`).join('')}</div>`;
}
function contact() {
  const L = [];
  if (C.phone) L.push(`<a class="link" href="tel:+${C.phone}">${ic('phone')}<span>اتصل بنا<small class="num">${C.display || C.phone}</small></span>${ic('back', 'go')}</a>`);
  if (C.whatsapp) L.push(`<a class="link" href="${waLink('السلام عليكم، أرغب في الاستفسار عن خدماتكم')}" target="_blank" rel="noopener">${ic('wa')}<span>واتساب<small class="num">${C.display || C.whatsapp}</small></span>${ic('back', 'go')}</a>`);
  L.push(`<a class="link" href="${maps}" target="_blank" rel="noopener">${ic('pin')}<span>موقعنا على الخريطة<small>${C.location}</small></span>${ic('back', 'go')}</a>`);
  L.push(`<a class="link" href="${C.cardUrl}" target="_blank" rel="noopener">${ic('card')}<span>بطاقتنا الرقمية<small>كل وسائل التواصل في مكان واحد</small></span>${ic('back', 'go')}</a>`);
  return `<div class="page-h"><h1>تواصل معنا</h1><div class="led short" style="margin-top:8px"></div></div>
  <div class="links">${L.join('')}</div>
  <section class="sec"><div class="about"><img src="assets/img/sign.jpg" alt="لوحة مغسلة الخط الأخضر" style="border-radius:16px"><b>${C.name}</b><span class="note">${C.location}</span></div></section>`;
}

/* ---------- router ---------- */
function route(keep) {
  const [, r = 'home', p] = location.hash.split('/');
  const v = $('#view');
  const map = { home: () => home(), services: () => services(p), orders: orders, contact: contact };
  const key = map[r] ? r : 'home';
  v.innerHTML = map[key]();
  if (C.whatsapp && key !== 'contact') v.insertAdjacentHTML('beforeend', `<a class="fab" href="${waLink('السلام عليكم، أرغب في الاستفسار عن خدماتكم')}" target="_blank" rel="noopener" aria-label="تواصل عبر واتساب">${ic('wa')}</a>`);
  renderNav(key); renderTop(); if (!keep) window.scrollTo(0, 0);
  if (key === 'home') bindHome();
  if (key === 'services') bindServices();
}
function bindHome() {
  const tx = $('#tipX'); if (tx) tx.onclick = () => { store.set('gl_tip', true); const t = $('#tip'); t && t.remove(); };
  const vid = $('#promo'), b = $('#snd');
  vid.setAttribute('webkit-playsinline', ''); vid.play().catch(() => {});
  b.onclick = () => { muted = !muted; vid.muted = muted; b.innerHTML = ic(muted ? 'mute' : 'vol'); b.setAttribute('aria-label', muted ? 'تشغيل الصوت' : 'كتم الصوت'); if (vid.paused) vid.play(); };
  vid.onclick = () => vid.paused ? vid.play() : vid.pause();
}
function bindServices() {
  $('.chips').onclick = e => { const b = e.target.closest('[data-cat]'); if (b) location.hash = '#/services/' + b.dataset.cat; };
  $('#list').onclick = e => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    const id = b.closest('.card').dataset.id;
    cart[id] = Math.max(0, (cart[id] || 0) + (b.dataset.a === 'inc' ? 1 : -1));
    if (!cart[id]) delete cart[id];
    sfx(b.dataset.a === 'inc' ? 'add' : 'rem');
    save();
    const card = b.closest('.card'); card.outerHTML = cardHTML(item(id));
    const f = $(`#list [data-id="${id}"] [data-a]`); f && f.focus();
  };
}

/* ---------- cart sheet ---------- */
function totals() {
  let sum = 0, unk = 0;
  Object.entries(cart).forEach(([id, q]) => { const i = item(id); if (!i) return; i.price == null ? unk += q : sum += i.price * q; });
  return { sum, unk };
}
function openCart(step = 1, data = {}) {
  const w = $('#sheet'); w.hidden = false; lockScroll();
  const close = () => { w.hidden = true; w.innerHTML = ''; unlockScroll(); route(true); };
  w.onclick = e => { if (e.target === w) close(); };
  document.onkeydown = e => { if (e.key === 'Escape' && !w.hidden) close(); };
  const ids = Object.keys(cart).filter(item);
  const head = t => `<header><h2>${t}</h2><button class="iconbtn" id="cl" aria-label="إغلاق">${ic('x')}</button></header>`;
  let h = '';
  if (step === 1) {
    if (!ids.length) h = head('سلة الطلب') + `<div class="empty" style="margin:0">${ic('cart')}<b>السلة فارغة</b><span class="note">أضف خدمة لتبدأ طلبك.</span><button class="btn" id="go">تصفح الخدمات</button></div>`;
    else {
      const { sum, unk } = totals();
      h = head('سلة الطلب') + `<div class="list" style="padding:0">${ids.map(id => cardHTML(item(id))).join('')}</div>
      <div class="sum"><div><span>المجموع الفرعي</span><span>${money(sum)}</span></div><div><span>الخصم</span><span>${money(0)}</span></div>
      <div class="t"><span>الإجمالي</span><span>${money(sum)}</span></div>
      ${unk ? `<p class="note">${unk} عنصر يُحدد سعره بعد المعاينة ولا يدخل في الإجمالي.</p>` : ''}</div>
      <button class="btn" id="next">متابعة</button>`;
    }
  } else if (step === 2) {
    const d = store.get('gl_user', {});
    h = head('بيانات الطلب') + `
    <label for="f-n">الاسم</label><input id="f-n" autocomplete="name" value="${esc(d.n || '')}">
    <label for="f-p">رقم الجوال</label><input id="f-p" type="tel" inputmode="tel" autocomplete="tel" value="${esc(d.p || '')}">
    <label for="f-c">نوع السيارة</label><input id="f-c" placeholder="مثال: كامري 2020" value="${esc(d.c || '')}">
    <label for="f-m">ملاحظات (اختياري)</label><textarea id="f-m" rows="2"></textarea>
    <p class="note" id="err" role="alert" style="color:var(--bad);min-height:24px;margin-top:8px"></p>
    <button class="btn" id="send">${ic(C.whatsapp ? 'wa' : 'check')}${C.whatsapp ? 'إرسال الطلب عبر واتساب' : 'تأكيد الطلب'}</button>`;
  } else {
    h = head('تم تجهيز طلبك') + `<div class="ok"><div class="big">${ic('check')}</div><b style="font-size:20px">رقم الطلب #${data.no}</b>
      <span class="note">${C.whatsapp ? 'تم حفظ طلبك. اضغط الزر الأخضر لفتح واتساب وإرساله للمغسلة.' : 'تم حفظ الطلب. شاركه مع المغسلة ليتم تأكيده.'}</span></div>
      ${C.whatsapp ? `<a class="btn wa-go" id="wago" href="${waLink(data.text)}" target="_blank" rel="noopener">${ic('wa')}فتح واتساب وإرسال الطلب</a><button class="btn ghost" id="share" style="margin-top:10px">${ic('share')}نسخ / مشاركة الطلب</button>` : `<button class="btn" id="share">${ic('share')}مشاركة الطلب</button>`}
      <button class="btn ghost" id="myo" style="margin-top:10px">عرض طلباتي</button>`;
  }
  w.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-label="سلة الطلب">${h}</div>`;
  $('#cl').onclick = close;
  const s = $('.sheet');
  if ($('#go')) $('#go').onclick = () => { close(); location.hash = '#/services'; };
  if ($('#next')) $('#next').onclick = () => openCart(2);
  if (step === 1) s.onclick = e => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    const id = b.closest('.card').dataset.id;
    cart[id] = Math.max(0, (cart[id] || 0) + (b.dataset.a === 'inc' ? 1 : -1)); if (!cart[id]) delete cart[id];
    sfx(b.dataset.a === 'inc' ? 'add' : 'rem');
    save(); openCart(1);
  };
  if ($('#send')) $('#send').onclick = () => submit();
  if ($('#myo')) $('#myo').onclick = () => { close(); location.hash = '#/orders'; };
  if ($('#share')) $('#share').onclick = () => shareText(data.text);
  if ($('#wago')) $('#wago').onclick = () => { const o = store.get('gl_orders', []); const r = o.find(x => x.no === data.no); if (r) { r.sent = true; store.set('gl_orders', o); } };
  if (step === 2) {
    if (!isIOS) $('#f-n').focus();
    s.querySelectorAll('input,textarea').forEach(el => el.addEventListener('focus', () => setTimeout(() => el.scrollIntoView({ block: 'center', behavior: 'smooth' }), 350)));
  }
}
function shareText(t) {
  if (navigator.share) navigator.share({ text: t }).catch(() => {});
  else if (navigator.clipboard) navigator.clipboard.writeText(t).then(() => toast('تم نسخ الطلب'));
  else toast('المشاركة غير مدعومة على هذا الجهاز');
}
function submit() {
  const n = $('#f-n').value.trim(), p = $('#f-p').value.trim(), c = $('#f-c').value.trim(), m = $('#f-m').value.trim();
  const err = $('#err');
  if (n.length < 2) { sfx('err'); err.textContent = 'اكتب اسمك لنتمكن من خدمتك.'; return $('#f-n').focus(); }
  if (p.replace(/\D/g, '').length < 9) { sfx('err'); err.textContent = 'اكتب رقم جوال صحيح (9 أرقام على الأقل).'; return $('#f-p').focus(); }
  store.set('gl_user', { n, p, c });
  const no = store.get('gl_no', 1000) + 1; store.set('gl_no', no);
  const { sum, unk } = totals();
  const lines = Object.entries(cart).filter(([id]) => item(id)).map(([id, q]) => { const i = item(id); return `${i.name} × ${q}${i.price == null ? ' — السعر عند المعاينة' : ' — ' + money(i.price * q)}`; });
  const text = [`طلب جديد #${no}`, `الاسم: ${n}`, `الجوال: ${p}`, ...(c ? [`السيارة: ${c}`] : []), '', 'الخدمات:', ...lines.map(l => '• ' + l), '', sum ? `الإجمالي: ${money(sum)}${unk ? ' (+ خدمات تُسعَّر بالمعاينة)' : ''}` : 'السعر يحدد عند المعاينة', ...(m ? [`ملاحظات: ${m}`] : [])].join('\n');
  const sent = false;
  const o = store.get('gl_orders', []); o.unshift({ no, at: Date.now(), lines, total: sum, sent }); store.set('gl_orders', o.slice(0, 30));
  cart = {}; save();
  sfx('ok');
  openCart(3, { no, sent, text });
}

window.addEventListener('hashchange', () => { if (!$('#sheet').hidden) { $('#sheet').hidden = true; $('#sheet').innerHTML = ''; unlockScroll(); } route(); });
route();
setTimeout(() => { const sp = $('#splash'); if (sp) { sp.classList.add('off'); setTimeout(() => sp.remove(), 600); } }, 1500);
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
})();
