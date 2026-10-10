package com.vsexpense.dto;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

public class BillAllocationPreviewDto {
    private BigDecimal totalBillAmount;
    private int totalMembers;
    private BigDecimal sumOfAllocations;
    private List<MemberAllocationPreviewItem> previewItems = new ArrayList<>();

    public BillAllocationPreviewDto() {}

    public BillAllocationPreviewDto(BigDecimal totalBillAmount, int totalMembers, BigDecimal sumOfAllocations, List<MemberAllocationPreviewItem> previewItems) {
        this.totalBillAmount = totalBillAmount;
        this.totalMembers = totalMembers;
        this.sumOfAllocations = sumOfAllocations;
        this.previewItems = previewItems;
    }

    public BigDecimal getTotalBillAmount() { return totalBillAmount; }
    public void setTotalBillAmount(BigDecimal totalBillAmount) { this.totalBillAmount = totalBillAmount; }

    public int getTotalMembers() { return totalMembers; }
    public void setTotalMembers(int totalMembers) { this.totalMembers = totalMembers; }

    public BigDecimal getSumOfAllocations() { return sumOfAllocations; }
    public void setSumOfAllocations(BigDecimal sumOfAllocations) { this.sumOfAllocations = sumOfAllocations; }

    public List<MemberAllocationPreviewItem> getPreviewItems() { return previewItems; }
    public void setPreviewItems(List<MemberAllocationPreviewItem> previewItems) { this.previewItems = previewItems; }

    public static class MemberAllocationPreviewItem {
        private Long memberId;
        private String memberName;
        private Long roomId;
        private String roomNumber;
        private String houseName;
        private BigDecimal allocatedAmount;

        public MemberAllocationPreviewItem() {}

        public MemberAllocationPreviewItem(Long memberId, String memberName, Long roomId, String roomNumber, String houseName, BigDecimal allocatedAmount) {
            this.memberId = memberId;
            this.memberName = memberName;
            this.roomId = roomId;
            this.roomNumber = roomNumber;
            this.houseName = houseName;
            this.allocatedAmount = allocatedAmount;
        }

        public Long getMemberId() { return memberId; }
        public void setMemberId(Long memberId) { this.memberId = memberId; }

        public String getMemberName() { return memberName; }
        public void setMemberName(String memberName) { this.memberName = memberName; }

        public Long getRoomId() { return roomId; }
        public void setRoomId(Long roomId) { this.roomId = roomId; }

        public String getRoomNumber() { return roomNumber; }
        public void setRoomNumber(String roomNumber) { this.roomNumber = roomNumber; }

        public String getHouseName() { return houseName; }
        public void setHouseName(String houseName) { this.houseName = houseName; }

        public BigDecimal getAllocatedAmount() { return allocatedAmount; }
        public void setAllocatedAmount(BigDecimal allocatedAmount) { this.allocatedAmount = allocatedAmount; }
    }
}
