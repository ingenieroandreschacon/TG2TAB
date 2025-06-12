import { mostrarToast } from '/includes/ToastUtils/toastUtils.js';
const token = localStorage.getItem("token");

if (!token) {
    window.location.href = "/login.html";
}


const baseUrl =
    location.hostname === "localhost" || location.hostname === "127.0.0.1"
        ? "http://localhost:8080"
        : "";


let dataTable = null;
let rawData = [];
let currentParams = {};
let tipoArchivoPendiente = null; // excel, csv, pdf


// Carga las placas disponibles en el selector
// Carga las placas disponibles en el selector
async function cargarPlacas() {


    const res = await fetch(`${baseUrl}/api/location/placas`, {

        headers: {
            "Authorization": "Bearer " + token

        }



    });console.log("Tokennnnnnnnnnnnnnnnnnn:", token);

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

    if (dias >= 2 && serviceCode.toLowerCase() === "todos") {
        mostrarToast("Has seleccionado 'Todos los vehículos' con un rango superior a 2 días.", "warning", 5000);
        return;
    }

    if (dias >= 30 || serviceCode.toLowerCase() === "todos") {
        tipoArchivoPendiente = 'excel';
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



    if (!token) {
        // Si no hay token, redirige al login
        window.location.href = "/login.html";
    }

    const url = serviceCode === "todos"
        ? `${baseUrl}/api/location/recorrido?startDate=${currentParams.start}&endDate=${currentParams.end}`
        : `${baseUrl}/api/location/recorrido?serviceCode=${serviceCode}&startDate=${currentParams.start}&endDate=${currentParams.end}`;

    try {
        const response = await fetch(url, {

            headers: {
                "Authorization": "Bearer " + token

            }

        });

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

                                startDate: document.getElementById("startDate").value,
                                endDate: document.getElementById("endDate").value
                            }));
                            window.location.href = "mapa_recorrido.html";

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
                                        mostrarModalCorreoConOpcion('excel');
                                        return;
                                        mostrarSpinner("Exportando a Excel...");

                                }
                            },
                            {
                                text: '📄 Exportar a CSV',
                                action: async function (e, dt, node, config) {

                                        mostrarModalCorreoConOpcion('csv');
                                        return;


                                    mostrarSpinner("Exportando a CSV...");

                                }
                            },
                            {
                                text: '📄 Exportar a PDF',
                                action: async function (e, dt, node, config) {

                                        mostrarModalCorreoConOpcion('pdf');
                                        return;


                                    mostrarSpinner("Exportando a PDF...");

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
    if (filtros && filtros.startDate && filtros.endDate) {
        document.getElementById("startDate").value = filtros.startDate;
        document.getElementById("endDate").value = filtros.endDate;
        // Solo se rellenan las fechas, no se ejecuta el informe automáticamente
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




// Esta función muestra el modal y guarda el tipo de archivo seleccionado
function mostrarModalCorreoConOpcion(tipo) {
    tipoArchivoPendiente = tipo; // Guardamos el tipo de archivo en la variable global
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
        await exportarExcel();//local
    } else if (tipoArchivoPendiente === "csv") {
        exportarCSVDesdeRawData();//local
    } else if (tipoArchivoPendiente === "pdf") {
        exportarPDFDesdeRawData();//local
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

    // Cerramos el modal
    cerrarModal();

    mostrarToast("📧 Enviando informe al correo...", "success");

    // Llamamos a la función enviarInformeGrande pasándole el correo y el formato
    await enviarInformeGrande(correo, tipoArchivoPendiente);
}






// Exporta los datos a Excel con hipervínculos
async function exportarExcel() {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Recorrido');

    sheet.columns = [
        {header: 'Vehículo', key: 'vehiculo', width: 20},
        {header: 'Estado', key: 'estado', width: 15},
        {header: 'Fecha GPS', key: 'fecha', width: 15},
        {header: 'Hora GPS', key: 'hora', width: 15},
        {header: 'Ubicación', key: 'ubicacion', width: 40},
        {header: 'Tiempo Lugar', key: 'tiempo', width: 40},
        {header: 'Velocidad', key: 'velocidad', width: 15},
        {header: 'Direccion', key: 'direccion', width: 40},
        {header: 'Latitud', key: 'latitud', width: 15},
        {header: 'Longitud', key: 'longitud', width: 15}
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
            ubicacion: {text: direccion, hyperlink: `https://www.google.com/maps?q=${lat},${lon}`},
            velocidad: `${item.speed || 0} km/h`,
            tiempo: formatearTiempoLugar(item.samePlaceMinutes),
            direccion: item.direction,
            latitud: lat,
            longitud: lon
        });
        row.getCell('ubicacion').font = {color: {argb: 'FF0000FF'}, underline: true};
    });

    const placa = currentParams.serviceCode === "todos" ? "todos" : currentParams.serviceCode;
    const nombreArchivo = `Recorrido_${placa}_${currentParams.start.replace(/\//g, '-')}_a_${currentParams.end.replace(/\//g, '-')}.xlsx`;
    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(new Blob([buffer]), nombreArchivo);
}









//Exporta local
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
    const blob = new Blob([contenidoCSV], {type: 'text/csv;charset=utf-8;'});

    const placa = currentParams.serviceCode === "todos" ? "todos" : currentParams.serviceCode;
    const nombreArchivo = `Recorrido_${placa}_${currentParams.start.replace(/\//g, '-')}_a_${currentParams.end.replace(/\//g, '-')}.csv`;

    saveAs(blob, nombreArchivo);
}

//Exporta local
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
            {text: direccion, link: url, color: 'blue', decoration: 'underline'},
            formatearTiempoLugar(item.samePlaceMinutes || 0),
            `${item.speed || 0} km/h`,
            item.direction,
            lat,
            lon
        ];
    });

    const docDefinition = {
        content: [
            {text: 'Informe de Recorrido', style: 'header'},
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
            header: {fontSize: 18, bold: true, margin: [0, 0, 10, 10]},
            tableExample: {margin: [0, 5, 0, 15], fontSize: 8}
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


        const url = currentParams.serviceCode === "todos"
            ? `${baseUrl}/api/location/recorrido?startDate=${currentParams.start}&endDate=${currentParams.end}`
            : `${baseUrl}/api/location/recorrido?serviceCode=${currentParams.serviceCode}&startDate=${currentParams.start}&endDate=${currentParams.end}`;

        const res = await fetch(url, {
            method: "GET",

            headers: {
                "Authorization": "Bearer " + token

            }

        });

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


async function generarYEnviarExcel(correo) {
    if (!rawData || rawData.length === 0) {
        mostrarToast("No hay datos para exportar", "error");
        return;
    }

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Recorrido');

    sheet.columns = [
        {header: 'Vehículo', key: 'vehiculo', width: 20},
        {header: 'Estado', key: 'estado', width: 15},
        {header: 'Fecha GPS', key: 'fecha', width: 15},
        {header: 'Hora GPS', key: 'hora', width: 15},
        {header: 'Ubicación', key: 'ubicacion', width: 40},
        {header: 'Tiempo Lugar', key: 'tiempo', width: 40},
        {header: 'Velocidad', key: 'velocidad', width: 15},
        {header: 'Dirección', key: 'direccion', width: 40},
        {header: 'Latitud', key: 'latitud', width: 15},
        {header: 'Longitud', key: 'longitud', width: 15}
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
            ubicacion: {text: direccion, hyperlink: `https://www.google.com/maps?q=${lat},${lon}`},
            velocidad: `${item.speed || 0} km/h`,
            tiempo: formatearTiempoLugar(item.samePlaceMinutes || 0),
            direccion: item.direction || '',
            latitud: lat,
            longitud: lon
        });

        row.getCell('ubicacion').font = {color: {argb: 'FF0000FF'}, underline: true};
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

    const blob = new Blob([contenidoCSV], {type: 'text/csv;charset=utf-8;'});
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
            {text: direccion, link: url, color: 'blue', decoration: 'underline'},
            formatearTiempoLugar(item.samePlaceMinutes || 0),
            `${item.speed || 0} km/h`,
            item.direction,
            lat,
            lon
        ];
    });

    const docDefinition = {
        content: [
            {text: 'Informe de Recorrido', style: 'header'},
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
            header: {fontSize: 18, bold: true, margin: [0, 0, 10, 10]},
            tableExample: {margin: [0, 5, 0, 15], fontSize: 8}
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


async function enviarInformeGrande(correo, formato) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    // Validar correo electrónico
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

        const res = await fetch(url, {
            method: "GET",

            headers: {
                "Authorization": "Bearer " + token

            }

        });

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

    cerrarModalSoloExcel();
    mostrarToast("📧 Enviando informe al correo...", "success");

    const params = new URLSearchParams({
        correo,
        formato: "excel",
        startDate: currentParams.start,
        endDate: currentParams.end
    });

    if (currentParams.serviceCode && currentParams.serviceCode.toLowerCase() !== "todos") {
        params.append("serviceCode", currentParams.serviceCode);
    }



    try {
        const response = await fetch(`/api/informes/generar-y-enviar?${params.toString()}`, {
            method: "POST",

            headers: {
                "Authorization": "Bearer " + token

            }

        });

        if (response.ok) {
            mostrarToast("El informe fue enviado al correo indicado.", "success", 5000);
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


// Hacer funciones accesibles desde el HTML

window.cerrarModalSoloExcel = cerrarModalSoloExcel;
window.setFechaHoy = setFechaHoy;
window.fetchRecorrido = fetchRecorrido;
window.mostrarModalSoloExcel = mostrarModalSoloExcel;
window.enviarExcelCorreoBackend = enviarExcelCorreoBackend;
window.descargarLocal = descargarLocal;
window.enviarPorCorreo = enviarPorCorreo;
window.cerrarModal = cerrarModal;
window.enviarInformeGrande = enviarInformeGrande;
window.cerrarModalGrande = cerrarModalGrande;
window.limpiarTabla = limpiarTabla;
window.cargarPlacas = cargarPlacas;











// Expresión regular para validar el correo electrónico
const emailRegex = /^[a-zA-Z0-9._%+-]{1,20}@[a-zA-Z0-9.-]{1,20}\.(com|net|org|edu|gov|co|ai|info|io|us|com\.co|edu\.co|org\.co|net\.co|gov\.co|co\.uk|edu\.uk|de|fr|it|es|pl|br|jp|cn|ca|au|nz|mx|in|ph|ch|se|no|fi|ru|za|cl|ar|pe|com\.mx|org\.mx|edu\.mx|com\.ar|org\.ar|edu\.ar|com\.br|org\.br|edu\.br|com\.pe|org\.pe|edu\.pe|ac\.uk|gov\.uk|co\.nz|gov\.au|com\.au|org\.au|com\.sg|edu\.sg|co\.za|gov\.za|edu\.za|tv|cc|me|co\.in|gov\.in|org\.in|edu\.in|us\.com|ca\.com|gb\.com|eu|asia|cat|tel|coop|museum|co\.jp|or\.jp|net\.jp|co\.kr|or\.kr|kr|com\.cn|net\.cn|org\.cn|gov\.cn)$/i;

// Función para validar el correo ingresado
function validarCorreo(idCorreo) {
    const correo = document.getElementById(idCorreo).value.trim();
    const correoError = document.getElementById("correoSoloExcelError");  // Asegúrate de que este ID sea el correcto para el modal de Excel

    // Si el correo está vacío, no hay error
    if (correo === "") {
        correoError.style.display = "none";
        return false;
    }

    // Si el correo es válido según la expresión regular, no hay error
    if (emailRegex.test(correo)) {
        correoError.style.display = "none";
        return true;  // El correo es válido
    } else {
        // Si el correo es inválido, mostrar mensaje de error
        correoError.style.display = "block";
        return false;  // El correo no es válido
    }
}


// Función para habilitar/deshabilitar los botones según la validación del correo
function actualizarBotones() {
    const correoValidoCorreo = validarCorreo("correoUsuario");
    const correoValidoGrande = validarCorreo("correoGrande");

    const btnDescargar = document.getElementById("btnDescargar");
    const btnEnviar = document.getElementById("btnEnviar");
    const btnDescargarInforme = document.getElementById("btnDescargarInforme");


    const correoValidoExcel = validarCorreo("correoSoloExcel"); // Validar el correo en el modal de Solo Excel
    const btnEnviarExcel = document.getElementById("btnEnviarExcel");






    if (correoValidoCorreo) {
        // Si el correo es válido, habilitar "Enviar por correo" y deshabilitar "Descargar aquí"
        btnEnviar.disabled = false;
        btnDescargar.disabled = true;
    } else {
        // Si el correo no es válido o está vacío, deshabilitar "Enviar por correo" y habilitar "Descargar aquí"
        btnEnviar.disabled = true;
        btnDescargar.disabled = false;
    }

    if (correoValidoGrande) {
        // Si el correo es válido, habilitar "Enviar" en el modal de Informe Grande
        btnDescargarInforme.disabled = false;
    } else {
        // Si el correo no es válido, deshabilitar el botón "Enviar" en el modal de Informe Grande
        btnDescargarInforme.disabled = true;
    }




    // Si el correo es válido, habilitar el botón "Enviar"
    if (correoValidoExcel) {
        btnEnviarExcel.disabled = false;
    } else {
        // Si el correo es inválido, deshabilitar el botón "Enviar"
        btnEnviarExcel.disabled = true;
    }













}

// Escuchar los cambios en el correo para actualizar los botones
document.getElementById("correoUsuario").addEventListener("input", actualizarBotones);
document.getElementById("correoGrande").addEventListener("input", actualizarBotones);
// Escuchar los cambios en el correo para actualizar los botones
document.getElementById("correoSoloExcel").addEventListener("input", actualizarBotones);



if (!token) {
    window.location.href = "/login.html";
} else {
    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const role = payload.role;

        if (role !== "ROLE_ADMIN" && role !== "ROLE_INFORME") {
            document.body.innerHTML = `
                <div style="
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    height: 100vh;
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                    background-color: #f4f4f4;
                    color: #333;
                    text-align: center;
                ">
                    <h1 style="font-size: 6rem; margin: 0;">403</h1>
                    <h2 style="margin: 10px 0;">Acceso Denegado</h2>
                    <p style="font-size: 1.2rem; max-width: 500px;">
                        No tienes permiso para acceder a esta página. Contacta con el administrador si crees que es un error.
                    </p>
                    <a href="/index.html" style="
                        margin-top: 20px;
                        padding: 10px 20px;
                        background-color: #007bff;
                        color: white;
                        text-decoration: none;
                        border-radius: 5px;
                        transition: background-color 0.3s ease;
                    " onmouseover="this.style.backgroundColor='#0056b3'"
                       onmouseout="this.style.backgroundColor='#007bff'">
                        Volver al inicio
                    </a>
                </div>
            `;
        }
    } catch (e) {
        window.location.href = "/login.html";
    }
}
