package com.example._TRACK.Backend.persistence.repository;

import com.example._TRACK.Backend.domain.entity.LocationData;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.Instant;
import java.time.LocalDateTime;
import java.util.List;
public interface LocationDataRepository extends JpaRepository<LocationData, Long> {


    @Query(value = "SELECT * FROM (" +
            "SELECT *, ROW_NUMBER() OVER (PARTITION BY service_code ORDER BY registrado_en DESC) AS rn " +
            "FROM location_data" +
            ") sub WHERE rn = 1", nativeQuery = true)
    List<LocationData> findLatestOnePerServiceCode();


    List<LocationData> findByServiceCodeAndRegistradoEnBetween(String serviceCode, Instant start, Instant end);

    @Query("SELECT DISTINCT l.serviceCode FROM LocationData l WHERE l.serviceCode IS NOT NULL ORDER BY l.serviceCode ASC")
    List<String> findDistinctServiceCodes();


    List<LocationData> findByRegistradoEnBetween(Instant start, Instant end);


}
