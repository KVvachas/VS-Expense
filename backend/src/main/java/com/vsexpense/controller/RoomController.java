package com.vsexpense.controller;

import com.vsexpense.dto.RoomDto;
import com.vsexpense.dto.RoomFinancialSummaryDto;
import com.vsexpense.service.RoomService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/rooms")
@Tag(name = "Room Management", description = "Endpoints for managing rooms, capacity, member assignments, and balances")
public class RoomController {

    private final RoomService roomService;

    public RoomController(RoomService roomService) {
        this.roomService = roomService;
    }

    @GetMapping
    @Operation(summary = "List all rooms, optionally filtered by house ID")
    public ResponseEntity<List<RoomDto>> getAllRooms(@RequestParam(required = false) Long houseId) {
        return ResponseEntity.ok(roomService.getAllRooms(houseId));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get room by ID")
    public ResponseEntity<RoomDto> getRoomById(@PathVariable Long id) {
        return ResponseEntity.ok(roomService.getRoomById(id));
    }

    @PostMapping
    @Operation(summary = "Create a new room in a house")
    public ResponseEntity<RoomDto> createRoom(@Valid @RequestBody RoomDto dto) {
        return new ResponseEntity<>(roomService.createRoom(dto), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update room details")
    public ResponseEntity<RoomDto> updateRoom(@PathVariable Long id, @Valid @RequestBody RoomDto dto) {
        return ResponseEntity.ok(roomService.updateRoom(id, dto));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete or deactivate room")
    public ResponseEntity<Map<String, String>> deleteRoom(@PathVariable Long id) {
        roomService.deleteRoom(id);
        return ResponseEntity.ok(Map.of("message", "Room processed successfully"));
    }

    @GetMapping("/{id}/financial-summary")
    @Operation(summary = "Get room-wise financial summary")
    public ResponseEntity<RoomFinancialSummaryDto> getRoomFinancialSummary(@PathVariable Long id) {
        return ResponseEntity.ok(roomService.getRoomFinancialSummary(id));
    }
}
