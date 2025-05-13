let map;
let markers = [];
let activeInfoWindow = null;
let currentFilter = "todos";

function initMap() {
    map = new google.maps.Map(document.getElementById("map"), {
        center: { lat: 10.5, lng: -74.3 },
        zoom: 7
    });

    setupFilterButtons();
    fetchAndUpdateMarkers();
    setInterval(fetchAndUpdateMarkers, 60000); // cada minuto
}

function setupFilterButtons() {
    document.getElementById("filter-all").onclick = () => {
        currentFilter = "todos";
        fetchAndUpdateMarkers();
    };
    document.getElementById("filter-moving").onclick = () => {
        currentFilter = "movimiento";
        fetchAndUpdateMarkers();
    };
    document.getElementById("filter-idle").onclick = () => {
        currentFilter = "ralenti";
        fetchAndUpdateMarkers();
    };
    document.getElementById("filter-off").onclick = () => {
        currentFilter = "apagado";
        fetchAndUpdateMarkers();
    };
    document.getElementById("filter-nosignal").onclick = () => {
        currentFilter = "sin señal";
        fetchAndUpdateMarkers();
    };
}

function mapStatus(status) {
    const normalized = status?.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    if (normalized.includes("movimiento")) return "movimiento";
    if (normalized.includes("ralenti") || normalized.includes("detenido")) return "ralenti";
    if (normalized.includes("apagado")) return "apagado";
    return normalized;
}

function fetchAndUpdateMarkers() {
    fetch("/api/location/status")
        .then((response) => response.json())
        .then((data) => {
            markers.forEach((m) => m.setMap(null));
            markers = [];

            const list = document.getElementById("vehicle-list");
            if (list) list.innerHTML = "";

            data.forEach((vehicle) => {
                const statusMapped = mapStatus(vehicle.vehicleStatus);

                if (
                    currentFilter !== "todos" &&
                    statusMapped !== currentFilter &&
                    (currentFilter !== "sin señal" || vehicle.locationStatus?.toLowerCase() !== "sin señal")
                ) {
                    return;
                }

                const marker = new google.maps.Marker({
                    position: { lat: vehicle.lat, lng: vehicle.lng },
                    map,
                    title: vehicle.serviceCode,
                    icon: getIconByStatus(statusMapped, vehicle.locationStatus)
                });

                const content = `
          <b>${vehicle.serviceCode}</b><br>
          <i>Dirección:</i> ${vehicle.address}<br>
          <i>Estado:</i> ${vehicle.vehicleStatus}<br>
          <i>Odom:</i> ${vehicle.odometer}<br>
          <i>Cliente:</i> ${vehicle.customerPoint}<br>
          <i>Último reporte:</i> ${new Date(vehicle.registradoEn).toLocaleString()}<br>
          ${statusMapped === 'movimiento' ?
                    `<i>Velocidad:</i> ${vehicle.speed} km/h<br><i>Dirección:</i> ${vehicle.direction}` :
                    `<i>Tiempo detenido:</i> ${vehicle.samePlaceMinutes} minutos`
                }
        `;

                const infowindow = new google.maps.InfoWindow({ content });

                marker.addListener("click", () => {
                    if (activeInfoWindow) activeInfoWindow.close();
                    infowindow.open(map, marker);
                    map.setCenter(marker.getPosition());
                    activeInfoWindow = infowindow;
                });

                markers.push(marker);

                if (list) {
                    const listItem = document.createElement("li");
                    listItem.innerHTML = `<i class='fas fa-truck'></i> ${vehicle.serviceCode} - ${vehicle.address}`;
                    listItem.addEventListener("click", () => {
                        map.setCenter(marker.getPosition());
                        infowindow.open(map, marker);
                    });
                    list.appendChild(listItem);
                }
            });
        })
        .catch((err) => console.error("❌ Error cargando ubicaciones:", err));
}

function getIconByStatus(status, locationStatus) {
    if (locationStatus?.toLowerCase() === 'sin señal') return 'icons/no-signal.png';
    switch (status) {
        case 'movimiento': return 'icons/moving.png';
        case 'ralenti': return 'icons/idle.png';
        case 'apagado': return 'icons/off.png';
        default: return 'icons/default.png';
    }
}
