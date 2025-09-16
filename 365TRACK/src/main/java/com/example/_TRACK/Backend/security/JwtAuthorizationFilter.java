package com.example._TRACK.Backend.security;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;

@Component
public class JwtAuthorizationFilter extends OncePerRequestFilter {

    private final UserDetailsService userDetailsService;
    private final JwtTokenUtil jwtTokenUtil;
    private final InMemoryTokenStore tokenStore ; // 👈 aquí
    public JwtAuthorizationFilter(UserDetailsService userDetailsService, JwtTokenUtil jwtTokenUtil,
                                  InMemoryTokenStore tokenStore) {
        this.userDetailsService = userDetailsService;
        this.jwtTokenUtil = jwtTokenUtil;
        this.tokenStore = tokenStore; // 👈
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain chain)
            throws ServletException, IOException {

        final String requestTokenHeader = request.getHeader("Authorization");
        final String uri = request.getRequestURI();
        final String method = request.getMethod();

        System.out.println("🌐 Petición entrante: " + method + " " + uri);
        System.out.println("📥 Authorization header: " + requestTokenHeader);

        String username = null;
        String jwtToken = null;

        if (requestTokenHeader != null && requestTokenHeader.startsWith("Bearer ")) {
            jwtToken = requestTokenHeader.substring(7);
            System.out.println("🔐 JWT recibido: " + jwtToken);

            try {
                username = jwtTokenUtil.getUsernameFromToken(jwtToken);
            } catch (IllegalArgumentException e) {
                System.out.println("❌ No se pudo obtener el token JWT");
            } catch (ExpiredJwtException e) {
                System.out.println("⏰ Token JWT expirado");
            }
        } else {
            logger.warn("⚠️ JWT Token does not begin with Bearer String");
        }

        if (username != null && SecurityContextHolder.getContext().getAuthentication() == null) {
            UserDetails userDetails = this.userDetailsService.loadUserByUsername(username);

            if (jwtTokenUtil.validateToken(jwtToken, userDetails)) {
                Claims claims = jwtTokenUtil.getAllClaimsFromToken(jwtToken);

                String jti = claims.getId();
                if (jti == null || !tokenStore.isValid(jti)) {
                    System.out.println("⛔ Token revocado o no válido: " + jti);
                    chain.doFilter(request, response);
                    return;
                }

                List<String> roles   = claims.get("roles", List.class);
                List<String> modulos = claims.get("modulos", List.class);

                List<SimpleGrantedAuthority> authorities = new ArrayList<>();
                if (roles != null)   roles.forEach(r -> authorities.add(new SimpleGrantedAuthority(r)));
                if (modulos != null) modulos.forEach(m -> authorities.add(new SimpleGrantedAuthority(m)));

                UsernamePasswordAuthenticationToken authToken =
                        new UsernamePasswordAuthenticationToken(userDetails, null, authorities);
                authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                SecurityContextHolder.getContext().setAuthentication(authToken);
            }

        }

        chain.doFilter(request, response);
    }

}
