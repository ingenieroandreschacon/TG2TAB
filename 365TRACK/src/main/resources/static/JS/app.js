import { MarkerClusterer } from "https://cdn.jsdelivr.net/npm/@googlemaps/markerclusterer@2.0.15/+esm";

let map;
let markers = [];
let activeInfoWindow = null;
let markerCluster;

// Base URL del backend, se adapta según si estás en localhost o en producción
const baseUrl = location.hostname === "localhost" || location.hostname === "127.0.0.1"
    ? "http://localhost:8080"
    : "http://186.147.35.72:8080";

// Función principal para inicializar el mapa
export function initMap() {
    map = new google.maps.Map(document.getElementById("map"), {
        center: { lat: 5, lng: -74 }, // Centro de Colombia
        zoom: 6,
        gestureHandling: 'greedy', // permite hacer zoom sin Ctrl
    });

    loadVehicleData();
    setInterval(loadVehicleData, 60000); // Recarga cada 60s
}

// Cargar datos desde el backend y renderizarlos en el mapa y la lista
function loadVehicleData() {
    fetch(`${baseUrl}/api/location/status`)
        .then(res => res.json())
        .then(vehicles => {
            const stateFilter = document.getElementById("state-filter").value;
            const plateFilter = document.getElementById("plate-filter").value.toLowerCase();

            // Filtrado por estado y por texto de placa
            const filteredVehicles = vehicles.filter(v => {
                const matchesState =
                    stateFilter === "all" ||
                    (stateFilter === "Movimiento" && v.vehicleStatus === "Movimiento") ||
                    (stateFilter === "Ralentí" && v.ignition === 1 && v.vehicleStatus !== "Movimiento") ||
                    (stateFilter === "Apagado" && v.ignition === 0) ||
                    (stateFilter === "Sin señal" && v.locationStatus !== "Report");

                const matchesPlate = v.serviceCode.toLowerCase().includes(plateFilter);
                return matchesState && matchesPlate;
            });

            document.getElementById("vehicle-count").textContent =
                `Mostrando ${filteredVehicles.length} vehículo${filteredVehicles.length !== 1 ? 's' : ''}`;

            clearMarkers();
            renderVehicleList(filteredVehicles);
            filteredVehicles.forEach(addVehicleMarker);
            clusterMarkers(map, markers); // Agrupa con MarkerClusterer
        })
        .catch(err => console.error("❌ Error al cargar datos del API", err));
}

// Elimina todos los marcadores del mapa
function clearMarkers() {
    markers.forEach(m => m.setMap(null));
    markers = [];
}

// Muestra la lista de vehículos a la izquierda
function renderVehicleList(vehicles) {
    const list = document.getElementById("vehicle-list");
    list.innerHTML = "";

    vehicles.forEach((v, index) => {
        const item = document.createElement("li");
        item.className = "vehicle-item";
        item.innerHTML = `
      <strong>${v.serviceCode}</strong><br>
      <small>${v.address}</small><br>
      <small><b>${v.state}</b></small>
    `;

        // Hace zoom y abre InfoWindow al hacer click
        item.addEventListener("click", () => {
            const marker = markers[index];
            if (marker) {
                map.setZoom(18);
                map.setCenter(marker.getPosition());
                google.maps.event.trigger(marker, "click");
            }

            // Colapsar sidebar en móviles
            if (window.innerWidth <= 768) {
                document.querySelector(".sidebar").classList.add("collapsed");
            }
        });

        list.appendChild(item);
    });
}

// Crea un marcador individual por vehículo
function addVehicleMarker(v) {
    const icon = {
        url: getVehicleIcon(v),
        scaledSize: new google.maps.Size(24, 24), // Tamaño del ícono personalizado
    };

    const marker = new google.maps.Marker({
        position: { lat: v.lat, lng: v.lng },
        map,
        icon,
        title: v.serviceCode,
        label: {
            text: v.serviceCode,
            className: "marker-label"
        }
    });

    // Ventana de información del vehículo
    const infowindow = new google.maps.InfoWindow({
        content: `
      <strong>${v.serviceCode}</strong><br>
      ${v.address}<br>
      Estado: ${v.vehicleStatus}<br>
      Velocidad: ${v.speed} km/h<br>
      Dirección: ${v.direction}<br>
      Odómetro: ${v.odometer} km<br>
      ${v.ignition ? "🟢 Encendido" : "🔴 Apagado"}`
    });

    marker.addListener("click", () => {
        if (activeInfoWindow) activeInfoWindow.close();
        infowindow.open(map, marker);
        activeInfoWindow = infowindow;
    });

    markers.push(marker);
}

// Determina el ícono según estado del vehículo
function getVehicleIcon(v) {
    if (v.locationStatus !== "Report") return "icons/no-signal.png";
    if (v.vehicleStatus === "Movimiento") return "icons/moving.png";
    if (v.ignition === 1) return "icons/idle.png";
    return "icons/off.png";
}

// Agrupa los marcadores usando MarkerClusterer
function clusterMarkers(map, markers) {
    if (markerCluster) markerCluster.setMap(null);

    markerCluster = new MarkerClusterer({
        map,
        markers,
        renderer: {
            render({ count, position }) {
                return new google.maps.Marker({
                    position,
                    icon: {
                        url: "icons/blue-cluster.png",
                        scaledSize: new google.maps.Size(24, 24),
                    },
                    label: {
                        text: String(count),
                        color: "white",
                        fontSize: "16px",
                    }
                });
            }
        }
    });
}

// Filtro por estado del vehículo
document.getElementById("state-filter").addEventListener("change", loadVehicleData);

// Filtro por placa
const input = document.getElementById("plate-filter");
const errorMsg = document.getElementById("plate-error");

input.addEventListener("input", () => {
    const value = input.value.toUpperCase();
    input.value = value;

    const letras = value.replace(/[^A-Z]/g, '');
    const numeros = value.replace(/[^0-9]/g, '');

    const empiezaConNumero = /^[0-9]/.test(value) && /[A-Z]/.test(value);
    const letraDespuesNumero = /[0-9][A-Z]/.test(value);

    const longitudValida = value.length <= 6;
    const letrasValidas = letras.length <= 3;
    const numerosValidos = numeros.length <= 3;

    const esSoloLetras = /^[A-Z]{1,3}$/.test(value);
    const esSoloNumeros = /^[0-9]{1,3}$/.test(value);
    const esLetrasSeguidasDeNumeros = /^[A-Z]{1,3}[0-9]{1,3}$/.test(value);

    const esValido =
        longitudValida &&
        letrasValidas &&
        numerosValidos &&
        (esSoloLetras || esSoloNumeros || esLetrasSeguidasDeNumeros) &&
        !empiezaConNumero &&
        !letraDespuesNumero;

    if (esValido || value === "") {
        input.style.border = "";
        errorMsg.style.display = "none";
    } else {
        input.style.border = "2px solid red";
        errorMsg.style.display = "block";
    }

    if (esValido && value.length > 0) {
        clearTimeout(window.plateTimeout);
        window.plateTimeout = setTimeout(loadVehicleData, 300);
    }
});

// Layout adaptativo para móviles
function handleMobileLayout() {
    const isMobile = window.innerWidth <= 768;
    const mapElement = document.getElementById('map');

    if (isMobile && mapElement) {
        mapElement.style.height = '60vh';
        setTimeout(() => {
            google.maps.event.trigger(map, 'resize');
            if (map && lastCenter) map.setCenter(lastCenter);
        }, 300);
    }
}

window.addEventListener('load', handleMobileLayout);
window.addEventListener('resize', handleMobileLayout);

let lastCenter;

if (typeof map !== 'undefined') {
    map.addListener('center_changed', () => {
        lastCenter = map.getCenter();
    });
}

// Botón hamburguesa para colapsar el panel lateral
const sidebar = document.querySelector('.sidebar');
const toggleBtn = document.getElementById('sidebar-toggle');

toggleBtn.addEventListener('click', () => {
    sidebar.classList.toggle('collapsed');
    toggleBtn.textContent = sidebar.classList.contains('collapsed') ? '☰' : '➡';

    setTimeout(() => {
        if (typeof google !== 'undefined' && map) {
            google.maps.event.trigger(map, 'resize');
        }
    }, 300);
});

