package com.example._TRACK.Backend.persistence.repository;

import com.example._TRACK.Backend.domain.entity.UltimoManifiesto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface UltimoManifiestoRepository extends JpaRepository<UltimoManifiesto, Integer> {

    @Query(value = "EXEC dbo.SP_ConsultarUltimoManifiesto @OpcionFiltro = :filtro", nativeQuery = true)
    java.util.List<com.example._TRACK.Backend.persistence.projection.UltimoManifiestoSpRow> ejecutar(@Param("filtro") String filtro);
}
