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
        String encodedPassword = "$2y$10$ecyFBHNDjGCjy373EjGat.zRiUhA8nF3qEFmnHuXHRqrQPzgsDVKm"; // "password"

        switch (username) {


            case "Admin":
                return new User(username, encodedPassword,
                        AuthorityUtils.createAuthorityList("ROLE_ADMIN"));

            case "Auditor":
                return new User(username, encodedPassword,
                        AuthorityUtils.createAuthorityList("ROLE_AUDITOR","ROLE_MANTENIMIENTO","ROLE_CONTROL","ROLE_INFORME"));


            case "Mantenimiento":
                return new User(username, encodedPassword,
                     //   AuthorityUtils.createAuthorityList("ROLE_MANTENIMIENTO","ROLE_CONTROL","ROLE_SERVICIOS"));
                        AuthorityUtils.createAuthorityList("ROLE_MANTENIMIENTO"));

            case "Control":
                return new User(username, encodedPassword,
                        AuthorityUtils.createAuthorityList("ROLE_CONTROL"));

            case "Informe":
                return new User(username, encodedPassword,
                        AuthorityUtils.createAuthorityList("ROLE_INFORME"));

            case "Pesv":
                return new User(username, encodedPassword,
                        AuthorityUtils.createAuthorityList("ROLE_PESV"));

            case "Servicios":
                return new User(username, encodedPassword,
                        AuthorityUtils.createAuthorityList("ROLE_SERVICIOS"));

            case "Gps":
                return new User(username, encodedPassword,
                        AuthorityUtils.createAuthorityList("ROLE_GPS"));

            default:
                throw new UsernameNotFoundException("Usuario no encontrado: " + username);
        }
    }
}
