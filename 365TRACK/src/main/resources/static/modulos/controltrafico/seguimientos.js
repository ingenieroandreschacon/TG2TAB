import {mostrarToast} from '/includes/ToastUtils/toastUtils.js';
const token = localStorage.getItem("token");
console.log("TokenTokenseg:", token);
if (!token) {
    window.location.href = "/login.html";
}



const baseUrl =
    location.hostname === "localhost" || location.hostname === "127.0.0.1"
        ? "http://localhost:8080"
        : "";

console.log("Hostname actual:", location.hostname);
console.log("Base URL actual:", baseUrl);
let dataTable = null;
let rawData = [];
let currentParams = {};
let tipoArchivoPendiente = null; // excel, csv, pdf
function cargarPlacas() {
  //  const token = localStorage.getItem("token");

    fetch(`${baseUrl}/api/vehiculos`, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + token
        }
    })
        .then(res => {
            if (!res.ok) throw new Error("Error al obtener placas");
            return res.json();
        })
        .then(vehiculos => {
            const select = document.getElementById("vehiculo");

            vehiculos.forEach(v => {
                const option = document.createElement("option");
                option.value = v.placa;
                option.textContent = v.placa;
                select.appendChild(option);
            });
        })
        .catch(error => {
            console.error("Error al cargar placas:", error);
        });
}



// Limpia el contenido actual de la tabla
function limpiarTabla() {
    if ($.fn.DataTable.isDataTable('#tabla-reporte')) {
        $('#tabla-reporte').DataTable().clear().destroy();
    }
    document.querySelector("#tabla-reporte tbody").innerHTML = "";
    rawData = [];
}

// Llama al backend y llena la tabla con los datos
async function fetchReporte() {
    const vehiculo = document.getElementById("vehiculo").value;
    const startDate = document.getElementById("startDate").value;
    const endDate = document.getElementById("endDate").value;


// Validación para asegurarse de que se ha seleccionado una placa
    if (!vehiculo || vehiculo === " ") {
        mostrarToast("Por favor, selecciona una placa.", "error", 1000, ["btnGenerarInforme2", "btnAgregarReporte"]);
        return; // Detenemos la ejecución si no se ha seleccionado una placa
    }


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


    if (dias >= 370 && vehiculo === "0") {
        mostrarToast("Has seleccionado 'Todos los vehículos' con un rango superior a 365 dias. Recuerda que solo se permite consultar un máximo de 365 días con esta opción.", "warning", 5000, ["btnGenerarInforme2", "btnAgregarReporte"]);
        return;
    }


    if (dias >= 186) {


        tipoArchivoPendiente = 'excel'; // o 'pdf', 'csv', etc.
        currentParams = {
            vehiculo,
            start: formatearFecha(startDate),
            end: formatearFecha(endDate)
        };
        mostrarModalInformeGrande(dias, vehiculo);
        ocultarSpinner();
        return;
    }


    limpiarTabla();
    mostrarSpinner();


    currentParams = {
        vehiculo,
        start: formatearFecha(startDate),
        end: formatearFecha(endDate)
    };

    const url = vehiculo === "0"
        ? `${baseUrl}/api/reporte/reportefecha?startDate=${currentParams.start}&endDate=${currentParams.end}`
        : `${baseUrl}/api/reporte/reportefecha?vehiculo=${vehiculo}&startDate=${currentParams.start}&endDate=${currentParams.end}`;

    try {
        const response = await fetch(url);
        if (!response.ok) {
            const errorData = await response.json();
            return mostrarToast("" + (errorData.error || "Error desconocido del servidor."), "error");
        }

        const data = await response.json();
        rawData = data;
        const tbody = document.querySelector("#tabla-reporte tbody");
        const fragment = document.createDocumentFragment();

        data.forEach(item => {
            const fecha = new Date(item.registradoEn);

            // Crear la fila y su contenido
            const tr = document.createElement("tr");
            tr.innerHTML = `
    <td>${item.vehiculo?.placa || 'N/D'}</td>
    <td>${item.manifiesto?.numeroManifiesto || 'N/D'}</td>
    <td>${item.conductor?.nombre || 'N/D'}</td>
    <td class="estado">${item.estadoReporte || ''}</td>
    <td>${fecha.toLocaleTimeString()}</td>
    <td>${fecha.toLocaleDateString()}</td>
    <td class="descripcion">${item.descripcion || ''}</td>
    <td>
        <a href="https://www.google.com/maps?q=${item.locationData?.latitude},${item.locationData?.longitude}" 
           target="_blank" style="color:blue; text-decoration:underline;">
           ${item.locationData?.address || 'Ver mapa'}
        </a>
    </td>
    <td>
        <button class="btn-editar" title="Editar"><i class="fas fa-pencil-alt icon-azul"></i></button>
        <button class="btn-eliminar" title="Eliminar"><i class="fas fa-trash icon-rojo"></i></button>
        <button class="btn-guardar" style="display:none;" title="Guardar"><i class="fas fa-save icon-verde"></i></button>
    </td>
`;

            let editado = false;

            tr.querySelector(".btn-editar").addEventListener("click", () => {
                if (editado) return;

                const estadoTd = tr.querySelector(".estado");
                const descripcionTd = tr.querySelector(".descripcion");

                const estadoValor = estadoTd.textContent.trim();
                const descripcionValor = descripcionTd.textContent.trim();

                estadoTd.innerHTML = `
        <select>
            <option>En Ruta</option>
            <option>Pernoctando</option>
            <option>Cargue Carbon</option>
            <option>Descargue Carbon</option>
            <option>Cargue Grano</option>
            <option>Descargue Grano</option>
            <option>Esperando Cita</option>
            <option>Lavando Tractocamion</option>
        </select>
    `;
                estadoTd.querySelector("select").value = estadoValor;

                descripcionTd.innerHTML = `<input type="text" value="${descripcionValor}">`;

                // Mostrar solo botón guardar
                tr.querySelector(".btn-guardar").style.display = "inline-block";
                tr.querySelector(".btn-editar").style.display = "none";
                tr.querySelector(".btn-eliminar").style.display = "none";

                editado = true;
            });

            tr.querySelector(".btn-guardar").addEventListener("click", async () => {
                const estadoNuevo = tr.querySelector(".estado select").value;
                const descripcionNueva = tr.querySelector(".descripcion input").value;
                const id = item.id;

                try {
                    const res = await fetch(`${baseUrl}/api/reporte/${id}`, {
                        method: "PUT",
                        headers: {"Content-Type": "application/json"},
                        body: JSON.stringify({
                            estadoReporte: estadoNuevo,
                            descripcion: descripcionNueva
                        })
                    });

                    if (!res.ok) throw new Error("Error al actualizar");

                    tr.querySelector(".estado").textContent = estadoNuevo;
                    tr.querySelector(".descripcion").textContent = descripcionNueva;
                    tr.querySelector(".btn-guardar").style.display = "none";

                    mostrarToast("✔️ Reporte actualizado", "success");
                } catch (err) {
                    console.error(err);
                    mostrarToast("❌ Error al actualizar el reporte", "error");
                }
            });

            tr.querySelector(".btn-eliminar").addEventListener("click", async () => {
                if (!confirm("¿Seguro que deseas eliminar este reporte?")) return;

                try {
                    const res = await fetch(`${baseUrl}/api/reporte/${item.id}`, {method: "DELETE"});
                    if (!res.ok) throw new Error("Error al eliminar");

                    tr.remove();
                    mostrarToast("🗑️ Reporte eliminado", "warning");
                } catch (err) {
                    console.error(err);
                    mostrarToast("❌ No se pudo eliminar", "error");
                }
            });











            fragment.appendChild(tr);
        });


        tbody.appendChild(fragment);

        setTimeout(() => {
            dataTable = new DataTable('#tabla-reporte', {
                responsive: true,
                pageLength: 25,
                dom: 'Blfrtip',
                buttons: [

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
    const boton = document.getElementById("btnGenerarInforme2");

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
    const sheet = workbook.addWorksheet('reporte');

    // Definición de las columnas para el Excel
    sheet.columns = [
        {header: 'Vehículo', key: 'vehiculo', width: 20},
        {header: 'Manifiesto', key: 'manifiesto', width: 15},
        {header: 'Conductor', key: 'conductor', width: 30},
        {header: 'Estado', key: 'estado', width: 15},
        {header: 'Hora Reporte', key: 'horaReporte', width: 15},
        {header: 'Fecha Reporte', key: 'fechaReporte', width: 15},
        {header: 'Descripción', key: 'descripcion', width: 40},
        {header: 'Ubicación', key: 'ubicacion', width: 40},
    ];

    rawData.forEach(item => {
        const fecha = new Date(item.registradoEn);
        const lat = item.locationData?.latitude || 'N/D';
        const lon = item.locationData?.longitude || 'N/D';
        const direccion = item.locationData?.address || `Ubicación ${lat}, ${lon}`;

        const row = sheet.addRow({
            vehiculo: item.vehiculo?.placa || 'N/D',  // Asegúrate de que 'placa' esté bien referenciado en los datos
            manifiesto: item.manifiesto?.numeroManifiesto || 'N/D',
            conductor: item.conductor?.nombre || 'N/D',
            estado: item.estadoReporte || 'N/D',
            horaReporte: fecha.toLocaleTimeString(),
            fechaReporte: fecha.toLocaleDateString(),
            descripcion: item.descripcion || 'N/D',
            ubicacion: {text: direccion, hyperlink: `https://www.google.com/maps?q=${lat},${lon}`}
        });

        // Establece los hipervínculos para la columna 'Ubicación'
        row.getCell('ubicacion').font = {color: {argb: 'FF0000FF'}, underline: true};
    });

    const placa = currentParams.vehiculo === "0" ? "0" : currentParams.vehiculo;
    const nombreArchivo = `reporte_${placa}_${currentParams.start.replace(/\//g, '-')}_a_${currentParams.end.replace(/\//g, '-')}.xlsx`;

    // Genera el archivo Excel
    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(new Blob([buffer]), nombreArchivo);
}


// Exporta datos a CSV desde rawData con columnas según tabla HTML
function exportarCSVDesdeRawData() {
    const encabezados = [
        "Vehículo", "Manifiesto", "Conductor", "Estado",
        "Hora Reporte", "Fecha Reporte", "Descripción", "Ubicación"
    ];

    const filas = rawData.map(item => {
        const fecha = new Date(item.registradoEn);
        const lat = item.locationData?.latitude || 'N/D';
        const lon = item.locationData?.longitude || 'N/D';
        const direccion = item.locationData?.address || `Ubicación ${lat}, ${lon}`;

        return [
            `"${item.vehiculo?.placa || 'N/D'}"`,
            `"${item.manifiesto?.numeroManifiesto || 'N/D'}"`,
            `"${item.conductor?.nombre || 'N/D'}"`,
            `"${item.estadoReporte || 'N/D'}"`,
            `"${fecha.toLocaleTimeString()}"`,
            `"${fecha.toLocaleDateString()}"`,
            `"${item.descripcion || ''}"`,
            `"${direccion}"`
        ].join(",");
    });

    const contenidoCSV = [encabezados.join(","), ...filas].join("\n");
    const blob = new Blob([contenidoCSV], {type: 'text/csv;charset=utf-8;'});

    const placa = currentParams.vehiculo === "0" ? "0" : currentParams.vehiculo;
    const nombreArchivo = `reporte_${placa}_${currentParams.start.replace(/\//g, '-')}_a_${currentParams.end.replace(/\//g, '-')}.csv`;

    saveAs(blob, nombreArchivo);
}


function exportarPDFDesdeRawData() {
    const encabezados = [
        "Vehículo", "Manifiesto", "Conductor", "Estado",
        "Hora Reporte", "Fecha Reporte", "Descripción", "Ubicación"
    ];

    const cuerpo = rawData.map(item => {
        const fecha = new Date(item.registradoEn);
        const lat = item.locationData?.latitude || "N/D";
        const lon = item.locationData?.longitude || "N/D";
        const direccion = item.locationData?.address || `Ubicación ${lat}, ${lon}`;
        const url = `https://www.google.com/maps?q=${lat},${lon}`;

        return [
            item.vehiculo?.placa || "N/D",
            item.manifiesto?.numeroManifiesto || "N/D",
            item.conductor?.nombre || "N/D",
            item.estadoReporte || "N/D",
            fecha.toLocaleTimeString(),
            fecha.toLocaleDateString(),
            item.descripcion || "",
            {text: direccion, link: url, color: 'blue', decoration: 'underline'}
        ];
    });

    const docDefinition = {
        content: [
            {text: 'Informe de reporte', style: 'header'},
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

    const placa = currentParams.vehiculo === "0" ? "0" : currentParams.vehiculo;
    const nombreArchivo = `reporte_${placa}_${currentParams.start.replace(/\//g, '-')}_a_${currentParams.end.replace(/\//g, '-')}.pdf`;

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
        mostrarToast("Su informe fue enviado exitosamente al correo indicado", "success", 5000);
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
    const sheet = workbook.addWorksheet('reporte');

    sheet.columns = [
        {header: 'Vehículo', key: 'vehiculo', width: 20},
        {header: 'Manifiesto', key: 'manifiesto', width: 15},
        {header: 'Conductor', key: 'conductor', width: 20},
        {header: 'Estado', key: 'estado', width: 15},
        {header: 'Hora Reporte', key: 'hora', width: 15},
        {header: 'Fecha Reporte', key: 'fecha', width: 15},
        {header: 'Descripción', key: 'descripcion', width: 40},
        {header: 'Ubicación', key: 'ubicacion', width: 40}
    ];

    for (const item of rawData) {
        const fecha = new Date(item.registradoEn);
        const lat = item.locationData?.latitude || "N/D";
        const lon = item.locationData?.longitude || "N/D";
        const direccion = item.locationData?.address || `Ubicación ${lat}, ${lon}`;
        const url = `https://www.google.com/maps?q=${lat},${lon}`;

        const row = sheet.addRow({
            vehiculo: item.vehiculo?.placa || "N/D",
            manifiesto: item.manifiesto?.numeroManifiesto || "N/D",
            conductor: item.conductor?.nombre || "N/D",
            estado: item.estadoReporte || '',
            hora: fecha.toLocaleTimeString(),
            fecha: fecha.toLocaleDateString(),
            descripcion: item.descripcion || '',
            ubicacion: {text: direccion, hyperlink: url}
        });

        row.getCell('ubicacion').font = {color: {argb: 'FF0000FF'}, underline: true};
    }

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });

    const placa = currentParams.vehiculo === "0" ? "0" : currentParams.vehiculo;
    const nombreArchivo = `Reporte_${placa}_${currentParams.start.replace(/\//g, '-')}_a_${currentParams.end.replace(/\//g, '-')}.xlsx`;

    await subirYEnviarArchivo(blob, nombreArchivo, blob.type, correo);
}


async function generarYEnviarCSV(correo) {
    if (!rawData || rawData.length === 0) {
        mostrarToast("No hay datos para exportar", "error");
        return;
    }

    const encabezados = [
        "Vehículo", "Manifiesto", "Conductor", "Estado", "Hora Reporte",
        "Fecha Reporte", "Descripción", "Ubicación"
    ];

    const filas = rawData.map(item => {
        const fecha = new Date(item.registradoEn);
        const lat = item.locationData?.latitude || "";
        const lon = item.locationData?.longitude || "";
        const direccion = item.locationData?.address || `Ubicación ${lat}, ${lon}`;

        return [
            `"${item.vehiculo?.placa || ''}"`,
            `"${item.manifiesto?.numeroManifiesto || ''}"`,
            `"${item.conductor?.nombre || ''}"`,
            `"${item.estadoReporte || ''}"`,
            `"${fecha.toLocaleTimeString()}"`,
            `"${fecha.toLocaleDateString()}"`,
            `"${item.descripcion || ''}"`,
            `"${direccion}"`
        ].join(",");
    });

    const contenidoCSV = [encabezados.join(","), ...filas].join("\n");
    const blob = new Blob([contenidoCSV], {type: 'text/csv;charset=utf-8;'});

    const placa = currentParams.vehiculo === "0" ? "0" : currentParams.vehiculo;
    const nombreArchivo = `reporte_${placa}_${currentParams.start.replace(/\//g, '-')}_a_${currentParams.end.replace(/\//g, '-')}.csv`;

    await subirYEnviarArchivo(blob, nombreArchivo, blob.type, correo);
}


async function generarYEnviarPDF(correo) {
    if (!rawData || rawData.length === 0) {
        mostrarToast("No hay datos para exportar", "error");
        return;
    }

    const encabezados = [
        "Vehículo", "Manifiesto", "Conductor", "Estado",
        "Hora Reporte", "Fecha Reporte", "Descripción", "Ubicación"
    ];

    const cuerpo = rawData.map(item => {
        const fecha = new Date(item.registradoEn);
        const lat = item.locationData?.latitude || '';
        const lon = item.locationData?.longitude || '';
        const direccion = item.locationData?.address || `Ubicación ${lat}, ${lon}`;
        const url = `https://www.google.com/maps?q=${lat},${lon}`;

        return [
            item.vehiculo?.placa || '',
            item.manifiesto?.numeroManifiesto || '',
            item.conductor?.nombre || '',
            item.estadoReporte || '',
            fecha.toLocaleTimeString(),
            fecha.toLocaleDateString(),
            item.descripcion || '',
            {text: direccion, link: url, color: 'blue', decoration: 'underline'}
        ];
    });

    const docDefinition = {
        content: [
            {text: 'Informe de Reporte', style: 'header'},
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

    const placa = currentParams.vehiculo === "0" ? "0" : currentParams.vehiculo;
    const nombreArchivo = `reporte_${placa}_${currentParams.start.replace(/\//g, '-')}_a_${currentParams.end.replace(/\//g, '-')}.pdf`;

    pdfMake.createPdf(docDefinition).getBlob(async function (blob) {
        if (!blob || blob.size === 0) {
            mostrarToast("Error al generar PDF", "error");
            return;
        }
        await subirYEnviarArchivo(blob, nombreArchivo, 'application/pdf', correo);
    });
}


function mostrarModalInformeGrande(dias, vehiculo) {
    const mensaje = (dias >= 186 && vehiculo === "0")
        ? "El rango de fechas supera 180 días y seleccionaste todos los vehículos. El informe puede ser muy grande, así que será generado y enviado a tu correo."
        : dias >= 365
            ? "El rango de fechas seleccionado supera 365 días. El informe será generado y enviado a tu correo."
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
        const url = currentParams.vehiculo === "0"
            ? `${baseUrl}/api/reporte/reportefecha?startDate=${currentParams.start}&endDate=${currentParams.end}`
            : `${baseUrl}/api/reporte/reportefecha?vehiculo=${currentParams.vehiculo}&startDate=${currentParams.start}&endDate=${currentParams.end}`;

        const res = await fetch(url);
        if (!res.ok) throw new Error("Error al consultar datos del reporte");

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


// Expresión regular para validar el correo electrónico
const emailRegex = /^[a-zA-Z0-9._%+-]{1,20}@[a-zA-Z0-9.-]{1,20}\.(com|net|org|edu|gov|co|ai|info|io|us|com\.co|edu\.co|org\.co|net\.co|gov\.co|co\.uk|edu\.uk|de|fr|it|es|pl|br|jp|cn|ca|au|nz|mx|in|ph|ch|se|no|fi|ru|za|cl|ar|pe|com\.mx|org\.mx|edu\.mx|com\.ar|org\.ar|edu\.ar|com\.br|org\.br|edu\.br|com\.pe|org\.pe|edu\.pe|ac\.uk|gov\.uk|co\.nz|gov\.au|com\.au|org\.au|com\.sg|edu\.sg|co\.za|gov\.za|edu\.za|tv|cc|me|co\.in|gov\.in|org\.in|edu\.in|us\.com|ca\.com|gb\.com|eu|asia|cat|tel|coop|museum|co\.jp|or\.jp|net\.jp|co\.kr|or\.kr|kr|com\.cn|net\.cn|org\.cn|gov\.cn)$/i;

// Función para validar el correo ingresado
function validarCorreo(idCorreo) {
    const correo = document.getElementById(idCorreo).value.trim();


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


}

// Escuchar los cambios en el correo para actualizar los botones
document.getElementById("correoUsuario").addEventListener("input", actualizarBotones);
document.getElementById("correoGrande").addEventListener("input", actualizarBotones);


// Inicializador
document.addEventListener("DOMContentLoaded", async function () {


    // Verifica que el botón "btnGenerarInforme" existe antes de añadir el event listener
    const btnGenerarInforme = document.getElementById("btnGenerarInforme2");
    if (btnGenerarInforme) {
        btnGenerarInforme.addEventListener("click", function (event) {
            event.preventDefault();  // Evita que se recargue la página por el formulario
            fetchReporte();  // Ejecuta la función para generar el informe
        });
    } else {
        console.error("El botón 'btnGenerarInforme' no se encuentra en el DOM.");
    }


    await cargarPlacas();

    const vehiculo = document.getElementById("vehiculo");
    if (vehiculo) {
        const selectedValue = vehiculo.value;
        // Llama a la función de tu lógica aquí
    } else {
        console.error("El select con id 'vehiculo' no se encuentra en el DOM.");
    }

    const filtros = JSON.parse(sessionStorage.getItem("reporteFiltros"));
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

    document.getElementById("vehiculo").addEventListener("change", limpiarTabla);
    document.getElementById("startDate").addEventListener("change", limpiarTabla);
    document.getElementById("endDate").addEventListener("change", limpiarTabla);


});


// Mostrar el modal para seleccionar vehículo al hacer clic en "Agregar Reporte"
document.getElementById("btnAgregarReporte").addEventListener("click", function () {
    limpiarTabla()
    document.getElementById("modalSeleccionarVehiculo").style.display = "flex"; // Muestra el modal
    cargarVehiculos();  // Cargar los vehículos disponibles
});

// Función para cargar los vehículos disponibles
function cargarVehiculos() {
    fetch(`${baseUrl}/api/vehiculos`)

        .then(res => res.json())
        .then(vehiculos => {
            const select = document.getElementById("vehiculoSeleccionado");
            vehiculos.forEach(v => {
                const option = document.createElement("option");
                option.value = v.id;  // Guardar el ID del vehículo
                option.textContent = v.placa;  // Mostrar la placa del vehículo
                select.appendChild(option);
            });
        })
        .catch(error => {
            console.error("Error al cargar los vehículos:", error);
        });
}

// Función para guardar el ID del vehículo en localStorage
function guardarIdVehiculoEnLocal() {
    const vehiculoId = document.getElementById("vehiculoSeleccionado").value;
    if (vehiculoId) {
        localStorage.setItem("vehiculoId", vehiculoId);  // Guardamos el ID del vehículo en localStorage
        cerrarModalSeleccionarVehiculo();  // Cierra el modal después de guardar el vehículo
        cargarManifiestos();  // Cargar los manifiestos relacionados con el vehículo seleccionado
    } else {
        mostrarToast("Por favor, selecciona un vehículo primero.");
    }
}

// Función para cerrar el modal de selección de vehículo
function cerrarModalSeleccionarVehiculo() {
    document.getElementById("modalSeleccionarVehiculo").style.display = "none"; // Cierra el modal
}

// Función para cargar los manifiestos del vehículo seleccionado
function cargarManifiestos() {
    const vehiculoId = localStorage.getItem("vehiculoId");  // Obtener el ID del vehículo desde localStorage

    if (!vehiculoId) {
        mostrarToast("No se ha seleccionado un vehículo.");
        return;  // Si no hay vehículo seleccionado, no hacer nada
    }

    // Mostrar el segundo modal para seleccionar manifiesto
    document.getElementById("modalManifiestos").style.display = "flex";

    fetch(`${baseUrl}/api/manifiestos/vehiculo/${vehiculoId}`)
        .then(res => res.json())
        .then(manifiestos => {
            const select = document.getElementById("manifiestoReporte");
            select.innerHTML = '<option value="">Seleccione un manifiesto</option>';  // Limpiar opciones anteriores

            if (manifiestos && Array.isArray(manifiestos)) {
                manifiestos.forEach(m => {
                    const option = document.createElement("option");
                    option.value = m.id;  // Enviar el ID del manifiesto
                    option.textContent = m.numeroManifiesto;  // Mostrar el número de manifiesto
                    select.appendChild(option);
                });
            } else {
                console.error("La respuesta no contiene una lista de manifiestos válida.");
            }
        })
        .catch(error => {
            console.error("Error al cargar los manifiestos:", error);
        });
}

// Función para cargar el conductor del manifiesto seleccionado
function cargarConductorPorManifiesto() {
    const manifiestoId = document.getElementById("manifiestoReporte").value;

    if (!manifiestoId) {
        document.getElementById("conductorReporte").value = '';
        document.getElementById("conductorId").value = '';
        return;
    }

    fetch(`${baseUrl}/api/manifiestos/conductorMan/${manifiestoId}`)
        .then(res => res.json())
        .then(conductor => {
            if (conductor) {
                document.getElementById("conductorReporte").value = conductor.nombre;
                document.getElementById("conductorId").value = conductor.id; // <-- aquí el id
            } else {
                document.getElementById("conductorReporte").value = '';
                document.getElementById("conductorId").value = '';
            }
        })
        .catch(error => {
            console.error("Error al cargar el conductor:", error);
            document.getElementById("conductorReporte").value = '';
            document.getElementById("conductorId").value = '';
        });
}



function limpiarFormulario() {
    vehiculoSeleccionado
    document.getElementById("manifiestoReporte").value = "";
    document.getElementById("vehiculoSeleccionado").value = "";
    document.getElementById("conductorReporte").value = "";
    document.getElementById("conductorId").value = "";
    document.getElementById("estadoReporte").value = "";
    document.getElementById("descripcionReporte").value = "";
    //document.getElementById("manifiestoReporte").innerHTML = '<option value="">Seleccione un manifiesto</option>';
}
/*Función para limpiar el formulario
function limpiarFormulario() {
    document.getElementById("formNuevoReporte").reset();
    document.getElementById("conductorReporte").value = '';
    document.getElementById("manifiestoReporte").innerHTML = '<option value="">Seleccione un manifiesto</option>';
}
*/

// Función para guardar el reporte
// Función para enviar el reporte
function guardarReporte() {

    const vehiculoId = localStorage.getItem("vehiculoId"); // <-- se toma desde sesión
    //const vehiculoId = document.getElementById("vehiculo").value;
    const manifiestoId = document.getElementById("manifiestoReporte").value;
    const conductorId = document.getElementById("conductorId").value;
    const estadoReporte = document.getElementById("estadoReporte").value;
    const descripcion = document.getElementById("descripcionReporte").value;

    // Verifica si los valores son válidos y numéricos
    if (isNaN(vehiculoId) || isNaN(manifiestoId) || isNaN(conductorId)) {
        mostrarToast("Por favor, selecciona un vehículo, manifiesto y conductor válidos.");
        return;
    }

    const reporteData = {
        vehiculo: {id: parseInt(vehiculoId)},
        manifiesto: {id: parseInt(manifiestoId)},
        conductor: {id: parseInt(conductorId)},
        estadoReporte: estadoReporte,
        descripcion: descripcion,
    };
    console.log("Datos del reporte a enviar:", reporteData);

    // Enviar los datos al backend
    fetch(`${baseUrl}/api/reporte`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(reporteData)
    })
        .then(response => response.json())
        .then(data => {
            console.log("Respuesta del servidor:", data);
            mostrarToast("Reporte guardado con éxito!");
            cerrarModalManifiesto();  // Cierra el modal

            //  fetchReporte();  // Recargar la lista de reportes si es neceSsario
        })
        .catch(error => {
            console.error("Error al guardar el reporte:", error);
            mostrarToast("Hubo un error al guardar el reporte.");
        });
    limpiarFormulario();      // ← Esta línea limpia el formulario
}


// Función para cerrar el modal de manifiesto
function cerrarModalManifiesto() {
    const modal = document.getElementById("modalManifiestos");
    if (modal) {
        modal.style.display = "none";  // Esto ocultará el modal
    }
}


// Función para cerrar el modal de nuevo reporte
function cerrarModalNuevoReporte() {
    document.getElementById("modalNuevoReporte").style.display = "none";
}


    window.onload = function () {
    document.getElementById('modalSeleccionarVehiculo').style.display = 'none';
    document.getElementById('modalManifiestos').style.display = 'none';
}



// Hacer funciones accesibles desde el HTML
window.setFechaHoy = setFechaHoy;
window.fetchReporte = fetchReporte;
window.descargarLocal = descargarLocal;
window.enviarPorCorreo = enviarPorCorreo;
window.cerrarModal = cerrarModal;
window.enviarInformeGrande = enviarInformeGrande;
window.cerrarModalGrande = cerrarModalGrande;
window.limpiarTabla = limpiarTabla;
window.cargarPlacas = cargarPlacas;
window.guardarIdVehiculoEnLocal = guardarIdVehiculoEnLocal;
window.cargarConductorPorManifiesto = cargarConductorPorManifiesto;
window.cargarManifiestos = cargarManifiestos;
window.guardarReporte = guardarReporte;
window.cerrarModalManifiesto = cerrarModalManifiesto;
window.limpiarFormulario = limpiarFormulario;
window.cerrarModalSeleccionarVehiculo = cerrarModalSeleccionarVehiculo
//ok