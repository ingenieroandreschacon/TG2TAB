package com.example._TRACK.Backend.business.service;

import com.example._TRACK.Backend.domain.dto.ManifiestoDTO;
import com.example._TRACK.Backend.persistence.repository.ManifiestoRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ManifiestoService {

    private final ManifiestoRepository repository;

    public ManifiestoService(ManifiestoRepository repository) {
        this.repository = repository;
    }

    public List<ManifiestoDTO> obtenerTodos() {
        return repository.findAllAsDTO();
    }
}
