package com.example._TRACK.Backend;

import com.example._TRACK.Backend.LocationData;
import com.example._TRACK.Backend.LocationDataRepository;
import com.example._TRACK.Backend.TokenData;
import com.example._TRACK.Backend.TokenDataRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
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

    @Autowired
    private TokenService tokenService; // Uso del TokenService para obtener tokens

    private final String apiUrl = "https://locationintegrationapi.satrack.com/api/location/";



    // 🔄 Ejecutar cada minuto (60,000 ms)
    @Scheduled(fixedRate = 60000)
    public void scheduleFetchLocationData() {
        System.out.println("⏱️ Ejecutando fetch de ubicación cada minuto...");
        fetchAndSaveLocationData();
    }

    // 🔁 Ejecutar cada 2 horas (2 * 60 * 60 * 1000 ms = 7,200,000 ms)
    @Scheduled(fixedRate = 7200000)
    public void scheduleTokenRenewal() {
        System.out.println("🔐 Renovando token cada 2 horas...");
        String accessToken = tokenService.getAccessToken();
        if (accessToken != null) {
            TokenData tokenData = new TokenData();
            tokenData.setAccessToken(accessToken);
            tokenDataRepository.save(tokenData);
            System.out.println("✅ Token renovado y guardado.");
        } else {
            System.out.println("❌ Error al renovar token.");
        }
    }
















    @Transactional
    public void fetchAndSaveLocationData() {
        String accessToken = tokenService.getAccessToken();
        if (accessToken == null) {
            System.out.println("No se pudo obtener el token.");
            return;
        }

        TokenData tokenData = new TokenData();
        tokenData.setAccessToken(accessToken);
        tokenDataRepository.save(tokenData);

        String placas = "'FNL821', 'FXY475', 'GFQ506'";
        String query = "{ last(serviceCodes: [" + placas + "]) { " +
                "serviceCode, latitude, longitude, address, town, state, district, suburb, direction, " +
                "generationDate, generationDateEpoch, recordDate, recordDateEpoch, unifiedEventCode, description, speed, odometer, temperature, ignition, deviceType, vehicleStatus, locationStatus, batteryLevel, customerPoint, customerPointDistance, customerPointName, id, samePlaceMinutes } }";

        UriComponentsBuilder builder = UriComponentsBuilder.fromUriString(apiUrl)
                .queryParam("query", query);


        RestTemplate restTemplate = new RestTemplate();
        String response = restTemplate.postForObject(builder.toUriString(),
                new org.springframework.http.HttpEntity<>(new org.springframework.http.HttpHeaders()), String.class);

        try {
            ObjectMapper objectMapper = new ObjectMapper();
            JsonNode jsonNode = objectMapper.readTree(response).path("data").path("last");

            List<LocationData> locationDataList = new ArrayList<>();
            for (JsonNode node : jsonNode) {
                LocationData location = new LocationData();
                location.setServiceCode(node.path("serviceCode").asText());
                location.setLatitude(node.path("latitude").asDouble());
                location.setLongitude(node.path("longitude").asDouble());
                location.setAddress(node.path("address").asText());
                location.setTown(node.path("town").asText());
                // Completa con el resto de campos...
                locationDataList.add(location);
            }
            locationDataRepository.saveAll(locationDataList);
            System.out.println("Guardados " + locationDataList.size() + " registros.");

        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    public String getAccessToken() {
        return tokenService.getAccessToken();
    }
}
