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
    // Si tienes /includes/spinner/spinner.js, usa esas funciones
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

function generarFila(item) {
    // --- Coordenadas ---
    let lat = '', lng = '';
    if (typeof item.CORDENADAS === 'string') {
        const parts = item.CORDENADAS.split(',').map(s => s.trim());
        if (parts.length === 2) {
            lat = parts[0];
            lng = parts[1];
        }
    }

    // --- Punto cliente ---
    const puntoCliente = (item.PUNTO_CLIENTE && item.PUNTO_CLIENTE.toLowerCase() !== 'null')
        ? item.PUNTO_CLIENTE
        : '';

    // --- Formatos de fecha ---
    const formatearFecha = (fechaStr) => {
        if (!fechaStr) return '';
        const f = new Date(fechaStr);
        if (isNaN(f)) return fechaStr;
        const d = String(f.getDate()).padStart(2, '0');
        const m = String(f.getMonth() + 1).padStart(2, '0');
        const y = f.getFullYear();
        return `${d}/${m}/${y}`;
    };
    const formatearFechaHora = (fechaStr) => {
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
    };

    const fechaExped      = formatearFecha(item.ManFechExped);
    const horaAct         = formatearFechaHora(item.HoraActualizacion);
    const fechaCambio     = formatearFecha(item.FECHA_CAMBIO);
    const ultimaFechaLeg  = formatearFecha(item.ULTIMA_FECHA_LEG);

    // --- Hipervínculo GPS ---
    const gpsCelda = (lat && lng)
        ? `<a href="https://www.google.com/maps?q=${lat},${lng}" target="_blank" style="color:blue;text-decoration:underline;">${item.GPS || 'Ver en mapa'}</a>`
        : (item.GPS || '');


    let numeroViajes = 0;
    const km = Number(item.ULTIMOKM);
    const cambio = Number(item.ULTIMO_CAMBIO);

    if (Number.isFinite(km) && Number.isFinite(cambio)) {
        const diff = km - cambio;
        numeroViajes = diff > 0 ? Math.floor(diff / 2000) : 0; // 1 viaje cada 2000 km
    }

// clase condicional
    const colorViaje = numeroViajes > 5 ? "viaje-alto" : "";





    // --- Fila completa (20 columnas exactas, orden del thead) ---
    return `
    <td class="${colorViaje}">${numeroViajes}</td>       
    <td>${item.ManNumero ?? ''}</td>
    <td>${fechaExped}</td>
    <td>${item.VEHICULO ?? ''}</td>
    <td>${item.TRAILER ?? ''}</td>
    <td>${item.CIUDAD_ORIGEN ?? ''}</td>
    <td>${item.CIUDAD_DESTINO ?? ''}</td>
    <td>${item.DNI_CONDUCTOR ?? ''}</td>
    <td>${item.CONDUCTOR ?? ''}</td>
    <td>${item.CELULAR ?? ''}</td>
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
}





function renderizarTabla(data) {
    const tbody = document.querySelector("#tabla-manifiesto tbody");
    if (!tbody) {
        console.error("No se encontró tbody");
        return;
    }

    const fragment = document.createDocumentFragment();

    data.forEach(item => {
        const tr = document.createElement("tr");
        tr.innerHTML = generarFila(item);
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
            pageLength: 25,
            dom: 'Blfrtip',
            language: {
                url: "https://cdn.datatables.net/plug-ins/1.13.4/i18n/es-ES.json"
            }
        });
    }, 0);
}

/* ------------------ Fetch principal ------------------ */
async function fetchManifiesto() {
    const Filtro = document.getElementById("Filtro").value;

    // Verificar que la tabla existe antes de continuar
    const table = document.querySelector("#tabla-manifiesto");
    if (!table) {
        mostrarToast("Error: No se encontró la tabla en la página", "error");
        console.error("Elemento #tabla-manifiesto no encontrado en el DOM");
        return;
    }

    limpiarTabla();
    mostrarSpinner("Consultando ultimo manifiesto por vehiculo...");

    // Verificar token
    if (!token) {
        mostrarToast("No hay sesión activa", "error");
        setTimeout(() => window.location.href = "/login.html", 1000);
        return;
    }

    // Construcción de URL
    let url;
    if (Filtro === "todos") {
        url = `${baseUrl}/api/ultimosmanifiestos`;
    } else {
        const filtroValue = Filtro.toUpperCase(); // backend lo espera en mayúsculas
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

        // OK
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
