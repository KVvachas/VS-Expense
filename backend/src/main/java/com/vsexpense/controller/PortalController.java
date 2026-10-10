package com.vsexpense.controller;

import com.vsexpense.dto.MemberPortalDto;
import com.vsexpense.service.PortalService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/portal")
@Tag(name = "Resident Portal", description = "Member resident portal endpoints for viewing personal dues, payments, and roommates")
public class PortalController {

    private final PortalService portalService;

    public PortalController(PortalService portalService) {
        this.portalService = portalService;
    }

    @GetMapping("/dashboard")
    @Operation(summary = "Get resident portal dashboard", description = "Retrieve personal bills, dues, payments, roommates, and UPI payment details for the logged-in resident")
    public ResponseEntity<MemberPortalDto> getDashboard(@RequestParam(required = false) Long memberId) {
        return ResponseEntity.ok(portalService.getMemberPortalDashboard(memberId));
    }
}
