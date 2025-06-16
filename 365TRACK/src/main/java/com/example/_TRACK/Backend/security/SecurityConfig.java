package com.example._TRACK.Backend.security;

import jakarta.annotation.PostConstruct;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.builders.AuthenticationManagerBuilder;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final UserDetailsService userDetailsService;
    private final JwtAuthorizationFilter jwtAuthorizationFilter;

    public SecurityConfig(UserDetailsService userDetailsService, JwtAuthorizationFilter jwtAuthorizationFilter) {
        this.userDetailsService = userDetailsService;
        this.jwtAuthorizationFilter = jwtAuthorizationFilter;
    }

    @Bean
    public AuthenticationManager authenticationManager(HttpSecurity http, PasswordEncoder passwordEncoder) throws Exception {
        AuthenticationManagerBuilder authenticationManagerBuilder = http.getSharedObject(AuthenticationManagerBuilder.class);
        authenticationManagerBuilder.userDetailsService(userDetailsService).passwordEncoder(passwordEncoder);
        return authenticationManagerBuilder.build();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .csrf(csrf -> csrf.disable())
                .authorizeHttpRequests(authz -> {

                    // 🔓 Archivos públicos (nota: quita /modulos/** en producción)
                    authz.requestMatchers(
                            "/api/auth/**",
                            "/login.html",
                            "/index.html",
                            "/CSS/**",
                         // ("/api/**"),
                            "/JS/**",
                            "/ICONS/**",
                            "/modulos/**",//se debe anular para produccion
                            "/includes/**"
                    ).permitAll();

                    // 🔐 Permitir acceso a archivos HTML por módulo según rol
                    RolePermissionMap.ROLE_PERMISSIONS.forEach((role, modules) -> {
                        modules.forEach(module -> {
                            String path = ModuleRouteMap.MODULE_ROUTE_PREFIXES.get(module);
                            if (path != null) {
                                authz.requestMatchers(path).hasAuthority(role);
                            }
                        });
                    });


                    // 🔐 Protección por endpoint API según módulo y rol (versión segura)
                    ModuleEndpointMap.MODULE_ENDPOINTS.forEach((modulo, endpoints) -> {
                        RolePermissionMap.ROLE_PERMISSIONS.forEach((rol, modulos) -> {
                            if (modulos.contains(modulo)) {
                                endpoints.forEach(endpoint -> {
                                    try {
                                        HttpMethod method = HttpMethod.valueOf(endpoint.method.toUpperCase());
                                        authz.requestMatchers(method, endpoint.path).hasAuthority(rol);
                                    } catch (IllegalArgumentException e) {
                                        System.err.println("⚠️ Método HTTP inválido: " + endpoint.method + " en " + endpoint.path);
                                    }
                                });
                            }
                        });
                    });




















        /*
                    // 🔐 Protección por endpoint API según módulo y rol
                    ModuleEndpointMap.MODULE_ENDPOINTS.forEach((modulo, endpoints) -> {
                        RolePermissionMap.ROLE_PERMISSIONS.forEach((rol, modulos) -> {
                            if (modulos.contains(modulo)) {
                                endpoints.forEach(endpoint -> {
                                    authz.requestMatchers(HttpMethod.valueOf(endpoint.method), endpoint.path).hasAuthority(rol);
                                   // authz.requestMatchers(endpoint.path).hasAuthority(rol);// permite los 4 metodos

                                });
                            }
                        });
                    });

 */




                    // ⛔ Fallback: protege cualquier /api/** no definido arriba
                 // authz.requestMatchers("/api/**").hasAuthority("ROLE_ADMIN");

                    // ✅ Todo lo demás requiere autenticación
                    authz.anyRequest().authenticated();
                })
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .addFilterBefore(jwtAuthorizationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @PostConstruct
    public void printModuleEndpoints() {
        ModuleEndpointMap.MODULE_ENDPOINTS.forEach((modulo, endpoints) -> {
            System.out.println("Módulo: " + modulo);
            endpoints.forEach(e ->
                    System.out.println("  " + e.getMethod() + " -> " + e.getPath() + " (" + e.getAction() + ")")
            );
        });
    }

}
