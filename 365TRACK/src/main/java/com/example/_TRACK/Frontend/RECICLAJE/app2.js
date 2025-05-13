// Variable para guardar la ventana de información activa (solo una ventana abierta a la vez)
var activeInfoWindow = null;


// Datos de los vehículos con sus coordenadas y dirección
var vehicleData = [
        {serviceCode: 'FNL821', lat: 10.0549221038818, lng: -73.9218215942383, address: 'Troncal del Magdalena, Km 8.64 Bosconia - El Copey', status1: 'encendido', sameplace: '8 minutos', plate: 'FNL821', location: 'Bosconia', whatsappLink: 'https://wa.me/573001234567'},
        {serviceCode: 'GUU184', lat: 10.9794254302979, lng: -74.7594909667969, address: 'Vía Bquilla Terminal Company', plate: 'GUU184', location: 'Barranquilla', whatsappLink: 'https://wa.me/573001234567'},
        {serviceCode: 'GUU328', lat: 8.93824481964111, lng: -73.6334686279297, address: 'Km 7.28 El Burro - Pailitas, Troncal del Magdalena', plate: 'GUU328', location: 'Pailitas', whatsappLink: 'https://wa.me/573001234567'},
        {serviceCode: 'GUU329', lat: 7.43614816665649, lng: -73.5434265136719, address: 'Vía a San Alberto, Km 94.46 Lebrija - San Alberto', plate: 'GUU329', location: 'San Alberto', whatsappLink: 'https://wa.me/573001234567'},
        {serviceCode: 'GUU339', lat: 4.73114013671875, lng: -74.1883163452148, address: 'Vía Zona Ind Cofradia', plate: 'GUU339', location: 'Cofradia', whatsappLink: 'https://wa.me/573001234567'},
        {serviceCode: 'GUU340', lat: 4.86858177185059, lng: -74.0224304199219, address: 'Vía Bogotá DC - Tunja, Chía - Cajicá Km 3.14', plate: 'GUU340', location: 'Chía', whatsappLink: 'https://wa.me/573001234567'},
        {serviceCode: 'LCN275', lat: 8.96469974517822, lng: -73.6253814697266, address: 'Cll 8, 12', plate: 'LCN275', location: 'Barranquilla', whatsappLink: 'https://wa.me/573001234567'},
        {serviceCode: 'LCN377', lat: 8.9380989074707, lng: -73.6335754394531, address: 'Km 7.28 El Burro - Pailitas, Troncal del Magdalena', plate: 'LCN377', location: 'Pailitas', whatsappLink: 'https://wa.me/573001234567'},
        {serviceCode: 'LCN378', lat: 7.5706901550293, lng: -73.5683517456055, address: 'Vía a San Alberto, Km 110.38 Lebrija - San Alberto', plate: 'LCN378', location: 'San Alberto', whatsappLink: 'https://wa.me/573001234567'},
        {serviceCode: 'LZN904', lat: 7.79250288009644, lng: -73.4064483642578, address: 'Troncal del Magdalena, Km 25.13 San Martín - San Alberto', plate: 'LZN904', location: 'San Martín', whatsappLink: 'https://wa.me/573001234567'},
        {serviceCode: 'LZN905', lat: 7.45547580718994, lng: -73.5461044311523, address: 'Vía a San Alberto, Km 96.65 Lebrija - San Alberto', plate: 'LZN905', location: 'Lebrija', whatsappLink: 'https://wa.me/573001234567'},
        {serviceCode: 'LZN906', lat: 4.73159217834473, lng: -74.1889419555664, address: 'Vía Zona Ind Cofradia', plate: 'LZN906', location: 'Cofradia', whatsappLink: 'https://wa.me/573001234567'},
        {serviceCode: 'LZN907', lat: 4.73008394241333, lng: -74.1885375976563, address: 'Vía Siberia - Funza, Km 4.66', plate: 'LZN907', location: 'Funza', whatsappLink: 'https://wa.me/573001234567'},
        {serviceCode: 'LZN929', lat: 4.86864709854126, lng: -74.0227890014648, address: 'Vía Bogotá DC - Tunja, Chía - Cajicá Km 3.14', plate: 'LZN929', location: 'Chía', whatsappLink: 'https://wa.me/573001234567'},
        {serviceCode: 'SKN148', lat: 10.7656450271606, lng: -74.0999908447266, address: 'Troncal del Magdalena, Km 22.51 Aracataca - Santa Marta', plate: 'SKN148', location: 'Santa Marta', whatsappLink: 'https://wa.me/573001234567'},
        {serviceCode: 'SOQ762', lat: 8.67052173614502, lng: -73.6548233032227, address: 'Troncal del Magdalena, Km 7.09 Vía La Mata - Pelaya', plate: 'SOQ762', location: 'Pelaya', whatsappLink: 'https://wa.me/573001234567'},
        {serviceCode: 'SOQ763', lat: 4.75676202774048, lng: -74.1524810791016, address: 'Autopista Bogotá - Medellín, Bogota DC - Siberia Km 4.47', plate: 'SOQ763', location: 'Siberia', whatsappLink: 'https://wa.me/573001234567'},
        {serviceCode: 'SOR316', lat: 4.73138189315796, lng: -74.1888198852539, address: 'Vía Zona Ind Cofradia', plate: 'SOR316', location: 'Cofradia', whatsappLink: 'https://wa.me/573001234567'},
        {serviceCode: 'STT011', lat: 5.00903987884521, lng: -74.530158996582, address: 'Vía Bogotá - Medellín, Km 11.66 Villeta - Guaduas', plate: 'STT011', location: 'Villeta', whatsappLink: 'https://wa.me/573001234567'},
        {serviceCode: 'STT019', lat: 4.66578006744385, lng: -74.149040222168, address: 'Vía Urbana Bogotá D.C.', plate: 'STT019', location: 'Bogotá', whatsappLink: 'https://wa.me/573001234567'},
        {serviceCode: 'STT029', lat: 8.8696174621582, lng: -73.6630096435547, address: 'Km 2.92 Floresta - El Burro, Troncal del Magdalena', plate: 'STT029', location: 'Floresta', whatsappLink: 'https://wa.me/573001234567'},
        {serviceCode: 'STT030', lat: 6.3409948348999, lng: -74.4311141967773, address: 'Troncal del Magdalena, Km 19.41 Pto Serviez - Vda Sn Juan', plate: 'STT030', location: 'Pto Serviez', whatsappLink: 'https://wa.me/573001234567'},
        {serviceCode: 'SWL129', lat: 10.9799394607544, lng: -74.7608032226563, address: 'Vía Bquilla Terminal Company', plate: 'SWL129', location: 'Barranquilla', whatsappLink: 'https://wa.me/573001234567'},
        {serviceCode: 'SZK316', lat: 4.73118686676025, lng: -74.1883697509766, address: 'Vía Zona Ind Cofradia', plate: 'SZK316', location: 'Cofradia', whatsappLink: 'https://wa.me/573001234567'},
        {serviceCode: 'SZZ048', lat: 10.9803123474121, lng: -74.7660293579102, address: 'Cra 42, 4', plate: 'SZZ048', location: 'Barranquilla', whatsappLink: 'https://wa.me/573001234567'},
        {serviceCode: 'TEK242', lat: 5.01934909820557, lng: -74.484016418457, address: 'Vía Bogotá - Medellín, Km 0.99 Villeta - Guaduas', plate: 'TEK242', location: 'Villeta', whatsappLink: 'https://wa.me/573001234567'},
        {serviceCode: 'TRN013', lat: 8.70561695098877, lng: -73.6700210571289, address: 'Troncal del Magdalena, Km 1.05 Vía Pelaya - Floresta', plate: 'TRN013', location: 'Pelaya', whatsappLink: 'https://wa.me/573001234567'},
        {serviceCode: 'TRN092', lat: 8.696213722229, lng: -73.6664276123047, address: 'Troncal del Magdalena, Km 16.78 Vía Floresta - Pelaya', plate: 'TRN092', location: 'Floresta', whatsappLink: 'https://wa.me/573001234567'},
        {serviceCode: 'TTX602', lat: 4.94797992706299, lng: -74.3004913330078, address: 'Aut Bogotá - Medellín, Km 20.82 El Rosal - Entrada Sur Sn Fco', plate: 'TTX602', location: 'El Rosal', whatsappLink: 'https://wa.me/573001234567'}


        ];




/**
 * Función para inicializar el mapa de Google y los marcadores.
 */
function initMap() {
    // Crear el mapa centrado en las coordenadas de Colombia
    var map = new google.maps.Map(document.getElementById('map'), {
            center: { lat: 10.5, lng: -74.3 }, // Coordenadas de centro del mapa
    zoom: 7 // Nivel de zoom inicial
    });





    HHHHHHHHHHHHHHHHHHHHHHH






    vehicleData.forEach(function(vehicle) {
        var marker = new google.maps.Marker({
                position: { lat: vehicle.lat, lng: vehicle.lng },
        map: map,
                title: vehicle.serviceCode
            });

        var infowindow = new google.maps.InfoWindow({
                content: `
              <b>${vehicle.serviceCode}</b><br>
              <i>Placa:</i> ${vehicle.plate}<br>
              <i>Ubicación:</i> ${vehicle.location}<br>
              <i>Dirección:</i> ${vehicle.address}<br>
              <a href="${vehicle.whatsappLink}" target="_blank" style="color: green; font-weight: bold;">
                <i class="fab fa-whatsapp"></i> Contactar vía WhatsApp
              </a>
            `
            });

        marker.addListener('click', function() {
            // Cerrar la ventana de información activa antes de abrir la nueva
            if (activeInfoWindow) {
                activeInfoWindow.close();
            }
            infowindow.open(map, marker);
            map.setCenter(marker.getPosition());
            activeInfoWindow = infowindow; // Actualizar la ventana de información activa
        });
    });


    vehicleData.forEach(function(vehicle) {
        var marker = new google.maps.Marker({
                position: { lat: vehicle.lat, lng: vehicle.lng },
        map: map,
                title: vehicle.serviceCode
        });

        var infowindow = new google.maps.InfoWindow({
                content: `
              <b>${vehicle.serviceCode}</b><br>
              <i>Placa:</i> ${vehicle.plate}<br>
              <i>Ubicación:</i> ${vehicle.location}<br>
              <i>Dirección:</i> ${vehicle.address}<br>
              <a href="${vehicle.whatsappLink}" target="_blank" style="color: green; font-weight: bold;">
                <i class="fab fa-whatsapp"></i> Contactar vía WhatsApp
              </a>
            `
        });

        var activeInfoWindow = null; // Variable para guardar la ventana de información activa








        marker.addListener('click', function() {
            // Cerrar la ventana de información activa antes de abrir la nueva
            if (activeInfoWindow) {
                activeInfoWindow.close();
            }
            infowindow.open(map, marker);
            map.setCenter(marker.getPosition());
            activeInfoWindow = infowindow; // Actualizar la ventana de información activa
        });
    });
}


// Variables del mapa y el marcador activo
var map;
var markers = [];

function initMap() {
    // Crear el mapa centrado en las coordenadas de Colombia
    map = new google.maps.Map(document.getElementById('map'), {
            center: {lat: 10.5, lng: -74.3},
    zoom: 7
    });

    // Iterar sobre los datos de los vehículos para agregar los marcadores
    vehicleData.forEach(function(vehicle, index) {
        // Crear un marcador para cada vehículo
        var marker = new google.maps.Marker({
                position: {lat: vehicle.lat, lng: vehicle.lng},
        map: map,
                title: vehicle.serviceCode
        });

        // Al hacer clic en el marcador, centrar el mapa y abrir la ventana de información
        var infowindow = new google.maps.InfoWindow({


                content: `
                <b>${vehicle.serviceCode}</b><br>
                <i>Placa:</i> ${vehicle.plate}<br>
                <i>Ubicación:</i> ${vehicle.location}<br>
                <i>Dirección:</i> ${vehicle.address}<br>
                <a href="${vehicle.whatsappLink}" target="_blank" style="color: green; font-weight: bold;">Contactar vía WhatsApp</a>
            `





        // content: "<b>" + vehicle.serviceCode + "</b><br>" + vehicle.address
        });

        marker.addListener('click', function() {
            infowindow.open(map, marker);
            map.setCenter(marker.getPosition());
        });

        // Guardar el marcador para referenciarlo más tarde
        markers.push(marker);

        // Crear un elemento en la lista lateral para cada vehículo
        var vehicleList = document.getElementById('vehicle-list');
        var listItem = document.createElement('li');
        listItem.innerHTML = `<i class="fas fa-truck"></i> ${vehicle.serviceCode} - ${vehicle.address}`;
        listItem.addEventListener('click', function() {
            map.setCenter(marker.getPosition());
            infowindow.open(map, marker);
        });
        vehicleList.appendChild(listItem);
    });






    // Añadir un evento de clic en el marcador para abrir la ventana de información
    marker.addListener('click', function() {
        // Cerrar la ventana de información activa (si existe) antes de abrir una nueva
        if (activeInfoWindow) {
            activeInfoWindow.close();
        }
        // Abrir la ventana de información para el marcador seleccionado
        infowindow.open(map, marker);
        // Centrar el mapa en el marcador seleccionado
        map.setCenter(marker.getPosition());
        // Actualizar la ventana activa para referencia futura
        activeInfoWindow = infowindow;
    });




}
