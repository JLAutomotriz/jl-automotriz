/* =========================================================
   JL AUTOMOTRIZ · app.js
   Lógica del sitio. El contenido se edita en config.js
   ========================================================= */
const N = NEGOCIO;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 4500);
}

/* =========================================================
   DATOS DEL NEGOCIO -> PÁGINA
   ========================================================= */
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const toMin = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};
const fmtHora = (hhmm) => {
  let [h, m] = hhmm.split(':').map(Number);
  const ap = h >= 12 ? 'pm' : 'am';
  h = h % 12 || 12;
  return `${h}:${String(m).padStart(2, '0')} ${ap}`;
};
const turnoDe = (dia) => N.horario.find((h) => h.dias.includes(dia));

function ahoraEnTaller() {
  // Hora actual en la zona del taller, aunque el visitante esté en otra zona
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: N.zonaHoraria,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date());
  const get = (t) => parts.find((p) => p.type === t).value;
  const dia = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
  return { dia, min: +get('hour') * 60 + +get('minute') };
}
function estadoAbierto() {
  const { dia, min } = ahoraEnTaller();
  const hoy = turnoDe(dia);
  if (hoy && !hoy.cerrado && min >= toMin(hoy.abre) && min < toMin(hoy.cierra)) {
    return { abierto: true, texto: `Abierto ahora · cierra a las ${fmtHora(hoy.cierra)}` };
  }
  // buscar la próxima apertura
  for (let i = 0; i < 8; i++) {
    const d = (dia + i) % 7,
      t = turnoDe(d);
    if (!t || t.cerrado) continue;
    if (i === 0 && min >= toMin(t.abre)) continue;
    const cuando = i === 0 ? 'hoy' : i === 1 ? 'mañana' : `el ${DIAS[d]}`;
    return { abierto: false, texto: `Cerrado · abre ${cuando} a las ${fmtHora(t.abre)}` };
  }
  return { abierto: false, texto: 'Cerrado' };
}
function renderHorario() {
  const upd = () => {
    const st = estadoAbierto();
    $$('[data-open-status]').forEach((el) => {
      el.classList.toggle('is-open', st.abierto);
      $('span', el).textContent = st.texto;
    });
  };
  upd();
  setInterval(upd, 60000);
  const hoy = ahoraEnTaller().dia;
  const rows = N.horario
    .map(
      (h) =>
        `<tr class="${h.dias.includes(hoy) ? 'today' : ''}"><th>${esc(h.etiqueta)}</th><td>${h.cerrado ? 'Cerrado' : `${fmtHora(h.abre)} – ${fmtHora(h.cierra)}`}</td></tr>`,
    )
    .join('');
  $$('[data-hours]').forEach((t) => (t.innerHTML = rows));
  const short = N.horario.map((h) => `${esc(h.etiqueta)}: ${h.cerrado ? 'Cerrado' : `${h.abre} – ${h.cierra}`}`).join('<br>');
  $$('[data-hours-short]').forEach((el) => (el.innerHTML = short));
}

function renderContacto() {
  $$('[data-exp]').forEach((el) => (el.textContent = N.experiencia));
  $$('[data-exp-text]').forEach((el) => (el.textContent = `${N.experiencia} AÑOS`));
  $$('[data-especialidad]').forEach((el) => (el.textContent = N.especialidad));

  // Teléfono (RF-04)
  $$('[data-tel]').forEach((a) => {
    if (N.telefono) a.href = 'tel:' + N.telefono.replace(/[^\d+]/g, '');
    else
      a.addEventListener('click', (e) => {
        e.preventDefault();
        toast('Falta configurar el teléfono en config.js');
      });
  });
  if (N.telefonoVisible || N.telefono) $$('[data-tel-text]').forEach((a) => (a.textContent = N.telefonoVisible || N.telefono));

  // Correo (RF-05)
  $$('[data-mail]').forEach((a) => {
    a.href = 'mailto:' + N.correo;
    a.textContent = N.correo;
  });

  // Dirección y mapa (RF-02)
  const q = N.busquedaMaps || N.direccion;
  $$('[data-direccion]').forEach((el) => (el.textContent = N.direccion || 'Dirección por confirmar'));
  const route = $('#routeBtn'),
    map = $('#mapBox');
  if (q) {
    route.href = N.linkLlegar || `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(N.coordenadas || q)}`;
    map.innerHTML = `<iframe title="Mapa de ${esc(N.nombre)}" src="https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=16&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>`;
  } else {
    route.addEventListener('click', (e) => {
      e.preventDefault();
      toast('Falta configurar la dirección en config.js');
    });
    map.innerHTML = '<div class="map-empty"><b>MAPA</b><span>Se muestra al poner la dirección en config.js</span></div>';
  }

  // Redes sociales
  const ICON = {
    facebook: '<path d="M14 8h3V4h-3c-2.8 0-4 1.700-4 4.300V11H7v4h3v9h4v-9h3l1-4h-4V8.800c0-.6.300-.8 1-.8z"/>',
    instagram:
      '<path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 8.200a3.200 3.200 0 1 1 0-6.400 3.200 3.200 0 0 1 0 6.400zM17.300 5.500a1.200 1.200 0 1 0 0 2.400 1.200 1.200 0 0 0 0-2.400zM12 2.500c-2.600 0-2.900 0-3.900.1C5 2.700 3 4.600 2.600 8 2.500 9 2.500 9.400 2.500 12s0 2.900.1 3.900C2.700 19 4.600 21 8 21.400c1 .1 1.400.1 4 .1s2.900 0 3.900-.1c3.100-.2 5.100-2.100 5.500-5.500.1-1 .1-1.400.1-3.900s0-2.900-.1-3.900C21.200 5 19.300 3 15.900 2.600 14.900 2.500 14.600 2.500 12 2.500z"/>',
    tiktok:
      '<path d="M16.600 5.800A4.300 4.300 0 0 1 15.500 3h-3.100v12.400a2.600 2.600 0 1 1-2.600-2.600c.3 0 .5 0 .8.1V9.700a5.800 5.800 0 1 0 4.900 5.700V9.100a7.400 7.400 0 0 0 4.300 1.400V7.400a4.300 4.300 0 0 1-3.200-1.600z"/>',
  };
  const redes = Object.entries(N.redes).filter(([, url]) => url);
  const html = redes
    .map(
      ([k, url]) =>
        `<a href="${esc(url)}" target="_blank" rel="noopener" aria-label="${k}"><svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">${ICON[k] || ''}</svg></a>`,
    )
    .join('');
  $$('[data-socials]').forEach((el) => {
    el.innerHTML = html;
    el.hidden = !redes.length;
  });

  // Datos estructurados para Google
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'AutoRepair',
    name: `${N.nombre} (${N.leyenda})`,
    email: N.correo,
    telephone: N.telefono || undefined,
    address: N.direccion || undefined,
    openingHours: N.horario
      .filter((h) => !h.cerrado)
      .map((h) => `${h.dias.map((d) => ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'][d]).join(',')} ${h.abre}-${h.cierra}`),
    sameAs: redes.map(([, u]) => u),
  };
  const s = document.createElement('script');
  s.type = 'application/ld+json';
  s.textContent = JSON.stringify(ld);
  document.head.appendChild(s);
}

/* ---------- servicios (RF-10) ---------- */
function renderServicios() {
  $('#servicesGrid').innerHTML = N.servicios
    .map(
      (s, i) => `
    <article class="service reveal${s.agendar ? ' service--cta' : ''}" style="${s.img ? `--img:url('${esc(s.img)}')` : ''}">
      <div class="service-top"><span class="service-n">${String(i + 1).padStart(2, '0')}</span>${s.img ? '' : '<span class="service-bars" aria-hidden="true"><i></i><i></i><i></i></span>'}</div>
      <h3>${esc(s.nombre)}</h3><p>${esc(s.desc)}</p>
      ${s.agendar ? `<button class="service-cta" data-open-form data-servicio="${esc(s.nombre)}">AGENDAR ↗</button>` : ''}
    </article>`,
    )
    .join('');
}

/* ---------- carrusel de proyectos (RF-11) ---------- */
function renderProyectos() {
  const car = $('#carousel'),
    dots = $('#carDots');
  car.innerHTML = N.proyectos
    .map((p, i) => {
      let media;
      if (p.video) {
        media = `<video src="${esc(p.video)}" poster="${esc(p.img || '')}" playsinline preload="metadata"></video><button type="button" class="vid-play" aria-label="Reproducir video: ${esc(p.titulo)}"><span class="yt-icon" aria-hidden="true">▶</span></button><span class="vid-badge">● VIDEO</span>`;
      } else if (p.youtube) {
        media = `<button type="button" class="yt-play" data-yt="${esc(p.youtube)}" aria-label="Reproducir video: ${esc(p.titulo)}"><img src="https://i.ytimg.com/vi/${esc(p.youtube)}/hqdefault.jpg" alt="" loading="lazy"><span class="yt-icon" aria-hidden="true">▶</span></button>`;
      } else {
        media = `<img src="${esc(p.img)}" alt="${esc(p.titulo)}" loading="lazy" decoding="async">`;
      }
      return `
    <figure class="slide" aria-roledescription="diapositiva" aria-label="${i + 1} de ${N.proyectos.length}">
      ${media}
      <figcaption><span class="slide-tag">${esc(p.etiqueta)}</span><h3>${esc(p.titulo)}</h3><p>${esc(p.desc)}</p></figcaption>
    </figure>`;
    })
    .join('');
  // YouTube: carga el reproductor hasta que le dan clic (la página sigue ligera)
  car.addEventListener('click', (e) => {
    const vp = e.target.closest('.vid-play');
    if (vp) {
      const v = vp.parentNode.querySelector('video');
      v.controls = true;
      v.muted = false;
      v.play();
      return;
    }
    const b = e.target.closest('.yt-play');
    if (!b) return;
    const id = b.dataset.yt;
    const slide = b.closest('.slide');
    b.outerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0" title="Video del taller" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
    slide.classList.add('playing');
  });
  // Oculta el texto mientras el video se reproduce, para no tapar los controles
  $$('video', car).forEach((v) => {
    v.addEventListener('play', () => v.closest('.slide').classList.add('playing'));
    v.addEventListener('pause', () => v.closest('.slide').classList.remove('playing'));
    // Al terminar: no se repite, vuelve a la portada con el botón de play
    v.addEventListener('ended', () => {
      v.closest('.slide').classList.remove('playing');
      v.controls = false;
      v.load();
    });
  });
  // Fotos: al tocarlas se abren en grande (con marco neón rojo)
  const lb = $('#lightbox'),
    lbImg = $('#lbImg'),
    lbCap = $('#lbCap');
  car.addEventListener('click', (e) => {
    const img = e.target.closest('.slide > img');
    if (!img) return;
    lbImg.src = img.src;
    lbImg.alt = img.alt;
    lbCap.textContent = img.alt;
    openModal(lb);
  });
  lb.addEventListener('click', () => closeModal(lb));
  lb.addEventListener('close', () => {
    if (!$$('dialog[open]').length) document.body.classList.remove('modal-open');
  });
  dots.innerHTML = N.proyectos.map(() => '<i></i>').join('');
  const slides = $$('.slide', car);
  const step = (dir) => {
    const w = slides[0].getBoundingClientRect().width + 16;
    car.scrollBy({ left: dir * w, behavior: reduceMotion ? 'auto' : 'smooth' });
  };
  $('#carPrev').addEventListener('click', () => step(-1));
  $('#carNext').addEventListener('click', () => step(1));
  car.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  });
  const io = new IntersectionObserver(
    (es) =>
      es.forEach((en) => {
        if (en.isIntersecting) {
          const i = slides.indexOf(en.target);
          $$('i', dots).forEach((d, j) => d.classList.toggle('on', j === i));
        }
      }),
    { root: car, threshold: 0.6 },
  );
  slides.forEach((s) => io.observe(s));
}

/* =========================================================
   FORMULARIO -> WHATSAPP (RF-07 · RF-08 · RF-09 · RNF-08)
   ========================================================= */
function initForm() {
  const modal = $('#formModal'),
    f = $('#waForm'),
    msg = $('#formMsg'),
    svc = $('#formService');
  let servicio = '';
  const open = (s) => {
    servicio = s || '';
    svc.hidden = !servicio;
    svc.innerHTML = servicio ? `Servicio: <b>${esc(servicio)}</b>` : '';
    msg.textContent = '';
    msg.className = 'form-msg';
    $$('[aria-invalid]', f).forEach((el) => el.removeAttribute('aria-invalid'));
    openModal(modal);
    setTimeout(() => f.nombre.focus(), 50);
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-open-form]');
    if (!b) return;
    e.preventDefault();
    open(b.dataset.servicio);
  });
  f.addEventListener('input', (e) => {
    if (e.target.value.trim()) e.target.removeAttribute('aria-invalid');
  });
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    const req = ['nombre', 'marca', 'modelo'];
    const faltan = req.filter((n) => !f[n].value.trim());
    req.forEach((n) => f[n].toggleAttribute('aria-invalid', faltan.includes(n)));
    if (faltan.length) {
      msg.className = 'form-msg err';
      msg.textContent = `Completa: ${faltan.map((n) => ({ nombre: 'tu nombre', marca: 'marca', modelo: 'modelo' })[n]).join(', ')}.`;
      f[faltan[0]].focus();
      return;
    }
    const clean = (s) => s.trim().replace(/\s+/g, ' ');
    const text = [
      `Hola ${N.nombre}, soy ${clean(f.nombre.value)}.`,
      servicio && `Me interesa: ${servicio}`,
      `Mi auto: ${clean(f.marca.value)} ${clean(f.modelo.value)}`,
      f.detalle.value.trim() && `Detalle: ${f.detalle.value.trim()}`,
    ]
      .filter(Boolean)
      .join('\n');
    if (!N.whatsapp) {
      msg.className = 'form-msg';
      msg.innerHTML = '<b>Falta el número de WhatsApp en config.js.</b> Este es el mensaje que se enviaría:<br>' + esc(text).replace(/\n/g, '<br>');
      return;
    }
    window.open(`https://wa.me/${N.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    msg.className = 'form-msg ok';
    msg.textContent = '¡Listo! Abriendo WhatsApp…';
    setTimeout(() => {
      closeModal(modal);
      f.reset();
    }, 1200);
  });
}

/* ---------- modales ---------- */
function openModal(d) {
  if (d.open) return;
  if (d.showModal) d.showModal();
  else d.setAttribute('open', '');
  document.body.classList.add('modal-open');
}
function closeModal(d) {
  if (d.close) d.close();
  else d.removeAttribute('open');
  if (!$$('dialog[open]').length) document.body.classList.remove('modal-open');
}
function initModals() {
  $$('dialog.modal').forEach((d) => {
    d.addEventListener('click', (e) => {
      if (e.target === d || e.target.closest('[data-close]')) closeModal(d);
    });
    d.addEventListener('close', () => {
      if (!$$('dialog[open]').length) document.body.classList.remove('modal-open');
    });
  });
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-open-privacy]')) {
      e.preventDefault();
      openModal($('#privacyModal'));
    }
  });
}

/* =========================================================
   TACÓMETRO + INTRO
   ========================================================= */
const G = { cx: 200, cy: 190, r: 140, max: 8000, red: 6500, sweep: 240 };
const rpmToAngle = (rpm) => -G.sweep / 2 + (Math.min(rpm, G.max) / G.max) * G.sweep;
const polar = (a, r) => {
  a = (a * Math.PI) / 180;
  return [G.cx + r * Math.sin(a), G.cy - r * Math.cos(a)].map((n) => +n.toFixed(2));
};
const arc = (a1, a2, r) => {
  const [x1, y1] = polar(a1, r),
    [x2, y2] = polar(a2, r);
  return `M${x1} ${y1} A${r} ${r} 0 ${a2 - a1 > 180 ? 1 : 0} 1 ${x2} ${y2}`;
};
function buildGauge() {
  const a0 = rpmToAngle(0),
    aMax = rpmToAngle(G.max),
    aRed = rpmToAngle(G.red);
  let ticks = '',
    labels = '';
  for (let rpm = 0; rpm <= G.max; rpm += 500) {
    const major = rpm % 1000 === 0,
      a = rpmToAngle(rpm),
      red = rpm >= G.red;
    const [x1, y1] = polar(a, major ? 150 : 152),
      [x2, y2] = polar(a, major ? 166 : 160);
    ticks += `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${red ? '#ff2238' : '#eee'}" stroke-width="${major ? 3 : 1.5}"/>`;
    if (major) {
      const [lx, ly] = polar(a, 108);
      labels += `<text x="${lx}" y="${ly + 6}" fill="${red ? '#ff2238' : '#eee'}">${rpm / 1000}</text>`;
    }
  }
  $('#gaugeSvg').innerHTML = `
    <defs><linearGradient id="arcGrad" x1="0" x2="1"><stop offset="0" stop-color="#19c2ff"/><stop offset=".55" stop-color="#39ff14"/><stop offset="1" stop-color="#ff2238"/></linearGradient>
    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
    <path d="${arc(a0, aMax, G.r)}" fill="none" stroke="#24242c" stroke-width="15" stroke-linecap="round"/>
    <path id="gaugeFill" d="${arc(a0, aMax, G.r)}" fill="none" stroke="url(#arcGrad)" stroke-width="15" stroke-linecap="round" filter="url(#glow)" pathLength="1000" stroke-dasharray="0 1000"/>
    <path d="${arc(aRed, aMax, G.r + 14)}" fill="none" stroke="#ff2238" stroke-width="5"/>
    <g>${ticks}</g>
    <g fill="#eee" font-family="Rajdhani, sans-serif" font-size="20" font-weight="700" text-anchor="middle">${labels}</g>
    <text x="200" y="150" text-anchor="middle" fill="#19c2ff" font-family="Rajdhani, sans-serif" font-size="14" letter-spacing="4">RPM x1000</text>
    <g id="needle" transform="rotate(${a0} ${G.cx} ${G.cy})">
      <path d="M${G.cx} ${G.cy + 18} L${G.cx} ${G.cy - 125}" stroke="#ff2238" stroke-width="5" stroke-linecap="round" filter="url(#glow)"/>
      <path d="M${G.cx} ${G.cy + 18} L${G.cx} ${G.cy - 125}" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/></g>
    <circle cx="${G.cx}" cy="${G.cy}" r="14" fill="#14141a" stroke="#19c2ff" stroke-width="4"/><circle cx="${G.cx}" cy="${G.cy}" r="5" fill="#ff2238"/>`;
}
function setGauge(rpm) {
  $('#needle').setAttribute('transform', `rotate(${rpmToAngle(rpm).toFixed(2)} ${G.cx} ${G.cy})`);
  $('#gaugeFill').setAttribute('stroke-dasharray', `${((Math.min(rpm, G.max) / G.max) * 1000).toFixed(1)} 1000`);
  $('#rpmValue').textContent = String(Math.round(rpm / 10) * 10).padStart(4, '0');
  const redline = rpm >= G.red;
  $('.rpm-readout').classList.toggle('is-red', redline);
  $$('.shift-lights i').forEach((l, i) => l.classList.toggle('on', rpm >= 4500 + i * 450));
  $('.shift-lights').classList.toggle('flash', redline);
}

/* sonido sintetizado (respaldo si no hay archivo de audio) */
let soundOn = false;
const engine = { ctx: null, nodes: null, file: null, preload: null };
function ensureAudio() {
  if (engine.nodes) {
    engine.ctx.resume();
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  const ctx = (engine.ctx = new AC());
  const master = ctx.createGain();
  master.gain.value = 0;
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.Q.value = 6;
  const sh = ctx.createWaveShaper();
  const c = new Float32Array(1024);
  for (let i = 0; i < 1024; i++) c[i] = Math.tanh((i / 512 - 1) * 2.5);
  sh.curve = c;
  const o1 = ctx.createOscillator();
  o1.type = 'sawtooth';
  const o2 = ctx.createOscillator();
  o2.type = 'square';
  const g2 = ctx.createGain();
  g2.gain.value = 0.45;
  o1.connect(sh);
  o2.connect(g2).connect(sh);
  sh.connect(lp).connect(master).connect(ctx.destination);
  o1.start();
  o2.start();
  engine.nodes = { master, lp, o1, o2 };
}
function setEngineSound(rpm) {
  if (!soundOn || !engine.nodes) return;
  const { master, lp, o1, o2 } = engine.nodes,
    t = engine.ctx.currentTime,
    f = Math.max(rpm, 300) / 30;
  o1.frequency.setTargetAtTime(f, t, 0.03);
  o2.frequency.setTargetAtTime(f / 2, t, 0.03);
  lp.frequency.setTargetAtTime(250 + rpm * 0.45, t, 0.05);
  master.gain.setTargetAtTime(rpm < 120 ? 0 : 0.05 + (rpm / G.max) * 0.09, t, 0.06);
}
const silenceEngine = () => {
  if (engine.nodes) engine.nodes.master.gain.setTargetAtTime(0, engine.ctx.currentTime, 0.1);
};
function setSound(on) {
  soundOn = on;
  $$('[data-sound]').forEach((b) => {
    b.setAttribute('aria-pressed', String(on));
    b.textContent = on ? 'ON' : 'OFF';
  });
  if (!on) silenceEngine();
}

const STARTUP_BASE = [
  [0, 0],
  [300, 260],
  [550, 160],
  [800, 280],
  [1050, 1600],
  [1450, 850],
  [1800, 900],
  [2500, 7200],
  [2750, 7050],
  [3350, 1100],
  [3700, 900],
];
const smooth = (t) => t * t * (3 - 2 * t);
function runProfile(keys, onFrame, onDone) {
  const t0 = performance.now(),
    end = keys[keys.length - 1][0];
  (function frame(now) {
    const t = now - t0;
    let i = 1;
    while (i < keys.length - 1 && keys[i][0] < t) i++;
    const [ta, ra] = keys[i - 1],
      [tb, rb] = keys[i];
    let rpm = ra + (rb - ra) * smooth(Math.min(1, Math.max(0, (t - ta) / (tb - ta))));
    if (rpm > 600 && rpm < 1300) rpm += Math.sin(t / 37) * 25;
    onFrame(rpm);
    if (t < end) requestAnimationFrame(frame);
    else onDone && onDone();
  })(t0);
}

const intro = $('#intro');
let started = false;
function enterSite() {
  if (intro.classList.contains('hide')) return;
  intro.classList.add('hide');
  document.body.classList.remove('intro-open');
  silenceEngine();
  if (N.intro.unaVezPorVisita)
    try {
      sessionStorage.setItem('jl_intro', '1');
    } catch (e) {}
}
function start() {
  if (started) return;
  started = true;
  intro.classList.add('started');
  $('#startBtn').disabled = true;
  const status = $('#introStatus'),
    k = N.intro.duracion / 3700;
  const useFile = soundOn && N.intro.sonido;
  if (useFile) {
    const a = engine.preload || new Audio(N.intro.sonido);
    a.currentTime = 0;
    a.volume = N.intro.volumen;
    a.play().catch(() => {});
  } else if (soundOn) ensureAudio();
  status.textContent = 'IGNITION SEQUENCE...';
  if (reduceMotion) {
    setGauge(900);
    setTimeout(enterSite, 700);
    return;
  }
  [
    [900, 'ENGINE RUNNING'],
    [1900, 'FULL THROTTLE'],
    [2550, 'REDLINE!'],
    [3100, 'BIENVENIDO'],
  ].forEach(([ms, t]) => setTimeout(() => (status.textContent = t), ms * k));
  setTimeout(() => ($('#rpmState').textContent = 'ENGINE ON'), 900 * k);
  runProfile(
    STARTUP_BASE.map(([ms, r]) => [ms * k, r]),
    (rpm) => {
      setGauge(rpm);
      if (!useFile) setEngineSound(rpm);
    },
    () => setTimeout(enterSite, 250),
  );
  setTimeout(enterSite, N.intro.duracion + 600);
}
function initIntro() {
  buildGauge();
  setGauge(0);
  let seen = false;
  try {
    seen = sessionStorage.getItem('jl_intro') === '1';
  } catch (e) {}
  if (N.intro.unaVezPorVisita && seen) {
    intro.classList.add('hide', 'instant');
    document.body.classList.remove('intro-open');
    return;
  }
  if (N.intro.sonido) {
    engine.preload = new Audio(N.intro.sonido);
    engine.preload.preload = 'auto';
  }
  $('#startBtn').addEventListener('click', start);
  $('#skipBtn').addEventListener('click', enterSite);
  $$('[data-sound]').forEach((b) => b.addEventListener('click', () => setSound(!soundOn)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !intro.classList.contains('hide')) enterSite();
  });
  $('#startBtn').focus();
}

/* =========================================================
   NAVEGACIÓN + ANIMACIONES
   ========================================================= */
function initNav() {
  const header = $('#siteHeader'),
    nav = $('#navlinks'),
    btn = $('#menuBtn');
  const onScroll = () => header.classList.toggle('scrolled', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  const setMenu = (open) => {
    nav.classList.toggle('open', open);
    btn.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  };
  btn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  $$('a', nav).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('click', (e) => {
    if (!header.contains(e.target)) setMenu(false);
  });
  const links = new Map($$('a', nav).map((a) => [a.getAttribute('href').slice(1), a]));
  const io = new IntersectionObserver(
    (es) =>
      es.forEach((en) => {
        if (en.isIntersecting) {
          links.forEach((l) => l.classList.remove('active'));
          links.get(en.target.id)?.classList.add('active');
        }
      }),
    { rootMargin: '-45% 0px -50% 0px' },
  );
  links.forEach((_, id) => {
    const s = document.getElementById(id);
    if (s) io.observe(s);
  });
}
function initReveal() {
  const els = $$('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('in'));
    return;
  }
  const io = new IntersectionObserver(
    (es) =>
      es.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      }),
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
  );
  els.forEach((el, i) => {
    el.style.setProperty('--d', `${(i % 4) * 70}ms`);
    io.observe(el);
  });
}

/* ---------- arranque ---------- */
$('#year').textContent = new Date().getFullYear();
renderContacto();
renderHorario();
renderServicios();
renderProyectos();
initModals();
initForm();
initIntro();
initNav();
initReveal();
