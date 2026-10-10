package com.vsexpense.dto;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

public class MonthlyReportDto {
    private String billingMonth;
    private String generatedAt;
    private String generatedBy;

    // Financial KPIs
    private BigDecimal totalBilledAmount = BigDecimal.ZERO;
    private BigDecimal totalAllocatedAmount = BigDecimal.ZERO;
    private BigDecimal totalCollectionsReceived = BigDecimal.ZERO;
    private BigDecimal totalOutstandingReceivables = BigDecimal.ZERO;
    private BigDecimal totalExpensesPaid = BigDecimal.ZERO;
    private BigDecimal sharedBillsExpense = BigDecimal.ZERO;
    private BigDecimal generalAdminExpenses = BigDecimal.ZERO;
    private BigDecimal netCashBalance = BigDecimal.ZERO; // Total Collections - Total Expenses

    private int totalBillsCount;
    private int totalActiveMembers;
    private int totalHouses;
    private int totalRooms;

    private List<MemberReportRowDto> memberRows = new ArrayList<>();
    private List<CategoryReportRowDto> categoryRows = new ArrayList<>();
    private List<HouseReportRowDto> houseRows = new ArrayList<>();

    public MonthlyReportDto() {}

    public String getBillingMonth() { return billingMonth; }
    public void setBillingMonth(String billingMonth) { this.billingMonth = billingMonth; }

    public String getGeneratedAt() { return generatedAt; }
    public void setGeneratedAt(String generatedAt) { this.generatedAt = generatedAt; }

    public String getGeneratedBy() { return generatedBy; }
    public void setGeneratedBy(String generatedBy) { this.generatedBy = generatedBy; }

    public BigDecimal getTotalBilledAmount() { return totalBilledAmount; }
    public void setTotalBilledAmount(BigDecimal totalBilledAmount) { this.totalBilledAmount = totalBilledAmount; }

    public BigDecimal getTotalAllocatedAmount() { return totalAllocatedAmount; }
    public void setTotalAllocatedAmount(BigDecimal totalAllocatedAmount) { this.totalAllocatedAmount = totalAllocatedAmount; }

    public BigDecimal getTotalCollectionsReceived() { return totalCollectionsReceived; }
    public void setTotalCollectionsReceived(BigDecimal totalCollectionsReceived) { this.totalCollectionsReceived = totalCollectionsReceived; }

    public BigDecimal getTotalOutstandingReceivables() { return totalOutstandingReceivables; }
    public void setTotalOutstandingReceivables(BigDecimal totalOutstandingReceivables) { this.totalOutstandingReceivables = totalOutstandingReceivables; }

    public BigDecimal getTotalExpensesPaid() { return totalExpensesPaid; }
    public void setTotalExpensesPaid(BigDecimal totalExpensesPaid) { this.totalExpensesPaid = totalExpensesPaid; }

    public BigDecimal getSharedBillsExpense() { return sharedBillsExpense; }
    public void setSharedBillsExpense(BigDecimal sharedBillsExpense) { this.sharedBillsExpense = sharedBillsExpense; }

    public BigDecimal getGeneralAdminExpenses() { return generalAdminExpenses; }
    public void setGeneralAdminExpenses(BigDecimal generalAdminExpenses) { this.generalAdminExpenses = generalAdminExpenses; }

    public BigDecimal getNetCashBalance() { return netCashBalance; }
    public void setNetCashBalance(BigDecimal netCashBalance) { this.netCashBalance = netCashBalance; }

    public int getTotalBillsCount() { return totalBillsCount; }
    public void setTotalBillsCount(int totalBillsCount) { this.totalBillsCount = totalBillsCount; }

    public int getTotalActiveMembers() { return totalActiveMembers; }
    public void setTotalActiveMembers(int totalActiveMembers) { this.totalActiveMembers = totalActiveMembers; }

    public int getTotalHouses() { return totalHouses; }
    public void setTotalHouses(int totalHouses) { this.totalHouses = totalHouses; }

    public int getTotalRooms() { return totalRooms; }
    public void setTotalRooms(int totalRooms) { this.totalRooms = totalRooms; }

    public List<MemberReportRowDto> getMemberRows() { return memberRows; }
    public void setMemberRows(List<MemberReportRowDto> memberRows) { this.memberRows = memberRows; }

    public List<CategoryReportRowDto> getCategoryRows() { return categoryRows; }
    public void setCategoryRows(List<CategoryReportRowDto> categoryRows) { this.categoryRows = categoryRows; }

    public List<HouseReportRowDto> getHouseRows() { return houseRows; }
    public void setHouseRows(List<HouseReportRowDto> houseRows) { this.houseRows = houseRows; }
}
