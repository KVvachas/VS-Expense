package com.vsexpense.dto;

import com.vsexpense.enums.MemberStatus;
import java.math.BigDecimal;
import java.time.LocalDate;

public class MemberFinancialSummaryDto {
    private Long memberId;
    private String fullName;
    private String phone;
    private String email;
    private Long roomId;
    private String roomNumber;
    private String houseName;
    private LocalDate joiningDate;
    private MemberStatus status;
    private BigDecimal totalBilled = BigDecimal.ZERO;
    private BigDecimal totalPaid = BigDecimal.ZERO;
    private BigDecimal outstandingBalance = BigDecimal.ZERO;
    private int totalBillsCount;
    private int unpaidBillsCount;

    public MemberFinancialSummaryDto() {}

    public Long getMemberId() { return memberId; }
    public void setMemberId(Long memberId) { this.memberId = memberId; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public Long getRoomId() { return roomId; }
    public void setRoomId(Long roomId) { this.roomId = roomId; }

    public String getRoomNumber() { return roomNumber; }
    public void setRoomNumber(String roomNumber) { this.roomNumber = roomNumber; }

    public String getHouseName() { return houseName; }
    public void setHouseName(String houseName) { this.houseName = houseName; }

    public LocalDate getJoiningDate() { return joiningDate; }
    public void setJoiningDate(LocalDate joiningDate) { this.joiningDate = joiningDate; }

    public MemberStatus getStatus() { return status; }
    public void setStatus(MemberStatus status) { this.status = status; }

    public BigDecimal getTotalBilled() { return totalBilled; }
    public void setTotalBilled(BigDecimal totalBilled) { this.totalBilled = totalBilled; }

    public BigDecimal getTotalPaid() { return totalPaid; }
    public void setTotalPaid(BigDecimal totalPaid) { this.totalPaid = totalPaid; }

    public BigDecimal getOutstandingBalance() { return outstandingBalance; }
    public void setOutstandingBalance(BigDecimal outstandingBalance) { this.outstandingBalance = outstandingBalance; }

    public int getTotalBillsCount() { return totalBillsCount; }
    public void setTotalBillsCount(int totalBillsCount) { this.totalBillsCount = totalBillsCount; }

    public int getUnpaidBillsCount() { return unpaidBillsCount; }
    public void setUnpaidBillsCount(int unpaidBillsCount) { this.unpaidBillsCount = unpaidBillsCount; }
}
