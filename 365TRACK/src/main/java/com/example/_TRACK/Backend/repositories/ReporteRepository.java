package com.example._TRACK.Backend.repositories;


import com.example._TRACK.Backend.Entities.Reporte;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;



@Repository
public interface ReporteRepository extends JpaRepository<Reporte, Long> {




}
