package com.vsexpense.controller;

import com.vsexpense.dto.BillAllocationPreviewDto;
import com.vsexpense.dto.BillCreateRequest;
import com.vsexpense.dto.BillResponseDto;
import com.vsexpense.enums.BillStatus;
import com.vsexpense.service.BillService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/bills")
@Tag(name = "Bill Management", description = "Endpoints for creating shared bills, equal distribution preview, and bill cancellations")
public class BillController {

    private final BillService billService;

    public BillController(BillService billService) {
        this.billService = billService;
    }

    @GetMapping
    @Operation(summary = "Search and filter bills")
    public ResponseEntity<List<BillResponseDto>> getBills(
            @RequestParam(required = false) String month,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) Long houseId,
            @RequestParam(required = false) BillStatus status) {
        return ResponseEntity.ok(billService.searchBills(month, categoryId, houseId, status));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get bill details and member allocations")
    public ResponseEntity<BillResponseDto> getBillById(@PathVariable Long id) {
        return ResponseEntity.ok(billService.getBillById(id));
    }

    @PostMapping("/preview-allocation")
    @Operation(summary = "Live preview of equal distribution among selected rooms/members with paise-remainder rule")
    public ResponseEntity<BillAllocationPreviewDto> previewAllocation(@Valid @RequestBody BillCreateRequest request) {
        return ResponseEntity.ok(billService.previewAllocation(request));
    }

    @PostMapping
    @Operation(summary = "Create a new bill and distribute equally")
    public ResponseEntity<BillResponseDto> createBill(@Valid @RequestBody BillCreateRequest request) {
        return new ResponseEntity<>(billService.createBill(request), HttpStatus.CREATED);
    }

    @PostMapping("/{id}/cancel")
    @Operation(summary = "Cancel a bill safely")
    public ResponseEntity<Map<String, String>> cancelBill(@PathVariable Long id) {
        billService.cancelBill(id);
        return ResponseEntity.ok(Map.of("message", "Bill cancelled successfully"));
    }
}
