package com.example._TRACK.Backend.repositories;

import com.example._TRACK.Backend.Entities.Manifiesto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface ManifiestoRepository extends JpaRepository<Manifiesto, Long> {




    @Query("SELECT COALESCE(MAX(m.numeroManifiesto), 0) FROM Manifiesto m")
    int findMaxNumeroManifiesto();

}


