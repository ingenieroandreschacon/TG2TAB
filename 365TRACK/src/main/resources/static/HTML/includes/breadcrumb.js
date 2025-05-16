// includes/breadcrumb.js

function createBreadcrumb(containerId = 'breadcrumb-container') {
    const container = document.getElementById(containerId);
    if (!container) return;

    const path = window.location.pathname; // Ejemplo: "/html/informes/detalle-recorrido.html"
    const segments = path.split('/').filter(seg => seg.length > 0);

    // Mapeo de nombres amigables para cada segmento
    const nameMap = {
        'html': 'Inicio',
        'informes': 'Informes',
        'gps': 'GPS',
        'mantenimiento': 'Mantenimiento',
        'servicios': 'Servicios',
        'control-trafico': 'Control Tráfico',
        'pesv': 'Pesv',
        'detalle-recorrido.html': 'Detalle del Recorrido',
        'index.html': 'Inicio',
        // Agrega más aquí según tu estructura
    };

    let breadcrumbHTML = '';
    let accumulatedPath = '';

    segments.forEach((segment, index) => {
        accumulatedPath += '/' + segment;
        const isLast = index === segments.length - 1;
        const name = nameMap[segment] || segment;

        if (isLast) {
            breadcrumbHTML += `<span>${name}</span>`;
        } else {
            breadcrumbHTML += `<a href="${accumulatedPath}">${name}</a> &gt; `;
        }
    });

    container.innerHTML = breadcrumbHTML;
}
