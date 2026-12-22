/* =============================================================
   ARREBOL PRINT · JAVASCRIPT
   La página lee sus textos, datos y productos desde los archivos
   sitio.json y productos.json. Esos archivos se editan
   desde el panel de administración, sin tocar este código.
   ============================================================= */

// Valores de respaldo, por si contenido/sitio.json no carga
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
    cuadro.classList.add('foto--imagen');
  });

  actualizarBotonWhatsApp();
}

function actualizarBotonWhatsApp() {
  document.getElementById('boton-whatsapp').href =
    enlaceWhatsApp('¡Hola Arrebol Print! Quiero hacer una consulta.');
}

// ---------- 2) Productos ----------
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
  if (rutas.length === 0) {
    return crear('div', 'producto__foto', '[Foto: ' + p.nombre + ']');
  }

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
    if (ruta && usadas.indexOf(ruta) === -1) {
      usadas.push(ruta);
      lista.push({ foto: ruta });
    }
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
  cotizar.addEventListener('click', function () {
    document.getElementById('campo-producto').value = p.nombre;
    ventana.close();
  });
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

function aplicarProductos(productos) {
  if (!Array.isArray(productos) || productos.length === 0) return;

  const lista = document.getElementById('lista-productos');
  const selector = document.getElementById('campo-producto');
  lista.textContent = '';
  selector.textContent = '';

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
}

// "Cotizar →" deja ese producto elegido en el formulario
document.getElementById('lista-productos').addEventListener('click', function (e) {
  const enlace = e.target.closest('.producto__cotizar');
  if (enlace) document.getElementById('campo-producto').value = enlace.dataset.producto;
});

// ---------- 3) Formulario → WhatsApp ----------
document.getElementById('formulario').addEventListener('submit', function (evento) {
  evento.preventDefault();
  const datos = new FormData(evento.target);
  const mensaje =
    '¡Hola Arrebol Print! Quiero cotizar:\n\n' +
    '• Nombre: ' + datos.get('nombre') + '\n' +
    '• Teléfono: ' + datos.get('telefono') + '\n' +
    '• Producto: ' + datos.get('producto') + '\n' +
    '• Cantidad: ' + datos.get('cantidad') + '\n' +
    (datos.get('detalle') ? '• Detalle: ' + datos.get('detalle') : '');
  window.open(enlaceWhatsApp(mensaje), '_blank');
});

// ---------- 4) Año en el pie ----------
document.getElementById('anio').textContent = new Date().getFullYear();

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
