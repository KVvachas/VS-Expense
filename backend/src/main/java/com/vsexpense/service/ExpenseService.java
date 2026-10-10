package com.vsexpense.service;

import com.vsexpense.dto.ExpenseCreateRequest;
import com.vsexpense.dto.ExpenseResponseDto;
import com.vsexpense.entity.*;
import com.vsexpense.enums.AuditActionType;
import com.vsexpense.enums.PaymentMethod;
import com.vsexpense.exception.ResourceNotFoundException;
import com.vsexpense.repository.*;
import com.vsexpense.util.PaiseMathUtil;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ExpenseService {

    private final ExpenseRepository expenseRepository;
    private final ExpenseCategoryRepository categoryRepository;
    private final HouseRepository houseRepository;
    private final RoomRepository roomRepository;
    private final BillRepository billRepository;
    private final AuditLogService auditLogService;

    public ExpenseService(ExpenseRepository expenseRepository,
                          ExpenseCategoryRepository categoryRepository,
                          HouseRepository houseRepository,
                          RoomRepository roomRepository,
                          BillRepository billRepository,
                          AuditLogService auditLogService) {
        this.expenseRepository = expenseRepository;
        this.categoryRepository = categoryRepository;
        this.houseRepository = houseRepository;
        this.roomRepository = roomRepository;
        this.billRepository = billRepository;
        this.auditLogService = auditLogService;
    }

    @Transactional(readOnly = true)
    public List<ExpenseResponseDto> searchExpenses(Long categoryId, Long houseId, Long roomId,
                                                   PaymentMethod paymentMethod, LocalDate startDate, LocalDate endDate, Boolean isSharedBill) {
        return expenseRepository.searchExpenses(categoryId, houseId, roomId, paymentMethod, startDate, endDate, isSharedBill)
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public ExpenseResponseDto getExpenseById(Long id) {
        Expense expense = expenseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Expense not found with ID: " + id));
        return mapToDto(expense);
    }

    @Transactional
    public ExpenseResponseDto createExpense(ExpenseCreateRequest request) {
        ExpenseCategory category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with ID: " + request.getCategoryId()));

        House house = null;
        if (request.getHouseId() != null) {
            house = houseRepository.findById(request.getHouseId()).orElse(null);
        }

        Room room = null;
        if (request.getRoomId() != null) {
            room = roomRepository.findById(request.getRoomId()).orElse(null);
        }

        Bill bill = null;
        if (request.getBillId() != null) {
            bill = billRepository.findById(request.getBillId()).orElse(null);
        }

        BigDecimal amount = PaiseMathUtil.formatCurrency(request.getAmount());

        Expense expense = new Expense();
        expense.setTitle(request.getTitle().trim());
        expense.setCategory(category);
        expense.setHouse(house);
        expense.setRoom(room);
        expense.setBill(bill);
        expense.setAmount(amount);
        expense.setExpenseDate(request.getExpenseDate());
        expense.setPayeeVendor(request.getPayeeVendor());
        expense.setPaymentMethod(request.getPaymentMethod());
        expense.setDescription(request.getDescription());
        expense.setReceiptUrl(request.getReceiptUrl());
        expense.setIsSharedBill(request.getIsSharedBill() != null ? request.getIsSharedBill() : false);

        Expense saved = expenseRepository.save(expense);

        auditLogService.logAction(AuditActionType.CREATE, "Expense", saved.getId().toString(),
                "Recorded expense: " + saved.getTitle() + " for ₹" + saved.getAmount(), null);

        return mapToDto(saved);
    }

    @Transactional
    public ExpenseResponseDto updateExpense(Long id, ExpenseCreateRequest request) {
        Expense expense = expenseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Expense not found with ID: " + id));

        ExpenseCategory category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with ID: " + request.getCategoryId()));

        House house = null;
        if (request.getHouseId() != null) {
            house = houseRepository.findById(request.getHouseId()).orElse(null);
        }

        Room room = null;
        if (request.getRoomId() != null) {
            room = roomRepository.findById(request.getRoomId()).orElse(null);
        }

        expense.setTitle(request.getTitle().trim());
        expense.setCategory(category);
        expense.setHouse(house);
        expense.setRoom(room);
        expense.setAmount(PaiseMathUtil.formatCurrency(request.getAmount()));
        expense.setExpenseDate(request.getExpenseDate());
        expense.setPayeeVendor(request.getPayeeVendor());
        expense.setPaymentMethod(request.getPaymentMethod());
        expense.setDescription(request.getDescription());
        expense.setReceiptUrl(request.getReceiptUrl());

        Expense updated = expenseRepository.save(expense);
        auditLogService.logAction(AuditActionType.UPDATE, "Expense", updated.getId().toString(),
                "Updated expense: " + updated.getTitle(), null);

        return mapToDto(updated);
    }

    @Transactional
    public void deleteExpense(Long id) {
        Expense expense = expenseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Expense not found with ID: " + id));

        expenseRepository.delete(expense);
        auditLogService.logAction(AuditActionType.DELETE, "Expense", id.toString(),
                "Deleted expense: " + expense.getTitle(), null);
    }

    private ExpenseResponseDto mapToDto(Expense expense) {
        ExpenseResponseDto dto = new ExpenseResponseDto();
        dto.setId(expense.getId());
        dto.setTitle(expense.getTitle());
        if (expense.getCategory() != null) {
            dto.setCategoryId(expense.getCategory().getId());
            dto.setCategoryName(expense.getCategory().getName());
            dto.setCategoryIcon(expense.getCategory().getIcon());
            dto.setCategoryColor(expense.getCategory().getColor());
        }
        if (expense.getHouse() != null) {
            dto.setHouseId(expense.getHouse().getId());
            dto.setHouseName(expense.getHouse().getName());
        }
        if (expense.getRoom() != null) {
            dto.setRoomId(expense.getRoom().getId());
            dto.setRoomNumber(expense.getRoom().getRoomNumber());
        }
        if (expense.getBill() != null) {
            dto.setBillId(expense.getBill().getId());
            dto.setBillTitle(expense.getBill().getTitle());
        }
        dto.setAmount(expense.getAmount());
        dto.setExpenseDate(expense.getExpenseDate());
        dto.setPayeeVendor(expense.getPayeeVendor());
        dto.setPaymentMethod(expense.getPaymentMethod());
        dto.setDescription(expense.getDescription());
        dto.setReceiptUrl(expense.getReceiptUrl());
        dto.setIsSharedBill(expense.getIsSharedBill());
        dto.setCreatedAt(expense.getCreatedAt());
        return dto;
    }
}
