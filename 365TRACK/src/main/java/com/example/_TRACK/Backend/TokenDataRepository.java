package com.example._TRACK.Backend;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TokenDataRepository extends JpaRepository<TokenData, Long> {
    // Puedes agregar consultas personalizadas si es necesario
}
