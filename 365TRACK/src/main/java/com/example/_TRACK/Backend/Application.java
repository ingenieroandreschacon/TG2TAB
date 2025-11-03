package com.example._TRACK.Backend;

import com.example._TRACK.Backend.business.service.TokenService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@EnableScheduling  //activa las tareas automáticas
@SpringBootApplication
public class Application {
	public static void main(String[] args) {
		SpringApplication.run(Application.class, args);
		System.out.println("run ok 13052024");
	}

	@RestController
	@RequestMapping("/api/token")
	public static class TokenController {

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
}

