package com.example._TRACK.Backend.persistence.repository;

import com.example._TRACK.Backend.domain.entity.TokenData;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TokenDataRepository extends JpaRepository<TokenData, Long> {
}
