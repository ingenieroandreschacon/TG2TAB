// ultimomanifiesto.js
import { mostrarToast } from '/includes/ToastUtils/toastUtils.js';

const token = localStorage.getItem("token");
if (!token) {
    window.location.href = "/login.html";
}

const baseUrl =
    location.hostname === "localhost" || location.hostname === "127.0.0.1"
        ? "http://localhost:8080"
        : "";

console.log("TOKEN:", token);

let dataTable = null;
let rawData = [];

/* ------------------ Utilidades UI ------------------ */
function mostrarSpinner(msg = 'Procesando...') {
    if (typeof window.mostrarSpinner === 'function') {
        window.mostrarSpinner(msg);
    } else {
        console.log('Mostrando spinner...', msg);
    }
}

function ocultarSpinner() {
    if (typeof window.ocultarSpinner === 'function') {
        window.ocultarSpinner();
    } else {
        console.log('Ocultando spinner...');
    }
}

/* ------------------ Helpers de formato ------------------ */
function formatearFecha(fechaStr) {
    if (!fechaStr) return '';
    const f = new Date(fechaStr);
    if (isNaN(f)) return fechaStr;
    const d = String(f.getDate()).padStart(2, '0');
    const m = String(f.getMonth() + 1).padStart(2, '0');
    const y = f.getFullYear();
    return `${d}/${m}/${y}`;
}

function formatearFechaHora(fechaStr) {
    if (!fechaStr) return '';
    const f = new Date(fechaStr);
    if (isNaN(f)) return fechaStr;
    const d = String(f.getDate()).padStart(2, '0');
    const m = String(f.getMonth() + 1).padStart(2, '0');
    const y = f.getFullYear();
    const hh = String(f.getHours()).padStart(2, '0');
    const mm = String(f.getMinutes()).padStart(2, '0');
    const ss = String(f.getSeconds()).padStart(2, '0');
    return `${d}/${m}/${y} ${hh}:${mm}:${ss}`;
}

/* ------------------ Cálculo de fila ------------------ */
function generarFila(item) {
    // Coordenadas
    let lat = '', lng = '';
    if (typeof item.CORDENADAS === 'string') {
        const parts = item.CORDENADAS.split(',').map(s => s.trim());
        if (parts.length === 2) {
            lat = parts[0];
            lng = parts[1];
        }
    }

    // Punto cliente (si viene "null" como string, dejar vacío)
    const puntoCliente = (item.PUNTO_CLIENTE && item.PUNTO_CLIENTE.toLowerCase() !== 'null')
        ? item.PUNTO_CLIENTE
        : '';

    // Fechas
    const fechaExped     = formatearFecha(item.ManFechExped);
    const horaAct        = formatearFechaHora(item.HoraActualizacion);
    const fechaCambio    = formatearFecha(item.FECHA_CAMBIO);
    const ultimaFechaLeg = formatearFecha(item.ULTIMA_FECHA_LEG);

    // GPS con link si hay lat/lng
    const gpsCelda = (lat && lng)
        ? `<a href="https://www.google.com/maps?q=${lat},${lng}" target="_blank" style="text-decoration:underline;">${item.GPS || 'Ver en mapa'}</a>`
        : (item.GPS || '');

    // Número de viajes = floor((ULTIMOKM - ULTIMO_CAMBIO) / 2000), sin negativos
    const km = Number(item.ULTIMOKM);
    const cambio = Number(item.ULTIMO_CAMBIO);
    let numeroViajes = 0;
    if (Number.isFinite(km) && Number.isFinite(cambio)) {
        const diff = km - cambio;
        numeroViajes = diff > 0 ? Math.floor(diff / 2000) : 0;
    }

    // Grupos de placas (grupo 1 con límites 5/6; resto 6/7)
    const grupo1 = [
        "tek242","stt029","stt019","trn092","trn013",
        "szz048","szk316","swl129","skn148","ttx602","sor316","soq763","soq762"
    ];
    const placa = (item.VEHICULO || '').toLowerCase();
    const esGrupo1 = grupo1.includes(placa);


// Color de fila según grupo
    let colorFila = "";           // "", "fila-naranja", "fila-roja"
    let colorInline = "";         // respaldo inline

    if (esGrupo1) {
        if (numeroViajes === 5) {
            colorFila = "fila-amarilla";
            colorInline = "background-color:#fff9c4;color:#000;font-weight:bold;"; // Amarillo suave
        } else if (numeroViajes > 5) {
            colorFila = "fila-naranja";
            colorInline = "background-color:#ffe0b2;color:#000;font-weight:bold;"; // Naranja claro
        }
    } else {
        if (numeroViajes === 6) {
            colorFila = "fila-amarilla";
            colorInline = "background-color:#fff9c4;color:#000;font-weight:bold;";
        } else if (numeroViajes > 6) {
            colorFila = "fila-naranja";
            colorInline = "background-color:#ffe0b2;color:#000;font-weight:bold;";
        }
    }

// 🔧 Convierte el número a formato E.164 (+57xxxxxxxxxx)
    function normalizarCelAWhatsApp(raw, paisPorDefecto = '57') {
        const s = String(raw || '').replace(/\D/g, ''); // solo dígitos
        if (!s) return '';

        // +57XXXXXXXXXX  ->  57XXXXXXXXXX
        // 0057XXXXXXXXXX ->  57XXXXXXXXXX
        if (s.startsWith('00')) return s.slice(2);
        if (s.length === 12 && s.startsWith(paisPorDefecto)) return s;

        // Celulares típicos de Colombia (10 dígitos y empieza con 3)
        if (s.length === 10 && s[0] === '3') return paisPorDefecto + s;

        // Si ya viene con más de 11 dígitos lo dejamos como está
        return s.length >= 11 ? s : (paisPorDefecto + s);
    }

    function normalizarCelAWhatsApp(raw, paisPorDefecto = '57') {
        const s = String(raw || '').replace(/\D/g, '');
        if (!s) return '';
        if (s.startsWith('00')) return s.slice(2);
        if (s.length === 12 && s.startsWith(paisPorDefecto)) return s;
        if (s.length === 10 && s[0] === '3') return paisPorDefecto + s;
        return s.length >= 11 ? s : (paisPorDefecto + s);
    }


    function normalizarCelAWhatsApp(raw, paisPorDefecto = '57') {
        const s = String(raw || '').replace(/\D/g, '');
        if (!s) return '';

        if (s.startsWith('00')) return s.slice(2);
        if (s.length === 12 && s.startsWith(paisPorDefecto)) return s;
        if (s.length === 10 && s[0] === '3') return paisPorDefecto + s;
        return s.length >= 11 ? s : (paisPorDefecto + s);
    }

// 👇 versión intentando abrir la APP (no web)
    function linkWhatsApp(celular, mensaje = '') {
        const e164 = normalizarCelAWhatsApp(celular);
        if (!e164) return '';

        const href = `whatsapp://send?phone=${e164}&text=${encodeURIComponent(mensaje)}`;

        // misma pestaña, sin _blank
        return `<a class="wa-link" href="${href}" title="Enviar WhatsApp">${celular}</a>`;
    }







    // HTML de la fila (20 columnas, orden del <thead> con Num. viajes en 18)
    const html = `
    <td>${numeroViajes}</td>           <!-- Nº viajes (col 18) -->
    <td>${item.ManNumero ?? ''}</td>
    <td>${fechaExped}</td>
    <td>${item.VEHICULO ?? ''}</td>
    <td>${item.TRAILER ?? ''}</td>
    <td>${item.CIUDAD_ORIGEN ?? ''}</td>
    <td>${item.CIUDAD_DESTINO ?? ''}</td>
    <td>${item.DNI_CONDUCTOR ?? ''}</td>
    <td>${item.CONDUCTOR ?? ''}</td>
   <td>${linkWhatsApp(item.CELULAR, 'Hola, le escribo del area de Mantenimiento')}</td>
    <td>${item.DESTINATARIO ?? ''}</td>
    <td>${item.DESCARGA_EN ?? ''}</td>
    <td>${horaAct}</td>
    <td>${gpsCelda}</td>
    <td>${(lat && lng) ? `${lat}, ${lng}` : ''}</td>
    <td>${puntoCliente}</td>
    <td>${Number.isFinite(km) ? km : ''}</td>
    <td>${Number.isFinite(cambio) ? cambio : ''}</td>    
    <td>${fechaCambio}</td>
    <td>${ultimaFechaLeg}</td>
  `;

    return { html, colorFila, colorInline };
}

/* ------------------ Tabla ------------------ */
function limpiarTabla() {
    if ($.fn.DataTable.isDataTable('#tabla-manifiesto')) {
        $('#tabla-manifiesto').DataTable().clear().destroy();
    }

    const tbody = document.querySelector("#tabla-manifiesto tbody");
    if (tbody) {
        tbody.innerHTML = "";
    } else {
        console.warn("No se encontró el tbody de la tabla");
    }

    rawData = [];
}

function renderizarTabla(data) {
    const tbody = document.querySelector("#tabla-manifiesto tbody");
    if (!tbody) {
        console.error("No se encontró tbody");
        return;
    }

    const fragment = document.createDocumentFragment();

    data.forEach(item => {
        const { html, colorFila, colorInline } = generarFila(item);
        const tr = document.createElement("tr");
        if (colorFila) tr.classList.add(colorFila);
        if (colorInline) tr.setAttribute('style', colorInline); // respaldo inmediato
        // 👉 Tooltip nativo del navegador con la placa/vehículo
        tr.setAttribute('title', item.VEHICULO ?? '');
        tr.innerHTML = html;
        fragment.appendChild(tr);
    });

    tbody.appendChild(fragment);

    // (Re)inicializar DataTable SIN 'columns' porque ya pintamos <td>
    setTimeout(() => {
        if ($.fn.DataTable.isDataTable('#tabla-manifiesto')) {
            $('#tabla-manifiesto').DataTable().destroy();
        }

        dataTable = $('#tabla-manifiesto').DataTable({
            responsive: true,
            pageLength: 20,
            lengthMenu: [ [10, 20, 50, 100], [10, 20, 50, 100] ],
            dom: 'Blfrtip',
            language: {
                url: "https://cdn.datatables.net/plug-ins/1.13.4/i18n/es-ES.json"
            }
        });



    }, 0);

// --- Selección de fila con clic ---
    $('#tabla-manifiesto tbody').off('click').on('click', 'tr', function () {
        // Quitar selección previa
        $('#tabla-manifiesto tbody tr').removeClass('selected');
        // Agregar selección a la fila clicada
        $(this).addClass('selected');
    });



}
























/* ------------------ Fetch principal ------------------ */
async function fetchManifiesto() {
    const Filtro = document.getElementById("Filtro").value;

    const table = document.querySelector("#tabla-manifiesto");
    if (!table) {
        mostrarToast("Error: No se encontró la tabla en la página", "error");
        console.error("Elemento #tabla-manifiesto no encontrado en el DOM");
        return;
    }

    limpiarTabla();
    mostrarSpinner("Consultando último manifiesto por vehículo...");

    if (!token) {
        mostrarToast("No hay sesión activa", "error");
        setTimeout(() => window.location.href = "/login.html", 1000);
        return;
    }

    let url;
    if (Filtro === "todos") {
        url = `${baseUrl}/api/ultimosmanifiestos`;
    } else {
        const filtroValue = Filtro.toUpperCase();
        url = `${baseUrl}/api/ultimosmanifiestos?filtro=${encodeURIComponent(filtroValue)}`;
    }

    console.log("🎯 Filtro seleccionado:", Filtro);
    console.log("📤 URL enviada:", url);
    console.log("🔍 Método: GET");
    console.log("🔍 Token presente:", !!token);

    try {
        const response = await fetch(url, {
            method: 'GET',
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json"
            }
        });

        console.log("📡 Respuesta del servidor:", {
            status: response.status,
            statusText: response.statusText,
            ok: response.ok
        });

        if (!response.ok) {
            let errorMessage = `Error ${response.status}: ${response.statusText}`;

            try {
                const errorText = await response.text();
                console.log("📄 Cuerpo de error:", errorText);

                if (errorText) {
                    try {
                        const errorData = JSON.parse(errorText);
                        errorMessage = errorData.message || errorData.error || errorMessage;
                    } catch {
                        errorMessage = errorText || errorMessage;
                    }
                }
            } catch (e) {
                console.error("Error leyendo respuesta:", e);
            }

            if (response.status === 403) {
                mostrarToast("Acceso denegado. Tu sesión puede haber expirado.", "error");
                localStorage.removeItem("token");
                setTimeout(() => { window.location.href = "/login.html"; }, 2000);
                return;
            }

            if (response.status === 401) {
                mostrarToast("No autorizado. Redirigiendo al login...", "error");
                localStorage.removeItem("token");
                setTimeout(() => window.location.href = "/login.html", 1000);
                return;
            }

            mostrarToast(errorMessage, "error");
            return;
        }

        let data;
        try {
            data = await response.json();
        } catch (jsonError) {
            console.error("❌ Error parseando JSON:", jsonError);
            mostrarToast("Error: Formato de respuesta inválido del servidor", "error");
            return;
        }

        if (!Array.isArray(data)) {
            console.error("❌ Data no es array:", data);
            mostrarToast("Error: Formato de datos inesperado", "error");
            return;
        }

        console.log("✅ Datos recibidos:", data.length, "registros");
        rawData = data;

        renderizarTabla(data);
        mostrarToast(`Informe generado correctamente. ${data.length} registros encontrados.`, "success");

    } catch (err) {
        console.error("💥 Error de conexión:", err);
        mostrarToast("Error de conexión: " + err.message, "error");
    } finally {
        ocultarSpinner();
    }
}

/* ------------------ Exponer funciones ------------------ */
window.fetchManifiesto = fetchManifiesto;
window.limpiarTabla = limpiarTabla;


/* ------------------ Hook DOM ------------------ */
document.addEventListener('DOMContentLoaded', function () {
    console.log("DOM cargado, tabla existe:", !!document.querySelector("#tabla-manifiesto"));
});






