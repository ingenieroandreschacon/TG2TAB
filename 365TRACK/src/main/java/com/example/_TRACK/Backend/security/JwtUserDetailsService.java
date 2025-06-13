package com.example._TRACK.Backend.security;

import org.springframework.security.core.authority.AuthorityUtils;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
public class JwtUserDetailsService implements UserDetailsService {

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        if ("Mantenimiento".equals(username)) {
            return new User(
                    "Mantenimiento",
                    "$2y$10$ecyFBHNDjGCjy373EjGat.zRiUhA8nF3qEFmnHuXHRqrQPzgsDVKm",
                    AuthorityUtils.createAuthorityList("ROLE_ADMIN")
            );
        } else if ("Control".equals(username)) {
            return new User(
                    "Control",
                    "$2y$10$ecyFBHNDjGCjy373EjGat.zRiUhA8nF3qEFmnHuXHRqrQPzgsDVKm",
                    AuthorityUtils.createAuthorityList("ROLE_INFORME")
            );
        } else if ("Reporte".equals(username)) {
            return new User(
                    "Reporte",
                    "$2y$10$ecyFBHNDjGCjy373EjGat.zRiUhA8nF3qEFmnHuXHRqrQPzgsDVKm",
                    AuthorityUtils.createAuthorityList("ROLE_REPORTE")
            );
        } else {
            throw new UsernameNotFoundException("Usuario no encontrado: " + username);
        }
    }
}
