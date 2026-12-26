/* =============================================================
   ARREBOL PRINT · JAVASCRIPT
   La página lee sus textos, datos y productos desde los
   archivos sitio.json y productos.json. Esos archivos se editan desde el panel de administración, sin tocar este código.
   ============================================================= */

// Valores de respaldo, por si sitio.json no carga
let sitio = {
  whatsapp: '56967301488',
  correo: 'arrebolprint@gmail.com'
};

// ---------- Utilidades ----------
function enlaceWhatsApp(mensaje) {
  const numero = String(sitio.whatsapp || '').replace(/\D/g, ''); // deja solo números
  return 'https://wa.me/' + numero + '?text=' + encodeURIComponent(mensaje);
}

// Crea un elemento HTML con clase y texto (el texto nunca se interpreta como código)
function crear(etiqueta, clase, texto) {
  const el = document.createElement(etiqueta);
  if (clase) el.className = clase;
  if (texto) el.textContent = texto;
  return el;
}

// ---------- 1) Datos del sitio ----------
function aplicarSitio(datos) {
  sitio = Object.assign(sitio, datos);

  // Todo elemento con data-campo="x" recibe el texto de sitio.x
  document.querySelectorAll('[data-campo]').forEach(function (el) {
    const valor = sitio[el.dataset.campo];
    if (valor) el.textContent = valor;
  });

  // Correo
  const correo = document.getElementById('enlace-correo');
  if (sitio.correo) correo.href = 'mailto:' + sitio.correo;

  // Instagram (solo aparece si hay usuario)
  if (sitio.instagram) {
    const usuario = sitio.instagram.replace('@', '').trim();
    const enlace = document.getElementById('enlace-instagram');
    enlace.href = 'https://instagram.com/' + usuario;
    enlace.textContent = '@' + usuario;
    document.getElementById('bloque-instagram').hidden = false;
  }

  // Fotos de la portada: si hay foto, reemplaza el cuadro de color
  document.querySelectorAll('[data-foto]').forEach(function (cuadro) {
    const ruta = sitio[cuadro.dataset.foto];
    if (!ruta) return;
    cuadro.textContent = '';
    cuadro.style.backgroundImage = 'url("' + encodeURI(ruta) + '")';
    cuadro.classList.remove('ilustracion');
    cuadro.classList.add('foto--imagen');
  });

  actualizarBotonWhatsApp();
}

function actualizarBotonWhatsApp() {
  // El botón de contacto y el flotante
  document.querySelectorAll('.enlace-whatsapp').forEach(function (el) {
    el.href = enlaceWhatsApp('¡Hola Arrebol Print! Quiero hacer una consulta.');
  });
}

// ---------- 2) Productos ----------
// Dibujo para los productos sin foto. Al subir una foto en el panel, desaparece.
const DIBUJOS = {
  polera: '<path d="M38 14 14 28l10 22 12-6v62h48V44l12 6 10-22-24-14c-4 10-40 10-44 0z"/><circle cx="60" cy="62" r="13"/>',
  papel: '<path d="M44 14h54v72H44z"/><path d="M34 26H22v80h54v-10"/><path d="M56 30h30M56 44h30M56 58h18"/>',
  marca: '<path d="M60 14l13 28 31 4-23 21 6 31-27-15-27 15 6-31-23-21 31-4z"/>'
};
function crearIlustracion(p) {
  const nombre = p.nombre.toLowerCase();
  const tipo = /dtf|polera|estampad/.test(nombre) ? 'polera' : /flyer|volante|tarjeta|papel/.test(nombre) ? 'papel' : 'marca';
  const caja = crear('div', 'producto__foto ilustracion');
  caja.innerHTML = '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">' + DIBUJOS[tipo] + '</svg>';
  return caja;
}

// Fotos de un producto: "foto" es la principal y "fotos" son las adicionales.
// Con una sola foto se muestra fija; con dos o más, se arma un carrusel.
function crearFotos(p) {
  let candidatas = [].concat(p.foto || [], p.fotos || []);
  if (candidatas.length === 0) { // sin fotos propias: usa las de sus trabajos
    candidatas = [].concat(p.trabajos || []).map(function (t) { return t && t.foto; });
  }
  const rutas = candidatas.filter(function (ruta, i, todas) {
    return ruta && todas.indexOf(ruta) === i; // sin vacías ni repetidas
  });
  if (rutas.length === 0) return crearIlustracion(p);

  const imagenes = rutas.map(function (ruta, i) {
    const img = crear('img', 'producto__foto');
    img.loading = 'lazy';
    img.alt = p.nombre + (rutas.length > 1 ? ' (foto ' + (i + 1) + ' de ' + rutas.length + ')' : '');
    img.src = ruta;
    return img;
  });
  if (imagenes.length === 1) return imagenes[0];

  const carrusel = crear('div', 'carrusel');
  const pista = crear('div', 'carrusel__pista');
  pista.tabIndex = 0;
  pista.setAttribute('role', 'group');
  pista.setAttribute('aria-label', 'Fotos de ' + p.nombre);
  imagenes.forEach(function (img) { pista.appendChild(img); });
  carrusel.appendChild(pista);

  const contador = crear('span', 'carrusel__contador', '1 / ' + imagenes.length);
  function actual() {
    return pista.clientWidth ? Math.round(pista.scrollLeft / pista.clientWidth) : 0;
  }
  function mover(paso) {
    const destino = (actual() + paso + imagenes.length) % imagenes.length;
    pista.scrollTo({ left: destino * pista.clientWidth, behavior: 'smooth' });
  }
  [['anterior', '‹', -1, 'Foto anterior'], ['siguiente', '›', 1, 'Foto siguiente']].forEach(function (b) {
    const boton = crear('button', 'carrusel__flecha carrusel__flecha--' + b[0], b[1]);
    boton.type = 'button';
    boton.setAttribute('aria-label', b[3] + ' de ' + p.nombre);
    boton.addEventListener('click', function () { mover(b[2]); });
    carrusel.appendChild(boton);
  });
  pista.addEventListener('scroll', function () {
    contador.textContent = (actual() + 1) + ' / ' + imagenes.length;
  });
  carrusel.appendChild(contador);
  return carrusel;
}

// Listado de trabajos de un producto: primero los que tienen descripción
// ("trabajos" en el panel) y después las demás fotos del producto.
function listarTrabajos(p) {
  const lista = [].concat(p.trabajos || []).filter(function (t) { return t && t.foto; });
  const usadas = lista.map(function (t) { return t.foto; });
  [].concat(p.foto || [], p.fotos || []).forEach(function (ruta) {
    if (ruta && usadas.indexOf(ruta) === -1) { usadas.push(ruta); lista.push({ foto: ruta }); }
  });
  return lista;
}

// Ventana con el listado de trabajos
function abrirGaleria(p, trabajos) {
  const ventana = crear('dialog', 'galeria');
  ventana.setAttribute('aria-label', 'Trabajos de ' + p.nombre);
  const cabecera = crear('div', 'galeria__cabecera');
  cabecera.appendChild(crear('h2', '', p.nombre));
  const cerrar = crear('button', 'galeria__cerrar', '×');
  cerrar.type = 'button';
  cerrar.setAttribute('aria-label', 'Cerrar');
  cerrar.addEventListener('click', function () { ventana.close(); });
  cabecera.appendChild(cerrar);
  ventana.appendChild(cabecera);

  const lista = crear('div', 'galeria__lista');
  trabajos.forEach(function (t, i) {
    const item = crear('figure', 'galeria__item');
    const img = crear('img', 'galeria__foto');
    img.loading = 'lazy';
    img.alt = t.titulo || p.nombre + ' (foto ' + (i + 1) + ')';
    img.src = t.foto;
    item.appendChild(img);
    if (t.titulo || t.descripcion) {
      const texto = crear('figcaption', 'galeria__texto');
      if (t.titulo) texto.appendChild(crear('strong', '', t.titulo));
      if (t.descripcion) texto.appendChild(crear('span', '', t.descripcion));
      item.appendChild(texto);
    }
    lista.appendChild(item);
  });
  ventana.appendChild(lista);

  const pie = crear('div', 'galeria__pie');
  const cotizar = crear('a', 'boton boton--naranjo', 'Cotizar ' + p.nombre);
  cotizar.href = '#cotizar';
  cotizar.addEventListener('click', function () { elegirProducto(p.nombre); ventana.close(); });
  pie.appendChild(cotizar);
  ventana.appendChild(pie);

  // Se cierra con la X, con Escape o pinchando afuera
  ventana.addEventListener('click', function (e) { if (e.target === ventana) ventana.close(); });
  ventana.addEventListener('close', function () {
    document.body.classList.remove('sin-scroll');
    ventana.remove();
  });
  document.body.appendChild(ventana);
  document.body.classList.add('sin-scroll');
  ventana.showModal();
}

// Primera opción del selector: obliga a elegir, para no recibir pedidos equivocados
function opcionInicial() {
  const o = crear('option', '', 'Elige un producto');
  o.value = '';
  o.disabled = true;
  o.selected = true;
  return o;
}

function aplicarProductos(productos) {
  if (!Array.isArray(productos) || productos.length === 0) return;
  const lista = document.getElementById('lista-productos');
  const selector = document.getElementById('campo-producto');
  const elegido = selector.value; // por si el cliente ya eligió
  lista.textContent = '';
  selector.textContent = '';
  selector.appendChild(opcionInicial());

  productos.forEach(function (p) {
    if (!p.nombre) return;

    // Tarjeta
    const tarjeta = crear('article', 'producto');
    const fotos = crearFotos(p);
    const trabajos = listarTrabajos(p);
    tarjeta.appendChild(fotos);
    const info = crear('div', 'producto__info');
    info.appendChild(crear('h3', '', p.nombre));
    info.appendChild(crear('p', '', p.descripcion || ''));
    const cotizar = crear('a', 'producto__cotizar', 'Cotizar →');
    cotizar.href = '#cotizar';
    cotizar.dataset.producto = p.nombre;
    cotizar.setAttribute('aria-label', 'Cotizar ' + p.nombre);

    const acciones = crear('div', 'producto__acciones');
    if (trabajos.length > 0) {
      const ver = crear('button', 'producto__ver', 'Ver trabajos');
      ver.type = 'button';
      ver.setAttribute('aria-label', 'Ver trabajos de ' + p.nombre);
      ver.addEventListener('click', function () { abrirGaleria(p, trabajos); });
      acciones.appendChild(ver);
      // Pinchar la foto también abre el listado (las flechas siguen pasando fotos)
      fotos.classList.add('producto__foto--abre');
      fotos.addEventListener('click', function (e) {
        if (!e.target.closest('.carrusel__flecha')) abrirGaleria(p, trabajos);
      });
    }
    acciones.appendChild(cotizar);
    info.appendChild(acciones);
    tarjeta.appendChild(info);
    lista.appendChild(tarjeta);

    // Opción en el formulario
    selector.appendChild(crear('option', '', p.nombre));
  });
  selector.appendChild(crear('option', '', 'Otro'));
  if (elegido) elegirProducto(elegido);
}

// Ejemplo de qué escribir, según el producto elegido
const AYUDAS = [
  [/pvc|pend/i, 'Medidas (ej: 150 x 100 cm), si va en interior o exterior, y para cuándo lo necesitas'],
  [/sticker|adhesiv/i, 'Tamaño (ej: 5 cm), forma (redondo, cuadrado...) y para cuándo los necesitas'],
  [/dtf|estampad/i, 'Prenda, tallas, color, tamaño del estampado y para cuándo lo necesitas'],
  [/tarjeta/i, 'Impresas por uno o ambos lados, si ya tienes diseño y para cuándo las necesitas'],
  [/flyer|volante/i, 'Tamaño, por uno o ambos lados, si ya tienes diseño y para cuándo los necesitas'],
  [/merch/i, 'Qué artículo buscas, colores y para cuándo lo necesitas']
];
function actualizarAyuda() {
  const nombre = document.getElementById('campo-producto').value;
  const ayuda = AYUDAS.find(function (a) { return a[0].test(nombre); });
  document.getElementById('campo-detalle').placeholder =
    ayuda ? ayuda[1] : 'Medidas, colores, fecha en que lo necesitas...';
}
function elegirProducto(nombre) {
  document.getElementById('campo-producto').value = nombre;
  actualizarAyuda();
}
document.getElementById('campo-producto').addEventListener('change', actualizarAyuda);

// "Cotizar →" deja ese producto elegido en el formulario
document.getElementById('lista-productos').addEventListener('click', function (e) {
  const enlace = e.target.closest('.producto__cotizar');
  if (enlace) elegirProducto(enlace.dataset.producto);
});

// ---------- 3) Formulario → WhatsApp ----------
document.getElementById('formulario').addEventListener('submit', function (evento) {
  evento.preventDefault();
  const datos = new FormData(evento.target);
  const mensaje =
    '¡Hola Arrebol Print! Quiero cotizar:\n\n' +
    '• Nombre: ' + datos.get('nombre') + '\n' +
    (datos.get('telefono') ? '• Teléfono: ' + datos.get('telefono') + '\n' : '') +
    '• Producto: ' + datos.get('producto') + '\n' +
    '• Cantidad: ' + datos.get('cantidad') + '\n' +
    (datos.get('detalle') ? '• Detalle: ' + datos.get('detalle') : '');
  // Un enlace real funciona mejor que window.open (algunos celulares lo bloquean)
  const enlace = crear('a');
  enlace.href = enlaceWhatsApp(mensaje);
  enlace.target = '_blank';
  enlace.rel = 'noopener';
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
});

// ---------- 4) Año en el pie ----------
document.getElementById('anio').textContent = new Date().getFullYear();

// ---------- 5) Botón flotante: se esconde al llegar al formulario ----------
if ('IntersectionObserver' in window) {
  new IntersectionObserver(function (entradas) {
    document.getElementById('flotante').classList.toggle('flotante--oculto', entradas[0].isIntersecting);
  }).observe(document.getElementById('cotizar'));
}

// ---------- Carga del contenido ----------
actualizarBotonWhatsApp();

function cargar(ruta) {
  // ?v=... evita que el navegador muestre una versión vieja guardada
  return fetch(ruta + '?v=' + Date.now()).then(function (r) {
    if (!r.ok) throw new Error(ruta);
    return r.json();
  });
}

cargar('sitio.json').then(aplicarSitio).catch(function () {});
cargar('productos.json').then(aplicarProductos).catch(function () {});
