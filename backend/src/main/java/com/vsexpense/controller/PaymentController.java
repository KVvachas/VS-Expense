package com.vsexpense.controller;

import com.vsexpense.dto.PaymentCreateRequest;
import com.vsexpense.dto.PaymentResponseDto;
import com.vsexpense.dto.PaymentReversalRequest;
import com.vsexpense.enums.PaymentMethod;
import com.vsexpense.enums.PaymentRecordStatus;
import com.vsexpense.service.PaymentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/payments")
@Tag(name = "Payment Collection", description = "Endpoints for collecting full/partial member payments and processing auditable reversals")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @GetMapping
    @Operation(summary = "Search payments")
    public ResponseEntity<List<PaymentResponseDto>> searchPayments(
            @RequestParam(required = false) Long memberId,
            @RequestParam(required = false) Long billId,
            @RequestParam(required = false) PaymentRecordStatus status,
            @RequestParam(required = false) PaymentMethod paymentMethod,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        return ResponseEntity.ok(paymentService.searchPayments(memberId, billId, status, paymentMethod, startDate, endDate));
    }

    @GetMapping("/member/{memberId}")
    @Operation(summary = "Get payment history for a member")
    public ResponseEntity<List<PaymentResponseDto>> getPaymentsByMember(@PathVariable Long memberId) {
        return ResponseEntity.ok(paymentService.getPaymentsByMember(memberId));
    }

    @PostMapping
    @Operation(summary = "Record full or partial member payment against a bill allocation")
    public ResponseEntity<PaymentResponseDto> recordPayment(@Valid @RequestBody PaymentCreateRequest request) {
        return new ResponseEntity<>(paymentService.recordPayment(request), HttpStatus.CREATED);
    }

    @PostMapping("/{id}/reverse")
    @Operation(summary = "Reverse a payment with audit reason")
    public ResponseEntity<PaymentResponseDto> reversePayment(@PathVariable Long id, @Valid @RequestBody PaymentReversalRequest request) {
        return ResponseEntity.ok(paymentService.reversePayment(id, request));
    }
}
