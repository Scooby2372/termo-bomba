/* ==========================================================
   FIZZIÓN · script.js
   ----------------------------------------------------------
   ★ CONFIGURACIÓN: edita SOLO este bloque ★
   ========================================================== */
const CONFIG = {
  // Número de WhatsApp con lada país, solo dígitos. Ej: "5216671234567"
  // Déjalo vacío ("") hasta tener el número real.
  whatsapp: "526675809435",
  // Enlaces de redes (pega la URL completa). Vacío = aviso en pantalla.
  instagram: "https://www.instagram.com/p/CGh4a0iASGS/?hl=en",
  tiktok: "https://www.tiktok.com/@tonononotonononon1/video/7590307485039283474?lang=es",
  facebook: "https://www.facebook.com/rickroll548/?checkpoint_src=any",
  // Precio por termo (se actualiza en toda la página)
  precio: 350
};

/* ---------- Utilidades ---------- */
const $  = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const money = n => '$' + n.toLocaleString('es-MX');

let toastT;
function toast(msg){
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 3800);
}

/* ---------- Precio global ---------- */
$$('[data-precio]').forEach(el => el.textContent = money(CONFIG.precio));
$('#year').textContent = new Date().getFullYear();

/* ---------- Enlaces configurables ---------- */
const names = {instagram:'Instagram', tiktok:'TikTok', facebook:'Facebook'};
$$('[data-social]').forEach(a => {
  const key = a.dataset.social, url = CONFIG[key];
  if (url){ a.href = url; a.target = '_blank'; a.rel = 'noopener'; }
  else a.addEventListener('click', e => { e.preventDefault(); toast(`Enlace de ${names[key]} pendiente: agrégalo en CONFIG (script.js).`); });
});
function waLink(text){ return `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`; }
function openWA(text){
  if (!CONFIG.whatsapp){ toast('Número de WhatsApp pendiente: agrégalo en CONFIG (script.js).'); return; }
  window.open(waLink(text), '_blank', 'noopener');
}
$$('[data-wa]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); openWA('Hola, quiero información sobre el FIZZIÓN.'); }));

/* ---------- Canvas: brasas flotantes + explosiones ---------- */
const embers = $('#embers'), boom = $('#boom');
const ex = embers.getContext('2d'), bx = boom.getContext('2d');
let W, H, DPR;
function resize(){
  DPR = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
  [embers, boom].forEach(c => { c.width = W * DPR; c.height = H * DPR; });
  ex.setTransform(DPR,0,0,DPR,0,0); bx.setTransform(DPR,0,0,DPR,0,0);
}
addEventListener('resize', resize); resize();

const N = innerWidth < 700 ? 35 : 70;
const parts = Array.from({length:N}, () => newEmber(true));
function newEmber(init){
  return {x:Math.random()*W, y:init ? Math.random()*H : H+10, r:Math.random()*2+.6,
          vy:-(Math.random()*.7+.2), vx:(Math.random()-.5)*.4, a:Math.random()*.7+.2, p:Math.random()*6};
}
const sparks = [];
function explode(x, y, big){
  const n = big ? 70 : 34;
  for (let i=0;i<n;i++){
    const ang = Math.random()*Math.PI*2, sp = Math.random()*(big?7:4.5)+1;
    sparks.push({x,y,vx:Math.cos(ang)*sp,vy:Math.sin(ang)*sp-1,life:1,d:Math.random()*.02+.015,
                 r:Math.random()*3+1,c:Math.random()<.5?'255,106,26':(Math.random()<.5?'255,176,46':'224,54,28')});
  }
  sparks.push({ring:true,x,y,rad:6,life:1,max:big?170:90});
}
let running = true;
function loop(){
  if (!running){ return; }
  ex.clearRect(0,0,W,H); bx.clearRect(0,0,W,H);
  for (const p of parts){
    p.p += .03; p.x += p.vx + Math.sin(p.p)*.3; p.y += p.vy;
    if (p.y < -10) Object.assign(p, newEmber(false));
    ex.fillStyle = `rgba(255,${120+Math.random()*60|0},30,${p.a})`;
    ex.beginPath(); ex.arc(p.x,p.y,p.r,0,6.283); ex.fill();
  }
  for (let i=sparks.length-1;i>=0;i--){
    const s = sparks[i];
    if (s.ring){
      s.rad += (s.max - s.rad)*.12; s.life -= .035;
      bx.strokeStyle = `rgba(255,150,40,${Math.max(s.life,0)})`; bx.lineWidth = 4*s.life;
      bx.beginPath(); bx.arc(s.x,s.y,s.rad,0,6.283); bx.stroke();
    } else {
      s.x += s.vx; s.y += s.vy; s.vy += .12; s.vx *= .985; s.life -= s.d;
      bx.fillStyle = `rgba(${s.c},${Math.max(s.life,0)})`;
      bx.beginPath(); bx.arc(s.x,s.y,s.r*s.life+.4,0,6.283); bx.fill();
    }
    if (s.life <= 0) sparks.splice(i,1);
  }
  requestAnimationFrame(loop);
}
if (!reduce) loop();
document.addEventListener('visibilitychange', () => {
  running = !document.hidden; if (running && !reduce) loop();
});

/* Explosión decorativa (con destello, sacudida y glitch) */
let lastBoom = 0;
function bigBoom(x, y){
  if (reduce) return;
  const now = Date.now(); if (now - lastBoom < 1200) return; lastBoom = now;
  explode(x ?? W/2, y ?? H/2, true);
  const f = $('#flash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on');
  document.body.classList.add('shake'); setTimeout(() => document.body.classList.remove('shake'), 380);
  glitchPulse();
}
function glitchPulse(){
  if (reduce) return;
  const t = $('.tear'); t.classList.remove('on'); void t.offsetWidth; t.classList.add('on');
}
setInterval(() => { if (!document.hidden && !$('body').classList.contains('locked')) glitchPulse(); }, 9000);

/* Pequeñas explosiones al tocar botones marcados */
$$('[data-boom]').forEach(b => b.addEventListener('click', e => explode(e.clientX, e.clientY, false)));
addEventListener('click', e => { if (e.target.closest('.btn') && !reduce) explode(e.clientX, e.clientY, false); });

/* ---------- Intro: alerta de emergencia ---------- */
const lines = [
  '> SEÑAL DE EMERGENCIA DETECTADA...',
  '> NIVEL DE SED: CRÍTICO',
  '> AGUA DISPONIBLE: INSUFICIENTE',
  '> BUSCANDO ARTEFACTO DE HIDRATACIÓN...',
  '> ARTEFACTO LOCALIZADO: FIZZIÓN',
  '> ABRIENDO ACCESO AL REFUGIO...'
];
const log = $('#alert-log'); let introDone = false, typingT;
function closeIntro(){
  if (introDone) return; introDone = true; clearTimeout(typingT);
  $('#alerta').classList.add('out'); document.body.classList.remove('locked');
  setTimeout(() => bigBoom(W/2, H/2), 350);
}
function typeLines(i = 0, c = 0){
  if (introDone) return;
  if (i >= lines.length){ typingT = setTimeout(closeIntro, 900); return; }
  const done = lines.slice(0,i).join('\n') + (i ? '\n' : '');
  log.innerHTML = '';
  log.append(done + lines[i].slice(0,c)); const cur = document.createElement('span'); cur.className = 'cur'; log.append(cur);
  typingT = setTimeout(() => c < lines[i].length ? typeLines(i,c+1) : typeLines(i+1,0), c < lines[i].length ? 22 : 260);
}
if (reduce){ log.textContent = lines.join('\n'); typingT = setTimeout(closeIntro, 1200); } else typeLines();
$('#skip-intro').addEventListener('click', closeIntro);

/* Botón del hero: baja al refugio con explosión */
$('#enter').addEventListener('click', () => {
  bigBoom();
  setTimeout(() => $('#producto').scrollIntoView({behavior: reduce ? 'auto' : 'smooth'}), 450);
});

/* ---------- Menú móvil ---------- */
const nav = $('#nav'), mb = $('#menu-btn');
mb.addEventListener('click', () => { const o = nav.classList.toggle('open'); mb.setAttribute('aria-expanded', o); });
$$('#nav a').forEach(a => a.addEventListener('click', () => { nav.classList.remove('open'); mb.setAttribute('aria-expanded', false); }));

/* ---------- Reveal, barras, indicador de estado y explosiones por sección ---------- */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in');
  $$('.bar i', e.target).forEach(b => b.style.width = b.dataset.level + '%');
  io.unobserve(e.target);
}), {threshold:.18});
$$('.reveal').forEach(el => io.observe(el));

const status = $('#status'), stext = $('#status-text'), seen = new Set();
const so = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  const s = e.target;
  stext.textContent = s.dataset.status; status.dataset.tone = s.dataset.tone;
  $$('#nav a').forEach(a => a.classList.toggle('act', a.getAttribute('href') === '#' + s.id));
  if (s.id !== 'inicio' && !seen.has(s.id) && !document.body.classList.contains('locked')){
    seen.add(s.id);
    // explosión decorativa en un borde, sin tapar contenido
    bigBoom(Math.random() < .5 ? W*.08 : W*.92, H*.3);
  }
}), {threshold:.35});
$$('main section').forEach(s => so.observe(s));

/* Barra de progreso de scroll */
const prog = $('#progress');
addEventListener('scroll', () => {
  const h = document.documentElement; prog.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight) * 100) + '%';
}, {passive:true});

/* ---------- Fotos reales: aparecen si el archivo existe ---------- */
$$('#gallery .slot').forEach(slot => {
  const img = $('img', slot); const probe = new Image();
  probe.onload = () => { img.src = probe.src; slot.classList.add('has'); };
  probe.src = img.dataset.src;
});

/* ---------- Pequeña inclinación del termo con el mouse ---------- */
const art = $('#artifact');
if (!reduce && matchMedia('(hover:hover)').matches){
  $('.vitrine').addEventListener('mousemove', e => {
    const r = e.currentTarget.getBoundingClientRect();
    art.style.transform = `rotate(${((e.clientX-r.left)/r.width-.5)*10}deg)`;
  });
  $('.vitrine').addEventListener('mouseleave', () => art.style.transform = '');
}

/* ---------- Catálogo: cantidad y pedido por WhatsApp ---------- */
let qty = 1; const qEl = $('#qty'), tEl = $('#total');
function upd(){ qEl.textContent = qty; tEl.textContent = money(qty * CONFIG.precio); }
$('#plus').addEventListener('click', () => { if (qty < 20){ qty++; upd(); } });
$('#minus').addEventListener('click', () => { if (qty > 1){ qty--; upd(); } });
$('#order').addEventListener('click', () => {
  openWA(`Hola, quiero solicitar ${qty} TERMO BOMBA (${money(qty*CONFIG.precio)} MXN). ¿Dónde y cuándo podemos coordinar la entrega en Culiacán?`);
});
upd();

/* ---------- Mapa interactivo ---------- */
$$('.pin').forEach(p => {
  const sel = () => {
    $$('.pin').forEach(x => x.classList.remove('on')); p.classList.add('on');
    $('#pin-title').textContent = p.dataset.title; $('#pin-text').textContent = p.dataset.text;
  };
  p.addEventListener('click', sel);
  p.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); sel(); } });
});

/* ---------- Visor de imágenes (lightbox) ---------- */
const lb = $('#lightbox'), lbImg = $('#lb-img'), lbCount = $('#lb-count');
let lbList = [], lbI = 0;
function lbShow(){
  const it = lbList[lbI]; lbImg.src = it.src; lbImg.alt = it.alt;
  lbCount.textContent = `${lbI + 1} / ${lbList.length}`;
}
function lbOpen(src){
  // Lista: foto principal + fotos reales que sí existan en la galería
  lbList = [{src:$('#artifact').src, alt:$('#artifact').alt}];
  $$('#gallery .slot.has img').forEach(i => lbList.push({src:i.src, alt:i.alt}));
  lbI = Math.max(0, lbList.findIndex(x => x.src === src));
  lb.classList.toggle('single', lbList.length < 2);
  lbShow(); lb.classList.add('open'); lb.setAttribute('aria-hidden','false'); document.body.classList.add('locked');
}
function lbClose(){ lb.classList.remove('open'); lb.setAttribute('aria-hidden','true'); if (introDone) document.body.classList.remove('locked'); }
function lbMove(d){ lbI = (lbI + d + lbList.length) % lbList.length; lbShow(); }
$$('#artifact, .crate-img img').forEach(i => { i.dataset.zoom = ''; i.addEventListener('click', () => lbOpen($('#artifact').src)); });
$('#gallery').addEventListener('click', e => { const s = e.target.closest('.slot.has'); if (s) lbOpen($('img', s).src); });
$('#lb-close').addEventListener('click', lbClose);
$('#lb-prev').addEventListener('click', e => { e.stopPropagation(); lbMove(-1); });
$('#lb-next').addEventListener('click', e => { e.stopPropagation(); lbMove(1); });
lb.addEventListener('click', e => { if (e.target === lb) lbClose(); });
addEventListener('keydown', e => {
  if (!lb.classList.contains('open')) return;
  if (e.key === 'Escape') lbClose(); else if (e.key === 'ArrowLeft') lbMove(-1); else if (e.key === 'ArrowRight') lbMove(1);
});
let tx = 0; // deslizar con el dedo en celular
lb.addEventListener('touchstart', e => tx = e.touches[0].clientX, {passive:true});
lb.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 50 && lbList.length > 1) lbMove(d < 0 ? 1 : -1); });
