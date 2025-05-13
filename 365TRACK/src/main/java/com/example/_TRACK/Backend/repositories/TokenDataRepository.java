package com.example._TRACK.Backend.repositories;

import com.example._TRACK.Backend.Entities.TokenData;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TokenDataRepository extends JpaRepository<TokenData, Long> {
}
