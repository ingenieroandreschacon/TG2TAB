package com.example._TRACK.Backend.security;

import io.jsonwebtoken.Claims;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.security.authentication.AuthenticationManager;

import org.springframework.security.authentication.BadCredentialsException;

import org.springframework.security.authentication.DisabledException;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;

import org.springframework.security.core.userdetails.UserDetails;

import org.springframework.security.core.userdetails.UserDetailsService; // Esta es la importación que falta

import org.springframework.web.bind.annotation.*;

import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

@RestController

@RequestMapping("/api/auth")

public class AuthController {

    private final AuthenticationManager authenticationManager;

    private final JwtTokenUtil jwtTokenUtil;

    private final UserDetailsService userDetailsService; // Aquí se usa UserDetailsService

    private final InMemoryTokenStore tokenStore;
    public AuthController(AuthenticationManager authenticationManager,

                          JwtTokenUtil jwtTokenUtil,

                          UserDetailsService userDetailsService,
                          InMemoryTokenStore tokenStore) {

        this.authenticationManager = authenticationManager;

        this.jwtTokenUtil = jwtTokenUtil;

        this.userDetailsService = userDetailsService;
        this.tokenStore = tokenStore;

    }

    @PostMapping("/login")
    public ResponseEntity<?> createAuthenticationToken(@RequestBody JwtRequest authenticationRequest) throws Exception {
        authenticate(authenticationRequest.getUsername(), authenticationRequest.getPassword());

        final UserDetails userDetails =
                userDetailsService.loadUserByUsername(authenticationRequest.getUsername());

        // 1) Roles del usuario
        List<String> roles = userDetails.getAuthorities().stream()
                .map(auth -> auth.getAuthority())
                .toList();

        // 2) Resolver rol efectivo (si el front no envía selectedRole, usa el primero ROLE_*)
        String selectedRole = authenticationRequest.getSelectedRole();
        String effectiveRole = roles.stream()
                .filter(r -> r.equals(selectedRole))
                .findFirst()
                .orElseGet(() -> roles.stream()
                        .filter(r -> r.startsWith("ROLE_"))
                        .findFirst().orElse("ROLE_USER"));

        // 3) Revocar tokens previos de este usuario+rol
        tokenStore.revokeAll(authenticationRequest.getUsername(), effectiveRole);

        // 4) Generar nuevo token (asegúrate que JwtTokenUtil ponga .setId(jti))
        final String token = jwtTokenUtil.generateToken(userDetails);

        // 5) Obtener jti y exp del token y registrarlo como vigente
        final String jti = jwtTokenUtil.getJtiFromToken(token); // <-- método helper agregado
        final var exp = jwtTokenUtil.getExpirationDateFromToken(token);

        tokenStore.save(
                authenticationRequest.getUsername(),
                effectiveRole,
                jti,
                exp.toInstant().atZone(java.time.ZoneId.systemDefault()).toLocalDateTime()
        );

        // 6) Obtener módulos (como ya hacías)
        Set<String> modulos = new HashSet<>();
        for (String rol : roles) {
            List<String> mod = RolePermissionMap.ROLE_PERMISSIONS.getOrDefault(rol, List.of());
            modulos.addAll(mod);
        }

        // 7) Respuesta
        return ResponseEntity.ok(Map.of(
                "token", token,
                "roles", roles,
                "role", effectiveRole,  // 👈 útil para el front
                "modulos", modulos,
                "expiresAt", exp
        ));
    }


    @GetMapping("/perfil")
    public Map<String, Object> perfil(@RequestHeader("Authorization") String authHeader) {
        String token = authHeader.replace("Bearer ", "");
        Claims claims = jwtTokenUtil.getAllClaimsFromToken(token);

        return Map.of(
                "usuario", claims.getSubject(),
                "roles", claims.get("roles"),
                "modulos", claims.get("modulos")
        );
    }



    @GetMapping("/permisos")
    public ResponseEntity<?> getPermisosUsuario(HttpServletRequest request) {
        final String tokenHeader = request.getHeader("Authorization");
        if (tokenHeader == null || !tokenHeader.startsWith("Bearer ")) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Token faltante o inválido");
        }

        String token = tokenHeader.substring(7);
        String username = jwtTokenUtil.getUsernameFromToken(token);
        List<String> roles = jwtTokenUtil.getRolesFromToken(token); // ✅ Asegúrate de que devuelves todos los roles

        Set<String> permisos = new HashSet<>();
        for (String rol : roles) {
            List<String> modulos = RolePermissionMap.ROLE_PERMISSIONS.getOrDefault(rol, List.of());
            permisos.addAll(modulos);
        }

        return ResponseEntity.ok(Map.of(
                "usuario", username,
                "roles", roles,
                "modulos", permisos
        ));
    }









    private void authenticate(String username, String password) throws Exception {

        try {

            authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(username, password));

        } catch (DisabledException e) {

            throw new Exception("USER_DISABLED", e);

        } catch (BadCredentialsException e) {

            throw new Exception("INVALID_CREDENTIALS", e);

        }

    }

}