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
    if (p.foto) {
      const img = crear('img', 'producto__foto');
      img.src = p.foto;
      img.alt = p.nombre;
      img.loading = 'lazy';
      tarjeta.appendChild(img);
    } else {
      tarjeta.appendChild(crear('div', 'producto__foto', '[Foto: ' + p.nombre + ']'));
    }
    const info = crear('div', 'producto__info');
    info.appendChild(crear('h3', '', p.nombre));
    info.appendChild(crear('p', '', p.descripcion || ''));
    const cotizar = crear('a', 'producto__cotizar', 'Cotizar →');
    cotizar.href = '#cotizar';
    cotizar.dataset.producto = p.nombre;
    info.appendChild(cotizar);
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
