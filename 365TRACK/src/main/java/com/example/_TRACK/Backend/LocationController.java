
package com.example._TRACK.Backend;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/location")
public class LocationController {

    @Autowired
    private LocationService locationService;

    @PostMapping("/fetch")
    public ResponseEntity<String> fetchLocationData() {
        try {
            locationService.fetchAndSaveLocationData();
            return ResponseEntity.ok("Data fetched and saved successfully.");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error fetching and saving data: " + e.getMessage());
        }
    }

    @GetMapping("/token")
    public ResponseEntity<String> getAccessToken() {
        try {
            String token = locationService.getAccessToken();
            if (token != null) {
                return ResponseEntity.ok(token);
            } else {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body("Failed to obtain token.");
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error obtaining token: " + e.getMessage());
        }
    }
}
