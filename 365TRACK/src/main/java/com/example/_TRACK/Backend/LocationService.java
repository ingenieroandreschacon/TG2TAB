package com.example._TRACK.Backend;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;
import org.springframework.transaction.annotation.Transactional;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.util.List;
import java.util.ArrayList;

@Service
public class LocationService {

    @Autowired
    private LocationDataRepository locationDataRepository;

    @Autowired
    private TokenDataRepository tokenDataRepository;

    private final String tokenUrl = "http://securityprovider.satrack.com:8080/auth/realms/satrack-base/protocol/openid-connect/token";
    private final String apiUrl = "https://locationintegrationapi.satrack.com/api/location/";

    private final String clientId = "external-client-transportesalzaybareño01";
    private final String clientSecret = "dea8b58b-c40d-444a-afa6-e7de7a2dfa05";

    // Obtener el token de acceso
    public String getAccessToken() {
        RestTemplate restTemplate = new RestTemplate();

        // Parámetros de la solicitud POST
        String body = "client_id=" + clientId +
                "&client_secret=" + clientSecret +
                "&grant_type=client_credentials";

        // Imprimir el cuerpo de la solicitud antes de enviarlo
        System.out.println("Request Body: " + body);  // Imprime el cuerpo de la solicitud


        // Hacer la solicitud POST para obtener el token
        String tokenResponse = restTemplate.postForObject(tokenUrl, body, String.class);
        System.out.println("Token Response: " + tokenResponse); // Depuración

        // Parsear la respuesta del token
        try {
            ObjectMapper objectMapper = new ObjectMapper();
            JsonNode jsonNode = objectMapper.readTree(tokenResponse);
            String accessToken = jsonNode.get("access_token").asText();
            System.out.println("Access Token: " + accessToken); // Depuración
            return accessToken;
        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
    }

    // Método para obtener los eventos de ubicación y guardarlos en la base de datos
    @Transactional
    public void fetchAndSaveLocationData() {
        // Obtener el token de acceso
        String accessToken = getAccessToken();
        if (accessToken == null) {
            System.out.println("No se pudo obtener el token.");
            return;
        }

        // Guardar el token en la base de datos
        TokenData tokenData = new TokenData();
        tokenData.setAccessToken(accessToken);
        tokenDataRepository.save(tokenData); // Guardar el token en la base de datos

        System.out.println("Token guardado en la base de datos."); // Depuración

        // Construir la consulta GraphQL con las placas
        String placas = "'FNL821', 'FXY475', 'GFQ506'"; // Puedes agregar más placas según sea necesario
        String query = "{ last(serviceCodes: [" + placas + "]) { " +
                "serviceCode, latitude, longitude, address, town, state, district, suburb, direction, " +
                "generationDate, generationDateEpoch, generationDateGMT, generationDateEpochGMT, " +
                "recordDate, recordDateEpoch, unifiedEventCode, description, speed, odometer, temperature, " +
                "ignition, deviceType, vehicleStatus, locationStatus, batteryLevel, customerPoint, " +
                "customerPointDistance, customerPointName, id, samePlaceMinutes } }";

        // Construir la URL con la consulta GraphQL
        UriComponentsBuilder builder = UriComponentsBuilder.fromHttpUrl(apiUrl)
                .queryParam("query", query);

        // Hacer la solicitud POST para obtener los eventos
        RestTemplate restTemplate = new RestTemplate();
        String response = restTemplate.postForObject(builder.toUriString(),
                new org.springframework.http.HttpEntity<>(new org.springframework.http.HttpHeaders()), String.class);

        System.out.println("Response from API: " + response); // Depuración

        // Parsear la respuesta de la API
        try {
            ObjectMapper objectMapper = new ObjectMapper();
            JsonNode jsonNode = objectMapper.readTree(response);
            JsonNode locationDataNode = jsonNode.path("data").path("last");

            // Convertir los datos de la respuesta en objetos LocationData
            List<LocationData> locationDataList = new ArrayList<>();
            for (JsonNode locationNode : locationDataNode) {
                LocationData location = new LocationData();
                location.setServiceCode(locationNode.path("serviceCode").asText());
                location.setLatitude(locationNode.path("latitude").asDouble());
                location.setLongitude(locationNode.path("longitude").asDouble());
                location.setAddress(locationNode.path("address").asText());
                location.setTown(locationNode.path("town").asText());
                location.setState(locationNode.path("state").asText());
                location.setDistrict(locationNode.path("district").asText());
                location.setSuburb(locationNode.path("suburb").asText());
                location.setDirection(locationNode.path("direction").asText());
                location.setGenerationDate(locationNode.path("generationDate").asText());
                location.setGenerationDateEpoch(locationNode.path("generationDateEpoch").asLong());
                location.setRecordDate(locationNode.path("recordDate").asText());
                location.setRecordDateEpoch(locationNode.path("recordDateEpoch").asLong());
                location.setUnifiedEventCode(locationNode.path("unifiedEventCode").asText());
                location.setDescription(locationNode.path("description").asText());
                location.setSpeed(locationNode.path("speed").asInt());
                location.setOdometer(locationNode.path("odometer").asDouble());
                location.setTemperature(locationNode.path("temperature").asText());
                location.setIgnition(locationNode.path("ignition").asInt());
                location.setDeviceType(locationNode.path("deviceType").asText());
                location.setVehicleStatus(locationNode.path("vehicleStatus").asText());
                location.setLocationStatus(locationNode.path("locationStatus").asText());
                location.setBatteryLevel(locationNode.path("batteryLevel").asInt());
                location.setCustomerPoint(locationNode.path("customerPoint").asText());
                location.setCustomerPointDistance(locationNode.path("customerPointDistance").asDouble());
                location.setCustomerPointName(locationNode.path("customerPointName").asText());
                location.setSamePlaceMinutes(locationNode.path("samePlaceMinutes").asDouble());

                locationDataList.add(location); // Añadir a la lista
            }

            // Guardar los eventos en la base de datos
            locationDataRepository.saveAll(locationDataList);

            System.out.println("Se han guardado " + locationDataList.size() + " registros de ubicación.");

        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}
