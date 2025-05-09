package com.example._TRACK.Backend;

import org.springframework.data.jpa.repository.JpaRepository;

public interface LocationDataRepository extends JpaRepository<LocationData, String> {
    // Métodos personalizados según sea necesario
}
