
// archivo: DetalleRecorrido.js
const baseUrl = location.hostname === "localhost" || location.hostname === "127.0.0.1"
    ? "http://localhost:8080"
    : "http://186.147.35.72:8080";

let dataTable = null;
let rawData = [];
let currentParams = {};

// Carga las placas disponibles en el selector
async function cargarPlacas() {
    const res = await fetch(`${baseUrl}/api/location/placas`);
    const placas = await res.json();
    const select = document.getElementById("serviceCode");

    placas.forEach(placa => {
        const option = document.createElement("option");
        option.value = placa;
        option.textContent = placa;
        select.appendChild(option);
    });

    select.addEventListener("change", limpiarTabla);
}

// Limpia el contenido actual de la tabla
function limpiarTabla() {
    if ($.fn.DataTable.isDataTable('#tabla-recorrido')) {
        $('#tabla-recorrido').DataTable().clear().destroy();
    }
    document.querySelector("#tabla-recorrido tbody").innerHTML = "";
    rawData = [];
}

// Llama al backend y llena la tabla con los datos
async function fetchRecorrido() {
    const serviceCode = document.getElementById("serviceCode").value;
    const startDate = document.getElementById("startDate").value;
    const endDate = document.getElementById("endDate").value;

    if (!startDate || !endDate) return mostrarToast("⚠️ Debe seleccionar un rango de fechas.", "error");

    const hoy = new Date();
    if (new Date(startDate) > hoy || new Date(endDate) > hoy) {
        return mostrarToast("❌ No se permiten fechas futuras.", "error");
    }

    limpiarTabla();
    mostrarSpinner();


    currentParams = {
        serviceCode,
        start: formatearFecha(startDate),
        end: formatearFecha(endDate)
    };

    const url = serviceCode === "todos"
        ? `${baseUrl}/api/location/recorrido?startDate=${currentParams.start}&endDate=${currentParams.end}`
        : `${baseUrl}/api/location/recorrido?serviceCode=${serviceCode}&startDate=${currentParams.start}&endDate=${currentParams.end}`;

    try {
        const response = await fetch(url);
        if (!response.ok) {
            const errorData = await response.json();
            return mostrarToast("❌ " + (errorData.error || "Error desconocido del servidor."), "error");
        }

        const data = await response.json();
        rawData = data;
        const tbody = document.querySelector("#tabla-recorrido tbody");
        const fragment = document.createDocumentFragment();

        data.forEach(item => {
            const fecha = new Date(item.registradoEn);
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td>${item.serviceCode}</td>
                <td>${item.vehicleStatus || ''}</td>
                <td>${fecha.toLocaleDateString()}</td>
                <td>${fecha.toLocaleTimeString()}</td>
                <td><a href="https://www.google.com/maps?q=${item.latitude},${item.longitude}" target="_blank" style="color:blue; text-decoration:underline;">${item.address || ''}</a></td>
                <td>${formatearTiempoLugar(item.samePlaceMinutes || 0)}</td>
                <td>${item.speed || 0} km/h</td>                
                 <td>${item.direction} </td>
                <td>${item.latitude}</td>
                <td>${item.longitude}</td>`;
            fragment.appendChild(tr);
        });

        tbody.appendChild(fragment);

        setTimeout(() => {
            dataTable = new DataTable('#tabla-recorrido', {
                responsive: true,
                pageLength: 25,
                dom: 'Blfrtip',
                buttons: [
                    {
                        text: '<i class="fas fa-map-marked-alt"></i> Ver Mapa',
                        className: 'btn-ver-mapa-dt',
                        action: function () {
                            sessionStorage.setItem("recorridoPuntos", JSON.stringify(rawData));
                            sessionStorage.setItem("recorridoFiltros", JSON.stringify({
                                serviceCode: document.getElementById("serviceCode").value,
                                startDate: document.getElementById("startDate").value,
                                endDate: document.getElementById("endDate").value
                            }));
                            window.open("mapa_recorrido.html", "_blank");
                        }

                    },
                    {
                        extend: 'collection',
                        text: '<i class="fas fa-download"></i> Exportar',
                        className: 'btn-exportar',
                        buttons: [
                            {
                                text: '📄 Exportar a Excel',
                                action: function (e, dt, node, config) {
                                    mostrarSpinner("Exportando a Excel...");
                                    setTimeout(() => {
                                        $.fn.dataTable.ext.buttons.excelHtml5.action.call(this, e, dt, node, config);
                                        ocultarSpinner();
                                        mostrarToast("✅ Exportación a Excel completada", "success")
                                    }, 1000); // opcional: retardo para UX
                                }
                            },
                            {
                                text: '📄 Exportar a CSV',
                                action: function (e, dt, node, config) {
                                    mostrarSpinner("Exportando a CSV...");
                                    setTimeout(() => {
                                        $.fn.dataTable.ext.buttons.csvHtml5.action.call(this, e, dt, node, config);
                                        ocultarSpinner();
                                        mostrarToast("✅ Exportación a CSV completada", "success");
                                    }, 1000);
                                }
                            },
                            {
                                text: '📄 Exportar a PDF',
                                action: function (e, dt, node, config) {
                                    mostrarSpinner("Exportando a PDF...");
                                    setTimeout(() => {
                                        $.fn.dataTable.ext.buttons.pdfHtml5.action.call(this, e, dt, node, config);
                                        ocultarSpinner();
                                        mostrarToast("✅ Exportación a PDF completada", "success");
                                    }, 1000);
                                }
                            }
                        ]
                    }
                ],

                language: {
                    url: '//cdn.datatables.net/plug-ins/1.13.4/i18n/es-ES.json'
                }
            });
        }, 10);

        mostrarToast("✅ Informe generado correctamente.", "success");
    } catch (err) {
        mostrarToast("❌ Error al conectar con el servidor", "error");
        console.error(err);
    } finally {
        ocultarSpinner();

    }
}

// Formatea fechas al estilo esperado por el backend
function formatearFecha(fechaInput) {
    const [yyyy, mm, dd] = fechaInput.split("-");
    return `${dd}/${mm}/${yyyy}`;
}

// Exporta los datos a Excel con hipervínculos
async function exportarExcel() {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Recorrido');

    sheet.columns = [
        { header: 'Vehículo', key: 'vehiculo', width: 20 },
        { header: 'Estado', key: 'estado', width: 15 },
        { header: 'Fecha GPS', key: 'fecha', width: 15 },
        { header: 'Hora GPS', key: 'hora', width: 15 },
        { header: 'Ubicación', key: 'ubicacion', width: 40 },
        { header: 'Tiempo Lugar', key: 'tiempo', width: 40 },
        { header: 'Velocidad', key: 'velocidad', width: 15 },
        { header: 'Direccion', key: 'direccion', width: 40 },
        { header: 'Latitud', key: 'latitud', width: 15 },
        { header: 'Longitud', key: 'longitud', width: 15 }
    ];

    rawData.forEach(item => {
        const fecha = new Date(item.registradoEn);
        const lat = item.latitude;
        const lon = item.longitude;
        const direccion = item.address || `Ubicación ${lat}, ${lon}`;
        const row = sheet.addRow({
            vehiculo: item.serviceCode,
            estado: item.vehicleStatus || '',
            fecha: fecha.toLocaleDateString(),
            hora: fecha.toLocaleTimeString(),
            ubicacion: { text: direccion, hyperlink: `https://www.google.com/maps?q=${lat},${lon}` },
            velocidad: `${item.speed || 0} km/h`,
            tiempo: formatearTiempoLugar(item.samePlaceMinutes),
            direccion: item.direction,
            latitud: lat,
            longitud: lon
        });
        row.getCell('ubicacion').font = { color: { argb: 'FF0000FF' }, underline: true };
    });

    const placa = currentParams.serviceCode === "todos" ? "todos" : currentParams.serviceCode;
    const nombreArchivo = `Recorrido_${placa}_${currentParams.start.replace(/\//g, '-')}_a_${currentParams.end.replace(/\//g, '-')}.xlsx`;
    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(new Blob([buffer]), nombreArchivo);
}

// Toast visual para mensajes
function mostrarToast(mensaje, tipo = "error") {
    Toastify({
        text: mensaje,
        duration: 3000,
        close: true,
        gravity: "top",
        position: "right",
        stopOnFocus: true,
        style: {
            background: tipo === "error"
                ? "linear-gradient(to right, #e74c3c, #c0392b)"
                : "linear-gradient(to right, #2ecc71, #27ae60)",
            color: "#fff",
            fontSize: "14px",
            borderRadius: "8px",
            padding: "12px 16px",
            boxShadow: "0 4px 6px rgba(0,0,0,0.1)"
        }
    }).showToast();
}

// Valida fechas para evitar futuras y controla habilitación del botón
function validarFechasYControlarBoton() {
    const startDate = document.getElementById("startDate").value;
    const endDate = document.getElementById("endDate").value;
    const boton = document.getElementById("btnGenerarInforme");

    if (!startDate || !endDate) return boton.disabled = true;

    const hoy = new Date().setHours(0, 0, 0, 0);
    const inicio = new Date(startDate).setHours(0, 0, 0, 0);
    const fin = new Date(endDate).setHours(0, 0, 0, 0);

    boton.disabled = inicio > hoy || fin > hoy;
    if (boton.disabled) mostrarToast("❌ No se permiten fechas futuras.", "error");
}

// Asigna la fecha de hoy a un input
function setFechaHoy(idInput) {
    const hoy = new Date();
    const yyyy = hoy.getFullYear();
    const mm = String(hoy.getMonth() + 1).padStart(2, '0');
    const dd = String(hoy.getDate()).padStart(2, '0');
    document.getElementById(idInput).value = `${yyyy}-${mm}-${dd}`;
    validarFechasYControlarBoton();
}



// Inicializador
document.addEventListener("DOMContentLoaded", async function () {
    await cargarPlacas();

    const filtros = JSON.parse(sessionStorage.getItem("recorridoFiltros"));
    if (filtros) {
        document.getElementById("serviceCode").value = filtros.serviceCode;
        document.getElementById("startDate").value = filtros.startDate;
        document.getElementById("endDate").value = filtros.endDate;

        currentParams = {
            serviceCode: filtros.serviceCode,
            start: formatearFecha(filtros.startDate),
            end: formatearFecha(filtros.endDate)
        };

        fetchRecorrido();
    }

    if (typeof createBreadcrumb === 'function') createBreadcrumb();

    const hoy = new Date(Date.now() - (new Date().getTimezoneOffset() * 60000)).toISOString().split("T")[0];
    document.getElementById("startDate").setAttribute("max", hoy);
    document.getElementById("endDate").setAttribute("max", hoy);

    document.getElementById("startDate").addEventListener("change", validarFechasYControlarBoton);
    document.getElementById("endDate").addEventListener("change", validarFechasYControlarBoton);
});





function formatearTiempoLugar(minutosRaw) {
    const minutos = Math.floor(minutosRaw); // Redondea hacia abajo, puedes usar Math.round si prefieres

    const dias = Math.floor(minutos / 1440);
    const horas = Math.floor((minutos % 1440) / 60);
    const mins = minutos % 60;

    let resultado = "";
    if (dias > 0) resultado += `${dias} día${dias > 1 ? 's' : ''} `;
    if (horas > 0) resultado += `${horas} hora${horas > 1 ? 's' : ''} `;
    if (mins > 0 || resultado === "") resultado += `${mins} minuto${mins !== 1 ? 's' : ''}`;
    return resultado.trim();
}


