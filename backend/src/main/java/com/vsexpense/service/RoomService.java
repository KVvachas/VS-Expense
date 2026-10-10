package com.vsexpense.service;

import com.vsexpense.dto.RoomDto;
import com.vsexpense.dto.RoomFinancialSummaryDto;
import com.vsexpense.entity.House;
import com.vsexpense.entity.Member;
import com.vsexpense.entity.Room;
import com.vsexpense.enums.AuditActionType;
import com.vsexpense.enums.MemberStatus;
import com.vsexpense.enums.RoomStatus;
import com.vsexpense.exception.DuplicateResourceException;
import com.vsexpense.exception.ResourceNotFoundException;
import com.vsexpense.repository.BillAllocationRepository;
import com.vsexpense.repository.HouseRepository;
import com.vsexpense.repository.MemberRepository;
import com.vsexpense.repository.RoomRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class RoomService {

    private final RoomRepository roomRepository;
    private final HouseRepository houseRepository;
    private final MemberRepository memberRepository;
    private final BillAllocationRepository billAllocationRepository;
    private final AuditLogService auditLogService;

    public RoomService(RoomRepository roomRepository,
                       HouseRepository houseRepository,
                       MemberRepository memberRepository,
                       BillAllocationRepository billAllocationRepository,
                       AuditLogService auditLogService) {
        this.roomRepository = roomRepository;
        this.houseRepository = houseRepository;
        this.memberRepository = memberRepository;
        this.billAllocationRepository = billAllocationRepository;
        this.auditLogService = auditLogService;
    }

    @Transactional(readOnly = true)
    public List<RoomDto> getAllRooms(Long houseId) {
        List<Room> rooms = roomRepository.findAllWithHouse(houseId);
        return rooms.stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public RoomDto getRoomById(Long id) {
        Room room = roomRepository.findByIdWithHouse(id)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with ID: " + id));
        return mapToDto(room);
    }

    @Transactional
    public RoomDto createRoom(RoomDto dto) {
        House house = houseRepository.findById(dto.getHouseId())
                .orElseThrow(() -> new ResourceNotFoundException("House not found with ID: " + dto.getHouseId()));

        if (roomRepository.existsByHouseIdAndRoomNumberIgnoreCase(dto.getHouseId(), dto.getRoomNumber().trim())) {
            throw new DuplicateResourceException("Room '" + dto.getRoomNumber() + "' already exists in house: " + house.getName());
        }

        Room room = new Room(house, dto.getRoomNumber().trim(), dto.getCapacity(), dto.getDescription(), dto.getStatus());
        Room saved = roomRepository.save(room);

        auditLogService.logAction(AuditActionType.CREATE, "Room", saved.getId().toString(),
                "Created room: " + saved.getRoomNumber() + " in " + house.getName(), null);

        return mapToDto(saved);
    }

    @Transactional
    public RoomDto updateRoom(Long id, RoomDto dto) {
        Room room = roomRepository.findByIdWithHouse(id)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with ID: " + id));

        // Check if room number changed and duplicates another
        if (!room.getRoomNumber().equalsIgnoreCase(dto.getRoomNumber().trim())) {
            if (roomRepository.existsByHouseIdAndRoomNumberIgnoreCase(room.getHouse().getId(), dto.getRoomNumber().trim())) {
                throw new DuplicateResourceException("Room '" + dto.getRoomNumber() + "' already exists in house: " + room.getHouse().getName());
            }
        }

        room.setRoomNumber(dto.getRoomNumber().trim());
        room.setCapacity(dto.getCapacity());
        room.setDescription(dto.getDescription());
        if (dto.getStatus() != null) {
            room.setStatus(dto.getStatus());
        }

        Room updated = roomRepository.save(room);
        auditLogService.logAction(AuditActionType.UPDATE, "Room", updated.getId().toString(),
                "Updated room: " + updated.getRoomNumber(), null);

        return mapToDto(updated);
    }

    @Transactional
    public void deleteRoom(Long id) {
        Room room = roomRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with ID: " + id));

        // Check if active members exist
        List<Member> members = memberRepository.findByRoomId(id);
        if (!members.isEmpty()) {
            room.setStatus(RoomStatus.INACTIVE);
            roomRepository.save(room);
        } else {
            roomRepository.delete(room);
        }

        auditLogService.logAction(AuditActionType.DELETE, "Room", id.toString(),
                "Deleted/Deactivated room: " + room.getRoomNumber(), null);
    }

    @Transactional(readOnly = true)
    public RoomFinancialSummaryDto getRoomFinancialSummary(Long roomId) {
        Room room = roomRepository.findByIdWithHouse(roomId)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with ID: " + roomId));

        RoomFinancialSummaryDto summary = new RoomFinancialSummaryDto();
        summary.setRoomId(room.getId());
        summary.setRoomNumber(room.getRoomNumber());
        summary.setHouseId(room.getHouse().getId());
        summary.setHouseName(room.getHouse().getName());
        summary.setCapacity(room.getCapacity());

        List<Member> activeMembers = memberRepository.findByRoomIdAndStatus(roomId, MemberStatus.ACTIVE);
        summary.setActiveMembers(activeMembers.size());

        BigDecimal totalBilled = BigDecimal.ZERO;
        BigDecimal totalPaid = BigDecimal.ZERO;
        BigDecimal totalOutstanding = BigDecimal.ZERO;

        List<com.vsexpense.entity.BillAllocation> allocations = billAllocationRepository.findAll();
        for (var alloc : allocations) {
            if (roomId.equals(alloc.getRoomIdSnapshot())) {
                totalBilled = totalBilled.add(alloc.getAllocatedAmount());
                totalPaid = totalPaid.add(alloc.getPaidAmount());
                totalOutstanding = totalOutstanding.add(alloc.getRemainingBalance());
            }
        }

        summary.setTotalBilled(totalBilled);
        summary.setTotalPaid(totalPaid);
        summary.setTotalOutstanding(totalOutstanding);

        return summary;
    }

    private RoomDto mapToDto(Room room) {
        RoomDto dto = new RoomDto();
        dto.setId(room.getId());
        if (room.getHouse() != null) {
            dto.setHouseId(room.getHouse().getId());
            dto.setHouseName(room.getHouse().getName());
        }
        dto.setRoomNumber(room.getRoomNumber());
        dto.setCapacity(room.getCapacity());
        dto.setDescription(room.getDescription());
        dto.setStatus(room.getStatus());
        dto.setCreatedAt(room.getCreatedAt());
        dto.setUpdatedAt(room.getUpdatedAt());

        if (room.getMembers() != null) {
            long activeCount = room.getMembers().stream()
                    .filter(m -> m.getStatus() == MemberStatus.ACTIVE).count();
            dto.setCurrentOccupancy((int) activeCount);
        }

        return dto;
    }
}
