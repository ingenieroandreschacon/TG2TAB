package com.example._TRACK.Backend.security;

import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class InMemoryTokenStore {

    private final Map<String, TokenData> tokens = new ConcurrentHashMap<>();

    // Revoca todos los tokens de un user+rol
    public void revokeAll(String username, String role) {
        tokens.values().forEach(td -> {
            if (td.username.equals(username) && td.role.equals(role)) {
                td.revoked = true;
            }
        });
    }

    // Guarda un token nuevo
    public void save(String username, String role, String jti, LocalDateTime expiresAt) {
        tokens.put(jti, new TokenData(username, role, jti, expiresAt, false));
    }

    // Verifica si un token sigue válido
    public boolean isValid(String jti) {
        TokenData td = tokens.get(jti);
        return td != null && !td.revoked && td.expiresAt.isAfter(LocalDateTime.now());
    }

    static class TokenData {
        final String username;
        final String role;
        final String jti;
        final LocalDateTime expiresAt;
        volatile boolean revoked;

        TokenData(String u, String r, String j, LocalDateTime exp, boolean rev) {
            this.username = u;
            this.role = r;
            this.jti = j;
            this.expiresAt = exp;
            this.revoked = rev;
        }
    }
}
