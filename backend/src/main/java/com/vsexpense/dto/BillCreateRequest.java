package com.vsexpense.dto;

import com.vsexpense.enums.DistributionMethod;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

public class BillCreateRequest {

    @NotBlank(message = "Bill title is required")
    private String title;

    @NotNull(message = "Category ID is required")
    private Long categoryId;

    private Long houseId;

    @NotNull(message = "Total amount is required")
    @DecimalMin(value = "0.01", message = "Total amount must be greater than 0")
    private BigDecimal totalAmount;

    @NotBlank(message = "Billing month (YYYY-MM) is required")
    private String billingMonth;

    @NotNull(message = "Bill date is required")
    private LocalDate billDate;

    @NotNull(message = "Due date is required")
    private LocalDate dueDate;

    @NotNull(message = "Distribution method is required")
    private DistributionMethod distributionMethod = DistributionMethod.MEMBER_WISE;

    private String description;
    private String attachmentUrl;

    // Selection IDs for Room-wise, Member-wise, or Mixed distribution
    private List<Long> selectedRoomIds = new ArrayList<>();
    private List<Long> selectedMemberIds = new ArrayList<>();

    public BillCreateRequest() {}

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public Long getCategoryId() { return categoryId; }
    public void setCategoryId(Long categoryId) { this.categoryId = categoryId; }

    public Long getHouseId() { return houseId; }
    public void setHouseId(Long houseId) { this.houseId = houseId; }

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

    public List<Long> getSelectedRoomIds() { return selectedRoomIds; }
    public void setSelectedRoomIds(List<Long> selectedRoomIds) { this.selectedRoomIds = selectedRoomIds; }

    public List<Long> getSelectedMemberIds() { return selectedMemberIds; }
    public void setSelectedMemberIds(List<Long> selectedMemberIds) { this.selectedMemberIds = selectedMemberIds; }
}
