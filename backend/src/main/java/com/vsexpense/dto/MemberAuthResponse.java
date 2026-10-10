package com.vsexpense.dto;

public class MemberAuthResponse {

    private String token;
    private String tokenType = "Bearer";
    private String role;
    private MemberDto member;

    public MemberAuthResponse() {
    }

    public MemberAuthResponse(String token, String role, MemberDto member) {
        this.token = token;
        this.role = role;
        this.member = member;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public String getTokenType() {
        return tokenType;
    }

    public void setTokenType(String tokenType) {
        this.tokenType = tokenType;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public MemberDto getMember() {
        return member;
    }

    public void setMember(MemberDto member) {
        this.member = member;
    }
}
