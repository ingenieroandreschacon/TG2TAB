package com.example._TRACK.Backend.repositories;

import com.example._TRACK.Backend.Entities.Conductor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ConductorRepository extends JpaRepository<Conductor, Long> {

    boolean existsByDocumentoIdentidad(String documentoIdentidad);


}
