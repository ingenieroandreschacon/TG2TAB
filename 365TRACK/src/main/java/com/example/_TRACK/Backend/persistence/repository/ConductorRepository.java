package com.example._TRACK.Backend.persistence.repository;

import com.example._TRACK.Backend.domain.entity.Conductor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ConductorRepository extends JpaRepository<Conductor, Long> {

    boolean existsByDocumentoIdentidad(String documentoIdentidad);


}
