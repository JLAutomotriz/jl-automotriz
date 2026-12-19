/* =========================================================
   JL AUTOMOTRIZ · config.js
   ---------------------------------------------------------
   AQUÍ SE CAMBIA TODO EL CONTENIDO DEL SITIO (RNF-10).
   No hace falta tocar index.html, app.js ni styles.css.
   ========================================================= */

const NEGOCIO = {
  nombre: 'JL Automotriz',
  leyenda: 'By Bowser',
  experiencia: 30, // años (se muestra como "+30")
  especialidad: 'Mecánica general, performance y autos modificados',

  // ---------- CONTACTO ----------
  // WhatsApp: solo dígitos con código de país. México: 52 + 10 dígitos. Ej. '525512345678'
  whatsapp: '+525546187174',
  // Teléfono para llamar (con +52). Ej. '+525512345678'
  telefono: '+525546187174',
  // Cómo se ve el número en pantalla. Ej. '55 1234 5678'
  telefonoVisible: '55 4618 7174',
  //correo: 'facturaciongarcia2014@gmail.com',
  coordenadas: '19.531472,-99.152583',

  // ---------- UBICACIÓN ----------
  // Dirección completa como aparece en Google Maps
  direccion: 'C. Transformación Industrial 17',
  // Opcional: si Google Maps encuentra mejor el taller por nombre, pon aquí "JL Automotriz, Colonia, Ciudad"
  busquedaMaps: '19.531472,-99.152583',
  linkLlegar: 'https://maps.app.goo.gl/HBME54ezY1JBvky18',

  // ---------- HORARIO ----------
  // dias: 0 = domingo, 1 = lunes ... 6 = sábado
  zonaHoraria: 'America/Mexico_City',
  horario: [
    { etiqueta: 'Lunes a viernes', dias: [1, 2, 3, 4, 5], abre: '10:00', cierra: '18:30' },
    { etiqueta: 'Sábado', dias: [6], abre: '10:00', cierra: '14:00' },
    { etiqueta: 'Domingo', dias: [0], cerrado: true },
  ],

  // ---------- REDES SOCIALES (deja vacío lo que no tengan) ----------
  redes: {
    facebook: '',
    instagram: '',
    tiktok: '',
  },

  // ---------- SERVICIOS (sin precios, RF-10) ----------
  // img es opcional; si no hay foto se muestra un fondo con estilo.
  // agendar: true -> muestra el botón AGENDAR en ese servicio.
  servicios: [
    { nombre: 'Diagnóstico por computadora', desc: 'Escaneo, lectura de fallas y revisión general antes de cualquier trabajo.', img: 'img/diag.jpeg', agendar: true },
    { nombre: 'Afinación y mantenimiento', desc: 'Bujías, filtros, aceite y puesta a punto para que tu motor rinda.', img: 'img/afina.jpeg' },
    { nombre: 'Frenos', desc: 'Balatas, discos, calipers y líquido. Kits de alto desempeño.', img: 'img/frenos.jpeg' },
    { nombre: 'Suspensión deportiva', desc: 'Amortiguadores, resortes, coilovers y alineación.', img: 'img/sus.jpeg' },
    { nombre: 'Clutch y transmisión', desc: 'Cambio de clutch, volante y clutch reforzado para más potencia.', img: 'img/trans.jpeg' },
    { nombre: 'Escapes', desc: 'Sistemas deportivos, downpipes y puntas a la medida.', img: 'img/escapes.jpeg' },
    { nombre: 'Rines y llantas', desc: 'Montaje, balanceo y asesoría de medidas y offset.', img: 'img/rines.jpeg' },
    { nombre: 'Performance y tuning', desc: 'Preparación de autos para calle y pista, por etapas.', img: 'img/turbo.jpeg' },
  ],

  // ---------- PROYECTOS / CASOS DE ÉXITO (RF-11) ----------
  proyectos: [
    // Para agregar un video: { titulo: '...', etiqueta: '...', desc: '...', video: 'img/carrera1.mp4', img: 'img/portada.jpg' }
    // Para YouTube:          { titulo: '...', etiqueta: '...', desc: '...', youtube: 'CODIGO_DEL_VIDEO' }
    { titulo: 'INTAKE DE CARBONO',      etiqueta: 'PERFORMANCE', desc: 'Admisión en fibra de carbono para tu motor.', img: 'img/motor_estilo_v2.jpeg' },
    { titulo: 'CUBIERTA DE CARBONO',   etiqueta: 'FIBRA DE CARBONO',     desc: 'Piezas de motor en fibra de carbono real: menos peso y look de carreras.', img: 'img/carbono_premium.jpg' },
    { titulo: 'LEON FR INSTALACION DE INTAKE',            etiqueta: 'Performance',  desc: 'Admisión de alto flujo con filtro cónico y válvula de alivio. Más respuesta del turbo y ese sonido que se siente.', video: 'img/video_solo_musica.mp4', img: 'img/seat-portada.jpg' },
    { titulo: 'STAGE 2 DE AUDI (EN TAKE CARBONO)', etiqueta: 'Interiores',        desc: 'Volante en fibra de carbono y piel con paletas de cambio extendidas. Mejor agarre y look de carreras.', img: 'img/audi_premium_HD.jpg' },
    { titulo: 'ISISA 2026 ZACATENCO',            etiqueta: 'CAR MEET',  desc: 'Lo mejor de la reunión: GTIs preparados, rines, suspensión y motores a la vista.', video: 'img/isisa.mp4', img: 'img/meet-portada.jpg' },
    { titulo: 'PREPARANDO PARA FORJADO DE MOTOR (CIGUEÑAL)',      etiqueta: 'MOTOR', desc: 'Armado de motor con cigüeñal balanceado y rectificado. Menos vibración, más vida y más revoluciones.', img: 'img/ciguenal_estudio.jpg' },
    { titulo: 'ACCESORIOS PERMORMANCE',      etiqueta: 'ACCESORIOS', desc: 'Dale un nuevo nivel de rendimiento y personalidad a tu vehículo con este conjunto de componentes de admisión deportiva.', img: 'img/kit.jpeg' },
    { titulo: 'LUBRICANTES Y ADITIVOS',      etiqueta: 'MANTENIMIENTO', desc: 'Todo lo que tu auto necesita para su mantenimiento en un solo lugar.', img: 'img/lubri.jpeg' },
    { titulo: 'SUSPENSION DEPORTIVA',      etiqueta: 'PERFORMANCE', desc: 'Kit de suspensión delantera y trasera, con resortes de alto desempeño y amortiguadores regulables en altura.', img: 'img/amor.jpeg' },
    { titulo: 'TURBOCARGADOR',      etiqueta: 'PERFORMANCE', desc: 'Turbocargadores de alto rendimiento con cuerpo de aluminio y rueda compresora maquinada, diseñados para darle más potencia y respuesta a tu motor.', img: 'img/TU.jpeg' },



  ],
  // ---------- INTRO / ARRANQUE ----------
  intro: {
    unaVezPorVisita: true,
    duracion: 2800, // milisegundos
    sonido: 'arranque.mp3', // deja '' para usar el sonido sintetizado
    volumen: 0.8,
  },
};
