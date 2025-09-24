package com.example._TRACK.Backend.business.service;

import com.example._TRACK.Backend.domain.entity.TokenData;
import com.example._TRACK.Backend.persistence.repository.TokenDataRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.http.converter.StringHttpMessageConverter;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestTemplate;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.List;

@Service
public class TokenService {

    @Value("${token.client-id}")
    private String clientId;

    @Value("${token.client-secret}")
    private String clientSecret;

    @Value("${token.grant-type}")
    private String grantType;

    private final String tokenUrl = "http://securityprovider.satrack.com:8080/auth/realms/satrack-base/protocol/openid-connect/token";

    @Autowired
    private TokenDataRepository tokenDataRepository;

    public String getAccessToken() {
        RestTemplate restTemplate = new RestTemplate();
        restTemplate.getMessageConverters().add(0, new StringHttpMessageConverter(StandardCharsets.UTF_8)); // 🔧 Clave

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);
        headers.setAccept(List.of(MediaType.APPLICATION_JSON));

        MultiValueMap<String, String> formData = new LinkedMultiValueMap<>();
        formData.add("client_id", clientId);
        formData.add("client_secret", clientSecret);
        formData.add("grant_type", grantType);



            System.out.println("🔍 Verificación de propiedades:");
            System.out.println("client-id: " + clientId);
            System.out.println("client-secret: " + clientSecret);
            System.out.println("grant-type: " + grantType);


        HttpEntity<MultiValueMap<String, String>> request = new HttpEntity<>(formData, headers);

        try {
            ResponseEntity<String> response = restTemplate.exchange(
                    tokenUrl, HttpMethod.POST, request, String.class
            );

            ObjectMapper mapper = new ObjectMapper();
            JsonNode json = mapper.readTree(response.getBody());

            String accessToken = json.get("access_token").asText();
            int expiresIn = json.get("expires_in").asInt();
            int refreshExpiresIn = json.has("refresh_expires_in") ? json.get("refresh_expires_in").asInt() : 0;
            String tokenType = json.get("token_type").asText();
            int notBeforePolicy = json.get("not-before-policy").asInt();
            String scope = json.get("scope").asText();

            TokenData token = new TokenData();
            token.setAccessToken(accessToken);
            token.setExpiresIn(expiresIn);
            token.setRefreshExpiresIn(refreshExpiresIn);
            token.setTokenType(tokenType);
            token.setNotBeforePolicy(notBeforePolicy);
            token.setScope(scope);
            token.setRegistradoEn(Instant.now());

            tokenDataRepository.save(token);

            System.out.println("✅ Token obtenido y guardado.");
            return accessToken;

        } catch (HttpClientErrorException e) {
            System.err.println("❌ Error 401 al obtener token:");
            System.err.println("Estado: " + e.getStatusCode());
            System.err.println("Cuerpo: " + e.getResponseBodyAsString());
            return null;
        } catch (Exception e) {
            System.err.println("❌ Excepción inesperada: " + e.getMessage());
            return null;
        }







    }
}
