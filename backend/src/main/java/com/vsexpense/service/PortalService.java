package com.vsexpense.service;

import com.vsexpense.dto.BillAllocationDto;
import com.vsexpense.dto.MemberDto;
import com.vsexpense.dto.MemberPortalDto;
import com.vsexpense.dto.PaymentResponseDto;
import com.vsexpense.entity.BillAllocation;
import com.vsexpense.entity.Member;
import com.vsexpense.entity.Payment;
import com.vsexpense.enums.BillStatus;
import com.vsexpense.enums.MemberStatus;
import com.vsexpense.exception.ResourceNotFoundException;
import com.vsexpense.exception.UnauthorizedException;
import com.vsexpense.repository.BillAllocationRepository;
import com.vsexpense.repository.MemberRepository;
import com.vsexpense.repository.PaymentRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class PortalService {

    private final MemberRepository memberRepository;
    private final MemberService memberService;
    private final BillAllocationRepository billAllocationRepository;
    private final PaymentRepository paymentRepository;
    private final SystemSettingService systemSettingService;

    public PortalService(MemberRepository memberRepository,
                         MemberService memberService,
                         BillAllocationRepository billAllocationRepository,
                         PaymentRepository paymentRepository,
                         SystemSettingService systemSettingService) {
        this.memberRepository = memberRepository;
        this.memberService = memberService;
        this.billAllocationRepository = billAllocationRepository;
        this.paymentRepository = paymentRepository;
        this.systemSettingService = systemSettingService;
    }

    @Transactional(readOnly = true)
    public MemberPortalDto getMemberPortalDashboard(Long optionalMemberId) {
        Long memberId = resolveCurrentMemberId(optionalMemberId);

        Member member = memberRepository.findByIdWithRoomAndHouse(memberId)
                .orElseThrow(() -> new ResourceNotFoundException("Member record not found for ID: " + memberId));

        MemberDto memberDto = memberService.mapToDto(member);

        // Roommates
        List<MemberDto> roommates = new ArrayList<>();
        if (member.getRoom() != null) {
            roommates = memberRepository.findByRoomIdAndStatus(member.getRoom().getId(), MemberStatus.ACTIVE)
                    .stream()
                    .filter(m -> !m.getId().equals(member.getId()))
                    .map(memberService::mapToDto)
                    .collect(Collectors.toList());
        }

        // Allocations (excluding cancelled bills)
        List<BillAllocation> allocations = billAllocationRepository.findByMemberIdWithBill(memberId)
                .stream()
                .filter(ba -> ba.getBill() != null && ba.getBill().getStatus() != BillStatus.CANCELLED)
                .collect(Collectors.toList());

        BigDecimal totalBilled = BigDecimal.ZERO;
        BigDecimal totalPaid = BigDecimal.ZERO;
        BigDecimal outstandingBalance = BigDecimal.ZERO;
        int unpaidCount = 0;

        List<BillAllocationDto> pendingAllocations = new ArrayList<>();
        List<BillAllocationDto> settledAllocations = new ArrayList<>();

        for (BillAllocation ba : allocations) {
            totalBilled = totalBilled.add(ba.getAllocatedAmount());
            totalPaid = totalPaid.add(ba.getPaidAmount());
            outstandingBalance = outstandingBalance.add(ba.getRemainingBalance());

            BillAllocationDto dto = mapAllocationToDto(ba);

            if (ba.getRemainingBalance().compareTo(BigDecimal.ZERO) > 0) {
                unpaidCount++;
                pendingAllocations.add(dto);
            } else {
                settledAllocations.add(dto);
            }
        }

        // Payments
        List<Payment> payments = paymentRepository.searchPayments(memberId, null, null, null, null, null);
        List<PaymentResponseDto> paymentDtos = payments.stream()
                .map(this::mapPaymentToDto)
                .collect(Collectors.toList());

        // System Settings
        Map<String, String> settings = systemSettingService.getAllSettingsAsMap();

        MemberPortalDto portal = new MemberPortalDto();
        portal.setMember(memberDto);
        portal.setRoommates(roommates);
        portal.setTotalBilled(totalBilled);
        portal.setTotalPaid(totalPaid);
        portal.setOutstandingBalance(outstandingBalance);
        portal.setUnpaidBillsCount(unpaidCount);
        portal.setPendingAllocations(pendingAllocations);
        portal.setSettledAllocations(settledAllocations);
        portal.setPayments(paymentDtos);
        portal.setSystemSettings(settings);

        return portal;
    }

    private Long resolveCurrentMemberId(Long optionalMemberId) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            throw new UnauthorizedException("Authentication required");
        }

        String principalName = auth.getName();
        if (principalName.startsWith("member:")) {
            try {
                return Long.parseLong(principalName.substring(7));
            } catch (NumberFormatException e) {
                throw new UnauthorizedException("Invalid member token");
            }
        }

        // If authenticated as admin, allow previewing a specific member if provided
        if (optionalMemberId != null) {
            return optionalMemberId;
        }

        // Admin default to first active member
        return memberRepository.findByStatus(MemberStatus.ACTIVE).stream()
                .findFirst()
                .map(Member::getId)
                .orElseThrow(() -> new ResourceNotFoundException("No active members found"));
    }

    private BillAllocationDto mapAllocationToDto(BillAllocation ba) {
        BillAllocationDto dto = new BillAllocationDto();
        dto.setId(ba.getId());
        dto.setMemberId(ba.getMember().getId());
        dto.setMemberNameSnapshot(ba.getMemberNameSnapshot());
        dto.setRoomIdSnapshot(ba.getRoomIdSnapshot());
        dto.setRoomNameSnapshot(ba.getRoomNameSnapshot());
        dto.setHouseNameSnapshot(ba.getHouseNameSnapshot());
        dto.setAllocatedAmount(ba.getAllocatedAmount());
        dto.setPaidAmount(ba.getPaidAmount());
        dto.setRemainingBalance(ba.getRemainingBalance());
        dto.setPaymentStatus(ba.getPaymentStatus());
        dto.setCreatedAt(ba.getCreatedAt());

        if (ba.getBill() != null) {
            dto.setBillId(ba.getBill().getId());
            dto.setBillTitle(ba.getBill().getTitle());
            dto.setBillingMonth(ba.getBill().getBillingMonth());
            dto.setBillDate(ba.getBill().getBillDate());
            dto.setDueDate(ba.getBill().getDueDate());
            if (ba.getBill().getCategory() != null) {
                dto.setCategoryName(ba.getBill().getCategory().getName());
            }
        }

        return dto;
    }

    private PaymentResponseDto mapPaymentToDto(Payment p) {
        PaymentResponseDto dto = new PaymentResponseDto();
        dto.setId(p.getId());
        dto.setReceiptNumber(p.getReceiptNumber());
        dto.setMemberId(p.getMember().getId());
        dto.setMemberName(p.getMember().getFullName());
        dto.setBillAllocationId(p.getBillAllocation().getId());
        if (p.getBillAllocation().getBill() != null) {
            dto.setBillTitle(p.getBillAllocation().getBill().getTitle());
        }
        dto.setAmountPaid(p.getAmountPaid());
        dto.setPaymentDate(p.getPaymentDate());
        dto.setPaymentMethod(p.getPaymentMethod());
        dto.setTransactionReference(p.getTransactionReference());
        dto.setStatus(p.getStatus());
        dto.setReversalReason(p.getReversalReason());
        dto.setReversedAt(p.getReversedAt());
        dto.setNotes(p.getNotes());
        dto.setCreatedAt(p.getCreatedAt());
        return dto;
    }
}
