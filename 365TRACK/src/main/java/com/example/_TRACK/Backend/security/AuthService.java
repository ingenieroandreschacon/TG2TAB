package com.example._TRACK.Backend.security;

import com.example._TRACK.Backend.security.InMemoryTokenStore;
import com.example._TRACK.Backend.security.JwtTokenUtil;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.stereotype.Service;

import java.time.ZoneId;
import java.util.Date;

@Service
public class AuthService {

    private final AuthenticationManager authManager;
    private final UserDetailsService userDetailsService;
    private final JwtTokenUtil jwt;
    private final InMemoryTokenStore tokenStore;

    public AuthService(AuthenticationManager am, UserDetailsService uds,
                       JwtTokenUtil jwt, InMemoryTokenStore store) {
        this.authManager = am;
        this.userDetailsService = uds;
        this.jwt = jwt;
        this.tokenStore = store;
    }

    public AuthResponse login(String username, String password, String role) {
        // 1. Autenticar credenciales
        authManager.authenticate(new UsernamePasswordAuthenticationToken(username, password));
        var ud = userDetailsService.loadUserByUsername(username);

        // 2. Revocar todos los anteriores de ese user+rol
        tokenStore.revokeAll(username, role);

        // 3. Generar nuevo
        String token = jwt.generateToken(ud); // tu método ya genera jti
        String jti = jwt.getJtiFromToken(token);
        Date exp = jwt.getExpirationDateFromToken(token);

        // 4. Guardar el nuevo
        tokenStore.save(username, role,
                jti, exp.toInstant().atZone(ZoneId.systemDefault()).toLocalDateTime());

        return new AuthResponse(token, exp, role);
    }

    public record AuthResponse(String token, Date expiresAt, String role) {}
}
