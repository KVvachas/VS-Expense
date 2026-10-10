package com.vsexpense.dto;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public class MemberPortalDto {

    private MemberDto member;
    private List<MemberDto> roommates;
    private BigDecimal totalBilled;
    private BigDecimal totalPaid;
    private BigDecimal outstandingBalance;
    private int unpaidBillsCount;
    private List<BillAllocationDto> pendingAllocations;
    private List<BillAllocationDto> settledAllocations;
    private List<PaymentResponseDto> payments;
    private Map<String, String> systemSettings;

    public MemberPortalDto() {
    }

    public MemberDto getMember() {
        return member;
    }

    public void setMember(MemberDto member) {
        this.member = member;
    }

    public List<MemberDto> getRoommates() {
        return roommates;
    }

    public void setRoommates(List<MemberDto> roommates) {
        this.roommates = roommates;
    }

    public BigDecimal getTotalBilled() {
        return totalBilled;
    }

    public void setTotalBilled(BigDecimal totalBilled) {
        this.totalBilled = totalBilled;
    }

    public BigDecimal getTotalPaid() {
        return totalPaid;
    }

    public void setTotalPaid(BigDecimal totalPaid) {
        this.totalPaid = totalPaid;
    }

    public BigDecimal getOutstandingBalance() {
        return outstandingBalance;
    }

    public void setOutstandingBalance(BigDecimal outstandingBalance) {
        this.outstandingBalance = outstandingBalance;
    }

    public int getUnpaidBillsCount() {
        return unpaidBillsCount;
    }

    public void setUnpaidBillsCount(int unpaidBillsCount) {
        this.unpaidBillsCount = unpaidBillsCount;
    }

    public List<BillAllocationDto> getPendingAllocations() {
        return pendingAllocations;
    }

    public void setPendingAllocations(List<BillAllocationDto> pendingAllocations) {
        this.pendingAllocations = pendingAllocations;
    }

    public List<BillAllocationDto> getSettledAllocations() {
        return settledAllocations;
    }

    public void setSettledAllocations(List<BillAllocationDto> settledAllocations) {
        this.settledAllocations = settledAllocations;
    }

    public List<PaymentResponseDto> getPayments() {
        return payments;
    }

    public void setPayments(List<PaymentResponseDto> payments) {
        this.payments = payments;
    }

    public Map<String, String> getSystemSettings() {
        return systemSettings;
    }

    public void setSystemSettings(Map<String, String> systemSettings) {
        this.systemSettings = systemSettings;
    }
}
