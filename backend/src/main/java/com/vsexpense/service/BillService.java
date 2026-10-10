package com.vsexpense.service;

import com.vsexpense.dto.BillAllocationDto;
import com.vsexpense.dto.BillAllocationPreviewDto;
import com.vsexpense.dto.BillCreateRequest;
import com.vsexpense.dto.BillResponseDto;
import com.vsexpense.entity.*;
import com.vsexpense.enums.*;
import com.vsexpense.exception.BadRequestException;
import com.vsexpense.exception.ResourceNotFoundException;
import com.vsexpense.repository.*;
import com.vsexpense.util.PaiseMathUtil;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class BillService {

    private final BillRepository billRepository;
    private final BillAllocationRepository billAllocationRepository;
    private final ExpenseCategoryRepository categoryRepository;
    private final HouseRepository houseRepository;
    private final RoomRepository roomRepository;
    private final MemberRepository memberRepository;
    private final ExpenseRepository expenseRepository;
    private final AuditLogService auditLogService;

    public BillService(BillRepository billRepository,
                       BillAllocationRepository billAllocationRepository,
                       ExpenseCategoryRepository categoryRepository,
                       HouseRepository houseRepository,
                       RoomRepository roomRepository,
                       MemberRepository memberRepository,
                       ExpenseRepository expenseRepository,
                       AuditLogService auditLogService) {
        this.billRepository = billRepository;
        this.billAllocationRepository = billAllocationRepository;
        this.categoryRepository = categoryRepository;
        this.houseRepository = houseRepository;
        this.roomRepository = roomRepository;
        this.memberRepository = memberRepository;
        this.expenseRepository = expenseRepository;
        this.auditLogService = auditLogService;
    }

    @Transactional(readOnly = true)
    public BillAllocationPreviewDto previewAllocation(BillCreateRequest request) {
        List<Member> targetMembers = resolveUniqueMembers(request.getDistributionMethod(),
                request.getSelectedRoomIds(), request.getSelectedMemberIds(), request.getHouseId());

        if (targetMembers.isEmpty()) {
            throw new BadRequestException("No active members found for the selected rooms or member criteria");
        }

        BigDecimal totalAmount = PaiseMathUtil.formatCurrency(request.getTotalAmount());
        List<BigDecimal> shares = PaiseMathUtil.distributeEqually(totalAmount, targetMembers.size());

        List<BillAllocationPreviewDto.MemberAllocationPreviewItem> items = new ArrayList<>();
        BigDecimal sum = BigDecimal.ZERO;

        for (int i = 0; i < targetMembers.size(); i++) {
            Member m = targetMembers.get(i);
            BigDecimal share = shares.get(i);
            sum = sum.add(share);

            Long roomId = m.getRoom() != null ? m.getRoom().getId() : null;
            String roomNumber = m.getRoom() != null ? m.getRoom().getRoomNumber() : "No Room";
            String houseName = (m.getRoom() != null && m.getRoom().getHouse() != null)
                    ? m.getRoom().getHouse().getName() : "Direct Member";

            items.add(new BillAllocationPreviewDto.MemberAllocationPreviewItem(
                    m.getId(),
                    m.getFullName(),
                    roomId,
                    roomNumber,
                    houseName,
                    share
            ));
        }

        return new BillAllocationPreviewDto(totalAmount, targetMembers.size(), sum, items);
    }

    @Transactional
    public BillResponseDto createBill(BillCreateRequest request) {
        ExpenseCategory category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with ID: " + request.getCategoryId()));

        House house = null;
        if (request.getHouseId() != null) {
            house = houseRepository.findById(request.getHouseId()).orElse(null);
        }

        List<Member> targetMembers = resolveUniqueMembers(request.getDistributionMethod(),
                request.getSelectedRoomIds(), request.getSelectedMemberIds(), request.getHouseId());

        if (targetMembers.isEmpty()) {
            throw new BadRequestException("Cannot create bill: No eligible active members selected");
        }

        BigDecimal totalAmount = PaiseMathUtil.formatCurrency(request.getTotalAmount());
        List<BigDecimal> shares = PaiseMathUtil.distributeEqually(totalAmount, targetMembers.size());

        Bill bill = new Bill();
        bill.setTitle(request.getTitle().trim());
        bill.setCategory(category);
        bill.setHouse(house);
        bill.setTotalAmount(totalAmount);
        bill.setBillingMonth(request.getBillingMonth());
        bill.setBillDate(request.getBillDate());
        bill.setDueDate(request.getDueDate());
        bill.setDistributionMethod(request.getDistributionMethod());
        bill.setDescription(request.getDescription());
        bill.setAttachmentUrl(request.getAttachmentUrl());
        bill.setStatus(BillStatus.ISSUED);
        bill.setTotalMembersAllocated(targetMembers.size());

        Bill savedBill = billRepository.save(bill);

        List<BillAllocation> allocations = new ArrayList<>();
        for (int i = 0; i < targetMembers.size(); i++) {
            Member m = targetMembers.get(i);
            BigDecimal share = shares.get(i);

            BillAllocation alloc = new BillAllocation();
            alloc.setBill(savedBill);
            alloc.setMember(m);
            alloc.setMemberNameSnapshot(m.getFullName());
            if (m.getRoom() != null) {
                alloc.setRoomIdSnapshot(m.getRoom().getId());
                alloc.setRoomNameSnapshot(m.getRoom().getRoomNumber());
                if (m.getRoom().getHouse() != null) {
                    alloc.setHouseNameSnapshot(m.getRoom().getHouse().getName());
                }
            } else {
                alloc.setRoomNameSnapshot("Direct Member");
                alloc.setHouseNameSnapshot("N/A");
            }
            alloc.setAllocatedAmount(share);
            alloc.setPaidAmount(BigDecimal.ZERO);
            alloc.setRemainingBalance(share);
            alloc.setPaymentStatus(PaymentStatus.UNPAID);

            allocations.add(alloc);
        }

        billAllocationRepository.saveAll(allocations);
        savedBill.setAllocations(allocations);

        // Also create a linked shared bill Expense record for holistic financial bookkeeping
        Expense expense = new Expense();
        expense.setTitle("Bill: " + savedBill.getTitle());
        expense.setCategory(category);
        expense.setHouse(house);
        expense.setBill(savedBill);
        expense.setAmount(totalAmount);
        expense.setExpenseDate(savedBill.getBillDate());
        expense.setPayeeVendor(category.getName() + " Provider");
        expense.setPaymentMethod(PaymentMethod.BANK_TRANSFER);
        expense.setDescription("Shared bill for month " + savedBill.getBillingMonth() + " split among " + targetMembers.size() + " members.");
        expense.setIsSharedBill(true);
        expenseRepository.save(expense);

        auditLogService.logAction(AuditActionType.CREATE, "Bill", savedBill.getId().toString(),
                "Created bill '" + savedBill.getTitle() + "' for ₹" + totalAmount + " (" + targetMembers.size() + " members)", null);

        return mapToResponseDto(savedBill);
    }

    @Transactional(readOnly = true)
    public List<BillResponseDto> searchBills(String month, Long categoryId, Long houseId, BillStatus status) {
        return billRepository.searchBills(month, categoryId, houseId, status)
                .stream()
                .map(this::mapToResponseDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public BillResponseDto getBillById(Long id) {
        Bill bill = billRepository.findByIdWithDetails(id)
                .orElseThrow(() -> new ResourceNotFoundException("Bill not found with ID: " + id));
        return mapToResponseDto(bill);
    }

    @Transactional
    public void cancelBill(Long id) {
        Bill bill = billRepository.findByIdWithDetails(id)
                .orElseThrow(() -> new ResourceNotFoundException("Bill not found with ID: " + id));

        // Check if payments exist
        List<BillAllocation> allocations = billAllocationRepository.findByBillId(id);
        boolean hasPayments = allocations.stream().anyMatch(a -> a.getPaidAmount().compareTo(BigDecimal.ZERO) > 0);
        if (hasPayments) {
            throw new BadRequestException("Cannot cancel bill: Active payments exist for this bill. Please reverse all payments first.");
        }

        bill.setStatus(BillStatus.CANCELLED);
        billRepository.save(bill);

        // Delete or mark linked shared bill expense
        expenseRepository.findAll().stream()
                .filter(e -> e.getBill() != null && e.getBill().getId().equals(id))
                .forEach(expenseRepository::delete);

        auditLogService.logAction(AuditActionType.CANCEL, "Bill", id.toString(),
                "Cancelled bill: " + bill.getTitle(), null);
    }

    private List<Member> resolveUniqueMembers(DistributionMethod method, List<Long> roomIds, List<Long> memberIds, Long houseId) {
        Set<Long> uniqueMemberIds = new LinkedHashSet<>();

        if (method == DistributionMethod.ROOM_WISE || method == DistributionMethod.MIXED) {
            if (roomIds != null && !roomIds.isEmpty()) {
                for (Long roomId : roomIds) {
                    List<Member> roomMembers = memberRepository.findByRoomIdAndStatus(roomId, MemberStatus.ACTIVE);
                    for (Member m : roomMembers) {
                        uniqueMemberIds.add(m.getId());
                    }
                }
            } else if (houseId != null) {
                List<Member> houseMembers = memberRepository.findActiveMembersByHouseId(houseId);
                for (Member m : houseMembers) {
                    uniqueMemberIds.add(m.getId());
                }
            }
        }

        if (method == DistributionMethod.MEMBER_WISE || method == DistributionMethod.MIXED) {
            if (memberIds != null && !memberIds.isEmpty()) {
                uniqueMemberIds.addAll(memberIds);
            }
        }

        if (uniqueMemberIds.isEmpty()) {
            return Collections.emptyList();
        }

        return memberRepository.findByIdsWithRoom(new ArrayList<>(uniqueMemberIds))
                .stream()
                .filter(m -> m.getStatus() == MemberStatus.ACTIVE)
                .collect(Collectors.toList());
    }

    private BillResponseDto mapToResponseDto(Bill bill) {
        BillResponseDto dto = new BillResponseDto();
        dto.setId(bill.getId());
        dto.setTitle(bill.getTitle());
        if (bill.getCategory() != null) {
            dto.setCategoryId(bill.getCategory().getId());
            dto.setCategoryName(bill.getCategory().getName());
            dto.setCategoryIcon(bill.getCategory().getIcon());
            dto.setCategoryColor(bill.getCategory().getColor());
        }
        if (bill.getHouse() != null) {
            dto.setHouseId(bill.getHouse().getId());
            dto.setHouseName(bill.getHouse().getName());
        }
        dto.setTotalAmount(bill.getTotalAmount());
        dto.setBillingMonth(bill.getBillingMonth());
        dto.setBillDate(bill.getBillDate());
        dto.setDueDate(bill.getDueDate());
        dto.setDistributionMethod(bill.getDistributionMethod());
        dto.setDescription(bill.getDescription());
        dto.setAttachmentUrl(bill.getAttachmentUrl());
        dto.setStatus(bill.getStatus());
        dto.setTotalMembersAllocated(bill.getTotalMembersAllocated());
        dto.setCreatedAt(bill.getCreatedAt());
        dto.setUpdatedAt(bill.getUpdatedAt());

        List<BillAllocation> allocations = billAllocationRepository.findByBillIdWithMemberDetails(bill.getId());
        BigDecimal totalPaid = BigDecimal.ZERO;
        BigDecimal totalRemaining = BigDecimal.ZERO;

        List<BillAllocationDto> allocDtos = new ArrayList<>();
        for (BillAllocation a : allocations) {
            totalPaid = totalPaid.add(a.getPaidAmount());
            totalRemaining = totalRemaining.add(a.getRemainingBalance());
            allocDtos.add(mapAllocationToDto(a));
        }

        dto.setTotalPaidAmount(totalPaid);
        dto.setTotalRemainingBalance(totalRemaining);
        dto.setAllocations(allocDtos);

        return dto;
    }

    private BillAllocationDto mapAllocationToDto(BillAllocation alloc) {
        BillAllocationDto dto = new BillAllocationDto();
        dto.setId(alloc.getId());
        dto.setBillId(alloc.getBill().getId());
        dto.setBillTitle(alloc.getBill().getTitle());
        dto.setBillingMonth(alloc.getBill().getBillingMonth());
        dto.setBillDate(alloc.getBill().getBillDate());
        dto.setDueDate(alloc.getBill().getDueDate());
        if (alloc.getBill().getCategory() != null) {
            dto.setCategoryName(alloc.getBill().getCategory().getName());
        }
        dto.setMemberId(alloc.getMember().getId());
        dto.setMemberNameSnapshot(alloc.getMemberNameSnapshot());
        dto.setRoomIdSnapshot(alloc.getRoomIdSnapshot());
        dto.setRoomNameSnapshot(alloc.getRoomNameSnapshot());
        dto.setHouseNameSnapshot(alloc.getHouseNameSnapshot());
        dto.setAllocatedAmount(alloc.getAllocatedAmount());
        dto.setPaidAmount(alloc.getPaidAmount());
        dto.setRemainingBalance(alloc.getRemainingBalance());
        dto.setPaymentStatus(alloc.getPaymentStatus());
        dto.setCreatedAt(alloc.getCreatedAt());
        return dto;
    }
}
