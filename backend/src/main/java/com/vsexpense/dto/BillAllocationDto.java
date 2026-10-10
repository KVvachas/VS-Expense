package com.vsexpense.dto;

import com.vsexpense.enums.PaymentStatus;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;

public class BillAllocationDto {
    private Long id;
    private Long billId;
    private String billTitle;
    private String billingMonth;
    private LocalDate billDate;
    private LocalDate dueDate;
    private String categoryName;
    private Long memberId;
    private String memberNameSnapshot;
    private Long roomIdSnapshot;
    private String roomNameSnapshot;
    private String houseNameSnapshot;
    private BigDecimal allocatedAmount;
    private BigDecimal paidAmount;
    private BigDecimal remainingBalance;
    private PaymentStatus paymentStatus;
    private OffsetDateTime createdAt;

    public BillAllocationDto() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getBillId() { return billId; }
    public void setBillId(Long billId) { this.billId = billId; }

    public String getBillTitle() { return billTitle; }
    public void setBillTitle(String billTitle) { this.billTitle = billTitle; }

    public String getBillingMonth() { return billingMonth; }
    public void setBillingMonth(String billingMonth) { this.billingMonth = billingMonth; }

    public LocalDate getBillDate() { return billDate; }
    public void setBillDate(LocalDate billDate) { this.billDate = billDate; }

    public LocalDate getDueDate() { return dueDate; }
    public void setDueDate(LocalDate dueDate) { this.dueDate = dueDate; }

    public String getCategoryName() { return categoryName; }
    public void setCategoryName(String categoryName) { this.categoryName = categoryName; }

    public Long getMemberId() { return memberId; }
    public void setMemberId(Long memberId) { this.memberId = memberId; }

    public String getMemberNameSnapshot() { return memberNameSnapshot; }
    public void setMemberNameSnapshot(String memberNameSnapshot) { this.memberNameSnapshot = memberNameSnapshot; }

    public Long getRoomIdSnapshot() { return roomIdSnapshot; }
    public void setRoomIdSnapshot(Long roomIdSnapshot) { this.roomIdSnapshot = roomIdSnapshot; }

    public String getRoomNameSnapshot() { return roomNameSnapshot; }
    public void setRoomNameSnapshot(String roomNameSnapshot) { this.roomNameSnapshot = roomNameSnapshot; }

    public String getHouseNameSnapshot() { return houseNameSnapshot; }
    public void setHouseNameSnapshot(String houseNameSnapshot) { this.houseNameSnapshot = houseNameSnapshot; }

    public BigDecimal getAllocatedAmount() { return allocatedAmount; }
    public void setAllocatedAmount(BigDecimal allocatedAmount) { this.allocatedAmount = allocatedAmount; }

    public BigDecimal getPaidAmount() { return paidAmount; }
    public void setPaidAmount(BigDecimal paidAmount) { this.paidAmount = paidAmount; }

    public BigDecimal getRemainingBalance() { return remainingBalance; }
    public void setRemainingBalance(BigDecimal remainingBalance) { this.remainingBalance = remainingBalance; }

    public PaymentStatus getPaymentStatus() { return paymentStatus; }
    public void setPaymentStatus(PaymentStatus paymentStatus) { this.paymentStatus = paymentStatus; }

    public OffsetDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(OffsetDateTime createdAt) { this.createdAt = createdAt; }
}
