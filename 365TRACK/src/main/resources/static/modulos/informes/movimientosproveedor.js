// movimientosproveedor.js (estilo igual a ultimomanifiesto, sin colorear filas)
import { mostrarToast } from '/includes/ToastUtils/toastUtils.js';

const token = localStorage.getItem('token');
if (!token) window.location.href = '/login.html';

const baseUrl =
    (location.hostname === 'localhost' || location.hostname === '127.0.0.1')
        ? 'http://localhost:8080'
        : '';

let dataTable = null;

/* =========================
   Utilidades básicas
========================= */
function limpiarTabla() {
    // Destruir DataTable (jQuery plugin) si existe
    if (window.jQuery && $.fn.DataTable && $.fn.DataTable.isDataTable('#tabla-movimientosproveedor')) {
        $('#tabla-movimientosproveedor').DataTable().clear().destroy();
    }
    // Limpiar solo el TBODY
    const tbody = document.querySelector('#tabla-movimientosproveedor tbody');
    if (tbody) tbody.innerHTML = '';
}

function setFechaHoy(idInput) {
    const hoy = new Date();
    const yyyy = hoy.getFullYear();
    const mm = String(hoy.getMonth() + 1).padStart(2, '0');
    const dd = String(hoy.getDate()).padStart(2, '0');
    document.getElementById(idInput).value = `${yyyy}-${mm}-${dd}`;
    validarFechas();
}

function validarFechas() {
    const startDate = document.getElementById('startDate').value;
    const endDate   = document.getElementById('endDate').value;
    const btn       = document.getElementById('btnGenerarInforme');

    if (!startDate || !endDate) { if (btn) btn.disabled = true; return; }

    const hoy = new Date().setHours(0,0,0,0);
    const ini = new Date(startDate).setHours(0,0,0,0);
    const fin = new Date(endDate).setHours(0,0,0,0);

    const invalida = ini > hoy || fin > hoy || ini > fin;
    if (btn) btn.disabled = invalida;

    if (ini > hoy || fin > hoy) mostrarToast?.('No se permiten fechas futuras.', 'error');
    if (ini > fin) mostrarToast?.('La fecha de inicio no puede ser posterior a la fecha de fin.', 'error');
}

/* =========================
   Cargar placas al <select>
========================= */
async function cargarPlacas() {
    try {
        const res = await fetch(`${baseUrl}/api/location/placas`, {
            headers: { 'Authorization': 'Bearer ' + token }
        });
        if (!res.ok) throw new Error('No se pudieron cargar las placas');

        const placas = await res.json();
        const select = document.getElementById('serviceCode');
        if (!select) return;

        // Agrega opciones debajo de las existentes
        placas.forEach(p => {
            const opt = document.createElement('option');
            opt.value = p;
            opt.textContent = p;
            select.appendChild(opt);
        });

        select.addEventListener('change', limpiarTabla);
    } catch (e) {
        console.error(e);
        mostrarToast?.('Error al cargar placas', 'error');
    }
}

/* =========================
   Helpers spinner (opcionales)
========================= */
function mostrarSpinner(msg = 'Procesando...') {
    if (typeof window.mostrarSpinner === 'function') window.mostrarSpinner(msg);
}
function ocultarSpinner() {
    if (typeof window.ocultarSpinner === 'function') window.ocultarSpinner();
}

/* =========================
   Render de tabla (igual a ultimomanifiesto)
========================= */
function renderizarTablaMovimientos(data) {
    const tbody = document.querySelector('#tabla-movimientosproveedor tbody');
    if (!tbody) {
        console.error('No se encontró <tbody> de #tabla-movimientosproveedor');
        return;
    }

    const frag  = document.createDocumentFragment();

    data.forEach(mov => {
        const oneLine = s => String(s ?? '').replace(/[\r\n]+/g, ' ').trim();
        const tr = document.createElement('tr');
        // Tooltip con el vehículo (como en ultimomanifiesto)
        tr.setAttribute('title', mov.vehiculo ?? '');

        tr.innerHTML = `
            <td>${mov.movTip ?? ''}</td>
            <td>${mov.movNum ?? ''}</td>
            <td>${mov.movFec ?? ''}</td>
            <td>${mov.movCue ?? ''}</td>
            <td>${mov.movDet ?? ''}</td>
            <td>${mov.movDeb ?? ''}</td>
            <td>${mov.movCre ?? ''}</td>
            <td>${mov.nitProveedor ?? ''}</td>
            <td>${mov.nomProveedor ?? ''}</td>
            <td>${mov.centroCosto ?? ''}</td>
            <td>${mov.vehiculo ?? ''}</td>
            <td>${mov.movUsu ?? ''}</td>
            <td>${mov.causadoPor ?? ''}</td>
        `;
        frag.appendChild(tr);
    });

    tbody.appendChild(frag);

    // (Re)inicializar DataTable con mismos parámetros que ultimomanifiesto
    setTimeout(() => {
        if ($.fn.DataTable.isDataTable('#tabla-movimientosproveedor')) {
            $('#tabla-movimientosproveedor').DataTable().destroy();
        }
        dataTable = $('#tabla-movimientosproveedor').DataTable({
            responsive: true,
            pageLength: 20,
            lengthMenu: [ [10, 20, 50, 100], [10, 20, 50, 100] ], // opciones del desplegable
            dom: 'Blfrtip',
            language: {
                url: 'https://cdn.datatables.net/plug-ins/1.13.4/i18n/es-ES.json'
            }
        });

        // Selección de fila con clic (igual)
        $('#tabla-movimientosproveedor tbody').off('click').on('click', 'tr', function () {
            $('#tabla-movimientosproveedor tbody tr').removeClass('selected');
            $(this).addClass('selected');
        });
    }, 0);
}

/* =========================
   Fetch Movimientos Proveedor
========================= */
async function fetchMovimientosProveedor() {
    const vehiculo   = document.getElementById('serviceCode')?.value || '';
    const fechaDesde = document.getElementById('startDate')?.value;
    const fechaHasta = document.getElementById('endDate')?.value;

    // Campos extra (toggle con el +)
    const busqueda1 = (document.getElementById('busqueda1')?.value || '').trim();
    const busqueda2 = (document.getElementById('busqueda2')?.value || '').trim();
    const busqueda3 = (document.getElementById('busqueda3')?.value || '').trim();

    console.log('🟦 Parámetros seleccionados:');
    console.log('  Vehículo:', vehiculo);
    console.log('  Fecha desde:', fechaDesde);
    console.log('  Fecha hasta:', fechaHasta);
    console.log('  Búsqueda 1:', busqueda1);
    console.log('  Búsqueda 2:', busqueda2);
    console.log('  Búsqueda 3:', busqueda3);



    // --- Restricciones de rango de fechas para "Todos" ---
    if (vehiculo.toLowerCase() === 'todos' && fechaDesde && fechaHasta) {
        const ini = new Date(fechaDesde);
        const fin = new Date(fechaHasta);

        // Diferencia en milisegundos → días → años (aprox.)
        const diffMs = fin - ini;
        const diffDias = diffMs / (1000 * 60 * 60 * 24);
        const diffAnios = diffDias / 365;

        if (diffAnios > 1) {
            mostrarToast?.(
                'No puedes generar informes de más de un año cuando se seleccionan todos los vehículos.',
                'error'
            );
            return; // ❌ Bloquear ejecución
        }

        if (diffAnios > 0.25) { // Si es más de 3 meses aprox.
            mostrarToast?.(
                'Esto puede demorar unos minutos, ten paciencia ⏳ te notificaremos cuando este listo',
                'warning'
            );
            // ✅ Permitir continuar
        }
    }




    if (!fechaDesde || !fechaHasta) {
        return mostrarToast?.('Debe seleccionar un rango de fechas.', 'error');
    }

    // Validaciones
    const hoy  = new Date();
    const ini  = new Date(fechaDesde);
    const fin  = new Date(fechaHasta);
    if (ini > hoy || fin > hoy) return mostrarToast?.('No se permiten fechas futuras.', 'error');
    if (ini > fin) return mostrarToast?.('La fecha de inicio no puede ser posterior a la fecha de fin.', 'error');

    // Construir query
    const qs = new URLSearchParams();
    qs.set('fechaDesde', fechaDesde);
    qs.set('fechaHasta', fechaHasta);
    if (vehiculo && vehiculo.toLowerCase() !== 'todos') qs.set('vehiculo', vehiculo);
    if (busqueda1) qs.set('busqueda1', busqueda1);
    if (busqueda2) qs.set('busqueda2', busqueda2);
    if (busqueda3) qs.set('busqueda3', busqueda3);

    limpiarTabla();
    mostrarSpinner?.();

    try {
        const res = await fetch(`${baseUrl}/api/movimientos-proveedor?${qs.toString()}`, {
            headers: { 'Authorization': 'Bearer ' + token }
        });
        if (!res.ok) throw new Error(await res.text() || 'Error del servidor');

        const data = await res.json();
        if (!Array.isArray(data) || data.length === 0) {
            mostrarToast?.('Sin resultados para los filtros seleccionados.', 'warning');
            return;
        }

        // Pintar tabla (mismo estilo que ultimomanifiesto)
        renderizarTablaMovimientos(data);

        mostrarToast?.('Informe generado correctamente.', 'success');
    } catch (e) {
        console.error(e);
        mostrarToast?.(e.message || 'Error al conectar con el servidor', 'error');
    } finally {
        ocultarSpinner?.();
    }
}

/* =========================
   Bootstrap mínimo de la vista
========================= */
document.addEventListener('DOMContentLoaded', () => {
    cargarPlacas();

    // Limites de fecha (no futuras)
    const hoyLocal = new Date(Date.now() - (new Date().getTimezoneOffset() * 60000))
        .toISOString().split('T')[0];
    ['startDate','endDate'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.setAttribute('max', hoyLocal);
    });

    // Validaciones live + limpiar tabla si cambian fechas
    document.getElementById('startDate')?.addEventListener('change', () => { validarFechas(); limpiarTabla(); });
    document.getElementById('endDate')?.addEventListener('change',   () => { validarFechas(); limpiarTabla(); });
});

/* =========================
   Exponer funciones al HTML
========================= */
window.fetchMovimientosProveedor = fetchMovimientosProveedor;
window.setFechaHoy               = setFechaHoy;
window.limpiarTabla              = limpiarTabla;
window.cargarPlacas              = cargarPlacas;
