# Arrebol Print · Sitio web

Página web de Arrebol Print, autoadministrable desde un panel (Pages CMS).

## Qué hay en cada carpeta

| Archivo / carpeta | Para qué sirve | ¿Se edita desde el panel? |
|---|---|---|
| `sitio.json` | Título, textos, WhatsApp, correo, dirección, horario, Instagram, fotos de portada | **Sí** (Datos del sitio) |
| `productos.json` | Lista de productos: nombre, descripción y foto | **Sí** (Productos) |
| `logo.png`, `favicon.png`, carpeta `img/` | Logo, ícono y las fotos que subas (la carpeta `img` la crea el panel sola) | **Sí** (se suben desde el panel) |
| `index.html` | Estructura de la página | No: código |
| `estilos.css` | Colores y diseño | No: código |
| `main.js` | Carga el contenido y arma el mensaje de WhatsApp | No: código |
| `.pages.yml` | Le dice al panel qué campos mostrar | No: código |

> En Mac los archivos que empiezan con punto (`.pages.yml`) están ocultos.
> Para verlos en el Finder presiona **Cmd + Shift + .**

---

## Puesta en marcha (se hace una sola vez)

### 1. Comprar el dominio en NIC Chile
1. Entra a **nic.cl** y busca `arrebolprint.cl` para ver si está disponible.
2. Si está libre, presiona **Inscribir**, crea tu cuenta y paga (1 año ≈ $9.940 + IVA).
3. Después vas a necesitar el **panel de NIC Chile** (clientes.nic.cl) para el paso 5.

### 2. Crear una cuenta en GitHub (gratis)
GitHub guarda los archivos de la página y es también tu usuario para entrar al panel.
1. Entra a **github.com/signup** y crea la cuenta con arrebolprint@gmail.com.

### 3. Subir la página a GitHub
1. En GitHub presiona **+ → New repository**.
2. Nombre: `arrebol-print-web` · marca **Public** · **Create repository**.
3. Presiona **uploading an existing file** y arrastra **todo lo que hay dentro** de esta carpeta
   (incluido `.pages.yml`). Presiona **Commit changes**.

### 4. Publicar con GitHub Pages (hosting gratis)
1. En el repositorio: **Settings → Pages**.
2. En *Source* elige **Deploy from a branch**, rama **main**, carpeta **/ (root)** → **Save**.
3. En 1–2 minutos la página queda en `https://TU_USUARIO.github.io/arrebol-print-web/`.

### 5. Conectar el dominio arrebolprint.cl
NIC Chile solo permite indicar los *servidores DNS*, así que usaremos **Cloudflare** (gratis) para manejarlos.

**En Cloudflare**
1. Crea una cuenta en **cloudflare.com** → **Add a domain** → escribe `arrebolprint.cl` → plan **Free**.
2. Borra los registros que Cloudflare haya agregado solo y crea estos (con la nube en **gris, "DNS only"**):

   | Tipo | Nombre | Contenido |
   |---|---|---|
   | A | @ | 185.199.108.153 |
   | A | @ | 185.199.109.153 |
   | A | @ | 185.199.110.153 |
   | A | @ | 185.199.111.153 |
   | CNAME | www | TU_USUARIO.github.io |

3. Cloudflare te mostrará **2 servidores de nombre** (algo como `ana.ns.cloudflare.com`). Cópialos.

**En NIC Chile** (clientes.nic.cl)
4. Entra a tu dominio → **Servidores DNS** → reemplaza los que haya por los 2 de Cloudflare → guarda.

**En GitHub**
5. **Settings → Pages → Custom domain**: escribe `arrebolprint.cl` → **Save**.
6. Cuando aparezca disponible (puede tardar unas horas), marca **Enforce HTTPS**.

### 6. Activar el panel de administración
1. Entra a **app.pagescms.org** y presiona **Sign in with GitHub**.
2. Autoriza el acceso al repositorio `arrebol-print-web`.
3. Listo: verás **Datos del sitio** y **Productos**.

---

## Uso diario: cómo administrar la página

1. Entra a **app.pagescms.org** → abre `arrebol-print-web`.
2. **Datos del sitio**: cambia textos, teléfono, dirección, horario, Instagram o las 4 fotos de la portada.
3. **Productos**: agrega, borra, reordena o cambia la foto de cualquier producto.
4. Presiona **Save**. En 1–2 minutos los cambios aparecen en arrebolprint.cl.

**Consejos para las fotos**
- Usa fotos horizontales, de máximo 1600 px de ancho y menos de 500 KB (puedes achicarlas gratis en squoosh.app).
- Nombres sin espacios ni tildes: `pendon-local.jpg` en vez de `Pendón Local.JPG`.

**Para dar acceso a otra persona**: en GitHub → Settings → Collaborators → invita su usuario de GitHub.
