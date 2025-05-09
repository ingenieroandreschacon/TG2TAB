package com.example._TRACK.Backend;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpEntity;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
@Service  // Asegúrate de que esta clase esté anotada con @Service
public class TokenService {

    // URL para obtener el token
    private final String tokenUrl = "http://securityprovider.satrack.com:8080/auth/realms/satrack-base/protocol/openid-connect/token";

    // Credenciales proporcionadas
    private final String clientId = "external-client-transportesalzaybareño01";
    private final String clientSecret = "dea8b58b-c40d-444a-afa6-e7de7a2dfa05";

    // Método para obtener el token de acceso
    public String getAccessToken() {
        // Crear el cuerpo de la solicitud en formato x-www-form-urlencoded
        String body = "client_id=" + clientId +
                "&client_secret=" + clientSecret +
                "&grant_type=client_credentials";

        // Configurar las cabeceras de la solicitud
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED); // Establecer el tipo de contenido como x-www-form-urlencoded

        // Crear la entidad con los parámetros y cabeceras
        HttpEntity<String> entity = new HttpEntity<>(body, headers);

        // Crear RestTemplate para enviar la solicitud
        RestTemplate restTemplate = new RestTemplate();

        try {
            // Realizar la solicitud POST para obtener el token
            ResponseEntity<String> response = restTemplate.exchange(tokenUrl, HttpMethod.POST, entity, String.class);

            // Obtener el cuerpo de la respuesta
            String tokenResponse = response.getBody();
            System.out.println("Token Response: " + tokenResponse); // Depuración para ver la respuesta completa

            // Parsear la respuesta JSON para obtener el token
            ObjectMapper objectMapper = new ObjectMapper();
            JsonNode jsonNode = objectMapper.readTree(tokenResponse);
            return jsonNode.get("access_token").asText(); // Extraer el token de la respuesta JSON
        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
    }
}
