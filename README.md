# Mr Electro - E-commerce de productos y servicios eléctricos

Proyecto final de Front End (JavaScript). Sitio web de e-commerce dinámico para **Mr Electro**, una tienda de productos y servicios eléctricos. Los productos se obtienen de una API REST, se muestran como tarjetas y se pueden agregar a un carrito de compras que se mantiene guardado en el navegador.

**Sitio publicado:** _(pegar acá la URL de GitHub Pages o Netlify)_
**Repositorio:** https://github.com/CandiaJere/ProyectoMrElectro_FrontEnd

## Propósito de la página

Presentar la tienda, mostrar su catálogo, permitir armar un pedido (carrito + compra simulada) y ofrecer canales de contacto y registro.

## Páginas

| Archivo | Contenido |
|---|---|
| `index.html` | Inicio: carrusel, video, productos destacados y reseñas de clientes (CSS Grid) |
| `productos.html` | Catálogo cargado desde la API con `fetch`, filtro por categoría y botón para agregar al carrito |
| `sucursales.html` | Sucursales, direcciones y horarios |
| `contacto.html` | Formulario de contacto (Formspree) con validación |
| `registrese.html` | Formulario de registro con validación |

El carrito está disponible en todas las páginas desde el botón **Carrito** de la barra de navegación.

## Funcionalidades

- **API REST:** los productos se leen con `fetch` desde [Fake Store API](https://fakestoreapi.com/products). Si la API no responde, se usa el catálogo local `data/productos.json`.
- **Productos:** tarjetas (cards) con imagen, título y precio, organizadas con Flexbox.
- **Carrito:** agregar productos, cambiar cantidades (+, −, o escribiendo el número), eliminar productos, vaciar el carrito y ver el total actualizado en tiempo real.
- **Contador dinámico** de productos en el botón del carrito.
- **Persistencia:** el carrito se guarda en `localStorage` y se conserva al recargar o cerrar la página.
- **Compra simulada:** el botón "Finalizar compra" muestra la confirmación y vacía el carrito.
- **Formularios:** validación con JavaScript (campos obligatorios, formato de correo, teléfono y largo mínimo del mensaje). El de contacto envía los datos con Formspree.
- **Responsive:** Bootstrap 5, Flexbox (productos), Grid (reseñas y contacto) y Media Queries.
- **Accesibilidad y SEO:** etiquetas semánticas (`header`, `nav`, `main`, `section`, `article`, `footer`), atributos `alt`, `aria-label`, enlace "Saltar al contenido", foco visible, navegación por teclado y metaetiquetas (`description`, `keywords`, `author`, Open Graph).

## Estructura del proyecto

```
├── index.html
├── productos.html
├── sucursales.html
├── contacto.html
├── registrese.html
├── css/
│   └── styles.css
├── js/
│   └── script.js
├── data/
│   └── productos.json     (catálogo de respaldo)
├── img/                   (imágenes del sitio)
└── README.md
```

## Tecnologías

HTML5, CSS3 (Flexbox, Grid, Media Queries), Bootstrap 5, JavaScript (DOM, Fetch API, localStorage), Google Fonts (Dosis y Maven Pro), Font Awesome, Bootstrap Icons, animate.css y Formspree.

## Cómo configurar el formulario de contacto

1. Crear una cuenta en [formspree.io](https://formspree.io) y un nuevo formulario.
2. Copiar el ID del formulario (por ejemplo `xyzabcde`).
3. En `contacto.html`, reemplazar `TU_ID` en `action="https://formspree.io/f/TU_ID"` por ese ID.

## Cómo ejecutarlo localmente

Abrir `index.html` en el navegador. Para evitar restricciones del navegador con `fetch` conviene usar un servidor local, por ejemplo la extensión Live Server de VS Code o `python -m http.server`.

## Publicación (GitHub Pages)

En el repositorio: **Settings → Pages → Build and deployment → Deploy from a branch → `main` / `(root)`**. Luego de unos minutos el sitio queda disponible en `https://candiajere.github.io/ProyectoMrElectro_FrontEnd/`.
