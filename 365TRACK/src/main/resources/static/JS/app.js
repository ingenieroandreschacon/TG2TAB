import { MarkerClusterer } from "https://cdn.jsdelivr.net/npm/@googlemaps/markerclusterer@2.0.15/+esm";

let map;
let markers = [];
let activeInfoWindow = null;
let markerCluster;

const baseUrl =
    location.hostname === "localhost" || location.hostname === "127.0.0.1"
        ? "http://localhost:8080"
        : "";



// Función principal para inicializar el mapa
export function initMap() {
    map = new google.maps.Map(document.getElementById("map"), {
        center: { lat: 5, lng: -74 }, // Centro de Colombia
        zoom: 6,
        gestureHandling: 'greedy', // permite hacer zoom sin Ctrl
    });

    // Cargar los vehículos desde localStorage para carga rápida
    loadVehicleDataFromStorage();

    // Realizar una petición al backend después de 3 segundos para actualizar los datos
    setTimeout(() => {
        loadVehicleData(); // Recarga después de 3 segundos
        setInterval(loadVehicleData, 60000); // Luego actualiza cada 60 segundos
    }, 3000); // Recarga inicial después de 3 segundos
}

// Cargar los vehículos desde el localStorage si existen
function loadVehicleDataFromStorage() {
    const data = JSON.parse(localStorage.getItem('vehicleData'));

    if (data) {
        console.log("Cargando datos desde el localStorage...");
        document.getElementById("vehicle-count").textContent =
            `Mostrando ${data.length} vehículo${data.length !== 1 ? 's' : ''}`;

        clearMarkers();
        renderVehicleList(data);
        data.forEach(addVehicleMarker);
        clusterMarkers(map, markers); // Agrupa con MarkerClusterer
    }
}

// Cargar los datos del backend y actualizarlos en el localStorage
function loadVehicleData() {
    const token = localStorage.getItem("token");

    fetch(`${baseUrl}/api/location/status`, {
        headers: {
            "Authorization": "Bearer " + token
        }
    })
        .then(res => {
            if (!res.ok) {
                throw new Error("Token inválido o acceso no autorizado");
            }
            return res.json();
        })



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

            // Guardar los nuevos datos en localStorage
            localStorage.setItem('vehicleData', JSON.stringify(filteredVehicles));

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





// Muestra la lista de vehículos a la izquierda (sidebar) con íconos y etiquetas
function renderVehicleList(vehicles) {
    const list = document.getElementById("vehicle-list");
    list.innerHTML = ""; // Limpiar la lista anterior

    vehicles.forEach((v, index) => {
        const item = document.createElement("li");
        item.className = "vehicle-item";

        // Determina el ícono y el color según el estado del vehículo
        let statusIcon = "";
        let iconColor = ""; // Color para el círculo

        if (v.vehicleStatus === "Movimiento") {
            // Ícono de flecha con efecto de pulsación (pulso) y círculo verde
            statusIcon = '<i class="fas fa-arrow-right" style="color: white; background-color: green; border-radius: 50%; padding: 3px; font-size: 12px; animation: pulse 1.5s infinite;"></i>';
            iconColor = "green"; // Círculo verde

    } else if (v.ignition === 0) {
            statusIcon = '<i class="fas fa-power-off" style="color: white; font-size: 14px;"></i>';
            iconColor = "red"; // Círculo rojo
        } else if (v.ignition === 1 && v.vehicleStatus !== "Movimiento") {
            statusIcon = '<i class="fas fa-pause" style="color: white; font-size: 14px;"></i>';
            iconColor = "orange"; // Círculo naranja
        } else {
            statusIcon = '<i class="fas fa-exclamation-circle" style="color: white; font-size: 14px;"></i>';
            iconColor = "gray"; // Círculo gris
        }

        // Crear un contenedor circular para el ícono
        const statusCircle = `<div style="width: 20px; height: 20px; border-radius: 50%; background-color: ${iconColor}; display: inline-flex; justify-content: center; align-items: center; margin-right: 8px;">
                                ${statusIcon}
                              </div>`;

        item.innerHTML = `
              

            <strong>${v.serviceCode}</strong>                     ${statusCircle}<br>            
            <small><b>Ubicacion:</b> ${v.address}</small><br> <!-- Dirección -->            
            <small><b>Velocidad:</b> ${v.speed} km/h</small><br>
            <small><b>Dirección:</b> ${v.direction}</small><br>            
            <small><b>Tiempo detenido: ${formatearTiempo(v.samePlaceMinutes || 0)}<br>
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

    // Determina el ícono y el texto según el estado del vehículo
    let statusIcon = "";
    let statusText = "";

    if (v.vehicleStatus === "Movimiento") {
        statusIcon = '<i class="fas fa-arrow-right" style="color: green;"></i>'; // Movimiento
        statusText = "En Movimiento";
    } else if (v.ignition === 0) {
        statusIcon = '<i class="fas fa-power-off" style="color: red;"></i>'; // Apagado
        statusText = "Apagado";
    } else if (v.ignition === 1 && v.vehicleStatus !== "Movimiento") {
        statusIcon = '<i class="fas fa-pause" style="color: orange;"></i>'; // Ralentí
        statusText = "Ralentí";
    } else {
        statusIcon = '<i class="fas fa-exclamation-circle" style="color: gray;"></i>'; // Sin señal
        statusText = "Sin Señal";
    }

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
            <small><b>Placa:</b> ${v.serviceCode}</small><br> <!-- Placa -->
            <small><b>Estado:</b> ${statusIcon} ${statusText}</small><br> <!-- Estado      -->
            <small><b>Ubicacion:</b> ${v.address}</small><br> <!-- Dirección -->       
       
            <small><b>Velocidad:</b> ${v.speed} km/h</small><br>
            <small><b>Dirección:</b> ${v.direction}</small><br>
           <small><b>Odómetro:</b> ${Math.floor(v.odometer)} km</small><br> <!-- Redondeo sin decimales -->
            <small><b>Tiempo detenido: ${formatearTiempo(v.samePlaceMinutes || 0)}<br>
        `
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
    if (v.locationStatus !== "Report") return "ICONS/no-signal.png";
    if (v.vehicleStatus === "Movimiento") return "ICONS/moving.png";
    if (v.ignition === 1) return "ICONS/idle.png";
    return "ICONS/off.png";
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
                        url: "ICONS/blue-cluster.png",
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


fetch("http://localhost:8080/api/location/status", {
    headers: { "Authorization": "Bearer " + token }
})
    .then(res => {
        if (!res.ok) {
            throw new Error("Token inválido o expirado");
        }
    })
    .catch(() => {
        localStorage.removeItem("token");
        window.location.href = "login.html";
    });
