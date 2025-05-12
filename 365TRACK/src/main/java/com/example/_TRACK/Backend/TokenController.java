package com.example._TRACK.Backend;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/token")
public class TokenController {

    @Autowired
    private TokenService tokenService;

    @PostMapping("/fetch")
    public ResponseEntity<String> fetchToken() {
        String token = tokenService.getAccessToken();
        if (token != null) {
            return ResponseEntity.ok("Token fetched successfully: " + token);
        } else {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Failed to fetch token.");
        }
    }
}
