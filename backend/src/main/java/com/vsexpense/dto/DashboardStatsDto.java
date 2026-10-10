package com.vsexpense.dto;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

public class DashboardStatsDto {
    private String currentMonth;
    private BigDecimal currentMonthBilled = BigDecimal.ZERO;
    private BigDecimal currentMonthCollected = BigDecimal.ZERO;
    private BigDecimal totalOutstandingReceivables = BigDecimal.ZERO;
    private BigDecimal currentMonthExpenses = BigDecimal.ZERO;
    private long totalHouses;
    private long totalRooms;
    private long totalActiveMembers;
    private long unpaidBillsCount;
    private long overdueBillsCount;
    private List<HouseFinancialSummaryDto> houseSummaries = new ArrayList<>();
    private List<CategoryBreakdownItem> categoryBreakdown = new ArrayList<>();

    public DashboardStatsDto() {}

    public String getCurrentMonth() { return currentMonth; }
    public void setCurrentMonth(String currentMonth) { this.currentMonth = currentMonth; }

    public BigDecimal getCurrentMonthBilled() { return currentMonthBilled; }
    public void setCurrentMonthBilled(BigDecimal currentMonthBilled) { this.currentMonthBilled = currentMonthBilled; }

    public BigDecimal getCurrentMonthCollected() { return currentMonthCollected; }
    public void setCurrentMonthCollected(BigDecimal currentMonthCollected) { this.currentMonthCollected = currentMonthCollected; }

    public BigDecimal getTotalOutstandingReceivables() { return totalOutstandingReceivables; }
    public void setTotalOutstandingReceivables(BigDecimal totalOutstandingReceivables) { this.totalOutstandingReceivables = totalOutstandingReceivables; }

    public BigDecimal getCurrentMonthExpenses() { return currentMonthExpenses; }
    public void setCurrentMonthExpenses(BigDecimal currentMonthExpenses) { this.currentMonthExpenses = currentMonthExpenses; }

    public long getTotalHouses() { return totalHouses; }
    public void setTotalHouses(long totalHouses) { this.totalHouses = totalHouses; }

    public long getTotalRooms() { return totalRooms; }
    public void setTotalRooms(long totalRooms) { this.totalRooms = totalRooms; }

    public long getTotalActiveMembers() { return totalActiveMembers; }
    public void setTotalActiveMembers(long totalActiveMembers) { this.totalActiveMembers = totalActiveMembers; }

    public long getUnpaidBillsCount() { return unpaidBillsCount; }
    public void setUnpaidBillsCount(long unpaidBillsCount) { this.unpaidBillsCount = unpaidBillsCount; }

    public long getOverdueBillsCount() { return overdueBillsCount; }
    public void setOverdueBillsCount(long overdueBillsCount) { this.overdueBillsCount = overdueBillsCount; }

    public List<HouseFinancialSummaryDto> getHouseSummaries() { return houseSummaries; }
    public void setHouseSummaries(List<HouseFinancialSummaryDto> houseSummaries) { this.houseSummaries = houseSummaries; }

    public List<CategoryBreakdownItem> getCategoryBreakdown() { return categoryBreakdown; }
    public void setCategoryBreakdown(List<CategoryBreakdownItem> categoryBreakdown) { this.categoryBreakdown = categoryBreakdown; }

    public static class CategoryBreakdownItem {
        private String categoryName;
        private String categoryColor;
        private String categoryIcon;
        private BigDecimal amount = BigDecimal.ZERO;
        private double percentage;

        public CategoryBreakdownItem() {}

        public CategoryBreakdownItem(String categoryName, String categoryColor, String categoryIcon, BigDecimal amount, double percentage) {
            this.categoryName = categoryName;
            this.categoryColor = categoryColor;
            this.categoryIcon = categoryIcon;
            this.amount = amount;
            this.percentage = percentage;
        }

        public String getCategoryName() { return categoryName; }
        public void setCategoryName(String categoryName) { this.categoryName = categoryName; }

        public String getCategoryColor() { return categoryColor; }
        public void setCategoryColor(String categoryColor) { this.categoryColor = categoryColor; }

        public String getCategoryIcon() { return categoryIcon; }
        public void setCategoryIcon(String categoryIcon) { this.categoryIcon = categoryIcon; }

        public BigDecimal getAmount() { return amount; }
        public void setAmount(BigDecimal amount) { this.amount = amount; }

        public double getPercentage() { return percentage; }
        public void setPercentage(double percentage) { this.percentage = percentage; }
    }
}
