package com.example._TRACK.Backend.business.service;

import com.example._TRACK.Backend.domain.entity.LocationData;
import com.example._TRACK.Backend.domain.entity.TokenData;
import com.example._TRACK.Backend.persistence.repository.LocationDataRepository;
import com.example._TRACK.Backend.persistence.repository.TokenDataRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Service
public class LocationService {

    @Autowired
    private LocationDataRepository locationDataRepository;

    @Autowired
    private TokenDataRepository tokenDataRepository;

    @Autowired
    private TokenService tokenService;

    private final String apiUrl = "https://locationintegrationapi.satrack.com/api/location/";








    public List<LocationData> getLocationDataByServiceCodeAndDateRange(String serviceCode, Instant start, Instant end) {
        return locationDataRepository.findByServiceCodeAndRegistradoEnBetween(serviceCode, start, end);
    }







    private final List<String> placas = List.of(
            "FNL821", "FXY475", "GFQ506", "GFQ509", "GKV413", "GKV443", "GKV426",
            "GUU184", "GUU328", "GUU329", "GUU339", "GUU340", "GVV033", "GVV038",
            "GVV042", "LCN275", "LCN377", "LCN378", "LZN904", "LZN905", "LZN906",
            "LZN907", "LZN929", "SKN148", "SOQ762", "SOQ763", "SOR316", "STT011",
            "STT019", "STT029", "STT030", "SWL129", "SZK316", "SZZ048", "TEK242",
            "TRN013", "TRN092", "TTX602", "WNM598"
    );

    @Scheduled(fixedRate = 60000)
    public void scheduleFetchLocationData() {
        System.out.println("\u23F1\uFE0F Ejecutando fetch de ubicación cada minuto...");
        fetchAndSaveLocationData();
    }

    @Scheduled(fixedRate = 7200000)
    public void scheduleTokenRenewal() {
        System.out.println("\uD83D\uDD10 Verificando necesidad de renovación de token...");
        renovarTokenSiEsNecesario();
    }

    private void renovarTokenSiEsNecesario() {
        List<TokenData> tokens = tokenDataRepository.findAll();
        if (!tokens.isEmpty()) {
            TokenData ultimo = tokens.get(tokens.size() - 1);
            Instant expiracion = ultimo.getRegistradoEn().plusSeconds(ultimo.getExpiresIn());

            if (Instant.now().isBefore(expiracion.minusSeconds(60))) {
                System.out.println("\u23F3 Token actual aún válido, no se renueva.");
                return;
            }
        }

        String nuevoToken = tokenService.getAccessToken();
        if (nuevoToken != null) {
            TokenData token = new TokenData();
            token.setAccessToken(nuevoToken);
            token.setExpiresIn(7200);
            token.setRegistradoEn(Instant.now());
            tokenDataRepository.save(token);
            System.out.println("\uD83D\uDD01 Token renovado y guardado.");
        } else {
            System.out.println("\u274C Error al renovar token.");
        }
    }

    public String getAccessToken() {
        List<TokenData> tokens = tokenDataRepository.findAll();
        if (!tokens.isEmpty()) {
            TokenData ultimo = tokens.get(tokens.size() - 1);
            Instant expiracion = ultimo.getRegistradoEn().plusSeconds(ultimo.getExpiresIn());
            if (Instant.now().isBefore(expiracion)) {
                return ultimo.getAccessToken();
            }
        }
        return null;
    }

    @Transactional
    public void fetchAndSaveLocationData() {
        TokenData tokenValido = null;

        List<TokenData> tokens = tokenDataRepository.findAll();
        if (!tokens.isEmpty()) {
            TokenData ultimo = tokens.get(tokens.size() - 1);
            Instant expiracion = ultimo.getRegistradoEn().plusSeconds(ultimo.getExpiresIn());

            if (Instant.now().isBefore(expiracion.minusSeconds(60))) {
                tokenValido = ultimo;
                System.out.println("✅ Token válido recuperado.");
            } else {
                System.out.println("⚠️ Token expirado. Se intentará obtener uno nuevo.");
            }
        }

        if (tokenValido == null) {
            String nuevoAccessToken = tokenService.getAccessToken();
            if (nuevoAccessToken == null) {
                System.out.println("❌ No se pudo obtener un nuevo token.");
                return;
            }

            tokenValido = new TokenData();
            tokenValido.setAccessToken(nuevoAccessToken);
            tokenValido.setExpiresIn(7200);
            tokenValido.setRegistradoEn(Instant.now());
            tokenDataRepository.save(tokenValido);
            System.out.println("✅ Nuevo token guardado.");
        }

        String placasStr = placas.stream().map(p -> "\"" + p + "\"").reduce((a, b) -> a + "," + b).orElse("");
        String query = "{ last(serviceCodes: [" + placasStr + "]) { " +
                "serviceCode, latitude, longitude, address, town, state, district, suburb, direction, " +
                "generationDate, generationDateEpoch, generationDateGMT, generationDateEpochGMT, " +
                "recordDate, recordDateEpoch, unifiedEventCode, description, speed, odometer, temperature, " +
                "ignition, deviceType, vehicleStatus, locationStatus, batteryLevel, customerPoint, " +
                "customerPointDistance, customerPointName, id, samePlaceMinutes } }";

        String graphqlBody = "{ \"query\": \"" + query.replace("\"", "\\\"") + "\" }";

        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(tokenValido.getAccessToken());
        headers.setContentType(MediaType.APPLICATION_JSON);

        HttpEntity<String> request = new HttpEntity<>(graphqlBody, headers);

        try {
            RestTemplate restTemplate = new RestTemplate();
            String response = restTemplate.postForObject(apiUrl, request, String.class);

            ObjectMapper mapper = new ObjectMapper();
            JsonNode json = mapper.readTree(response).path("data").path("last");

            List<LocationData> dataList = new ArrayList<>();
            for (JsonNode node : json) {
                LocationData data = new LocationData();
                data.setServiceCode(node.path("serviceCode").asText());
                data.setLatitude(node.path("latitude").asDouble());
                data.setLongitude(node.path("longitude").asDouble());
                data.setAddress(node.path("address").asText());
                data.setTown(node.path("town").asText());
                data.setState(node.path("state").asText());
                data.setDistrict(node.path("district").asText());
                data.setSuburb(node.path("suburb").asText());
                data.setDirection(node.path("direction").asText());
                data.setGenerationDate(node.path("generationDate").asText());
                data.setGenerationDateEpoch(node.path("generationDateEpoch").asLong());
                data.setGenerationDateGMT(node.path("generationDateGMT").asText());
                data.setGenerationDateEpochGMT(node.path("generationDateEpochGMT").asLong());
                data.setRecordDate(node.path("recordDate").asText());
                data.setRecordDateEpoch(node.path("recordDateEpoch").asLong());
                data.setUnifiedEventCode(node.path("unifiedEventCode").asText());
                data.setDescription(node.path("description").asText());
                data.setSpeed(node.path("speed").asInt());
                data.setOdometer(node.path("odometer").asDouble());
                data.setTemperature(node.path("temperature").asText());
                data.setIgnition(node.path("ignition").asInt());
                data.setDeviceType(node.path("deviceType").asText());
                data.setVehicleStatus(node.path("vehicleStatus").asText());
                data.setLocationStatus(node.path("locationStatus").asText());
                data.setBatteryLevel(node.path("batteryLevel").asInt());
                data.setCustomerPoint(node.path("customerPoint").asText());
                data.setCustomerPointDistance(node.path("customerPointDistance").asDouble());
                data.setCustomerPointName(node.path("customerPointName").asText());
                data.setSamePlaceMinutes(node.path("samePlaceMinutes").asDouble());
                data.setRegistradoEn(Instant.now());

                dataList.add(data);
            }

            locationDataRepository.saveAll(dataList);
            System.out.println("✅ Se guardaron " + dataList.size() + " registros de ubicación.");

        } catch (Exception e) {
            System.err.println("❌ Error al procesar datos: " + e.getMessage());
        }
    }

    public List<String> obtenerPlacasUnicas() {
        return locationDataRepository.findDistinctServiceCodes();
    }


    public List<LocationData> getLocationDataByDateRange(Instant start, Instant end) {
        return locationDataRepository.findByRegistradoEnBetween(start, end);
    }








}
