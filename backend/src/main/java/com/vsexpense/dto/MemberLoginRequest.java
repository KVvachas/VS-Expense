package com.vsexpense.dto;

import jakarta.validation.constraints.NotBlank;

public class MemberLoginRequest {

    @NotBlank(message = "Mobile number is required")
    private String phone;

    public MemberLoginRequest() {
    }

    public MemberLoginRequest(String phone) {
        this.phone = phone;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }
}
