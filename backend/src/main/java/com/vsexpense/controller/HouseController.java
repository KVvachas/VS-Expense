package com.vsexpense.controller;

import com.vsexpense.dto.HouseDto;
import com.vsexpense.dto.HouseFinancialSummaryDto;
import com.vsexpense.enums.HouseStatus;
import com.vsexpense.service.HouseService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/houses")
@Tag(name = "House Management", description = "Endpoints for managing houses, rooms, and house-wise financial summaries")
public class HouseController {

    private final HouseService houseService;

    public HouseController(HouseService houseService) {
        this.houseService = houseService;
    }

    @GetMapping
    @Operation(summary = "List all houses")
    public ResponseEntity<List<HouseDto>> getAllHouses(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) HouseStatus status) {
        return ResponseEntity.ok(houseService.getAllHouses(search, status));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get house by ID")
    public ResponseEntity<HouseDto> getHouseById(@PathVariable Long id) {
        return ResponseEntity.ok(houseService.getHouseById(id));
    }

    @PostMapping
    @Operation(summary = "Create a new house")
    public ResponseEntity<HouseDto> createHouse(@Valid @RequestBody HouseDto dto) {
        return new ResponseEntity<>(houseService.createHouse(dto), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update house details")
    public ResponseEntity<HouseDto> updateHouse(@PathVariable Long id, @Valid @RequestBody HouseDto dto) {
        return ResponseEntity.ok(houseService.updateHouse(id, dto));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Archive/Deactivate house")
    public ResponseEntity<Map<String, String>> deleteHouse(@PathVariable Long id) {
        houseService.deleteOrArchiveHouse(id);
        return ResponseEntity.ok(Map.of("message", "House archived successfully"));
    }

    @GetMapping("/{id}/financial-summary")
    @Operation(summary = "Get house-wise financial summary")
    public ResponseEntity<HouseFinancialSummaryDto> getHouseFinancialSummary(@PathVariable Long id) {
        return ResponseEntity.ok(houseService.getHouseFinancialSummary(id));
    }
}
