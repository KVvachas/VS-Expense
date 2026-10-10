package com.vsexpense.controller;

import com.vsexpense.service.SeedDataService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.Hidden;
import org.springframework.context.annotation.Profile;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

/**
 * DEVELOPMENT-ONLY controller for seeding and resetting sample data.
 * This bean is excluded from the Spring context when the active profile is NOT "dev".
 * It will never appear in a production deployment.
 */
@Profile("dev")   // ← Only instantiated in the 'dev' profile
@RestController
@RequestMapping("/api/seed")
@Hidden           // Hide from any OpenAPI docs that may be active in dev
@Tag(name = "Development Data Seed", description = "Dev-only: seed and reset sample data")
public class SeedDataController {

    private final SeedDataService seedDataService;

    public SeedDataController(SeedDataService seedDataService) {
        this.seedDataService = seedDataService;
    }

    @PostMapping("/sample-data")
    @Operation(summary = "Load sample development dataset")
    public ResponseEntity<Map<String, String>> seedSampleData() {
        String result = seedDataService.seedSampleData();
        return ResponseEntity.ok(Map.of("message", result));
    }

    @PostMapping("/reset")
    @Operation(summary = "Reset database to clean admin state")
    public ResponseEntity<Map<String, String>> resetAllData() {
        seedDataService.resetAllData();
        return ResponseEntity.ok(Map.of("message", "Database successfully reset to initial state."));
    }
}
