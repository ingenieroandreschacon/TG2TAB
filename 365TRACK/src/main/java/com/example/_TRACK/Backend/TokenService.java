package com.example._TRACK.Backend;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;

import java.util.List;

@Service
public class TokenService {

    @Value("${token.client-id}")
    private String clientId;

    @Value("${token.client-secret}")
    private String clientSecret;

    private final String tokenUrl = "http://securityprovider.satrack.com:8080/auth/realms/satrack-base/protocol/openid-connect/token";

    @Autowired
    private TokenDataRepository tokenDataRepository;

    public String getAccessToken() {
        RestTemplate restTemplate = new RestTemplate();

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);
        headers.setAccept(List.of(MediaType.APPLICATION_JSON));

        MultiValueMap<String, String> formData = new LinkedMultiValueMap<>();
        formData.add("client_id", clientId);
        formData.add("client_secret", clientSecret);
        formData.add("grant_type", "client_credentials");

        HttpEntity<MultiValueMap<String, String>> request = new HttpEntity<>(formData, headers);

        try {
            ResponseEntity<String> response = restTemplate.exchange(
                    tokenUrl, HttpMethod.POST, request, String.class
            );

            System.out.println("✅ Token obtenido: " + response.getBody());

            ObjectMapper mapper = new ObjectMapper();
            JsonNode json = mapper.readTree(response.getBody());

            // Extraer datos
            String accessToken = json.get("access_token").asText();
            int expiresIn = json.get("expires_in").asInt();
            int refreshExpiresIn = json.get("refresh_expires_in").asInt();
            String tokenType = json.get("token_type").asText();
            int notBeforePolicy = json.get("not-before-policy").asInt();
            String scope = json.get("scope").asText();

            // Guardar en base de datos
            TokenData token = new TokenData();
            token.setAccessToken(accessToken);
            token.setExpiresIn(expiresIn);
            token.setRefreshExpiresIn(refreshExpiresIn);
            token.setTokenType(tokenType);
            token.setNotBeforePolicy(notBeforePolicy);
            token.setScope(scope);
            token.setRegistradoEn(java.time.Instant.now());

            tokenDataRepository.save(token);

            return accessToken;

        } catch (Exception e) {
            System.err.println("❌ Error al obtener y guardar token: " + e.getMessage());
            return null;
        }
    }
}
