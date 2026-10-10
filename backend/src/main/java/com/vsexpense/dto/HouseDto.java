package com.vsexpense.dto;

import com.vsexpense.enums.HouseStatus;
import jakarta.validation.constraints.NotBlank;
import java.time.OffsetDateTime;

public class HouseDto {
    private Long id;

    @NotBlank(message = "House name is required")
    private String name;

    @NotBlank(message = "Address is required")
    private String address;

    private String description;
    private HouseStatus status = HouseStatus.ACTIVE;
    private int roomCount;
    private int memberCount;
    private OffsetDateTime createdAt;
    private OffsetDateTime updatedAt;

    public HouseDto() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public HouseStatus getStatus() { return status; }
    public void setStatus(HouseStatus status) { this.status = status; }

    public int getRoomCount() { return roomCount; }
    public void setRoomCount(int roomCount) { this.roomCount = roomCount; }

    public int getMemberCount() { return memberCount; }
    public void setMemberCount(int memberCount) { this.memberCount = memberCount; }

    public OffsetDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(OffsetDateTime createdAt) { this.createdAt = createdAt; }

    public OffsetDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(OffsetDateTime updatedAt) { this.updatedAt = updatedAt; }
}
