package com.example._TRACK.Backend.security;



import org.springframework.context.annotation.Bean;

import org.springframework.context.annotation.Configuration;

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
                .authorizeHttpRequests(authz -> authz
                        .requestMatchers("/api/auth/**").permitAll()
                        .requestMatchers("/login.html", "/index.html", "/CSS/**", "/includes/**", "/JS/**", "/ICONS/**").permitAll()

                        // Acceso para ADMIN a todo
                        .requestMatchers("/**").hasRole("ADMIN") // Esto cubre /api/**, /modulos/**, etc.





                        /*

                        // Primero las rutas más específicas
                        .requestMatchers("/modulos/informes/detallerecorrido.html").hasAnyAuthority("ROLE_ADMIN", "ROLE_INFORME")
                        .requestMatchers("/api/location/**").hasAnyAuthority("ROLE_ADMIN", "ROLE_INFORME")

                        // Luego reglas específicas para REPORTE
                        .requestMatchers("/api/reporte/**").hasAnyRole("ADMIN", "REPORTE")
                        .requestMatchers("/api/conductor/**").hasAnyRole("ADMIN", "REPORTE")
                        .requestMatchers("/api/vehiculo/**").hasAnyRole("ADMIN", "REPORTE")
                        .requestMatchers("/api/manifiesto/**").hasAnyRole("ADMIN", "REPORTE")

                        // Reglas generales
                        .requestMatchers("/modulos/**").hasAuthority("ROLE_ADMIN")
                        .requestMatchers("/**").hasAuthority("ROLE_ADMIN")
*/

                        .anyRequest().authenticated()
                )
                .sessionManagement(session ->
                        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
                )
                .addFilterBefore(jwtAuthorizationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean

    public PasswordEncoder passwordEncoder() {

        return new BCryptPasswordEncoder();

    }

}