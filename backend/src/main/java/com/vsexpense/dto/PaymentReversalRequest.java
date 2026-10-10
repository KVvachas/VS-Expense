package com.vsexpense.dto;

import jakarta.validation.constraints.NotBlank;

public class PaymentReversalRequest {
    @NotBlank(message = "Reversal reason is required")
    private String reason;

    public PaymentReversalRequest() {}

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
}
