package com.vsexpense.service;

import com.vsexpense.dto.ExpenseCategoryDto;
import com.vsexpense.entity.ExpenseCategory;
import com.vsexpense.enums.AuditActionType;
import com.vsexpense.exception.DuplicateResourceException;
import com.vsexpense.exception.ResourceNotFoundException;
import com.vsexpense.repository.ExpenseCategoryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ExpenseCategoryService {

    private final ExpenseCategoryRepository categoryRepository;
    private final AuditLogService auditLogService;

    public ExpenseCategoryService(ExpenseCategoryRepository categoryRepository,
                                  AuditLogService auditLogService) {
        this.categoryRepository = categoryRepository;
        this.auditLogService = auditLogService;
    }

    @Transactional(readOnly = true)
    public List<ExpenseCategoryDto> getAllCategories() {
        return categoryRepository.findAll().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public ExpenseCategoryDto getCategoryById(Long id) {
        ExpenseCategory category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with ID: " + id));
        return mapToDto(category);
    }

    @Transactional
    public ExpenseCategoryDto createCategory(ExpenseCategoryDto dto) {
        String code = dto.getCode().trim().toUpperCase();
        if (categoryRepository.existsByCodeIgnoreCase(code)) {
            throw new DuplicateResourceException("Category code already exists: " + code);
        }
        if (categoryRepository.existsByNameIgnoreCase(dto.getName().trim())) {
            throw new DuplicateResourceException("Category name already exists: " + dto.getName());
        }

        ExpenseCategory category = new ExpenseCategory(
                dto.getName().trim(),
                code,
                dto.getDescription(),
                dto.getIcon(),
                dto.getColor(),
                false
        );

        ExpenseCategory saved = categoryRepository.save(category);
        auditLogService.logAction(AuditActionType.CREATE, "ExpenseCategory", saved.getId().toString(),
                "Created category: " + saved.getName(), null);

        return mapToDto(saved);
    }

    @Transactional
    public ExpenseCategoryDto updateCategory(Long id, ExpenseCategoryDto dto) {
        ExpenseCategory category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with ID: " + id));

        category.setName(dto.getName().trim());
        category.setDescription(dto.getDescription());
        if (dto.getIcon() != null) category.setIcon(dto.getIcon());
        if (dto.getColor() != null) category.setColor(dto.getColor());

        ExpenseCategory updated = categoryRepository.save(category);
        auditLogService.logAction(AuditActionType.UPDATE, "ExpenseCategory", updated.getId().toString(),
                "Updated category: " + updated.getName(), null);

        return mapToDto(updated);
    }

    private ExpenseCategoryDto mapToDto(ExpenseCategory category) {
        ExpenseCategoryDto dto = new ExpenseCategoryDto();
        dto.setId(category.getId());
        dto.setName(category.getName());
        dto.setCode(category.getCode());
        dto.setDescription(category.getDescription());
        dto.setIcon(category.getIcon());
        dto.setColor(category.getColor());
        dto.setIsSystemDefault(category.getIsSystemDefault());
        dto.setCreatedAt(category.getCreatedAt());
        return dto;
    }
}
