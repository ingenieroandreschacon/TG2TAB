let map;
let markers = [];
let activeInfoWindow = null;

// Inicializa el mapa y llama a la función para cargar vehículos
function initMap() {
    map = new google.maps.Map(document.getElementById("map"), {
        center: { lat: 10.5, lng: -74.3 },
        zoom: 6,
    });

    loadVehicleData();

    // Recarga cada minuto
    setInterval(loadVehicleData, 60000);
}
function loadVehicleData() {
    fetch("http://localhost:8080/api/location/status")
        .then((res) => res.json())
        .then((vehicles) => {
            // Obtener filtros
            const stateFilter = document.getElementById("state-filter").value;
            const plateFilter = document.getElementById("plate-filter").value.toLowerCase();

            // Aplicar filtros combinados
            const filteredVehicles = vehicles.filter((v) => {
                const matchesState =
                    stateFilter === "all" ||
                    (stateFilter === "Movimiento" && v.vehicleStatus === "Movimiento") ||
                    (stateFilter === "Ralentí" && v.ignition === 1 && v.vehicleStatus !== "Movimiento") ||
                    (stateFilter === "Apagado" && v.ignition === 0) ||
                    (stateFilter === "Sin señal" && v.locationStatus !== "Report");

                const matchesPlate = v.serviceCode.toLowerCase().includes(plateFilter);
                return matchesState && matchesPlate;
            });

            // Actualizar contador
            document.getElementById("vehicle-count").textContent =
                `Mostrando ${filteredVehicles.length} vehículo${filteredVehicles.length !== 1 ? 's' : ''}`;

            // Mostrar resultados
            clearMarkers();
            renderVehicleList(filteredVehicles);
            filteredVehicles.forEach((vehicle) => {
                addVehicleMarker(vehicle);
            });

            clusterMarkers(map, markers);
        })
        .catch((err) => {
            console.error("❌ Error al cargar datos del API", err);
        });
}



// Elimina todos los marcadores anteriores del mapa
function clearMarkers() {
    markers.forEach((m) => m.setMap(null));
    markers = [];
}

// Muestra las placas en la barra lateral
function renderVehicleList(vehicles) {
    const list = document.getElementById("vehicle-list");
    list.innerHTML = ""; // Limpia contenido anterior

    vehicles.forEach((v, index) => {
        const item = document.createElement("li");
        item.className = "vehicle-item";
        item.innerHTML = `
      <strong>${v.serviceCode}</strong><br>
      <small>${v.address}</small><br>
      <small><b>${v.state}</b></small>
    `;

        item.addEventListener("click", () => {
            const marker = markers[index];
            if (marker) {
                map.setCenter(marker.getPosition());
                google.maps.event.trigger(marker, "click");
            }
        });

        list.appendChild(item);
    });
}

// Crea un marcador por cada vehículo
function addVehicleMarker(v) {
    const icon = {
        url: getVehicleIcon(v),
        scaledSize: new google.maps.Size(35, 35),
    };

    const marker = new google.maps.Marker({
        position: { lat: v.lat, lng: v.lng },
        map,
        icon,
        title: v.serviceCode,

        label: {
            text: v.serviceCode,
            className: "marker-label" // aplicamos estilo personalizado
        }
    });

    const infowindow = new google.maps.InfoWindow({
        content: `
      <strong>${v.serviceCode}</strong><br>
      ${v.address}<br>
      Estado: ${v.vehicleStatus}<br>
      Velocidad: ${v.speed} km/h<br>
      Dirección: ${v.direction}<br>
      Odómetro: ${v.odometer} km<br>
      ${v.ignition ? "🟢 Encendido" : "🔴 Apagado"}
    `,
    });

    marker.addListener("click", () => {
        if (activeInfoWindow) activeInfoWindow.close();
        infowindow.open(map, marker);
        activeInfoWindow = infowindow;
    });

    markers.push(marker);
}

// Devuelve la URL del ícono según el estado
function getVehicleIcon(v) {
    if (v.locationStatus !== "Report") return "icons/no-signal.png";
    if (v.vehicleStatus === "Movimiento") return "icons/moving.png";
    if (v.ignition === 1) return "icons/idle.png";
    return "icons/off.png";
}


let markerCluster;

function clusterMarkers(map, markers) {
    if (markerCluster) {
        markerCluster.clearMarkers();
    }

    markerCluster = new MarkerClusterer(map, markers, {
        styles: [
            {
                url: "icons/blue-cluster.png",  // Ruta de tu ícono circular azul
                height: 60,
                width: 60,
                textColor: "white",
                textSize: 16,
                anchorText: [0, 0]
            }
        ],
        maxZoom: 15
    });
}

document.getElementById("state-filter").addEventListener("change", loadVehicleData);

document.getElementById("plate-filter").addEventListener("input", () => {
    clearTimeout(window.plateTimeout);
    window.plateTimeout = setTimeout(loadVehicleData, 300); // retraso para evitar que recargue en cada tecla
});



window.initMap = initMap;
































// ========== RESPONSIVE HANDLING ==========
// Añade esto al final de tu /JS/app.js

function handleMobileLayout() {
    const isMobile = window.innerWidth <= 768;
    const mapElement = document.getElementById('map');

    if (isMobile) {
        // Asegurar que el mapa ocupe espacio adecuado
        if (mapElement) {
            mapElement.style.height = '60vh';
        }

        // Opcional: Ajustar el mapa cuando cambia la orientación
        setTimeout(() => {
            if (typeof map !== 'undefined') {
                google.maps.event.trigger(map, 'resize');
                // Centrar el mapa nuevamente
                if (map && lastCenter) {
                    map.setCenter(lastCenter);
                }
            }
        }, 300);
    }
}

// Ejecutar al cargar y al redimensionar
window.addEventListener('load', function() {
    handleMobileLayout();
    // Inicializar mapa aquí si es necesario
});

window.addEventListener('resize', function() {
    handleMobileLayout();
});

// Guardar última posición del mapa para re-centrar
let lastCenter;
if (typeof map !== 'undefined') {
    map.addListener('center_changed', () => {
        lastCenter = map.getCenter();
    });
}






