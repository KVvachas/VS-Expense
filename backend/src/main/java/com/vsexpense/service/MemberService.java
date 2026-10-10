package com.vsexpense.service;

import com.vsexpense.dto.MemberDto;
import com.vsexpense.dto.MemberFinancialSummaryDto;
import com.vsexpense.entity.BillAllocation;
import com.vsexpense.entity.Member;
import com.vsexpense.entity.Room;
import com.vsexpense.enums.AuditActionType;
import com.vsexpense.enums.MemberStatus;
import com.vsexpense.enums.PaymentStatus;
import com.vsexpense.exception.BadRequestException;
import com.vsexpense.exception.ResourceNotFoundException;
import com.vsexpense.repository.BillAllocationRepository;
import com.vsexpense.repository.MemberRepository;
import com.vsexpense.repository.RoomRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class MemberService {

    private final MemberRepository memberRepository;
    private final RoomRepository roomRepository;
    private final BillAllocationRepository billAllocationRepository;
    private final AuditLogService auditLogService;

    public MemberService(MemberRepository memberRepository,
                         RoomRepository roomRepository,
                         BillAllocationRepository billAllocationRepository,
                         AuditLogService auditLogService) {
        this.memberRepository = memberRepository;
        this.roomRepository = roomRepository;
        this.billAllocationRepository = billAllocationRepository;
        this.auditLogService = auditLogService;
    }

    @Transactional(readOnly = true)
    public List<MemberDto> searchMembers(MemberStatus status, Long roomId, Long houseId, String search) {
        return memberRepository.searchMembers(status, roomId, houseId, search)
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public MemberDto getMemberById(Long id) {
        Member member = memberRepository.findByIdWithRoomAndHouse(id)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found with ID: " + id));
        return mapToDto(member);
    }

    @Transactional
    public MemberDto createMember(MemberDto dto) {
        Room room = null;
        if (dto.getRoomId() != null) {
            room = roomRepository.findByIdWithHouse(dto.getRoomId())
                    .orElseThrow(() -> new ResourceNotFoundException("Room not found with ID: " + dto.getRoomId()));
            
            // Validate capacity
            long currentOccupancy = memberRepository.findByRoomIdAndStatus(dto.getRoomId(), MemberStatus.ACTIVE).size();
            if (currentOccupancy >= room.getCapacity()) {
                throw new BadRequestException("Room " + room.getRoomNumber() + " is already at maximum capacity (" + room.getCapacity() + ")");
            }
        }

        Member member = new Member(
                dto.getFullName().trim(),
                dto.getPhone().trim(),
                dto.getEmail() != null ? dto.getEmail().trim() : null,
                room,
                dto.getJoiningDate(),
                dto.getStatus(),
                dto.getNotes()
        );

        Member saved = memberRepository.save(member);
        auditLogService.logAction(AuditActionType.CREATE, "Member", saved.getId().toString(),
                "Added member: " + saved.getFullName(), "Phone: " + saved.getPhone());

        return mapToDto(saved);
    }

    @Transactional
    public MemberDto updateMember(Long id, MemberDto dto) {
        Member member = memberRepository.findByIdWithRoomAndHouse(id)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found with ID: " + id));

        member.setFullName(dto.getFullName().trim());
        member.setPhone(dto.getPhone().trim());
        member.setEmail(dto.getEmail() != null ? dto.getEmail().trim() : null);
        member.setJoiningDate(dto.getJoiningDate());
        member.setNotes(dto.getNotes());

        if (dto.getStatus() != null) {
            member.setStatus(dto.getStatus());
        }

        // Handle Room assignment / transfer
        if (dto.getRoomId() != null) {
            if (member.getRoom() == null || !member.getRoom().getId().equals(dto.getRoomId())) {
                Room newRoom = roomRepository.findByIdWithHouse(dto.getRoomId())
                        .orElseThrow(() -> new ResourceNotFoundException("Room not found with ID: " + dto.getRoomId()));
                
                long currentOccupancy = memberRepository.findByRoomIdAndStatus(dto.getRoomId(), MemberStatus.ACTIVE).size();
                if (currentOccupancy >= newRoom.getCapacity()) {
                    throw new BadRequestException("Target Room " + newRoom.getRoomNumber() + " is at maximum capacity (" + newRoom.getCapacity() + ")");
                }
                member.setRoom(newRoom);
            }
        } else {
            member.setRoom(null);
        }

        Member updated = memberRepository.save(member);
        auditLogService.logAction(AuditActionType.UPDATE, "Member", updated.getId().toString(),
                "Updated member: " + updated.getFullName(), null);

        return mapToDto(updated);
    }

    @Transactional
    public void deactivateMember(Long id) {
        Member member = memberRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found with ID: " + id));

        member.setStatus(MemberStatus.INACTIVE);
        memberRepository.save(member);

        auditLogService.logAction(AuditActionType.UPDATE, "Member", id.toString(),
                "Deactivated member: " + member.getFullName(), null);
    }

    @Transactional(readOnly = true)
    public MemberFinancialSummaryDto getMemberFinancialSummary(Long memberId) {
        Member member = memberRepository.findByIdWithRoomAndHouse(memberId)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found with ID: " + memberId));

        List<BillAllocation> allocations = billAllocationRepository.findByMemberId(memberId);

        BigDecimal totalBilled = BigDecimal.ZERO;
        BigDecimal totalPaid = BigDecimal.ZERO;
        BigDecimal totalOutstanding = BigDecimal.ZERO;
        int unpaidBills = 0;

        for (BillAllocation alloc : allocations) {
            if (alloc.getBill().getStatus() != com.vsexpense.enums.BillStatus.CANCELLED) {
                totalBilled = totalBilled.add(alloc.getAllocatedAmount());
                totalPaid = totalPaid.add(alloc.getPaidAmount());
                totalOutstanding = totalOutstanding.add(alloc.getRemainingBalance());
                if (alloc.getPaymentStatus() != PaymentStatus.PAID) {
                    unpaidBills++;
                }
            }
        }

        MemberFinancialSummaryDto summary = new MemberFinancialSummaryDto();
        summary.setMemberId(member.getId());
        summary.setFullName(member.getFullName());
        summary.setPhone(member.getPhone());
        summary.setEmail(member.getEmail());
        if (member.getRoom() != null) {
            summary.setRoomId(member.getRoom().getId());
            summary.setRoomNumber(member.getRoom().getRoomNumber());
            if (member.getRoom().getHouse() != null) {
                summary.setHouseName(member.getRoom().getHouse().getName());
            }
        }
        summary.setJoiningDate(member.getJoiningDate());
        summary.setStatus(member.getStatus());
        summary.setTotalBilled(totalBilled);
        summary.setTotalPaid(totalPaid);
        summary.setOutstandingBalance(totalOutstanding);
        summary.setTotalBillsCount(allocations.size());
        summary.setUnpaidBillsCount(unpaidBills);

        return summary;
    }

    public MemberDto mapToDto(Member member) {
        MemberDto dto = new MemberDto();
        dto.setId(member.getId());
        dto.setFullName(member.getFullName());
        dto.setPhone(member.getPhone());
        dto.setEmail(member.getEmail());
        if (member.getRoom() != null) {
            dto.setRoomId(member.getRoom().getId());
            dto.setRoomNumber(member.getRoom().getRoomNumber());
            if (member.getRoom().getHouse() != null) {
                dto.setHouseId(member.getRoom().getHouse().getId());
                dto.setHouseName(member.getRoom().getHouse().getName());
            }
        }
        dto.setJoiningDate(member.getJoiningDate());
        dto.setStatus(member.getStatus());
        dto.setNotes(member.getNotes());
        dto.setCreatedAt(member.getCreatedAt());
        dto.setUpdatedAt(member.getUpdatedAt());
        return dto;
    }
}
