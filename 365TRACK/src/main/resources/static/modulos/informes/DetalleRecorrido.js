// archivo: DetalleRecorrido.js

const baseUrl =
    location.hostname === "localhost" || location.hostname === "127.0.0.1"
        ? "http://localhost:8080"
        : "";


let dataTable = null;
let rawData = [];
let currentParams = {};
let tipoArchivoPendiente = null; // excel, csv, pdf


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


    if (!startDate || !endDate) {
        return mostrarToast("Debe seleccionar un rango de fechas.", "error");
    }

    const hoy = new Date();
    const inicio = new Date(startDate);
    const fin = new Date(endDate);

    if (inicio > hoy || fin > hoy) {
        return mostrarToast("No se permiten fechas futuras.", "error");
    }

    if (inicio > fin) {
        return mostrarToast("La fecha de inicio no puede ser posterior a la fecha de fin.", "error");
    }

    const dias = Math.floor((fin - inicio) / (1000 * 60 * 60 * 24));


    if (dias >=7 && serviceCode.toLowerCase() === "todos") {
        mostrarToast("Has seleccionado 'todos los vehículos' con un rango superior a 7 días. Este informe podría exceder 1.000.000 de registros. Por favor reduce el rango de fechas para enviar informe por correo.", "warning",4000 ,["btnGenerarInforme", "btnExportarExcel"]);
        return;
    }


    if (dias >= 30 || serviceCode.toLowerCase() === "todos") {


        tipoArchivoPendiente = 'excel'; // o 'pdf', 'csv', etc.
        currentParams = {
            serviceCode,
            start: formatearFecha(startDate),
            end: formatearFecha(endDate)
        };
        mostrarModalInformeGrande(dias, serviceCode);
        ocultarSpinner();
        return;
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
            return mostrarToast("" + (errorData.error || "Error desconocido del servidor."), "error");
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
                            const start = new Date(document.getElementById("startDate").value);
                            const end = new Date(document.getElementById("endDate").value);
                            const dias = Math.floor((end - start) / (1000 * 60 * 60 * 24));

                            if (dias > 5) {
                                mostrarToast("El rango de fechas es muy largo para mostrar en el mapa (máximo 5 días).", "error");
                                return;
                            }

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
                                action: async function (e, dt, node, config) {
                                    const dias = calcularRangoDias();
                                    if (dias > 5) {
                                        mostrarModalCorreoConOpcion('excel');
                                        return;
                                    }

                                    mostrarSpinner("Exportando a Excel...");
                                    setTimeout(() => {
                                        $.fn.dataTable.ext.buttons.excelHtml5.action.call(this, e, dt, node, config);
                                        ocultarSpinner();
                                        mostrarToast("Exportación a Excel completada", "success");
                                    }, 1000);
                                }
                            },
                            {
                                text: '📄 Exportar a CSV',
                                action: async function (e, dt, node, config) {
                                    const dias = calcularRangoDias();
                                    if (dias > 5) {
                                        mostrarModalCorreoConOpcion('csv');
                                        return;
                                    }

                                    mostrarSpinner("Exportando a CSV...");
                                    setTimeout(() => {
                                        $.fn.dataTable.ext.buttons.csvHtml5.action.call(this, e, dt, node, config);
                                        ocultarSpinner();
                                        mostrarToast("Exportación a CSV completada", "success");
                                    }, 1000);
                                }
                            },
                            {
                                text: '📄 Exportar a PDF',
                                action: async function (e, dt, node, config) {
                                    const dias = calcularRangoDias();
                                    if (dias > 5) {
                                        mostrarModalCorreoConOpcion('pdf');
                                        return;
                                    }

                                    mostrarSpinner("Exportando a PDF...");
                                    setTimeout(() => {
                                        $.fn.dataTable.ext.buttons.pdfHtml5.action.call(this, e, dt, node, config);
                                        ocultarSpinner();
                                        mostrarToast("Exportación a PDF completada", "success");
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

        mostrarToast("Informe generado correctamente.", "success");
    } catch (err) {
        mostrarToast("Error al conectar con el servidor", "error");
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

function mostrarToast(mensaje, tipo = "info", duration = 4000, botonesABloquear = []) {
    const botones = botonesABloquear
        .map(id => document.getElementById(id))
        .filter(btn => btn);

    botones.forEach(btn => {
        btn.disabled = true;
        btn.style.pointerEvents = "none";
        btn.style.opacity = "0.9";
    });

    const estilos = {
        success:  { icono: "✅", background: "linear-gradient(to right, #d4edda, #c3e6cb)", color: "#155724" },
        warning:  { icono: "⚠️", background: "linear-gradient(to right, #fff3cd, #ffeeba)", color: "#856404" },
        error:    { icono: "❌", background: "linear-gradient(to right, #f8d7da, #f5c6cb)", color: "#721c24" },
        info:     { icono: "ℹ️", background: "linear-gradient(to right, #d1ecf1, #bee5eb)", color: "#0c5460" },
        security: { icono: "🔒", background: "linear-gradient(to right, #e2e3e5, #d6d8db)", color: "#343a40" }
    };

    const config = estilos[tipo] || estilos["info"];

    const toast = Toastify({
        text: `${config.icono} ${mensaje}`,
        duration: duration,
        close: true,
        gravity: "top",
        position: "right",
        stopOnFocus: true,
        style: {
            background: config.background,
            color: config.color,
            fontSize: "14px",
            borderRadius: "8px",
            padding: "12px 40px 12px 16px",
            boxShadow: "0 4px 6px rgba(0,0,0,0.1)"
        },
        onClick: () => {
            toast.hideToast(); // cierra al hacer clic en cualquier parte
        },
        callback: () => {
            // se ejecuta al cerrarse (auto o manual)
            botones.forEach(btn => {
                btn.disabled = false;
                btn.style.pointerEvents = "auto";
                btn.style.opacity = "1";
            });
        }
    });

    toast.showToast();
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
    if (boton.disabled) mostrarToast("No se permiten fechas futuras.", "error");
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

    document.getElementById("startDate").addEventListener("change", limpiarTabla);
    document.getElementById("endDate").addEventListener("change", limpiarTabla);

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


function calcularRangoDias() {
    const start = new Date(document.getElementById("startDate").value);
    const end = new Date(document.getElementById("endDate").value);
    return Math.floor((end - start) / (1000 * 60 * 60 * 24));
}






function mostrarModalCorreoConOpcion(tipo) {
    tipoArchivoPendiente = tipo;
    const modal = document.getElementById("modalCorreo");
    if (modal) modal.style.display = "flex";
}

function cerrarModal() {
    const modal = document.getElementById("modalCorreo");
    if (modal) modal.style.display = "none";
}

async function descargarLocal() {
    cerrarModal();
    mostrarToast("⏳ Generando informe. Esto puede tardar...", "success");

    if (tipoArchivoPendiente === "excel") {
        await exportarExcel();
    } else if (tipoArchivoPendiente === "csv") {
        exportarCSVDesdeRawData();
    } else if (tipoArchivoPendiente === "pdf") {
        exportarPDFDesdeRawData();
    }

    mostrarToast("✅ Informe generado correctamente.", "success");
}



async function enviarPorCorreo() {
    const correo = document.getElementById("correoUsuario").value.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(correo)) {
        mostrarToast("Correo inválido. Intenta de nuevo.", "error");
        return;
    }

    cerrarModal();
    mostrarToast("📧 Enviando informe al correo...", "success");

    let blob, nombreArchivo, mimeType;

    const placa = currentParams.serviceCode || "vehiculo";
    const nombreBase = `Recorrido_${placa}_${currentParams.start.replace(/\//g, '-')}_a_${currentParams.end.replace(/\//g, '-')}`;

    if (tipoArchivoPendiente === "excel") {
        const workbook = new ExcelJS.Workbook();
        const sheet = workbook.addWorksheet('Recorrido');
        // Configura columnas y datos igual que en exportarExcel()

        // ... aquí va tu lógica actual de llenado del Excel ...

        const buffer = await workbook.xlsx.writeBuffer();
        blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        mimeType = blob.type;
        nombreArchivo = `${nombreBase}.xlsx`;

    } else if (tipoArchivoPendiente === "csv") {
        const encabezado = "Vehículo,Estado,Fecha GPS,Hora GPS,Ubicación,Tiempo Lugar,Velocidad,Dirección,Latitud,Longitud";
        const filas = rawData.map(/* como ya lo tienes */);
        const contenido = [encabezado, ...filas].join("\n");
        blob = new Blob([contenido], { type: "text/csv" });
        mimeType = blob.type;
        nombreArchivo = `${nombreBase}.csv`;

    } else if (tipoArchivoPendiente === "pdf") {
        const doc = { /* igual que en exportarPDFDesdeRawData() */ };
        pdfMake.createPdf(doc).getBlob(async (pdfBlob) => {
            await subirYEnviarArchivo(pdfBlob, `${nombreBase}.pdf`, "application/pdf", correo);
        });
        return;
    }




    // Para Excel y CSV
    await subirYEnviarArchivo(blob, nombreArchivo, mimeType, correo);
}



function exportarCSVDesdeRawData() {
    const encabezados = [
        "Vehículo", "Estado", "Fecha GPS", "Hora GPS", "Ubicación",
        "Tiempo Lugar", "Velocidad", "Dirección", "Latitud", "Longitud"
    ];

    const filas = rawData.map(item => {
        const fecha = new Date(item.registradoEn);
        const direccion = item.address || `Ubicación ${item.latitude}, ${item.longitude}`;
        return [
            `"${item.serviceCode}"`,
            `"${item.vehicleStatus || ''}"`,
            `"${fecha.toLocaleDateString()}"`,
            `"${fecha.toLocaleTimeString()}"`,
            `"${direccion}"`,
            `"${formatearTiempoLugar(item.samePlaceMinutes || 0)}"`,
            `"${item.speed || 0} km/h"`,
            `"${item.direction}"`,
            `"${item.latitude}"`,
            `"${item.longitude}"`
        ].join(",");
    });

    const contenidoCSV = [encabezados.join(","), ...filas].join("\n");
    const blob = new Blob([contenidoCSV], { type: 'text/csv;charset=utf-8;' });

    const placa = currentParams.serviceCode === "todos" ? "todos" : currentParams.serviceCode;
    const nombreArchivo = `Recorrido_${placa}_${currentParams.start.replace(/\//g, '-')}_a_${currentParams.end.replace(/\//g, '-')}.csv`;

    saveAs(blob, nombreArchivo);
}


function exportarPDFDesdeRawData() {
    const encabezados = [
        "Vehículo", "Estado", "Fecha GPS", "Hora GPS", "Ubicación",
        "Tiempo Lugar", "Velocidad", "Dirección", "Latitud", "Longitud"
    ];

    const cuerpo = rawData.map(item => {
        const fecha = new Date(item.registradoEn);
        const lat = item.latitude;
        const lon = item.longitude;
        const direccion = item.address || `Ubicación ${lat}, ${lon}`;
        const url = `https://www.google.com/maps?q=${lat},${lon}`;

        return [
            item.serviceCode,
            item.vehicleStatus || '',
            fecha.toLocaleDateString(),
            fecha.toLocaleTimeString(),
            { text: direccion, link: url, color: 'blue', decoration: 'underline' },
            formatearTiempoLugar(item.samePlaceMinutes || 0),
            `${item.speed || 0} km/h`,
            item.direction,
            lat,
            lon
        ];
    });

    const docDefinition = {
        content: [
            { text: 'Informe de Recorrido', style: 'header' },
            {
                style: 'tableExample',
                table: {
                    headerRows: 1,
                    body: [encabezados, ...cuerpo]
                },
                layout: 'lightHorizontalLines'
            }
        ],
        styles: {
            header: { fontSize: 18, bold: true, margin: [0, 0, 10, 10] },
            tableExample: { margin: [0, 5, 0, 15], fontSize: 8 }
        }
    };

    const placa = currentParams.serviceCode === "todos" ? "todos" : currentParams.serviceCode;
    const nombreArchivo = `Recorrido_${placa}_${currentParams.start.replace(/\//g, '-')}_a_${currentParams.end.replace(/\//g, '-')}.pdf`;

    pdfMake.createPdf(docDefinition).download(nombreArchivo);
}



async function subirYEnviarArchivo(blob, nombreArchivo, mimeType, correo) {
    const formData = new FormData();
    formData.append("archivo", blob, nombreArchivo);
    formData.append("correo", correo);

    try {
        const response = await fetch(`${baseUrl}/api/informes/enviar-archivo`, {
            method: "POST",
            body: formData
        });

        if (!response.ok) throw new Error("Error al enviar");
        mostrarToast("Informe enviado por correo", "success");
    } catch (error) {
        console.error(error);
        mostrarToast("No se pudo enviar el informe", "error");
    }
}


async function generarYEnviarExcel(correo) {
    if (!rawData || rawData.length === 0) {
        mostrarToast("No hay datos para exportar", "error");
        return;
    }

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
        { header: 'Dirección', key: 'direccion', width: 40 },
        { header: 'Latitud', key: 'latitud', width: 15 },
        { header: 'Longitud', key: 'longitud', width: 15 }
    ];

    for (const item of rawData) {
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
            tiempo: formatearTiempoLugar(item.samePlaceMinutes || 0),
            direccion: item.direction || '',
            latitud: lat,
            longitud: lon
        });

        row.getCell('ubicacion').font = { color: { argb: 'FF0000FF' }, underline: true };
    }

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });

    const placa = currentParams.serviceCode === "todos" ? "todos" : currentParams.serviceCode;
    const nombreArchivo = `Recorrido_${placa}_${currentParams.start.replace(/\//g, '-')}_a_${currentParams.end.replace(/\//g, '-')}.xlsx`;

    await subirYEnviarArchivo(blob, nombreArchivo, blob.type, correo);
}




async function generarYEnviarCSV(correo) {
    if (!rawData || rawData.length === 0) {
        mostrarToast("No hay datos para exportar", "error");
        return;
    }

    const encabezados = [
        "Vehículo", "Estado", "Fecha GPS", "Hora GPS", "Ubicación",
        "Tiempo Lugar", "Velocidad", "Dirección", "Latitud", "Longitud"
    ];

    const filas = rawData.map(item => {
        const fecha = new Date(item.registradoEn);
        const direccion = item.address || `Ubicación ${item.latitude}, ${item.longitude}`;
        return [
            `"${item.serviceCode}"`,
            `"${item.vehicleStatus || ''}"`,
            `"${fecha.toLocaleDateString()}"`,
            `"${fecha.toLocaleTimeString()}"`,
            `"${direccion}"`,
            `"${formatearTiempoLugar(item.samePlaceMinutes || 0)}"`,
            `"${item.speed || 0} km/h"`,
            `"${item.direction || ''}"`,
            `"${item.latitude}"`,
            `"${item.longitude}"`
        ].join(",");
    });

    const contenidoCSV = [encabezados.join(","), ...filas].join("\n");

    const blob = new Blob([contenidoCSV], { type: 'text/csv;charset=utf-8;' });
    const mimeType = blob.type;

    const placa = currentParams.serviceCode === "todos" ? "todos" : currentParams.serviceCode;
    const nombreArchivo = `Recorrido_${placa}_${currentParams.start.replace(/\//g, '-')}_a_${currentParams.end.replace(/\//g, '-')}.csv`;

    console.log("CSV generado:", blob);
    await subirYEnviarArchivo(blob, nombreArchivo, mimeType, correo);
}










async function generarYEnviarPDF(correo) {
    if (!rawData || rawData.length === 0) {
        mostrarToast("No hay datos para exportar", "error");
        return;
    }

    const encabezados = [
        "Vehículo", "Estado", "Fecha GPS", "Hora GPS", "Ubicación",
        "Tiempo Lugar", "Velocidad", "Dirección", "Latitud", "Longitud"
    ];

    const cuerpo = rawData.map(item => {
        const fecha = new Date(item.registradoEn);
        const lat = item.latitude;
        const lon = item.longitude;
        const direccion = item.address || `Ubicación ${lat}, ${lon}`;
        const url = `https://www.google.com/maps?q=${lat},${lon}`;
        return [
            item.serviceCode,
            item.vehicleStatus || '',
            fecha.toLocaleDateString(),
            fecha.toLocaleTimeString(),
            { text: direccion, link: url, color: 'blue', decoration: 'underline' },
            formatearTiempoLugar(item.samePlaceMinutes || 0),
            `${item.speed || 0} km/h`,
            item.direction,
            lat,
            lon
        ];
    });

    const docDefinition = {
        content: [
            { text: 'Informe de Recorrido', style: 'header' },
            {
                style: 'tableExample',
                table: {
                    headerRows: 1,
                    body: [encabezados, ...cuerpo]
                },
                layout: 'lightHorizontalLines'
            }
        ],
        styles: {
            header: { fontSize: 18, bold: true, margin: [0, 0, 10, 10] },
            tableExample: { margin: [0, 5, 0, 15], fontSize: 8 }
        }
    };

    const placa = currentParams.serviceCode === "todos" ? "todos" : currentParams.serviceCode;
    const nombreArchivo = `Recorrido_${placa}_${currentParams.start.replace(/\//g, '-')}_a_${currentParams.end.replace(/\//g, '-')}.pdf`;

    pdfMake.createPdf(docDefinition).getBlob(async function (blob) {
        if (!blob || blob.size === 0) {
            mostrarToast("Error al generar PDF", "error");
            return;
        }
        await subirYEnviarArchivo(blob, nombreArchivo, 'application/pdf', correo);
    });
}






function mostrarModalInformeGrande(dias, serviceCode) {
    const mensaje = (dias >= 31 && serviceCode.toLowerCase() === "todos")
        ? "El rango de fechas supera 30 días y seleccionaste todos los vehículos. El informe puede ser muy grande, así que será generado y enviado a tu correo."
        : dias >= 31
            ? "El rango de fechas seleccionado supera 30 días. El informe será generado y enviado a tu correo."
            : "Seleccionaste todos los vehículos. El informe puede ser muy grande y será enviado por correo.";

    document.getElementById("mensajeModalGrande").textContent = mensaje;
    document.getElementById("modalInformeGrande").style.display = "flex";
}




function cerrarModalGrande() {
    document.getElementById("modalInformeGrande").style.display = "none";
}



async function enviarInformeGrande() {
    const correo = document.getElementById("correoGrande").value.trim();
    const formato = document.getElementById("formatoArchivoGrande").value;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(correo)) {
        mostrarToast("Correo inválido. Intenta de nuevo.", "error");
        return;
    }

    cerrarModalGrande();
    mostrarToast("📧 Consultando y generando informe...", "success");

    try {
        const url = currentParams.serviceCode === "todos"
            ? `${baseUrl}/api/location/recorrido?startDate=${currentParams.start}&endDate=${currentParams.end}`
            : `${baseUrl}/api/location/recorrido?serviceCode=${currentParams.serviceCode}&startDate=${currentParams.start}&endDate=${currentParams.end}`;

        const res = await fetch(url);
        if (!res.ok) throw new Error("Error al consultar datos del recorrido");

        rawData = await res.json();

        if (formato === "excel") {
            await generarYEnviarExcel(correo);
        } else if (formato === "csv") {
            await generarYEnviarCSV(correo);
        } else if (formato === "pdf") {
            await generarYEnviarPDF(correo);
        }

    } catch (error) {
        console.error(error);
        mostrarToast("No se pudo generar ni enviar el informe", "error");
    }
}



function calcularRangoDias() {
    const start = new Date(document.getElementById("startDate").value);
    const end = new Date(document.getElementById("endDate").value);
    return Math.floor((end - start) / (1000 * 60 * 60 * 24));
}










function mostrarModalSoloExcel() {
    const inputInicio = document.getElementById("startDate");
    const inputFin = document.getElementById("endDate");
    const selectPlaca = document.getElementById("serviceCode");

    if (!inputInicio || !inputFin || !selectPlaca) {
        mostrarToast("Error interno: campos no encontrados en el DOM.", "error");
        return;
    }

    const fechaInicio = inputInicio.value;
    const fechaFin = inputFin.value;
    const placa = selectPlaca.value;

    if (!fechaInicio || !fechaFin) {
        mostrarToast("Por favor, selecciona un rango de fechas.", "error");
        return;
    }

    if (!placa || placa === "") {
        mostrarToast("Por favor, selecciona una placa.", "error");
        return;
    }

    currentParams = {
        serviceCode: placa,
        start: formatearFecha(fechaInicio),
        end: formatearFecha(fechaFin)
    };

    document.getElementById("modalSoloExcel").style.display = "flex";
}






async function enviarExcelCorreoBackend() {
    const correo = document.getElementById("correoSoloExcel").value.trim();

    if (!correo || !correo.includes("@")) {
        mostrarToast("Por favor, ingresa un correo electrónico válido.", "error");
        return;
    }

// ✅ Cierra el modal primero para evitar congelamiento visual
    cerrarModalSoloExcel();



    mostrarToast("📧 Enviando informe al correo...", "success");

    // Arma los parámetros
    const params = new URLSearchParams({
        correo,
        formato: "excel",
        startDate: currentParams.start,
        endDate: currentParams.end
    });

    if (currentParams.serviceCode && currentParams.serviceCode.toLowerCase() !== "todos") {
        params.append("serviceCode", currentParams.serviceCode);
    }

    console.log("📤 Enviando al backend:", {
        correo,
        formato: "excel",
        startDate: currentParams.start,
        endDate: currentParams.end,
        serviceCode: currentParams.serviceCode
    });

    console.log("🌐 URL final enviada:", `/api/informes/generar-y-enviar?${params.toString()}`);

    try {
        const response = await fetch(`/api/informes/generar-y-enviar?${params.toString()}`, {
            method: "POST"
        });

        if (response.ok) {
            mostrarToast("El informe fue enviado al correo indicado.", "success");

        } else {
            const error = await response.text();
            mostrarToast("Error al enviar el informe: " + error, "error");
        }
    } catch (e) {
        console.error(e);
        mostrarToast("Error de red o del servidor.", "error");
    }
}




function cerrarModalSoloExcel() {
    const modal = document.getElementById("modalSoloExcel");
    if (modal) modal.style.display = "none";

}
