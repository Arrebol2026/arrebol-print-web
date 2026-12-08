/* =============================================================
   ARREBOL PRINT · JAVASCRIPT
   Lo único que debes cambiar es tu número de WhatsApp aquí abajo.
   Formato: código de país + número, sin "+", espacios ni guiones.
   Ejemplo Chile: 56912345678
   ============================================================= */
const NUMERO_WHATSAPP = '56967301488'; // +56 9 6730 1488

// Arma el enlace de WhatsApp con un mensaje ya escrito
function enlaceWhatsApp(mensaje) {
  return 'https://wa.me/' + NUMERO_WHATSAPP + '?text=' + encodeURIComponent(mensaje);
}

// 1) Botón "Escríbenos por WhatsApp"
document.getElementById('boton-whatsapp').href =
  enlaceWhatsApp('¡Hola Arrebol Print! Quiero hacer una consulta.');

// 2) "Cotizar →" en cada producto: deja ese producto elegido en el formulario
const campoProducto = document.getElementById('campo-producto');
document.querySelectorAll('.producto__cotizar').forEach(function (enlace) {
  enlace.addEventListener('click', function () {
    campoProducto.value = enlace.dataset.producto;
  });
});

// 3) Formulario: al enviar, abre WhatsApp con todos los datos
document.getElementById('formulario').addEventListener('submit', function (evento) {
  evento.preventDefault(); // evita que la página se recargue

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

// 4) Año automático en el pie de página
document.getElementById('anio').textContent = new Date().getFullYear();
