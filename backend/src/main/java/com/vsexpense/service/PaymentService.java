package com.vsexpense.service;

import com.vsexpense.dto.PaymentCreateRequest;
import com.vsexpense.dto.PaymentResponseDto;
import com.vsexpense.dto.PaymentReversalRequest;
import com.vsexpense.entity.Bill;
import com.vsexpense.entity.BillAllocation;
import com.vsexpense.entity.Payment;
import com.vsexpense.enums.*;
import com.vsexpense.exception.BadRequestException;
import com.vsexpense.exception.ResourceNotFoundException;
import com.vsexpense.repository.BillAllocationRepository;
import com.vsexpense.repository.BillRepository;
import com.vsexpense.repository.PaymentRepository;
import com.vsexpense.util.PaiseMathUtil;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final BillAllocationRepository billAllocationRepository;
    private final BillRepository billRepository;
    private final AuditLogService auditLogService;

    public PaymentService(PaymentRepository paymentRepository,
                          BillAllocationRepository billAllocationRepository,
                          BillRepository billRepository,
                          AuditLogService auditLogService) {
        this.paymentRepository = paymentRepository;
        this.billAllocationRepository = billAllocationRepository;
        this.billRepository = billRepository;
        this.auditLogService = auditLogService;
    }

    @Transactional
    public PaymentResponseDto recordPayment(PaymentCreateRequest request) {
        BillAllocation allocation = billAllocationRepository.findById(request.getBillAllocationId())
                .orElseThrow(() -> new ResourceNotFoundException("Bill allocation not found with ID: " + request.getBillAllocationId()));

        if (allocation.getBill().getStatus() == BillStatus.CANCELLED) {
            throw new BadRequestException("Cannot make payments on a cancelled bill");
        }

        BigDecimal amountPaid = PaiseMathUtil.formatCurrency(request.getAmountPaid());
        if (amountPaid.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BadRequestException("Payment amount must be greater than 0");
        }

        if (amountPaid.compareTo(allocation.getRemainingBalance()) > 0) {
            throw new BadRequestException("Payment amount (₹" + amountPaid + ") exceeds the remaining balance (₹" + allocation.getRemainingBalance() + ")");
        }

        // Generate receipt number
        String datePrefix = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        String shortUid = UUID.randomUUID().toString().substring(0, 6).toUpperCase();
        String receiptNumber = "RCP-" + datePrefix + "-" + shortUid;

        Payment payment = new Payment();
        payment.setBillAllocation(allocation);
        payment.setMember(allocation.getMember());
        payment.setAmountPaid(amountPaid);
        payment.setPaymentDate(request.getPaymentDate() != null ? request.getPaymentDate() : LocalDate.now());
        payment.setPaymentMethod(request.getPaymentMethod());
        payment.setTransactionReference(request.getTransactionReference());
        payment.setNotes(request.getNotes());
        payment.setReceiptNumber(receiptNumber);
        payment.setStatus(PaymentRecordStatus.ACTIVE);

        Payment savedPayment = paymentRepository.save(payment);

        // Update allocation balance
        BigDecimal newPaid = allocation.getPaidAmount().add(amountPaid);
        BigDecimal newRemaining = allocation.getAllocatedAmount().subtract(newPaid);
        allocation.setPaidAmount(newPaid);
        allocation.setRemainingBalance(newRemaining);

        if (newRemaining.compareTo(BigDecimal.ZERO) == 0) {
            allocation.setPaymentStatus(PaymentStatus.PAID);
        } else {
            allocation.setPaymentStatus(PaymentStatus.PARTIALLY_PAID);
        }
        billAllocationRepository.save(allocation);

        // Update parent Bill status
        updateParentBillStatus(allocation.getBill().getId());

        auditLogService.logAction(AuditActionType.CREATE, "Payment", savedPayment.getId().toString(),
                "Recorded payment of ₹" + amountPaid + " from " + allocation.getMember().getFullName() + " for bill: " + allocation.getBill().getTitle(),
                "Receipt: " + receiptNumber);

        return mapToDto(savedPayment);
    }

    @Transactional
    public PaymentResponseDto reversePayment(Long paymentId, PaymentReversalRequest request) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found with ID: " + paymentId));

        if (payment.getStatus() == PaymentRecordStatus.REVERSED) {
            throw new BadRequestException("Payment is already reversed");
        }

        payment.setStatus(PaymentRecordStatus.REVERSED);
        payment.setReversalReason(request.getReason());
        payment.setReversedAt(OffsetDateTime.now());
        Payment savedPayment = paymentRepository.save(payment);

        // Reverse allocation balance
        BillAllocation allocation = payment.getBillAllocation();
        BigDecimal newPaid = allocation.getPaidAmount().subtract(payment.getAmountPaid());
        BigDecimal newRemaining = allocation.getAllocatedAmount().subtract(newPaid);
        allocation.setPaidAmount(newPaid);
        allocation.setRemainingBalance(newRemaining);

        if (newPaid.compareTo(BigDecimal.ZERO) == 0) {
            allocation.setPaymentStatus(PaymentStatus.UNPAID);
        } else if (newRemaining.compareTo(BigDecimal.ZERO) == 0) {
            allocation.setPaymentStatus(PaymentStatus.PAID);
        } else {
            allocation.setPaymentStatus(PaymentStatus.PARTIALLY_PAID);
        }
        billAllocationRepository.save(allocation);

        // Update parent Bill status
        updateParentBillStatus(allocation.getBill().getId());

        auditLogService.logAction(AuditActionType.REVERSE, "Payment", paymentId.toString(),
                "Reversed payment of ₹" + payment.getAmountPaid() + " (Receipt: " + payment.getReceiptNumber() + ")",
                "Reason: " + request.getReason());

        return mapToDto(savedPayment);
    }

    @Transactional(readOnly = true)
    public List<PaymentResponseDto> searchPayments(Long memberId, Long billId, PaymentRecordStatus status,
                                                   PaymentMethod paymentMethod, LocalDate startDate, LocalDate endDate) {
        return paymentRepository.searchPayments(memberId, billId, status, paymentMethod, startDate, endDate)
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<PaymentResponseDto> getPaymentsByMember(Long memberId) {
        return paymentRepository.findByMemberId(memberId).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    private void updateParentBillStatus(Long billId) {
        Bill bill = billRepository.findById(billId).orElse(null);
        if (bill == null || bill.getStatus() == BillStatus.CANCELLED) return;

        List<BillAllocation> allocations = billAllocationRepository.findByBillId(billId);
        boolean allPaid = allocations.stream().allMatch(a -> a.getPaymentStatus() == PaymentStatus.PAID);
        boolean anyPaid = allocations.stream().anyMatch(a -> a.getPaidAmount().compareTo(BigDecimal.ZERO) > 0);

        if (allPaid && !allocations.isEmpty()) {
            bill.setStatus(BillStatus.PAID);
        } else if (anyPaid) {
            bill.setStatus(BillStatus.PARTIALLY_PAID);
        } else {
            bill.setStatus(BillStatus.ISSUED);
        }
        billRepository.save(bill);
    }

    private PaymentResponseDto mapToDto(Payment payment) {
        PaymentResponseDto dto = new PaymentResponseDto();
        dto.setId(payment.getId());
        if (payment.getBillAllocation() != null) {
            dto.setBillAllocationId(payment.getBillAllocation().getId());
            if (payment.getBillAllocation().getBill() != null) {
                dto.setBillId(payment.getBillAllocation().getBill().getId());
                dto.setBillTitle(payment.getBillAllocation().getBill().getTitle());
                dto.setBillingMonth(payment.getBillAllocation().getBill().getBillingMonth());
            }
        }
        if (payment.getMember() != null) {
            dto.setMemberId(payment.getMember().getId());
            dto.setMemberName(payment.getMember().getFullName());
        }
        dto.setAmountPaid(payment.getAmountPaid());
        dto.setPaymentDate(payment.getPaymentDate());
        dto.setPaymentMethod(payment.getPaymentMethod());
        dto.setTransactionReference(payment.getTransactionReference());
        dto.setNotes(payment.getNotes());
        dto.setReceiptNumber(payment.getReceiptNumber());
        dto.setStatus(payment.getStatus());
        dto.setReversalReason(payment.getReversalReason());
        dto.setReversedAt(payment.getReversedAt());
        dto.setCreatedAt(payment.getCreatedAt());
        return dto;
    }
}
