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
    if (window.jQuery && $.fn.DataTable && $.fn.DataTable.isDataTable('#tabla-reportelogistica')) {
        $('#tabla-reportelogistica').DataTable().clear().destroy();
    }
    const tbody = document.querySelector('#tabla-reportelogistica tbody');
    if (tbody) tbody.innerHTML = '';
}

function setFechaHoy(idInput) {
    const hoy = new Date();
    const yyyy = hoy.getFullYear();
    const mm = String(hoy.getMonth() + 1).padStart(2, '0');
    const dd = String(hoy.getDate()).padStart(2, '0');
    document.getElementById(idInput).value = `${yyyy}-${mm}-${dd}`; // ISO (yyyy-MM-dd)
    validarFechas();
}



function validarFechas() {
    const startDate = document.getElementById('startDate').value;
    const endDate   = document.getElementById('endDate').value;
    const btn       = document.getElementById('btnGenerarInforme');

    // 👉 Si las dos están vacías: botón habilitado, sin validar nada
    if (!startDate && !endDate) {
        if (btn) btn.disabled = false;
        return;
    }

    // 👉 Si solo una está llena: puedes decidir si deshabilitas o permites
    if ((startDate && !endDate) || (!startDate && endDate)) {
        if (btn) btn.disabled = false;  // o true si quieres obligar las dos juntas
        return;
    }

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
   Spinner opcional
========================= */
function mostrarSpinner(msg = 'Procesando...') {
    if (typeof window.mostrarSpinner === 'function') window.mostrarSpinner(msg);
}
function ocultarSpinner() {
    if (typeof window.ocultarSpinner === 'function') window.ocultarSpinner();
}

/* =========================
   Render de tabla
========================= */
function renderizarTablaReportes(data) {
    const tbody = document.querySelector('#tabla-reportelogistica tbody');
    if (!tbody) return;

    const frag  = document.createDocumentFragment();

    // 🔹 función para formatear fechas en tabla (solo presentación)
    const formatearFecha = iso => {
        if (!iso) return '';
        const [yyyy, mm, dd] = iso.split('-');
        return `${dd}/${mm}/${yyyy}`; // mostrar dd/MM/yyyy
    };


// 🔹 Ordenar por número de manifiesto DESC (mayor primero)
    const ordenados = [...data].sort((a, b) => {
        const na = Number(a.manNumero) || 0;
        const nb = Number(b.manNumero) || 0;
        return nb - na; // nb primero → descendente
    });









    ordenados.forEach(man => {

        const oneLine = s => String(s ?? '').replace(/[\r\n]+/g, ' ').trim();
        const tr = document.createElement('tr');
        tr.setAttribute('title', man.vehiculo ?? '');

        tr.innerHTML = `
            <td>
  <a href="#" class="link-manifiesto"
     data-manifest="${man.manNumero}"
     data-placa="${man.vehiculo}">
     ${oneLine(man.manNumero)}
  </a>
</td>

            <td>${oneLine(formatearFecha(man.manFechExped))}</td>
            <td>${oneLine(man.vehiculo)}</td>
            <td>${oneLine(man.ciudadOrigen)}</td>
            <td>${oneLine(man.ciudadDestino)}</td>
            <td>${oneLine(man.destinatario)}</td>
            <td>${oneLine(man.conductor)}</td>
            <td>${linkWhatsApp(man.celular, 'Hola, le escribo del area de Mantenimiento')}</td>
          <td><a href="${baseUrl}/index.html" target="_blank">${oneLine(man.gps)}</a></td>
            <td>${oneLine(man.estadoVehiculo)}</td>
            <td>${convertirMinutosAHorasDias(man.tiempoLugar)}</td>

        `;
        frag.appendChild(tr);
    });

    tbody.appendChild(frag);

    // DataTable
    setTimeout(() => {
        if ($.fn.DataTable.isDataTable('#tabla-reportelogistica')) {
            $('#tabla-reportelogistica').DataTable().destroy();
        }
        dataTable = $('#tabla-reportelogistica').DataTable({
            responsive: true,
            pageLength: 20,
            lengthMenu: [ [10, 20, 50, 100], [10, 20, 50, 100] ],
            dom: 'Blfrtip',
            // 🔹 Orden inicial: columna 0 (Manifiesto), descendente
            order: [[0, 'desc']],
            language: { url: 'https://cdn.datatables.net/plug-ins/1.13.4/i18n/es-ES.json' }
        });

        $('#tabla-reportelogistica tbody').off('click').on('click', 'tr', function () {
            $('#tabla-reportelogistica tbody tr').removeClass('selected');
            $(this).addClass('selected');
        });
    }, 0);
}

/* =========================
   Fetch Reporte Logística
========================= */
async function fetchReporteLogistica() {
    const vehiculo   = document.getElementById('serviceCode')?.value || '';
    const fechaDesde = document.getElementById('startDate')?.value;
    const fechaHasta = document.getElementById('endDate')?.value;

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

    // SOLO validar si las dos fechas vienen
    if (fechaDesde && fechaHasta) {
        const hoy  = new Date();
        const ini  = new Date(fechaDesde);
        const fin  = new Date(fechaHasta);

        if (ini > hoy || fin > hoy)
            return mostrarToast?.('No se permiten fechas futuras.', 'error');

        if (ini > fin)
            return mostrarToast?.('La fecha de inicio no puede ser posterior a la fecha de fin.', 'error');
    }


    limpiarTabla();
    mostrarSpinner?.();

    try {
        const qs = new URLSearchParams();
        qs.set('fechaDesde', fechaDesde);
        qs.set('fechaHasta', fechaHasta);
        if (vehiculo && vehiculo.toLowerCase() !== 'todos') qs.set('vehiculo', vehiculo);
        if (busqueda1) qs.set('busqueda1', busqueda1);
        if (busqueda2) qs.set('busqueda2', busqueda2);
        if (busqueda3) qs.set('busqueda3', busqueda3);

        const res = await fetch(`${baseUrl}/api/manifiestos?${qs.toString()}`, {
            headers: { 'Authorization': 'Bearer ' + token }
        });

        if (!res.ok) throw new Error(await res.text() || 'Error del servidor');

        const data = await res.json();
        if (!Array.isArray(data) || data.length === 0)
            return mostrarToast?.('Sin resultados para los filtros seleccionados.', 'warning');

        renderizarTablaReportes(data);
        mostrarToast?.('Informe generado correctamente.', 'success');
    } catch (e) {
        console.error(e);
        mostrarToast?.(e.message || 'Error al conectar con el servidor', 'error');
    } finally {
        ocultarSpinner?.();
    }
}

/* =========================
   Inicialización
========================= */
document.addEventListener('DOMContentLoaded', () => {
    cargarPlacas();

    const hoyLocal = new Date(Date.now() - (new Date().getTimezoneOffset() * 60000))
        .toISOString().split('T')[0];
    ['startDate','endDate'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.setAttribute('max', hoyLocal);
    });

    document.getElementById('startDate')?.addEventListener('change', () => { validarFechas(); limpiarTabla(); });
    document.getElementById('endDate')?.addEventListener('change',   () => { validarFechas(); limpiarTabla(); });
});

// Limpia y lleva el número a formato e.164 básico para wa.me
function normalizarCelAWhatsApp(raw, paisPorDefecto = '57') { // 57 = Colombia
    const s = String(raw || '').replace(/\D/g, '');  // solo dígitos

    if (!s) return '';

    // +57XXXXXXXXXX  ->  57XXXXXXXXXX
    // 0057XXXXXXXXXX ->  57XXXXXXXXXX
    if (s.startsWith('00')) return s.slice(2);
    if (s.length === 12 && s.startsWith(paisPorDefecto)) return s;

    // Cel colombianos típicos: 10 dígitos y arrancan con 3
    if (s.length === 10 && s[0] === '3') return paisPorDefecto + s;

    // Si ya viene con 11-15 dígitos, lo dejamos (último recurso)
    return s.length >= 11 ? s : (paisPorDefecto + s);
}

// Construye el <a> a WhatsApp (con mensaje opcional)
function linkWhatsApp(celular, mensaje = '') {
    const e164 = normalizarCelAWhatsApp(celular);
    if (!e164) return ''; // sin número, celda vacía

    const msg = mensaje ? `?text=${encodeURIComponent(mensaje)}` : '';
    const href = `https://wa.me/${e164}${msg}`;

    // Muestra el número original y abre en pestaña nueva
    return `<a class="wa-link" href="${href}" target="_blank" rel="noopener" title="Enviar WhatsApp">${celular}</a>`;
}









document.addEventListener('click', async (e) => {
    const a = e.target.closest('.link-manifiesto');
    if (!a) return;
    e.preventDefault();

    const manifest = a.dataset.manifest;
    const plate = a.dataset.placa;
    console.log(`Consultando seguimientos de ${manifest} (${plate})`);

    const tbody = document.getElementById('seguimientosTbody');
    const loading = document.getElementById('seguimientosLoading');
    const title = document.getElementById('modalManifest');
    tbody.innerHTML = '';
    title.textContent = manifest;
    loading.style.display = 'block';

    try {
        const res = await fetch(`${baseUrl}/api/seguimientos-manual?manifest=${manifest}&plate=${plate}`, {
            headers: { 'Authorization': 'Bearer ' + token }
        });
        if (!res.ok) throw new Error('Error consultando el servicio');
        const data = await res.json();
        loading.style.display = 'none';

        if (Array.isArray(data) && data.length) {

// 🔹 Ordenar por fecha: más nuevos arriba, más viejos abajo
            data.sort((a, b) => {
                // Si viene como "2025-10-29 12:16:14"
                const fa = new Date(a.fechaseguimiento.replace(' ', 'T'));
                const fb = new Date(b.fechaseguimiento.replace(' ', 'T'));
                return fb - fa; // descendente
            });








            data.forEach(item => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
          <td>${item.fechaseguimiento}</td>
          <td>${item.tiposeguimiento}</td>
          <td>${item.observacion}</td>
          <td>${item.usuario}</td>
        `;
                tbody.appendChild(tr);
            });
        } else {
            tbody.innerHTML = `<tr><td colspan="4" class="text-center text-muted">Sin datos.</td></tr>`;
        }

        new bootstrap.Modal(document.getElementById('modalSeguimientos')).show();
    } catch (err) {
        console.error(err);
        mostrarToast?.('Error al consultar seguimientos', 'error');
    }
});


// 🔧 Utilidad: convertir minutos a formato Días / Horas / Minutos
window.convertirMinutosAHorasDias = function (minutos) {
    if (!minutos || isNaN(minutos)) return "0 min";

    const dias = Math.floor(minutos / 1440);
    const horas = Math.floor((minutos % 1440) / 60);
    const mins = minutos % 60;

    let resultado = [];
    if (dias > 0) resultado.push(`${dias} día${dias > 1 ? 's' : ''}`);
    if (horas > 0) resultado.push(`${horas} hora${horas > 1 ? 's' : ''}`);
    if (mins > 0 || resultado.length === 0) resultado.push(`${mins} min${mins > 1 ? 's' : ''}`);

    return resultado.join(" ");
};



/* =========================
   Exponer funciones al HTML
========================= */
window.fetchReporteLogistica = fetchReporteLogistica; // ✅ sin paréntesis
window.setFechaHoy = setFechaHoy;
window.limpiarTabla = limpiarTabla;
window.cargarPlacas = cargarPlacas;

