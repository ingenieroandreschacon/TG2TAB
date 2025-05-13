package com.example._TRACK.Backend.repositories;

import com.example._TRACK.Backend.Entities.LocationData;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
public interface LocationDataRepository extends JpaRepository<LocationData, Long> {


    @Query(value = "SELECT * FROM (" +
            "SELECT *, ROW_NUMBER() OVER (PARTITION BY service_code ORDER BY registrado_en DESC) AS rn " +
            "FROM location_data" +
            ") sub WHERE rn = 1", nativeQuery = true)
    List<LocationData> findLatestOnePerServiceCode();








}
