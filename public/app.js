const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const cfg = JSON.parse($('#cfg').textContent);
const money = n => new Intl.NumberFormat(cfg.locale, { style: 'currency', currency: cfg.currency }).format(n) + (cfg.currency === 'USD' ? ' USD' : '');

// Menu
const menu = $('.menu');
menu.onclick = () => menu.setAttribute('aria-expanded', $('#nav').classList.toggle('open'));

// Countdown: only runs with a real end date from config.mjs
const end = Date.parse(cfg.saleEndsAt);
if (end > Date.now()) {
  const show = on => { $('[data-timer]').hidden = !on; $('[data-offer-bar]').hidden = on; };
  const tick = () => {
    const s = Math.floor((end - Date.now()) / 1000);
    if (s < 0) { clearInterval(t); return show(false); }
    $('[data-d]').parentElement.hidden = s < 86400;
    [['d', s / 86400], ['h', s / 3600 % 24], ['m', s / 60 % 60], ['s', s % 60]].forEach(([k, v]) => { $(`[data-${k}]`).textContent = String(Math.floor(v)).padStart(2, '0'); });
    show(true);
  };
  const t = setInterval(tick, 1000); tick();
}

// Respect the visitor's reduced-motion setting
if (matchMedia('(prefers-reduced-motion: reduce)').matches) $$('video').forEach(v => { v.autoplay = false; v.pause(); v.controls = true; });

// Delivery dates
$$('[data-day]').forEach(e => {
  const f = n => { const d = new Date(); d.setDate(d.getDate() + +n); const k = d.getDate(), th = k > 3 && k < 21 ? 'th' : ['th', 'st', 'nd', 'rd'][k % 10] || 'th'; return d.toLocaleDateString(cfg.locale, { month: 'short', day: 'numeric' }) + th; };
  e.textContent = [...new Set(e.dataset.day.split('-').map(f))].join(' - ');
});

// Gallery
const track = $('.track');
if (track) {
  const thumbs = $$('.thumbs button'), n = thumbs.length;
  const at = () => Math.round(track.scrollLeft / track.firstElementChild.offsetWidth);
  const go = i => track.scrollTo({ left: track.children[(i + n) % n].offsetLeft, behavior: 'smooth' });
  $('.prev').onclick = () => go(at() - 1);
  $('.next').onclick = () => go(at() + 1);
  thumbs.forEach((b, i) => { b.onclick = () => go(i); });
  track.addEventListener('scroll', () => thumbs.forEach((b, i) => b.classList.toggle('on', i === at())), { passive: true });
  new IntersectionObserver(([e]) => { $('.sticky').hidden = e.isIntersecting || e.boundingClientRect.top > 0; }).observe($('.info .big'));
}

// Offer selection, kept in step between the page and the form
const dlg = $('#order'), form = $('#cod');
const offer = () => cfg.offers.find(o => o.id === form.offer.value);
const pick = id => {
  form.offer.value = id;
  const o = offer(), radio = $(`.offers input[value="${id}"]`);
  if (radio) radio.checked = true;
  $$('[data-price]').forEach(e => { e.textContent = money(o.price); });
  $$('[data-was]').forEach(e => { e.textContent = money(o.was); });
  $$('[data-off]').forEach(e => { e.lastElementChild.textContent = `SALE ${Math.round(100 - o.price / o.was * 100)}% OFF`; });
  $('[data-total]').textContent = money(o.price + cfg.fee);
};
form.offer.onchange = () => pick(form.offer.value);
$$('.offers input').forEach(r => { r.onchange = () => pick(r.value); });
pick($('.offers input:checked')?.value || cfg.offers[0].id);

$$('[data-order]').forEach(b => { b.onclick = () => { form.hidden = false; $('#done').hidden = true; dlg.showModal(); }; });
$('.close').onclick = () => dlg.close();
dlg.onclick = e => { if (e.target === dlg) dlg.close(); };

const send = async data => {
  // text/plain avoids a CORS preflight, which Google Apps Script cannot answer
  const r = await fetch(cfg.endpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(data), signal: AbortSignal.timeout(30000) });
  if (!r.ok || !(await r.json()).ok) throw new Error('rejected');
};
let id; // reused on retry, so a repeated order is easy to spot
form.onsubmit = async e => {
  e.preventDefault();
  const err = $('.err', form), btn = $('.big', form), o = offer();
  const { website, offer: _, ...who } = Object.fromEntries(new FormData(form));
  if (website) return;
  err.textContent = '';
  id ||= 'COD-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 4).toUpperCase();
  const order = { type: 'order', id, ...who, offer: o.title, units: o.units, total: (o.price + cfg.fee).toFixed(2), currency: cfg.currency };
  let title = 'Thank you, your order is in!', msg = `Order ${id}. We will contact you to confirm. You pay ${money(o.price + cfg.fee)} in cash on delivery.`;
  if (cfg.endpoint) {
    btn.disabled = true;
    try { await send(order); } catch { err.textContent = 'We could not send your order. Please check your connection and try again.'; return; } finally { btn.disabled = false; }
  } else if (cfg.whatsapp) {
    const lines = [`New order ${id}`, `${cfg.product}: ${o.title} (${o.units} pcs)`, `Total: ${money(o.price + cfg.fee)} cash on delivery`, `Name: ${who.name}`, `Phone: ${who.phone}`, `City: ${who.city}`, `Address: ${who.address}`, who.notes && `Note: ${who.notes}`];
    const url = `https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent(lines.filter(Boolean).join('\n'))}`;
    if (!window.open(url, '_blank')) location.href = url;
    title = 'One last step'; msg = 'Press send in WhatsApp to place your order. It only reaches us once the message is sent.';
  } else { err.textContent = 'Test mode: orders are not connected yet. Add orderEndpoint or whatsapp in config.mjs.'; return; }
  $('#done h2').textContent = title; $('#done p').textContent = msg;
  form.hidden = true; $('#done').hidden = false; $('#done').focus();
  form.reset(); pick(o.id); id = undefined;
};

$('#news').onsubmit = async e => {
  e.preventDefault();
  const f = e.target, s = $('[role=status]', f);
  if (!cfg.endpoint) { s.textContent = 'Sign-up is not available yet.'; return; }
  try { await send({ type: 'newsletter', email: f.email.value }); s.textContent = 'Thank you for signing up.'; f.reset(); } catch { s.textContent = 'That did not work. Please try again.'; }
};
