import fs from 'node:fs';
import crypto from 'node:crypto';
import c from './config.mjs';

const p = c.product, G = c.guaranteeDays;
const esc = s => String(s).replace(/[&<>"']/g, m => `&#${m.charCodeAt(0)};`);
const money = n => new Intl.NumberFormat(c.locale, { style: 'currency', currency: c.currency }).format(n) + (c.currency === 'USD' ? ' USD' : '');
const need = (v, label) => v ? esc(v) : `<mark>[Add your ${label}]</mark>`;
const files = fs.readdirSync('public/images');
const find = n => { const f = files.find(f => /\.(webp|jpe?g|png)$/i.test(f) && f.replace(/\.\w+$/, '') === n); return f && `/images/${f}`; };

if (!c.draft) {
  const miss = ['siteUrl', 'email', 'phone', 'address', 'deliveryArea'].filter(k => !c[k]);
  if (c.brand === 'YOUR BRAND') miss.push('brand');
  if (!c.orderEndpoint && !c.whatsapp) miss.push('orderEndpoint or whatsapp (orders have nowhere to go)');
  for (const i of ['hero-desktop', 'hero-mobile', 'product-1', 'feature', 'shortcut', 'results']) if (!find(i) && !files.includes(`${i}.mp4`)) miss.push(`image ${i}`);
  if (miss.length) { console.error('Not ready to go live. Still missing:\n- ' + miss.join('\n- ')); process.exit(1); }
}

const img = (n, w, h, alt, eager) => {
  const f = find(n);
  if (f) return `<img src="${f}" width="${w}" height="${h}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'}>`;
  return `<div class="slot" style="aspect-ratio:${w}/${h}" role="img" aria-label="Empty image: ${n}"><span><b>${n}</b>${w} × ${h}</span></div>`;
};
// Uses <name>.mp4 as a silent loop when it exists, with the image as its first frame
const media = (n, w, h, alt, eager) => files.includes(`${n}.mp4`)
  ? `<video src="/images/${n}.mp4"${find(n) ? ` poster="${find(n)}"` : ''} width="${w}" height="${h}" aria-label="${esc(alt)}" autoplay muted loop playsinline preload="metadata"></video>`
  : img(n, w, h, alt, eager);
const logo = (white) => { const f = find(white ? 'logo-white' : 'logo'); return f ? `<img src="${f}" width="1024" height="328" alt="${esc(c.brand)}">` : `<span class="wordmark">${esc(c.brand)}</span>`; };
const I = {
  cart: '<path d="M6 8h12l1 13H5zM9 8V6a3 3 0 0 1 6 0v2"/>', menu: '<path d="M3 6h18M3 12h18M3 18h18"/>', x: '<path d="m5 5 14 14M19 5 5 19"/>',
  trolley: '<path d="M2 4h3l3.500 10h9l3-6M10 5h6M13 2v6"/><circle cx="9.500" cy="19" r="1.400"/><circle cx="16.500" cy="19" r="1.400"/>', plus: '<path d="M12 6v12M6 12h12"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>', tick: '<path d="m5 12 5 5 9-10"/>',
  truck: '<path d="M2 6h12v11H2zM14 10h4l4 4v3h-8"/><circle cx="7" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',
  box: '<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10"/>', cash: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 12h.01M18 12h.01"/>',
  scissors: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.5 8 21 18M8.5 16 21 6"/>', hand: '<path d="M7 12V6a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-6a1.5 1.5 0 0 1 3 0v8-4a1.5 1.5 0 0 1 3 0v6a7 7 0 0 1-7 7c-4 0-5-2-8-7-1-2 1-3 3-1z"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5"/>', shield: '<path d="M12 2 4 5v7c0 5 4 8 8 10 4-2 8-5 8-10V5zM8.5 12l2.5 2.5 4.5-5"/>',
  board: '<rect x="4" y="6" width="16" height="15" rx="2"/><path d="M9 6V3h6v3M8 12h8M8 16h5"/>', leaf: '<path d="M5 19C3 9 10 4 20 4c0 11-5 17-15 15zM5 19 14 10"/>', drop: '<path d="M12 3s7 7 7 12a7 7 0 0 1-14 0c0-5 7-12 7-12z"/>', gift: '<path d="M3 9h18v4H3zM5 13v8h14v-8M12 9v12M12 9C8 9 6 3 9 3s3 6 3 6 0-6 3-6 1 6-3 6z"/>',
};
const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;

// Solid icons for the product feature chips
const S = {
  snips: '<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="6.500" cy="19" r="2.800"/><circle cx="17.500" cy="19" r="2.800"/><path d="M8 16.500 15.500 2M16 16.500 8.500 2"/></g>',
  label: '<path fill-rule="evenodd" d="M3 3h9.500L22 12.500 12.500 22 3 12.500zM7.500 5.700a1.800 1.800 0 1 0 0 3.600 1.800 1.800 0 0 0 0-3.600z"/>',
  medal: '<path fill-rule="evenodd" d="M12 1.500a7.500 7.500 0 0 1 5 13.100V23l-5-2.500L7 23v-8.400a7.500 7.500 0 0 1 5-13.100zm0 2.200a5.300 5.300 0 1 0 0 10.600 5.300 5.300 0 0 0 0-10.600z"/><path d="m12 5.500 1.100 2.200 2.400.4-1.700 1.700.4 2.400-2.200-1.100-2.200 1.100.4-2.400-1.700-1.700 2.400-.4z"/>',
  blades: ['4', '12', '20'].map(x => `<g transform="translate(${x})"><path fill-rule="evenodd" d="M0 0c1.500 3 2.200 6 1.800 9.300a2.400 2.400 0 0 1 0 5.400C2.200 18 1.500 21 0 24c-1.500-3-2.200-6-1.800-9.300a2.400 2.400 0 0 1 0-5.400C-2.200 6-1.500 3 0 0zm0 10.900a1.100 1.100 0 1 0 0 2.200 1.100 1.100 0 0 0 0-2.200z"/></g>`).join(''),
  grip: '<path d="M12.500 0H20c-.3 3-1.600 5-4.400 6h-3.100zM12.500 24H20c-.3-3-1.600-5-4.400-6h-3.100zM3 7h2.200v10H3zM6.500 8 9 7h8.200a1.400 1.400 0 0 1 0 2.700h.900a1.400 1.400 0 0 1 0 2.700h-.500a1.400 1.400 0 0 1 0 2.600h-.900a1.300 1.300 0 0 1 0 2.500H9.500l-3-1.500z"/>',
  sheets: '<g fill="none" stroke="#246025" stroke-width="2.700" stroke-linecap="round"><path d="M1.500 5h14M1.500 9.700h11M1.500 14.400h14M1.500 19.100h12"/></g><circle cx="20.500" cy="6" r="3"/><path d="M15.500 11.500 23.500 9v2.700l-8 2.600z"/><circle cx="20.300" cy="18" r="3.300"/><circle cx="20.500" cy="6" r="1.100" fill="#fcfcfc"/><circle cx="20.300" cy="18" r="1.200" fill="#fcfcfc"/>',
  uniform: '<path fill-rule="evenodd" d="M1 0h22a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1h-5.200L16.300 10.900 18 8.300C18.700 6.500 17.900 5 16.300 5L12 11.400 7.700 5C6.100 5 5.300 6.500 6 8.300L7.700 10.900 6.200 13H1a1 1 0 0 1-1-1V1a1 1 0 0 1 1-1zM11.400 0v2.200h1.200V0zM11.400 3.800v2.400h1.200V3.800z"/><g fill="none" stroke="#246025" stroke-width="1.900" stroke-linecap="round"><path d="M9.300 13.200 14 19.200M14.700 13.200 10 19.200"/><circle cx="7.900" cy="20.900" r="2"/><circle cx="16.100" cy="20.900" r="2"/></g>',
  chop: '<path d="M2.500 1h19A2.500 2.500 0 0 1 24 3.500V17a2.500 2.500 0 0 1-2.500 2.500H2.500A2.500 2.500 0 0 1 0 17V3.500A2.500 2.500 0 0 1 2.500 1z"/><g fill="none" stroke="#fcfcfc" stroke-width="1.300" stroke-linecap="round" stroke-linejoin="round"><path d="M3.600 5.500v8"/><circle cx="8.600" cy="7" r="2.100"/><circle cx="8.600" cy="12.300" r="2.500"/></g><path fill="#fcfcfc" d="M20.900 2.900v13.300h-1.200v3.300h-3.900v-3.900c-1.200-5.200.400-10.600 5.100-12.700z"/><path d="M19.700 4.900v10h-2.900c-.8-3.900.2-7.900 2.900-10z"/><path d="M17 16.200h2.700v6.300a1.350 1.350 0 0 1-2.700 0z"/>',
  bowls: '<path d="M1 5.700h12.600a6.300 6.300 0 0 1-3.100 5.200H4.100A6.300 6.300 0 0 1 1 5.700zM2.300 4.800c0-1.300 1.100-2 2.100-1.800C4.900 1.700 6.300 1 7.500 1.300c1.300-.2 2.400.6 2.700 1.700 1.200-.1 2 .7 2.100 1.800z"/><path d="M10.900 11.900H24a6.500 6.500 0 0 1-3.200 5.500h-6.700a6.500 6.500 0 0 1-3.200-5.500zM12.100 11c.4-2.700 2.700-4.500 5.300-4.500S22.300 8.300 22.800 11z"/><path d="M1.200 17.600h13a6.400 6.400 0 0 1-3.200 5.400H4.400a6.400 6.400 0 0 1-3.200-5.400zM2.600 16.700l2.500-2.600 1.900 1.300 2.300-2.200 3.500 3.500z"/><g fill="none" stroke="#246025" stroke-width="1" stroke-linecap="round"><path d="M.700.700 3 3M23.300 4.600 21.500 6.900"/></g><g fill="#fcfcfc"><circle cx="15.300" cy="9.400" r=".6"/><circle cx="17.500" cy="8.200" r=".6"/><circle cx="19.700" cy="9.400" r=".6"/><circle cx="5.600" cy="3.700" r=".5"/><circle cx="8.700" cy="3.200" r=".5"/></g><path fill="none" stroke="#fcfcfc" stroke-width=".9" stroke-linecap="round" d="M3.200 7.300c.4 1 .9 1.700 1.700 2.200M13.200 13.600c.4 1 1 1.700 1.800 2.200M3.500 19.300c.4 1 1 1.700 1.800 2.200"/>',
  steel: '<circle cx="12" cy="6.5" r="5"/><circle cx="12" cy="6.5" r="2.9" fill="none" stroke="#f6f6f6" stroke-width="1.1"/><circle cx="6.2" cy="16.5" r="5"/><circle cx="6.2" cy="16.5" r="2.9" fill="none" stroke="#f6f6f6" stroke-width="1.1"/><circle cx="17.8" cy="16.5" r="5"/><circle cx="17.8" cy="16.5" r="2.9" fill="none" stroke="#f6f6f6" stroke-width="1.1"/>',
  cut: '<path d="M7.2 7.6 22 19.6c-3 1.2-5.600.500-7.600-1.400L5.400 9.600zM7.200 16.400l3.300-2.900 2 1.900-5.300 3zM14 10.300 22 4.400c-3-1.200-5.600-.5-7.600 1.400l-2.600 2.500z"/><path fill-rule="evenodd" d="M5 2.500a3.500 3.500 0 1 1 0 7 3.500 3.500 0 0 1 0-7zm0 2.200a1.300 1.300 0 1 0 0 2.600 1.300 1.300 0 0 0 0-2.600zM5 14.500a3.500 3.500 0 1 1 0 7 3.500 3.500 0 0 1 0-7zm0 2.200a1.300 1.300 0 1 0 0 2.600 1.300 1.300 0 0 0 0-2.600z"/><path d="M0 11.400h1.800v1.300H0zM3 11.400h1.800v1.300H3zM17 11.400h1.800v1.300H17zM20 11.400h1.800v1.300H20z"/>',
  set: '<path d="M7 3h10a1.500 1.500 0 0 1 1.500 1.500V6h-13V4.500A1.500 1.500 0 0 1 7 3zM5 7.500h14A1.500 1.500 0 0 1 20.500 9v1.500h-17V9A1.500 1.500 0 0 1 5 7.500z"/><path fill-rule="evenodd" d="M2.500 12h19A1.500 1.500 0 0 1 23 13.500V18a3 3 0 0 1-3 3H4a3 3 0 0 1-3-3v-4.500A1.500 1.500 0 0 1 2.500 12zM9 15v1.600h6V15z"/>',
  fast: '<path d="M11.500 1h6v2h-1.800v1.600h-2.400V3h-1.800zM19.800 4.400l1.900 1.900-1.200 1.200-1.900-1.900z"/><path fill-rule="evenodd" d="M14.500 5.500a8.500 8.500 0 1 1 0 17 8.500 8.500 0 0 1 0-17zm0 2.700v5.800l-4.100 4.100a5.800 5.800 0 1 0 4.100-9.900z"/><path d="M1 8.500h5v1.500H1zM0 12.300h4.500v1.500H0zM1.500 16.100h3.500v1.500H1.500z"/>',
};
const solid = n => `<svg class="solid" viewBox="0 0 24 24" aria-hidden="true">${S[n]}</svg>`;

const rating = c.rating
  ? `<p class="rating"><span class="stars" aria-hidden="true">★★★★★</span> <b>${esc(c.rating)} out of 5</b>${c.customers ? ` | <b>${esc(c.customers)}</b>` : ''}</p>`
  : c.draft ? '<p class="rating"><span class="stars" aria-hidden="true">☆☆☆☆☆</span> <mark>[Your real rating]</mark></p>' : '';

const faqs = [
  ['Do the scissors come with accessories?', 'Yes. Every pair comes with a blade cover for safe storage and a cleaning comb for the gaps between the blades.'],
  ['Will they fit in my drawer?', 'Yes. At about 7.6 in (19.3 cm) long, they sit in a normal utensil drawer.'],
  ['Are they comfortable to use?', 'They weigh about 0.30 lb (143 g), and the soft, rounded handles sit easily in the hand.'],
  ['How do I clean them?', 'Slide the comb through the blades to push out leftovers, rinse, then dry well before you put the cover back on.'],
  ['How does cash on delivery work?', 'Fill in the short order form. We confirm the details with you, ship your parcel, and you pay in cash when it reaches your door. No card is needed.'],
];
const faqList = (list, q) => list.map(([a, b]) => `<details><summary>${q ? '<i class="q" aria-hidden="true">?</i>' : ''}<span>${a}</span></summary><p>${b}</p></details>`).join('');
const faq = `<section class="faq narrow"><h2>You've got questions? We've got the answers.</h2>${faqList(faqs, true)}</section>`;
const guarantee = `<section class="band guarantee"><h2>Our Satisfaction Guarantee</h2><p>Every order is covered for ${G} days. If you are not happy with yours, contact our team and we will replace it or refund you.</p></section>`;
const pressFiles = [1, 2, 3, 4].filter(i => find(`press-${i}`));
const strip = `<section class="strip" aria-label="Why choose us"><ul>${c.strip.map(s => `<li>${esc(s)}</li>`).join('')}</ul></section>`;
// Press logos appear only when real press-1 to press-4 files exist
const press = strip + (pressFiles.length ? `<section class="band press"><h2>See us in</h2>${pressFiles.map(i => `<div>${img(`press-${i}`, 280, 120, 'Press logo')}</div>`).join('')}</section>` : '');
const mark = ([i, t, d]) => `<div class="point mark"><h3>${solid(i)}${t}</h3><p>${d}</p></div>`;
const point = ([i, t, d]) => `<div class="point"><h3>${ic(i)}${t}</h3><p>${d}</p></div>`;

const home = `<section class="hero">
<div class="desk">${img('hero-desktop', 1920, 600, p.name, true)}</div><div class="mob">${img('hero-mobile', 600, 1080, p.name, true)}</div>
<div class="hero-text">${rating}<h1>Less Chopping. More Cooking.</h1><p>Snip herbs, spring onions and garnishes straight over your plate, with no knife and no board to wash.</p>
<a class="btn" href="/product">Shop Now</a><p class="small">${ic('check')} ${G}-day money-back guarantee · Pay on delivery</p></div></section>
${press}
<section class="wrap best"><h2>Our Best Seller</h2><article class="card"><a href="/product">${img('product-1', 1000, 1000, p.name)}</a><h3><a href="/product">${esc(p.name)}</a></h3>
<p><b class="green">${money(p.offers[0].price)}</b> <s>${money(p.unitPrice * p.offers[0].units)}</s></p><a class="btn full" href="/product">View product</a></article></section>
${guarantee}${faq}
<section class="iconbar"><div class="wrap">
<div>${ic('truck')}<div><h3>${c.shippingFee ? 'Tracked Delivery' : 'Free Delivery'}</h3><p>Usually ${c.deliveryDays.join(' to ')} days to your door.</p></div></div>
<div>${ic('box')}<div><h3>${G}-Day Guarantee</h3><p>Not happy? We replace it or refund you.</p></div></div>
<div>${ic('cash')}<div><h3>Cash on Delivery</h3><p>Pay in cash when your order arrives. No card needed.</p></div></div></div></section>`;

const slides = [1, 2, 3, 4, 5, 6].filter(i => c.draft || find(`product-${i}`));
const reviews = c.reviews.length ? c.reviews.slice(0, 3) : c.draft ? [1, 2, 3].map(() => ({ title: '[Review title]', text: '[Paste a real customer review here]', name: '[Customer name]' })) : [];
const o0 = p.offers[0];
const product = `<section class="wrap pdp"><div class="gallery"><div class="track" tabindex="0" aria-label="Product photos">${slides.map((i, k) => `<div>${media(`product-${i}`, 1000, 1000, `${p.name}, photo ${i}`, !k)}</div>`).join('')}</div>
<button class="arr prev" aria-label="Previous photo">‹</button><button class="arr next" aria-label="Next photo">›</button>
<div class="thumbs">${slides.map((i, k) => `<button aria-label="Show ${files.includes(`product-${i}.mp4`) ? 'video' : 'photo'} ${i}"${k ? '' : ' class="on"'}>${img(`product-${i}`, 1000, 1000, '')}${files.includes(`product-${i}.mp4`) ? '<i class="play"></i>' : ''}</button>`).join('')}</div></div>
<div class="info"><p class="tag">${solid('snips')} #1 Kitchen Tool for Easier Prep</p>${rating}<h1>${esc(p.name)}</h1>
<p class="price"><b data-price>${money(o0.price)}</b> <s data-was>${money(p.unitPrice * o0.units)}</s> <span class="pill sale" data-off>${solid('label')}<span>SALE ${Math.round(100 - o0.price / (p.unitPrice * o0.units) * 100)}% OFF</span></span></p>
<p>Cut fresh herbs and garnishes into <b>evenly sized pieces</b> with a few quick snips. No knife or cutting board needed.</p>
<ul class="chips"><li>${solid('steel')}304 Steel</li><li>${solid('cut')}5 Cuts at Once</li><li>${solid('set')}3-Piece Set</li><li>${solid('fast')}5x Faster Prep</li></ul>
<fieldset class="offers"><legend>How Many Would You Like?</legend>${p.offers.map((o, i) => `<label>${o.tag ? `<em>${o.tag}</em>` : ''}<input type="radio" name="offer" value="${o.id}"${i ? '' : ' checked'}><span><b>${o.title}</b>${o.save ? `<i class="pill">${o.save}</i>` : ''}<small>${o.note}</small></span><b>${money(o.price)}</b></label>`).join('')}</fieldset>
<button class="btn full big" data-order>ORDER NOW</button>
<p class="center"><span class="chip">${solid('medal')}${G}-day money-back guarantee</span></p>
<ol class="steps"><li>${ic('trolley')}<b data-day="0"></b>Ordered</li><li>${ic('truck')}<b data-day="0-${c.dispatchDays}"></b>Order Ready</li><li>${ic('gift')}<b data-day="${c.deliveryDays.join('-')}"></b>Delivered</li></ol>
<p class="cod">${ic('cash')} <span><b>Cash on Delivery only.</b> ${c.shippingFee ? `Delivery ${money(c.shippingFee)}.` : 'Free delivery.'} You pay when it arrives.</span></p>
<div class="faq mini">${faqList([faqs[0], faqs[2]])}</div></div></section>
${press}
<section class="wrap smart"><h2>Smarter Design, <span class="hl">Easier Cooking</span></h2><p class="sub">Neat, even cuts and an easy grip in <b class="green">one compact tool</b>.</p><div class="three">
<div>${[['blades', '5-Blade Precision', 'Five even cuts with every snip, so you are not slicing one piece at a time.'], ['grip', 'Ergonomic Handles', 'Rounded grips keep you in control from the first snip to the last.']].map(mark).join('')}</div>
<div>${media('feature', 1000, 1000, 'Scissors cutting fresh herbs')}</div>
<div>${[['set', '3 Pieces Included', 'Scissors, cleaning comb and blade cover: all you need to cut, clean and store.'], ['sheets', 'Stainless Steel', 'Sturdy blades made for clean cuts in everyday cooking.']].map(mark).join('')}</div></div></section>
<section class="wrap split"><div><h2>Give Your Daily Cooking <span class="green">a Shortcut</span></h2><p>Fresh meals are worth it, but all that chopping gets old fast. Our <b>5-blade scissors</b> take over the repetitive cutting, so everyday prep is quicker, simpler and tidier.</p>
${[['uniform', 'Uniform Cutting', 'Herbs and garnishes come out the same size, with no careful knife work needed.'], ['chop', 'No Cutting Board', 'Snip herbs right over the pan or plate, with fewer tools to wash up afterwards.'], ['bowls', 'Multiple Ingredients', 'From a fresh salad to the finishing garnish, one tool handles the ingredients you use every day.']].map(mark).join('')}</div><div>${media('shortcut', 1000, 1000, 'Cooking with the 5-blade scissors')}</div></section>
${reviews.length ? `<section class="wrap reviews"><h2>Don't Just Take Our Word For It</h2><div class="row">${reviews.map((r, i) => `<article>${c.draft || find(`review-${i + 1}`) ? img(`review-${i + 1}`, 800, 800, `Photo from ${r.name}`) : ''}<i class="quote" aria-hidden="true">”</i><h3>${esc(r.title)}</h3><p>${esc(r.text)}</p><p class="by"><b>${esc(r.name)}</b></p></article>`).join('')}</div></section>` : ''}
<section class="wrap split results"><div>${img('results', 1000, 1000, 'Freshly cut herbs')}</div><div><h2>A Better <span class="green">Cooking Experience</span></h2><p>See how a smarter tool makes kitchen prep easier, one snip at a time:</p>
<dl><dt>5</dt><dd>blades side by side, for <b>evenly sized cuts</b> every time.</dd><dt>1</dt><dd>snip does the work of five, so prep feels <b>so much quicker</b>.</dd><dt>0</dt><dd>cutting boards needed: <b>less mess and fewer things to wash</b>.</dd></dl></div></section>
<section class="wrap compare"><div><h2><span class="green">A Smarter Way</span> to Chop</h2><p>How they compare with ordinary single-blade scissors.</p></div>
<table><thead><tr><td></td><th scope="col">${logo(true)}</th><th scope="col">Ordinary</th></tr></thead><tbody>${['5 Cuts in 1 Snip', 'Uniform Blade Cutting', 'Less Repetitive Chopping', 'Dedicated Cleaning Comb', 'Protective Blade Cover'].map(t => `<tr><th scope="row">${t}</th><td>${ic('tick')}<span class="sr">Yes</span></td><td>${ic('x')}<span class="sr">No</span></td></tr>`).join('')}</tbody></table></section>
${guarantee}${faq}
<div class="sticky" hidden><div class="mini-img">${img('product-1', 1000, 1000, '')}</div><b>${esc(p.name)}</b><button class="btn" data-order><span data-price>${money(o0.price)}</span> · ORDER NOW</button></div>`;

const contactLines = `<ul><li><b>Business:</b> ${esc(c.brand)}</li><li><b>Email:</b> ${need(c.email, 'email')}</li><li><b>Phone:</b> ${need(c.phone, 'phone number')}</li>${c.whatsapp ? `<li><b>WhatsApp:</b> <a href="https://wa.me/${c.whatsapp}">+${c.whatsapp}</a></li>` : ''}<li><b>Address:</b> ${need(c.address, 'business address')}</li><li><b>Hours:</b> ${esc(c.hours)}</li></ul>`;
const fee = c.shippingFee ? `Delivery costs ${money(c.shippingFee)} per order` : 'Delivery is free on every order';
const text = {
  contact: ['Contact Us', `<p>Questions about an order or the product? Get in touch and we will help.</p>${contactLines}`],
  about: ['About Us', `<p>${esc(c.brand)} sells simple tools that make home cooking easier. We start with one: a pair of scissors that turns a pile of herbs into neat, even pieces in seconds.</p><p>You order without a card, check your parcel at the door and pay in cash. If it is not right for you, our ${G}-day guarantee covers it.</p>${contactLines}`],
  track: ['Track Your Order', `<p>Send us your order number (it starts with COD-) or the phone number you ordered with, and we will tell you where your parcel is.</p>${contactLines}`],
  shipping: ['Shipping Policy', `<h2>Where we deliver</h2><p>We deliver to ${need(c.deliveryArea, 'delivery area')}.</p><h2>Cost</h2><p>${fee}.</p><h2>Delivery time</h2><p>Orders are normally prepared within ${c.dispatchDays} day${c.dispatchDays > 1 ? 's' : ''} and arrive ${c.deliveryDays.join(' to ')} days after you order. We contact you if there is a delay.</p><h2>Payment</h2><p>Cash on delivery is our only payment method. Please have the order total ready for the courier.</p><h2>Changing an order</h2><p>Contact us before your parcel is shipped and we will change or cancel it at no cost.</p>`],
  refund: ['Refund Policy', `<h2>${G}-day guarantee</h2><p>You have ${G} days from delivery to ask for a replacement or a refund.</p><h2>How to start</h2><p>Contact us with your order number first, and we will send return instructions. Please send back all the items in the offer, with their accessories, in good condition.</p><h2>Return costs</h2><p>If the item is faulty, damaged or not what you ordered, we pay for the return. Otherwise the customer pays return shipping.</p><h2>How refunds are paid</h2><p>As orders are paid in cash, refunds are sent by bank transfer after we receive and check the return.</p>${contactLines}`],
  privacy: ['Privacy Policy', `<h2>What we collect</h2><p>When you order: your name, phone number, city, address and any note you add. If you join our newsletter: your email address. We never ask for card details.</p><h2>Why</h2><p>To confirm, deliver and support your order, and to send the newsletter if you asked for it.</p><h2>Who sees it</h2><p>Our team, our delivery company and the services that store our orders and messages (such as Google and WhatsApp). We do not sell your information.</p><h2>Your choices</h2><p>Ask us at any time to see, correct or delete your information.</p>${contactLines}`],
  terms: ['Terms of Service', `<h2>Orders</h2><p>An order is accepted once we have confirmed it with you. We may refuse orders with incomplete or false details.</p><h2>Prices and payment</h2><p>Prices are shown in ${c.currency}. The total in the order form is what you pay in cash on delivery.</p><h2>Offers</h2><p>Free items are included in the same parcel as the items you buy.</p><h2>Safety</h2><p>The scissors have several sharp blades. Keep them away from children and use the blade cover for storage.</p>${contactLines}`],
};
const missing404 = `<section class="narrow page"><h1>Page not found</h1><p><a class="btn" href="/">Back to home</a></p></section>`;

const nav = [['/', 'Home'], ['/product', p.name], ['/track', 'Track Your Order'], ['/contact', 'Contact Us'], ['/about', 'About Us']];
const page = (path, title, desc, body) => {
  const ld = path === '/product' && !c.draft ? { '@context': 'https://schema.org', '@type': 'Product', name: p.name, description: desc, brand: { '@type': 'Brand', name: c.brand }, image: slides.map(i => c.siteUrl + find(`product-${i}`)), offers: { '@type': 'Offer', price: o0.price, priceCurrency: c.currency, availability: 'https://schema.org/InStock', url: c.siteUrl + path } }
    : path === '/' && !c.draft ? { '@context': 'https://schema.org', '@type': 'Organization', name: c.brand, url: c.siteUrl, email: c.email, telephone: c.phone, address: c.address } : null;
  const cfg = { offers: p.offers.map(o => ({ ...o, was: p.unitPrice * o.units })), fee: c.shippingFee, currency: c.currency, locale: c.locale, endpoint: c.orderEndpoint, whatsapp: c.whatsapp, saleEndsAt: c.saleEndsAt, product: p.name };
  const json = o => JSON.stringify(o).replace(/</g, '\\u003c');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} | ${esc(c.brand)}</title><meta name="description" content="${esc(desc)}">${c.draft ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${c.siteUrl + path}">`}
<link rel="preload" href="/fonts/poppins-700.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/style.css">${ld ? `<script type="application/ld+json">${json(ld)}</script>` : ''}</head><body>
<a class="skip" href="#main">Skip to content</a>
<div class="bar"><span data-offer-bar>Buy 1 Get 1 Free · Cash on Delivery</span><span data-timer hidden><b>SALE ENDS</b> IN <span class="clock"><i><b data-d></b>Days</i><i><b data-h></b>Hrs</i><i><b data-m></b>Mins</i><i><b data-s></b>Secs</i></span></span></div>
<header><div class="wrap"><button class="menu" aria-label="Menu" aria-expanded="false" aria-controls="nav">${ic('menu')}</button><a class="logo" href="/">${logo()}</a>
<nav id="nav">${nav.map(([h, t]) => `<a href="${h}"${h === path ? ' aria-current="page"' : ''}>${esc(t)}</a>`).join('')}</nav><button class="bag" data-order aria-label="Order now">${ic('cart')}</button></div></header>
<main id="main">${body}</main>
<footer><div class="wrap cols"><a class="logo" href="/">${logo(true)}</a><div><h2>Quick links</h2>${[['privacy', 'Privacy Policy'], ['refund', 'Refund Policy'], ['shipping', 'Shipping Policy'], ['terms', 'Terms of Service']].map(([h, t]) => `<a href="/${h}">${t}</a>`).join('')}</div>
<div><h2>Subscribe to our emails</h2><p>Get news and offers from us by email.</p><form id="news"><input type="email" name="email" placeholder="Email" aria-label="Email" autocomplete="email" required><button class="btn white full">Sign up</button><p role="status"></p></form></div>
<div><h2>We're here to help</h2><p>Need a hand with your order? Contact us by phone or email.</p><p>${need(c.email, 'email')}<br>${need(c.phone, 'phone number')}</p></div></div>
<div class="legal"><p class="chip dark">${ic('cash')} Cash on Delivery</p><p>© ${new Date().getFullYear()} ${esc(c.brand)}</p></div></footer>
<dialog id="order" aria-labelledby="ot"><button class="close" aria-label="Close">${ic('x')}</button>
<form id="cod"><h2 id="ot">Order now, pay on delivery</h2><p>No card needed. We will contact you to confirm.</p>
<label>Offer<select name="offer">${p.offers.map(o => `<option value="${o.id}">${o.title} (${money(o.price)})</option>`).join('')}</select></label>
<label>Full name<input name="name" autocomplete="name" required maxlength="80"></label><label>Phone number<input name="phone" type="tel" autocomplete="tel" required pattern="[+0-9 ().\\-]{8,20}" title="Enter a valid phone number"></label>
<label>City<input name="city" autocomplete="address-level2" required maxlength="80"></label><label>Address<input name="address" autocomplete="street-address" required maxlength="200"></label><label>Note (optional)<input name="notes" maxlength="200"></label>
<input class="sr" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
<table><tr><td>Delivery</td><td>${c.shippingFee ? money(c.shippingFee) : 'Free'}</td></tr><tr><th>Total to pay on delivery</th><th data-total></th></tr></table>
<button class="btn full big">CONFIRM MY ORDER</button><p class="err" role="alert"></p></form>
<div id="done" tabindex="-1" hidden>${ic('check')}<h2></h2><p></p></div></dialog>
<script id="cfg" type="application/json">${json(cfg)}</script><script src="/app.js" defer></script></body></html>`;
};

fs.rmSync('dist', { recursive: true, force: true });
fs.cpSync('public', 'dist', { recursive: true, filter: f => !f.endsWith('README.md') });
// Add a content hash to asset links, so browsers never show an old copy of a changed file
const hashes = {};
const hash = f => hashes[f] ??= crypto.createHash('md5').update(fs.readFileSync(`public${f}`)).digest('hex').slice(0, 8);
const bust = h => h.replace(/(["(\s])(\/(?:images\/[\w-]+\.\w+|style\.css|app\.js))(?=["\s)])/g, (m, q, f) => fs.existsSync(`public${f}`) ? `${q}${f}?v=${hash(f)}` : m);
const out = (f, ...a) => fs.writeFileSync(`dist/${f}.html`, bust(page(...a)));
out('index', '/', 'Kitchen scissors, cash on delivery', `${p.name}: ${o0.title}, pay cash on delivery.`, home);
out('product', '/product', p.name, `${p.name} with cleaning comb and blade cover. ${o0.title}, pay cash on delivery, ${G}-day guarantee.`, product);
for (const [k, [t, b]] of Object.entries(text)) out(k, `/${k}`, t, `${t} for ${c.brand}.`, `<section class="narrow page"><h1>${t}</h1>${b}</section>`);
out('404', '/404', 'Page not found', 'Page not found.', missing404);
fs.writeFileSync('dist/robots.txt', c.draft ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\nSitemap: ${c.siteUrl}/sitemap.xml\n`);
if (!c.draft) fs.writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['/', '/product', ...Object.keys(text).map(k => `/${k}`)].map(u => `<url><loc>${c.siteUrl}${u}</loc></url>`).join('')}</urlset>`);
console.log(`Built ${c.draft ? 'DRAFT' : 'LIVE'} site in dist/`);
