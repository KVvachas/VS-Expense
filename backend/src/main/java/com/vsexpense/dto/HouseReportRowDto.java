package com.vsexpense.dto;

import java.math.BigDecimal;

public class HouseReportRowDto {
    private Long houseId;
    private String houseName;
    private int roomsCount;
    private int membersCount;
    private BigDecimal billedAmount = BigDecimal.ZERO;
    private BigDecimal collectionsAmount = BigDecimal.ZERO;
    private BigDecimal outstandingAmount = BigDecimal.ZERO;
    private BigDecimal expensesIncurred = BigDecimal.ZERO;

    public HouseReportRowDto() {}

    public Long getHouseId() { return houseId; }
    public void setHouseId(Long houseId) { this.houseId = houseId; }

    public String getHouseName() { return houseName; }
    public void setHouseName(String houseName) { this.houseName = houseName; }

    public int getRoomsCount() { return roomsCount; }
    public void setRoomsCount(int roomsCount) { this.roomsCount = roomsCount; }

    public int getMembersCount() { return membersCount; }
    public void setMembersCount(int membersCount) { this.membersCount = membersCount; }

    public BigDecimal getBilledAmount() { return billedAmount; }
    public void setBilledAmount(BigDecimal billedAmount) { this.billedAmount = billedAmount; }

    public BigDecimal getCollectionsAmount() { return collectionsAmount; }
    public void setCollectionsAmount(BigDecimal collectionsAmount) { this.collectionsAmount = collectionsAmount; }

    public BigDecimal getOutstandingAmount() { return outstandingAmount; }
    public void setOutstandingAmount(BigDecimal outstandingAmount) { this.outstandingAmount = outstandingAmount; }

    public BigDecimal getExpensesIncurred() { return expensesIncurred; }
    public void setExpensesIncurred(BigDecimal expensesIncurred) { this.expensesIncurred = expensesIncurred; }
}
