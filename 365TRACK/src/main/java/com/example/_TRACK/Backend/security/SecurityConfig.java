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
                                // 🔓 Públicos
                                .requestMatchers("/api/auth/**").permitAll()
                                .requestMatchers("/login.html", "/index.html", "/CSS/**", "/includes/**", "/JS/**", "/ICONS/**").permitAll()




                                // 🔐 Módulos con rol específico
                                .requestMatchers("/modulos/informes/detallerecorrido.html").permitAll()
                                .requestMatchers("/modulos/informes/detallerecorrido.js").permitAll()
                                .requestMatchers("/modulos/informes/detallerecorrido.css").permitAll()
                                .requestMatchers("/modulos/informes/**").hasAnyAuthority("ROLE_ADMIN", "ROLE_INFORME")
                                .requestMatchers("/modulos/gps/**").hasAnyAuthority("ROLE_ADMIN", "ROLE_GPS")
                                .requestMatchers("/modulos/mantenimiento/**").hasAnyAuthority("ROLE_ADMIN", "ROLE_MANTENIMIENTO")
                                .requestMatchers("/modulos/servicios/**").hasAnyAuthority("ROLE_ADMIN", "ROLE_SERVICIOS")
                                .requestMatchers("/modulos/controltrafico/**").hasAnyAuthority("ROLE_ADMIN", "ROLE_CONTROL")
                                .requestMatchers("/modulos/pesv/**").hasAnyAuthority("ROLE_ADMIN", "ROLE_PESV")
                                .requestMatchers("/api/reporte/**").hasAnyAuthority("ROLE_ADMIN", "ROLE_REPORTE")




                                  // ⛔ Esta al final
                                .requestMatchers("/modulos/**", "/api/**").hasAuthority("ROLE_ADMIN")

                                // ✅ Todo lo demás debe estar autenticado
                        .anyRequest().authenticated()
                )
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .addFilterBefore(jwtAuthorizationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }



    @Bean

    public PasswordEncoder passwordEncoder() {

        return new BCryptPasswordEncoder();

    }

}