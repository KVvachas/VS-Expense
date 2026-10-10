package com.vsexpense.service;

import com.vsexpense.dto.HouseDto;
import com.vsexpense.dto.HouseFinancialSummaryDto;
import com.vsexpense.entity.House;
import com.vsexpense.entity.Room;
import com.vsexpense.enums.AuditActionType;
import com.vsexpense.enums.HouseStatus;
import com.vsexpense.exception.ResourceNotFoundException;
import com.vsexpense.repository.BillAllocationRepository;
import com.vsexpense.repository.ExpenseRepository;
import com.vsexpense.repository.HouseRepository;
import com.vsexpense.repository.MemberRepository;
import com.vsexpense.repository.PaymentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class HouseService {

    private final HouseRepository houseRepository;
    private final MemberRepository memberRepository;
    private final BillAllocationRepository billAllocationRepository;
    private final ExpenseRepository expenseRepository;
    private final AuditLogService auditLogService;

    public HouseService(HouseRepository houseRepository,
                        MemberRepository memberRepository,
                        BillAllocationRepository billAllocationRepository,
                        ExpenseRepository expenseRepository,
                        AuditLogService auditLogService) {
        this.houseRepository = houseRepository;
        this.memberRepository = memberRepository;
        this.billAllocationRepository = billAllocationRepository;
        this.expenseRepository = expenseRepository;
        this.auditLogService = auditLogService;
    }

    @Transactional(readOnly = true)
    public List<HouseDto> getAllHouses(String search, HouseStatus status) {
        List<House> houses;
        if (search != null && !search.trim().isEmpty()) {
            houses = houseRepository.searchHouses(search.trim());
        } else if (status != null) {
            houses = houseRepository.findByStatus(status);
        } else {
            houses = houseRepository.findAll();
        }

        return houses.stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public HouseDto getHouseById(Long id) {
        House house = houseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("House not found with ID: " + id));
        return mapToDto(house);
    }

    @Transactional
    public HouseDto createHouse(HouseDto dto) {
        House house = new House(dto.getName(), dto.getAddress(), dto.getDescription(), dto.getStatus());
        House saved = houseRepository.save(house);

        auditLogService.logAction(AuditActionType.CREATE, "House", saved.getId().toString(),
                "Created house: " + saved.getName(), "Address: " + saved.getAddress());

        return mapToDto(saved);
    }

    @Transactional
    public HouseDto updateHouse(Long id, HouseDto dto) {
        House house = houseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("House not found with ID: " + id));

        house.setName(dto.getName());
        house.setAddress(dto.getAddress());
        house.setDescription(dto.getDescription());
        if (dto.getStatus() != null) {
            house.setStatus(dto.getStatus());
        }

        House updated = houseRepository.save(house);
        auditLogService.logAction(AuditActionType.UPDATE, "House", updated.getId().toString(),
                "Updated house: " + updated.getName(), null);

        return mapToDto(updated);
    }

    @Transactional
    public void deleteOrArchiveHouse(Long id) {
        House house = houseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("House not found with ID: " + id));

        house.setStatus(HouseStatus.ARCHIVED);
        houseRepository.save(house);

        auditLogService.logAction(AuditActionType.DELETE, "House", id.toString(),
                "Archived house: " + house.getName(), null);
    }

    @Transactional(readOnly = true)
    public HouseFinancialSummaryDto getHouseFinancialSummary(Long houseId) {
        House house = houseRepository.findById(houseId)
                .orElseThrow(() -> new ResourceNotFoundException("House not found with ID: " + houseId));

        HouseFinancialSummaryDto summary = new HouseFinancialSummaryDto();
        summary.setHouseId(house.getId());
        summary.setHouseName(house.getName());

        int roomCount = house.getRooms() != null ? house.getRooms().size() : 0;
        int memberCount = 0;
        if (house.getRooms() != null) {
            for (Room r : house.getRooms()) {
                if (r.getMembers() != null) {
                    memberCount += (int) r.getMembers().stream()
                            .filter(m -> m.getStatus() == com.vsexpense.enums.MemberStatus.ACTIVE).count();
                }
            }
        }

        summary.setTotalRooms(roomCount);
        summary.setTotalMembers(memberCount);

        // Aggregate house-level billed and paid
        BigDecimal totalBilled = BigDecimal.ZERO;
        BigDecimal totalPaid = BigDecimal.ZERO;
        BigDecimal totalOutstanding = BigDecimal.ZERO;

        List<com.vsexpense.entity.BillAllocation> allocations = billAllocationRepository.findAll();
        for (var alloc : allocations) {
            if (alloc.getRoomIdSnapshot() != null && house.getRooms() != null) {
                boolean matchesHouse = house.getRooms().stream().anyMatch(r -> r.getId().equals(alloc.getRoomIdSnapshot()));
                if (matchesHouse || (alloc.getHouseNameSnapshot() != null && alloc.getHouseNameSnapshot().equalsIgnoreCase(house.getName()))) {
                    totalBilled = totalBilled.add(alloc.getAllocatedAmount());
                    totalPaid = totalPaid.add(alloc.getPaidAmount());
                    totalOutstanding = totalOutstanding.add(alloc.getRemainingBalance());
                }
            }
        }

        summary.setTotalBilled(totalBilled);
        summary.setTotalCollected(totalPaid);
        summary.setTotalOutstanding(totalOutstanding);

        // House expenses
        BigDecimal totalExpenses = expenseRepository.findAll().stream()
                .filter(e -> e.getHouse() != null && e.getHouse().getId().equals(houseId))
                .map(com.vsexpense.entity.Expense::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        summary.setTotalExpenses(totalExpenses);

        return summary;
    }

    private HouseDto mapToDto(House house) {
        HouseDto dto = new HouseDto();
        dto.setId(house.getId());
        dto.setName(house.getName());
        dto.setAddress(house.getAddress());
        dto.setDescription(house.getDescription());
        dto.setStatus(house.getStatus());
        dto.setCreatedAt(house.getCreatedAt());
        dto.setUpdatedAt(house.getUpdatedAt());

        if (house.getRooms() != null) {
            dto.setRoomCount(house.getRooms().size());
            int members = 0;
            for (Room r : house.getRooms()) {
                if (r.getMembers() != null) {
                    members += (int) r.getMembers().stream()
                            .filter(m -> m.getStatus() == com.vsexpense.enums.MemberStatus.ACTIVE).count();
                }
            }
            dto.setMemberCount(members);
        }

        return dto;
    }
}
