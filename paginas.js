/* ARREBOL PRINT · Páginas de producto
   Los datos (WhatsApp, horario...) y las fotos salen de sitio.json y
   productos.json, los mismos archivos que edita el panel. */
(function () {
  const producto = document.body.dataset.producto;
  let whatsapp = '56967301488';

  function enlace(mensaje) {
    return 'https://wa.me/' + whatsapp + '?text=' + encodeURIComponent(mensaje);
  }
  function crear(etiqueta, texto) {
    const el = document.createElement(etiqueta);
    if (texto) el.textContent = texto;
    return el;
  }
  function cargar(ruta) {
    return fetch(ruta + '?v=' + Date.now()).then(function (r) {
      if (!r.ok) throw new Error(ruta);
      return r.json();
    });
  }

  // Datos del sitio
  cargar('sitio.json').then(function (sitio) {
    document.querySelectorAll('[data-campo]').forEach(function (el) {
      if (sitio[el.dataset.campo]) el.textContent = sitio[el.dataset.campo];
    });
    const numero = String(sitio.whatsapp || '').replace(/\D/g, '');
    if (!numero) return;
    whatsapp = numero;
    document.querySelectorAll('.enlace-whatsapp').forEach(function (a) {
      a.href = a.href.replace(/wa\.me\/\d+/, 'wa.me/' + numero);
    });
  }).catch(function () {});

  // Fotos del panel
  cargar('productos.json').then(function (lista) {
    const p = lista.find(function (x) { return x.nombre === producto; });
    if (!p) return;
    const trabajos = [].concat(p.trabajos || []).filter(function (t) { return t && t.foto; });
    const usadas = trabajos.map(function (t) { return t.foto; });
    [].concat(p.foto || [], p.fotos || []).forEach(function (ruta) {
      if (ruta && usadas.indexOf(ruta) === -1) { usadas.push(ruta); trabajos.push({ foto: ruta }); }
    });
    if (!trabajos.length) return;

    const zona = document.getElementById('lista-trabajos');
    zona.textContent = '';
    trabajos.forEach(function (t) {
      const item = crear('figure');
      item.className = 'trabajo';
      const img = crear('img');
      img.loading = 'lazy';
      img.alt = t.titulo || p.nombre;
      img.src = t.foto;
      item.appendChild(img);
      if (t.titulo || t.descripcion) {
        const pie = crear('figcaption');
        if (t.titulo) pie.appendChild(crear('strong', t.titulo));
        if (t.descripcion) pie.appendChild(crear('span', t.descripcion));
        item.appendChild(pie);
      }
      zona.appendChild(item);
    });
    document.getElementById('trabajos').hidden = false;

    // Si la portada tenía una ilustración, la reemplaza la primera foto
    const portada = document.getElementById('hero-foto');
    if (portada.tagName !== 'IMG') {
      const img = crear('img');
      img.id = 'hero-foto';
      img.className = 'hero-foto';
      img.alt = trabajos[0].titulo || p.nombre;
      img.src = trabajos[0].foto;
      portada.replaceWith(img);
    }
  }).catch(function () {});

  // Formulario → WhatsApp
  document.getElementById('formulario').addEventListener('submit', function (evento) {
    evento.preventDefault();
    const datos = new FormData(evento.target);
    const a = crear('a');
    a.href = enlace('¡Hola Arrebol Print! Quiero cotizar:\n\n' +
      '• Nombre: ' + datos.get('nombre') + '\n' +
      '• Producto: ' + producto + '\n' +
      '• Cantidad: ' + datos.get('cantidad') +
      (datos.get('detalle') ? '\n• Detalle: ' + datos.get('detalle') : ''));
    a.target = '_blank';
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    a.remove();
  });

  // El botón flotante se esconde al llegar al formulario
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entradas) {
      document.getElementById('flotante').classList.toggle('flotante--oculto', entradas[0].isIntersecting);
    }).observe(document.getElementById('cotizar'));
  }
})();
