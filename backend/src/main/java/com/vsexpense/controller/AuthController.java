package com.vsexpense.controller;

import com.vsexpense.dto.*;
import com.vsexpense.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "Authentication", description = "Authentication and password management")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    @Operation(summary = "Admin login", description = "Authenticate admin credentials and return JWT bearer token")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody AuthRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @PostMapping("/member-login")
    @Operation(summary = "Resident member login", description = "Authenticate resident with 10-digit mobile number with no extra verification")
    public ResponseEntity<MemberAuthResponse> memberLogin(@Valid @RequestBody MemberLoginRequest request) {
        return ResponseEntity.ok(authService.memberLogin(request));
    }

    @GetMapping("/me")
    @Operation(summary = "Get current admin profile", description = "Return profile info of the currently logged in administrator")
    public ResponseEntity<AdminProfileDto> getCurrentAdmin() {
        return ResponseEntity.ok(authService.getCurrentAdmin());
    }

    @PostMapping("/change-password")
    @Operation(summary = "Change admin password", description = "Update admin password with old password verification")
    public ResponseEntity<Map<String, String>> changePassword(@Valid @RequestBody ChangePasswordRequest request) {
        authService.changePassword(request);
        return ResponseEntity.ok(Map.of("message", "Password changed successfully"));
    }
}
