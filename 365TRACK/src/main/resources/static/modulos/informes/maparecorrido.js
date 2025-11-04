let map;
let markers = [];
let todosLosPuntos = [];


function getVehicleIcon(v) {
    if (v.locationStatus !== "Report") return "/ICONS/no-signal.png";
    if (v.vehicleStatus === "Movimiento") return "/ICONS/moving.png";
    if (v.ignition === 1) return "/ICONS/idle.png";
    return "/ICONS/off.png";
}


function calculateDistance(p1, p2) {
    const R = 6371;
    const dLat = (p2.lat - p1.lat) * Math.PI / 180;
    const dLng = (p2.lng - p1.lng) * Math.PI / 180;
    const a = Math.sin(dLat / 2) ** 2 +
        Math.cos(p1.lat * Math.PI / 180) * Math.cos(p2.lat * Math.PI / 180) *
        Math.sin(dLng / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

window.initMap = function () {
    map = new google.maps.Map(document.getElementById("map"), {
        center: { lat: 5, lng: -74 },
        zoom: 6,
        gestureHandling: 'greedy', // permite hacer zoom sin Ctrl
    });

    todosLosPuntos = JSON.parse(sessionStorage.getItem("recorridoPuntos")) || [];
    filtrarPorEstadoInicial();



    const pathCoords = [];

    let lastPoint = null;
    let lastStatus = null;
    let accumulatedDistance = 0;

    puntos.forEach((p) => {
        const lat = parseFloat(p.latitude || p.lat);
        const lng = parseFloat(p.longitude || p.lng);
        if (!lat || !lng) return;

        const currentPoint = { lat, lng };

        let shouldPaint = false;
        if (!lastPoint || p.vehicleStatus !== lastStatus) {
            shouldPaint = true;
            accumulatedDistance = 0;
        } else {
            const dist = calculateDistance(lastPoint, currentPoint);
            accumulatedDistance += dist;
            if (accumulatedDistance >= 5) {
                shouldPaint = true;
                accumulatedDistance = 0;
            }
        }

        pathCoords.push(currentPoint);

        if (shouldPaint) {
            const marker = new google.maps.Marker({
                position: currentPoint,
                map,
                icon: {
                    url: getVehicleIcon(p),
                    scaledSize: new google.maps.Size(28, 28),
                },
                title: p.serviceCode || "Vehículo"
            });

            const estado = p.vehicleStatus || '';
            const color = estado === 'Movimiento' ? '🟢' :
                (p.ignition === 1 ? '🟡' :
                    (p.locationStatus !== "Report" ? '⚪' : '🔴'));

            const infowindow = new google.maps.InfoWindow({
                content: `
  <strong>${p.serviceCode || ''}</strong><br>
  ${p.address || ''}<br>
  Estado: ${color} ${estado}<br>
  Velocidad: ${p.speed || 0} km/h<br>
  📅 Fecha y hora: ${formatearFechaHora(p.registradoEn) || 'N/A'}<br>
  Tiempo detenido: ${formatearTiempo(p.samePlaceMinutes || 0)}<br>
  Dirección: ${p.direction || 'Sin dirección'}`

            });

            marker.addListener("click", () => {
                infowindow.open(map, marker);
            });

            markers.push(marker);
            lastStatus = p.vehicleStatus;
            lastPoint = currentPoint;
        }
    });

    if (pathCoords.length > 1) {
        new google.maps.Polyline({
            path: pathCoords,
            geodesic: true,
            strokeColor: "#0000FF",
            strokeOpacity: 0.3,
            strokeWeight: 2,
            map
        });
    }

    if (markers.length > 0) {
        const bounds = new google.maps.LatLngBounds();
        markers.forEach(marker => bounds.extend(marker.getPosition()));
        map.fitBounds(bounds);
    }
};

// Carga dinámica de Google Maps API
const script = document.createElement('script');
script.src = 'https://maps.googleapis.com/maps/api/js?key=AIzaSyBjNb-86ayv4r8GF_zON8Vep6CJ1_4xLng&callback=initMap';
script.async = true;
document.head.appendChild(script);


function formatearTiempo(minutosTotales) {
    const minutos = Math.floor(minutosTotales % 60);
    const horasTotales = Math.floor(minutosTotales / 60);
    const horas = horasTotales % 24;
    const dias = Math.floor(horasTotales / 24);

    let partes = [];
    if (dias > 0) partes.push(`${dias} día${dias > 1 ? 's' : ''}`);
    if (horas > 0) partes.push(`${horas} hora${horas > 1 ? 's' : ''}`);
    if (minutos > 0 || partes.length === 0) partes.push(`${minutos} minuto${minutos !== 1 ? 's' : ''}`);

    return partes.join(' ');
}


function formatearFechaHora(isoString) {
    const fecha = new Date(isoString);
    const opcionesFecha = { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' };
    const opcionesHora = { hour: '2-digit', minute: '2-digit', second: '2-digit' };

    const fechaFormateada = fecha.toLocaleDateString('es-ES', opcionesFecha);
    const horaFormateada = fecha.toLocaleTimeString('es-ES', opcionesHora);

    return `${fechaFormateada} ${horaFormateada}`;
}




function filtrarPorEstado() {
    const estadoSeleccionado = document.getElementById("estadoFiltro").value;

    const puntosFiltrados = estadoSeleccionado === "todos"
        ? todosLosPuntos
        : todosLosPuntos.filter(p => obtenerEstadoTexto(p) === estadoSeleccionado);

    limpiarYRedibujarMapa(puntosFiltrados);
}




function limpiarYRedibujarMapa(puntos) {
    markers.forEach(m => m.setMap(null));
    markers = [];

    const pathCoords = [];
    let lastPoint = null;
    let lastStatus = null;
    let accumulatedDistance = 0;

    puntos.forEach((p) => {
        const lat = parseFloat(p.latitude || p.lat);
        const lng = parseFloat(p.longitude || p.lng);
        if (!lat || !lng) return;

        const currentPoint = { lat, lng };

        let shouldPaint = false;
        if (!lastPoint || p.vehicleStatus !== lastStatus) {
            shouldPaint = true;
            accumulatedDistance = 0;
        } else {
            const dist = calculateDistance(lastPoint, currentPoint);
            accumulatedDistance += dist;
            if (accumulatedDistance >= 5) {
                shouldPaint = true;
                accumulatedDistance = 0;
            }
        }

        pathCoords.push(currentPoint);

        if (shouldPaint) {
            const marker = new google.maps.Marker({
                position: currentPoint,
                map,
                icon: {
                    url: getVehicleIcon(p),
                    scaledSize: new google.maps.Size(28, 28),
                },
                title: p.serviceCode || "Vehículo"
            });

            const estado = p.vehicleStatus || '';
            const color = estado === 'Movimiento' ? '🟢' :
                (p.ignition === 1 ? '🟡' :
                    (p.locationStatus !== "Report" ? '⚪' : '🔴'));

            const infowindow = new google.maps.InfoWindow({
                content: `
  <strong>${p.serviceCode || ''}</strong><br>
  ${p.address || ''}<br>
  Estado: ${color} ${estado}<br>
  Velocidad: ${p.speed || 0} km/h<br>
  📅 Fecha y hora: ${formatearFechaHora(p.registradoEn) || 'N/A'}<br>
  Tiempo detenido: ${formatearTiempo(p.samePlaceMinutes || 0)}<br>
  Dirección: ${p.direction || 'Sin dirección'}`
            });

            marker.addListener("click", () => {
                infowindow.open(map, marker);
            });

            markers.push(marker);
            lastStatus = p.vehicleStatus;
            lastPoint = currentPoint;
        }
    });

    if (pathCoords.length > 1) {
        new google.maps.Polyline({
            path: pathCoords,
            geodesic: true,
            strokeColor: "#0000FF",
            strokeOpacity: 0.1,
            strokeWeight: 2,
            map
        });
    }

    if (markers.length > 0) {
        const bounds = new google.maps.LatLngBounds();
        markers.forEach(marker => bounds.extend(marker.getPosition()));
        map.fitBounds(bounds);
    }
}

function obtenerEstadoTexto(p) {
    if (p.locationStatus !== "Report") return "Sin señal";
    if (p.vehicleStatus === "Movimiento") return "Movimiento";
    if (p.ignition === 1) return "Detenido";
    return "Apagado";
}

document.addEventListener("DOMContentLoaded", () => {
    const filtro = document.getElementById("estadoFiltro");
    if (filtro) {
        filtro.addEventListener("change", () => {
            const estado = filtro.value;
            const filtrados = estado === "todos"
                ? todosLosPuntos
                : todosLosPuntos.filter(p => obtenerEstadoTexto(p) === estado);

            limpiarYRedibujarMapa(filtrados);
        });
    }
});




function filtrarPorEstadoInicial() {
    const filtro = document.getElementById("estadoFiltro");
    if (!filtro) return;

    const estado = filtro.value;
    const filtrados = estado === "todos"
        ? todosLosPuntos
        : todosLosPuntos.filter(p => obtenerEstadoTexto(p) === estado);

    limpiarYRedibujarMapa(filtrados);
}


