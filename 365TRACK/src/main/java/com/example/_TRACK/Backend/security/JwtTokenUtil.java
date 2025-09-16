package com.example._TRACK.Backend.security;

import java.io.Serializable;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import jakarta.annotation.PostConstruct;

import javax.crypto.SecretKey;

@Component
public class JwtTokenUtil implements Serializable {

    private static final long serialVersionUID = -2550185165626007488L;
    public static final long JWT_TOKEN_VALIDITY = 5 * 60 * 60;

    @Value("${jwt.secret}")
    private String secret;

    private SecretKey secretKey;

    @PostConstruct
    public void init() {
        this.secretKey = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    }

    public String getUsernameFromToken(String token) {
        return getClaimFromToken(token, Claims::getSubject);
    }

    public Date getExpirationDateFromToken(String token) {
        return getClaimFromToken(token, Claims::getExpiration);
    }

    public <T> T getClaimFromToken(String token, Function<Claims, T> claimsResolver) {
        final Claims claims = getAllClaimsFromToken(token);
        return claimsResolver.apply(claims);
    }

    public Claims getAllClaimsFromToken(String token) {
        return Jwts.parserBuilder()
                .setSigningKey(secretKey)
                .build()
                .parseClaimsJws(token)
                .getBody();
    }

    public List<String> getRolesFromToken(String token) {
        Claims claims = getAllClaimsFromToken(token);
        return claims.get("roles", List.class);
    }




    // === Helpers nuevos ===
    public String getJtiFromToken(String token) {
        return getAllClaimsFromToken(token).getId();
    }

    public boolean isExpired(String token) {
        return getExpirationDateFromToken(token).before(new Date());
    }

    public boolean willExpireWithin(String token, long minutes) {
        long msLeft = getExpirationDateFromToken(token).getTime() - System.currentTimeMillis();
        return msLeft <= minutes * 60_000L;
    }









    private Boolean isTokenExpired(String token) {
        final Date expiration = getExpirationDateFromToken(token);
        return expiration.before(new Date());
    }

    public String generateToken(UserDetails userDetails) {
        Map<String, Object> claims = new HashMap<>();

        List<String> roles = userDetails.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .collect(Collectors.toList());

        String firstRole = roles.isEmpty() ? null : roles.get(0);
        claims.put("roles", roles);
        claims.put("role", firstRole);

        // 🔥 Agregar módulos directamente al token
        Set<String> modulos = new HashSet<>();
        for (String rol : roles) {
            List<String> permisos = RolePermissionMap.ROLE_PERMISSIONS.getOrDefault(rol, List.of());
            modulos.addAll(permisos);
        }
        claims.put("modulos", modulos);

        // ➕ Generar un jti único
        String jti = java.util.UUID.randomUUID().toString();

        // Usar la versión de doGenerateToken que ponga el jti
        return doGenerateToken(claims, userDetails.getUsername(), jti, JWT_TOKEN_VALIDITY);
    }


    // Nueva versión con jti y validez en segundos
    private String doGenerateToken(Map<String, Object> claims, String subject, String jti, long secondsValidity) {
        return Jwts.builder()
                .setClaims(claims)
                .setSubject(subject)
                .setId(UUID.randomUUID().toString()) // 👈 aquí agregas el jti
                .setIssuedAt(new Date(System.currentTimeMillis()))
                .setExpiration(new Date(System.currentTimeMillis() + secondsValidity * 1000))
                .signWith(secretKey, SignatureAlgorithm.HS512)
                .compact();
    }


    public Boolean validateToken(String token, UserDetails userDetails) {
        final String username = getUsernameFromToken(token);
        return (username.equals(userDetails.getUsername())) && !isTokenExpired(token);
    }
}
