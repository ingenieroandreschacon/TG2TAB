


import { mostrarToast } from '/includes/ToastUtils/toastUtils.js';

const token = localStorage.getItem("token");
if (!token) {
    window.location.href = "/login.html";
}

const baseUrl = location.hostname === "localhost" || location.hostname === "127.0.0.1"
    ? "http://localhost:8080"
    : "";console.log("TOKEN:", token);


let dataTable = null;
let rawData = [];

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

function mostrarSpinner() {
    // Implementa según tu necesidad
    console.log("Mostrando spinner...");
}

function ocultarSpinner() {
    // Implementa según tu necesidad
    console.log("Ocultando spinner...");
}

function renderizarTabla(data) {
    const tbody = document.querySelector("#tabla-manifiesto tbody");
    if (!tbody) {
        console.error("No se encontró tbody");
        return;
    }

    const fragment = document.createDocumentFragment();

    data.forEach(item => {
        // Parsear coordenadas
        let coords = [0, 0];
        if (item.CORDENADAS && typeof item.CORDENADAS === 'string') {
            const coordArray = item.CORDENADAS.split(',').map(coord => coord.trim());
            if (coordArray.length === 2) {
                coords = coordArray;
            }
        }

        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${item.ManNumero || ''}</td>
            <td>${item.ManFechExped || ''}</td>
            <td>${item.VEHICULO || ''}</td>
            <td>${item.TRAILER || ''}</td>
            <td>${item.CIUDAD_ORIGEN || ''}</td>
            <td>${item.CIUDAD_DESTINO || ''}</td>
            <td>${item.CONDUCTOR || ''}</td>
            <td>${item.CELULAR || ''}</td>
            <td>${item.DESTINATARIO || ''}</td>
            <td>${item.DESCARGA_EN || ''}</td>
            <td>${item.HoraActualizacion ? new Date(item.HoraActualizacion).toLocaleDateString() : ''}</td>
            <td>${item.HoraActualizacion ? new Date(item.HoraActualizacion).toLocaleTimeString() : ''}</td>
            <td><a href="https://www.google.com/maps?q=${coords[0]},${coords[1]}" target="_blank" class="map-link">${item.GPS || 'Ver en mapa'}</a></td>
            <td>${item.ULTIMOKM || ''}</td>
            <td>${item.ULTIMO_CAMBIO || ''}</td>
            <td>${item.FECHA_CAMBIO || ''}</td>
            <td>${item.ULTIMA_FECHA_LEG || ''}</td>
        `;
        fragment.appendChild(tr);
    });

    tbody.appendChild(fragment);

    // Inicializar DataTable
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
    }, 100);
}

// Función principal para obtener los manifiestos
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
    mostrarSpinner();

    // Verificar token
    if (!token) {
        mostrarToast("No hay sesión activa", "error");
        setTimeout(() => window.location.href = "/login.html", 1000);
        return;
    }

    // Construcción CORRECTA de la URL
    let url;
    if (Filtro === "todos") {
        url = `${baseUrl}/api/ultimosmanifiestos`;
    } else {
        // Convertir a mayúsculas como espera el backend
        const filtroValue = Filtro.toUpperCase();
        url = `${baseUrl}/api/ultimosmanifiestos?filtro=${encodeURIComponent(filtroValue)}`;
    }

    console.log("🎯 Filtro seleccionado:", Filtro);
    console.log("📤 URL enviada:", url);
    console.log("🔍 Método: GET");
    console.log("🔍 Token presente:", !!token);

    try {
        // Petición GET explícita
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

        // Manejar respuesta no exitosa
        if (!response.ok) {
            let errorMessage = `Error ${response.status}: ${response.statusText}`;

            // Intentar obtener mensaje de error del servidor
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

            // Manejar específicamente el 403
            if (response.status === 403) {
                mostrarToast("Acceso denegado. Tu sesión puede haber expirado.", "error");
                localStorage.removeItem("token");
                setTimeout(() => {
                    window.location.href = "/login.html";
                }, 2000);
                return;
            }

            // Manejar otros errores HTTP
            if (response.status === 401) {
                mostrarToast("No autorizado. Redirigiendo al login...", "error");
                localStorage.removeItem("token");
                setTimeout(() => window.location.href = "/login.html", 1000);
                return;
            }

            mostrarToast(errorMessage, "error");
            return;
        }

        // Procesar respuesta exitosa
        let data;
        try {
            data = await response.json();
        } catch (jsonError) {
            console.error("❌ Error parseando JSON:", jsonError);
            mostrarToast("Error: Formato de respuesta inválido del servidor", "error");
            return;
        }

        // Verificar que data sea un array
        if (!Array.isArray(data)) {
            console.error("❌ Data no es array:", data);
            mostrarToast("Error: Formato de datos inesperado", "error");
            return;
        }

        console.log("✅ Datos recibidos:", data.length, "registros");
        rawData = data;

        // Renderizar tabla
        renderizarTabla(data);

        mostrarToast(`Informe generado correctamente. ${data.length} registros encontrados.`, "success");

    } catch (err) {
        console.error("💥 Error de conexión:", err);
        mostrarToast("Error de conexión: " + err.message, "error");
    } finally {
        ocultarSpinner();
    }
}

// Hacer funciones accesibles desde el HTML
window.fetchManifiesto = fetchManifiesto;
window.limpiarTabla = limpiarTabla;

// Verificar que el DOM esté cargado
document.addEventListener('DOMContentLoaded', function() {
    console.log("DOM cargado, tabla existe:", !!document.querySelector("#tabla-manifiesto"));
});















