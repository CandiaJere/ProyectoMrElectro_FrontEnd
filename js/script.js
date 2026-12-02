/* =========================================================
   Mr Electro - script.js
   Interactividad: API (fetch), carrito (localStorage),
   validación de formularios y mensajes al usuario.
   ========================================================= */
'use strict';

const API_URL = 'https://fakestoreapi.com/products';
const API_RESPALDO = 'data/productos.json';
const CLAVE_CARRITO = 'mrelectro_carrito';
const FORMSPREE_PLACEHOLDER = 'TU_ID';

const PLACEHOLDER_IMG = 'data:image/svg+xml;utf8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="220" viewBox="0 0 300 220">' +
    '<rect width="300" height="220" fill="#e9eef3"/>' +
    '<text x="150" y="118" font-family="sans-serif" font-size="18" text-anchor="middle" fill="#6b7a88">Sin imagen</text></svg>'
);

let productos = [];
let carrito = cargarCarrito();

/* ---------- Utilidades ---------- */
const formatearPrecio = (n) =>
    new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'USD' }).format(n);

function crear(tag, opciones = {}, hijos = []) {
    const el = document.createElement(tag);
    Object.entries(opciones).forEach(([k, v]) => {
        if (k === 'texto') el.textContent = v;
        else if (k === 'clase') el.className = v;
        else el.setAttribute(k, v);
    });
    hijos.forEach((h) => el.append(h));
    return el;
}

function mostrarAlerta(contenedor, texto, tipo = 'success') {
    if (!contenedor) return;
    contenedor.replaceChildren(
        crear('div', { clase: `alert alert-${tipo} mb-2`, role: 'alert', texto })
    );
}

function mostrarAviso(texto) {
    const cont = document.getElementById('avisos');
    if (!cont || !window.bootstrap) return;
    const toast = crear('div', { clase: 'toast align-items-center text-bg-dark border-0', role: 'status' }, [
        crear('div', { clase: 'd-flex' }, [
            crear('div', { clase: 'toast-body', texto }),
            crear('button', { type: 'button', clase: 'btn-close btn-close-white me-2 m-auto', 'data-bs-dismiss': 'toast', 'aria-label': 'Cerrar aviso' })
        ])
    ]);
    cont.append(toast);
    toast.addEventListener('hidden.bs.toast', () => toast.remove());
    new bootstrap.Toast(toast, { delay: 2500 }).show();
}

/* ---------- Carrito: persistencia ---------- */
function cargarCarrito() {
    try {
        const guardado = JSON.parse(localStorage.getItem(CLAVE_CARRITO));
        if (!Array.isArray(guardado)) return [];
        return guardado.filter((p) => p && p.id != null && Number(p.cantidad) > 0 && Number.isFinite(Number(p.precio)));
    } catch (e) {
        return [];
    }
}

function guardarCarrito() {
    try {
        localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));
    } catch (e) {
        console.warn('No se pudo guardar el carrito:', e);
    }
}

/* ---------- Carrito: operaciones ---------- */
function agregarAlCarrito(id) {
    const producto = productos.find((p) => String(p.id) === String(id));
    if (!producto) return;
    const existente = carrito.find((p) => String(p.id) === String(id));
    if (existente) {
        existente.cantidad += 1;
    } else {
        carrito.push({
            id: producto.id,
            titulo: producto.title,
            precio: Number(producto.price),
            imagen: producto.image,
            cantidad: 1
        });
    }
    guardarCarrito();
    renderCarrito();
    mostrarAviso(`"${producto.title}" se agregó al carrito`);
}

function establecerCantidad(id, cantidad) {
    const item = carrito.find((p) => String(p.id) === String(id));
    if (!item) return;
    const n = Math.floor(Number(cantidad));
    if (!Number.isFinite(n) || n < 1) {
        eliminarDelCarrito(id);
        return;
    }
    item.cantidad = Math.min(n, 99);
    guardarCarrito();
    renderCarrito();
}

function eliminarDelCarrito(id) {
    carrito = carrito.filter((p) => String(p.id) !== String(id));
    guardarCarrito();
    renderCarrito();
}

function vaciarCarrito() {
    carrito = [];
    guardarCarrito();
    renderCarrito();
}

function finalizarCompra() {
    const msg = document.getElementById('carrito-mensaje');
    if (carrito.length === 0) {
        mostrarAlerta(msg, 'Tu carrito está vacío. Agregá productos para comprar.', 'warning');
        return;
    }
    const total = carrito.reduce((acc, p) => acc + p.precio * p.cantidad, 0);
    const cantidad = carrito.reduce((acc, p) => acc + p.cantidad, 0);
    vaciarCarrito();
    mostrarAlerta(msg, `¡Compra simulada con éxito! ${cantidad} producto(s) por ${formatearPrecio(total)}. Gracias por elegir Mr Electro.`, 'success');
}

/* ---------- Carrito: render ---------- */
function renderCarrito() {
    const lista = document.getElementById('carrito-lista');
    const totalEl = document.getElementById('carrito-total');
    const contador = document.getElementById('contador-carrito');
    const unidades = carrito.reduce((acc, p) => acc + p.cantidad, 0);
    const total = carrito.reduce((acc, p) => acc + p.precio * p.cantidad, 0);

    if (contador) contador.textContent = unidades;
    if (totalEl) totalEl.textContent = formatearPrecio(total);
    if (!lista) return;

    lista.replaceChildren();
    if (carrito.length === 0) {
        lista.append(crear('li', { clase: 'text-muted py-3', texto: 'Todavía no agregaste productos.' }));
    }

    carrito.forEach((p) => {
        const img = crear('img', { src: p.imagen || PLACEHOLDER_IMG, alt: p.titulo });
        img.addEventListener('error', () => { img.src = PLACEHOLDER_IMG; }, { once: true });

        const cantidad = crear('div', { clase: 'carrito-cantidad' }, [
            crear('button', { type: 'button', clase: 'btn btn-sm btn-outline-secondary', 'data-accion': 'restar', 'data-id': p.id, 'aria-label': `Quitar una unidad de ${p.titulo}`, texto: '−' }),
            crear('input', { type: 'number', min: '1', max: '99', value: String(p.cantidad), clase: 'form-control form-control-sm', 'data-accion': 'cantidad', 'data-id': p.id, 'aria-label': `Cantidad de ${p.titulo}` }),
            crear('button', { type: 'button', clase: 'btn btn-sm btn-outline-secondary', 'data-accion': 'sumar', 'data-id': p.id, 'aria-label': `Agregar una unidad de ${p.titulo}`, texto: '+' })
        ]);

        const info = crear('div', {}, [
            crear('h3', { texto: p.titulo }),
            crear('p', { clase: 'mb-1 small', texto: `${formatearPrecio(p.precio)} c/u` }),
            cantidad,
            crear('p', { clase: 'mb-0 mt-1 fw-bold', texto: `Subtotal: ${formatearPrecio(p.precio * p.cantidad)}` })
        ]);

        const quitar = crear('button', { type: 'button', clase: 'btn btn-sm btn-outline-danger', 'data-accion': 'eliminar', 'data-id': p.id, 'aria-label': `Eliminar ${p.titulo} del carrito` }, [
            crear('i', { clase: 'bi bi-trash', 'aria-hidden': 'true' })
        ]);

        lista.append(crear('li', { clase: 'carrito-item' }, [img, info, quitar]));
    });
}

function iniciarCarrito() {
    renderCarrito();
    const lista = document.getElementById('carrito-lista');
    if (lista) {
        lista.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-accion]');
            if (!btn) return;
            const id = btn.dataset.id;
            const item = carrito.find((p) => String(p.id) === String(id));
            if (btn.dataset.accion === 'eliminar') eliminarDelCarrito(id);
            if (btn.dataset.accion === 'sumar' && item) establecerCantidad(id, item.cantidad + 1);
            if (btn.dataset.accion === 'restar' && item) establecerCantidad(id, item.cantidad - 1);
        });
        lista.addEventListener('change', (e) => {
            if (e.target.matches('[data-accion="cantidad"]')) {
                establecerCantidad(e.target.dataset.id, e.target.value);
            }
        });
    }
    document.getElementById('btn-vaciar')?.addEventListener('click', () => {
        vaciarCarrito();
        mostrarAlerta(document.getElementById('carrito-mensaje'), 'Se vació el carrito.', 'info');
    });
    document.getElementById('btn-finalizar')?.addEventListener('click', finalizarCompra);

    // Mantiene el carrito sincronizado entre pestañas
    window.addEventListener('storage', (e) => {
        if (e.key === CLAVE_CARRITO) {
            carrito = cargarCarrito();
            renderCarrito();
        }
    });
}

/* ---------- Productos (Fetch API) ---------- */
async function pedirJSON(url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
}

async function cargarProductos() {
    const contenedor = document.getElementById('lista-productos');
    if (!contenedor) return;
    const estado = document.getElementById('estado-productos');
    estado.textContent = 'Cargando productos…';

    try {
        productos = await pedirJSON(API_URL);
        estado.textContent = '';
    } catch (errorApi) {
        console.warn('Falló la API, uso catálogo local:', errorApi);
        try {
            productos = await pedirJSON(API_RESPALDO);
            estado.textContent = 'No pudimos conectar con la API. Mostramos el catálogo local.';
        } catch (errorLocal) {
            contenedor.setAttribute('aria-busy', 'false');
            estado.replaceChildren(
                crear('span', { clase: 'text-danger', texto: 'No pudimos cargar los productos. ' }),
                crear('button', { type: 'button', clase: 'btn btn-sm btn-primary', id: 'reintentar', texto: 'Reintentar' })
            );
            document.getElementById('reintentar').addEventListener('click', cargarProductos);
            return;
        }
    }
    llenarCategorias();
    renderProductos();
}

function llenarCategorias() {
    const select = document.getElementById('filtro-categoria');
    if (!select) return;
    const categorias = [...new Set(productos.map((p) => p.category))];
    select.replaceChildren(crear('option', { value: 'todas', texto: 'Todas' }));
    categorias.forEach((c) => {
        select.append(crear('option', { value: c, texto: c.charAt(0).toUpperCase() + c.slice(1) }));
    });
}

function renderProductos() {
    const contenedor = document.getElementById('lista-productos');
    const filtro = document.getElementById('filtro-categoria')?.value || 'todas';
    const visibles = filtro === 'todas' ? productos : productos.filter((p) => p.category === filtro);

    contenedor.replaceChildren();
    visibles.forEach((p) => {
        const img = crear('img', { src: p.image, alt: p.title, clase: 'card-img-top', loading: 'lazy' });
        img.addEventListener('error', () => { img.src = PLACEHOLDER_IMG; }, { once: true });

        const boton = crear('button', {
            type: 'button',
            clase: 'btn btn-primary mt-auto',
            'data-id': p.id,
            'aria-label': `Agregar ${p.title} al carrito`,
            texto: 'Agregar al carrito'
        });
        boton.addEventListener('click', () => agregarAlCarrito(p.id));

        const cuerpo = crear('div', { clase: 'card-body d-flex flex-column' }, [
            crear('h3', { clase: 'card-title', texto: p.title }),
            crear('p', { clase: 'precio', texto: formatearPrecio(p.price) }),
            boton
        ]);
        contenedor.append(crear('article', { clase: 'card' }, [img, cuerpo]));
    });
    contenedor.setAttribute('aria-busy', 'false');
}

/* ---------- Validación de formularios ---------- */
const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const REGEX_TELEFONO = /^[0-9+\-\s()]{8,}$/;

function validarCampo(campo) {
    const valor = campo.value.trim();
    let error = '';
    if (campo.required && valor === '') {
        error = 'Este campo es obligatorio.';
    } else if (campo.type === 'email' && !REGEX_EMAIL.test(valor)) {
        error = 'Ingresá un correo electrónico válido (ej: nombre@dominio.com).';
    } else if (campo.type === 'tel' && !REGEX_TELEFONO.test(valor)) {
        error = 'Ingresá un teléfono válido (mínimo 8 dígitos).';
    } else if (campo.minLength > 0 && valor.length < campo.minLength && campo.type !== 'tel') {
        error = `Escribí al menos ${campo.minLength} caracteres.`;
    }
    const contenedorError = document.getElementById(`error-${campo.id}`);
    if (contenedorError) contenedorError.textContent = error;
    campo.classList.toggle('is-invalid', error !== '');
    campo.setAttribute('aria-invalid', error !== '' ? 'true' : 'false');
    return error === '';
}

function validarFormulario(form) {
    const campos = [...form.querySelectorAll('input[required], textarea[required]')];
    const resultados = campos.map(validarCampo); // valida todos para mostrar todos los errores
    const primerError = campos.find((c) => c.getAttribute('aria-invalid') === 'true');
    if (primerError) primerError.focus();
    return resultados.every(Boolean);
}

function activarValidacionEnVivo(form) {
    form.querySelectorAll('input[required], textarea[required]').forEach((campo) => {
        campo.addEventListener('blur', () => validarCampo(campo));
        campo.addEventListener('input', () => {
            if (campo.classList.contains('is-invalid')) validarCampo(campo);
        });
    });
}

function iniciarFormularioContacto() {
    const form = document.getElementById('form-contacto');
    if (!form) return;
    const msg = document.getElementById('contacto-mensaje');
    activarValidacionEnVivo(form);

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!validarFormulario(form)) {
            mostrarAlerta(msg, 'Revisá los campos marcados antes de enviar.', 'danger');
            return;
        }
        if (form.action.includes(FORMSPREE_PLACEHOLDER)) {
            mostrarAlerta(msg, 'Falta configurar el ID de Formspree en el atributo action del formulario.', 'warning');
            return;
        }
        const boton = form.querySelector('button[type="submit"]');
        boton.disabled = true;
        try {
            const res = await fetch(form.action, {
                method: 'POST',
                body: new FormData(form),
                headers: { Accept: 'application/json' }
            });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            form.reset();
            mostrarAlerta(msg, '¡Gracias! Recibimos tu mensaje y te respondemos a la brevedad.', 'success');
        } catch (err) {
            mostrarAlerta(msg, 'No pudimos enviar el mensaje. Intentá nuevamente en unos minutos.', 'danger');
        } finally {
            boton.disabled = false;
        }
    });
}

function iniciarFormularioRegistro() {
    const form = document.getElementById('form-registro');
    if (!form) return;
    const msg = document.getElementById('registro-mensaje');
    activarValidacionEnVivo(form);

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!validarFormulario(form)) {
            mostrarAlerta(msg, 'Revisá los campos marcados antes de continuar.', 'danger');
            return;
        }
        const nombre = document.getElementById('nombre').value.trim();
        form.reset();
        mostrarAlerta(msg, `¡Registro exitoso, ${nombre}! Te damos la bienvenida a Mr Electro.`, 'success');
    });
}

/* ---------- Inicio ---------- */
document.addEventListener('DOMContentLoaded', () => {
    const anio = document.getElementById('anio');
    if (anio) anio.textContent = new Date().getFullYear();

    iniciarCarrito();
    cargarProductos();
    iniciarFormularioContacto();
    iniciarFormularioRegistro();

    document.getElementById('filtro-categoria')?.addEventListener('change', renderProductos);
});
