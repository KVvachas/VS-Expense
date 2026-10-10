package com.vsexpense.dto;

import com.vsexpense.enums.BillStatus;
import com.vsexpense.enums.DistributionMethod;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;

public class BillResponseDto {
    private Long id;
    private String title;
    private Long categoryId;
    private String categoryName;
    private String categoryIcon;
    private String categoryColor;
    private Long houseId;
    private String houseName;
    private BigDecimal totalAmount;
    private String billingMonth;
    private LocalDate billDate;
    private LocalDate dueDate;
    private DistributionMethod distributionMethod;
    private String description;
    private String attachmentUrl;
    private BillStatus status;
    private Integer totalMembersAllocated;
    private BigDecimal totalPaidAmount = BigDecimal.ZERO;
    private BigDecimal totalRemainingBalance = BigDecimal.ZERO;
    private List<BillAllocationDto> allocations = new ArrayList<>();
    private OffsetDateTime createdAt;
    private OffsetDateTime updatedAt;

    public BillResponseDto() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public Long getCategoryId() { return categoryId; }
    public void setCategoryId(Long categoryId) { this.categoryId = categoryId; }

    public String getCategoryName() { return categoryName; }
    public void setCategoryName(String categoryName) { this.categoryName = categoryName; }

    public String getCategoryIcon() { return categoryIcon; }
    public void setCategoryIcon(String categoryIcon) { this.categoryIcon = categoryIcon; }

    public String getCategoryColor() { return categoryColor; }
    public void setCategoryColor(String categoryColor) { this.categoryColor = categoryColor; }

    public Long getHouseId() { return houseId; }
    public void setHouseId(Long houseId) { this.houseId = houseId; }

    public String getHouseName() { return houseName; }
    public void setHouseName(String houseName) { this.houseName = houseName; }

    public BigDecimal getTotalAmount() { return totalAmount; }
    public void setTotalAmount(BigDecimal totalAmount) { this.totalAmount = totalAmount; }

    public String getBillingMonth() { return billingMonth; }
    public void setBillingMonth(String billingMonth) { this.billingMonth = billingMonth; }

    public LocalDate getBillDate() { return billDate; }
    public void setBillDate(LocalDate billDate) { this.billDate = billDate; }

    public LocalDate getDueDate() { return dueDate; }
    public void setDueDate(LocalDate dueDate) { this.dueDate = dueDate; }

    public DistributionMethod getDistributionMethod() { return distributionMethod; }
    public void setDistributionMethod(DistributionMethod distributionMethod) { this.distributionMethod = distributionMethod; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getAttachmentUrl() { return attachmentUrl; }
    public void setAttachmentUrl(String attachmentUrl) { this.attachmentUrl = attachmentUrl; }

    public BillStatus getStatus() { return status; }
    public void setStatus(BillStatus status) { this.status = status; }

    public Integer getTotalMembersAllocated() { return totalMembersAllocated; }
    public void setTotalMembersAllocated(Integer totalMembersAllocated) { this.totalMembersAllocated = totalMembersAllocated; }

    public BigDecimal getTotalPaidAmount() { return totalPaidAmount; }
    public void setTotalPaidAmount(BigDecimal totalPaidAmount) { this.totalPaidAmount = totalPaidAmount; }

    public BigDecimal getTotalRemainingBalance() { return totalRemainingBalance; }
    public void setTotalRemainingBalance(BigDecimal totalRemainingBalance) { this.totalRemainingBalance = totalRemainingBalance; }

    public List<BillAllocationDto> getAllocations() { return allocations; }
    public void setAllocations(List<BillAllocationDto> allocations) { this.allocations = allocations; }

    public OffsetDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(OffsetDateTime createdAt) { this.createdAt = createdAt; }

    public OffsetDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(OffsetDateTime updatedAt) { this.updatedAt = updatedAt; }
}
