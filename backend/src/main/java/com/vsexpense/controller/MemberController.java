package com.vsexpense.controller;

import com.vsexpense.dto.MemberDto;
import com.vsexpense.dto.MemberFinancialSummaryDto;
import com.vsexpense.enums.MemberStatus;
import com.vsexpense.service.MemberService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/members")
@Tag(name = "Member Management", description = "Endpoints for managing room members, search, room assignment, and ledgers")
public class MemberController {

    private final MemberService memberService;

    public MemberController(MemberService memberService) {
        this.memberService = memberService;
    }

    @GetMapping
    @Operation(summary = "Search and list members")
    public ResponseEntity<List<MemberDto>> getMembers(
            @RequestParam(required = false) MemberStatus status,
            @RequestParam(required = false) Long roomId,
            @RequestParam(required = false) Long houseId,
            @RequestParam(required = false) String search) {
        return ResponseEntity.ok(memberService.searchMembers(status, roomId, houseId, search));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get member by ID")
    public ResponseEntity<MemberDto> getMemberById(@PathVariable Long id) {
        return ResponseEntity.ok(memberService.getMemberById(id));
    }

    @PostMapping
    @Operation(summary = "Add a new member")
    public ResponseEntity<MemberDto> createMember(@Valid @RequestBody MemberDto dto) {
        return new ResponseEntity<>(memberService.createMember(dto), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update member details and room assignment")
    public ResponseEntity<MemberDto> updateMember(@PathVariable Long id, @Valid @RequestBody MemberDto dto) {
        return ResponseEntity.ok(memberService.updateMember(id, dto));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Deactivate member")
    public ResponseEntity<Map<String, String>> deactivateMember(@PathVariable Long id) {
        memberService.deactivateMember(id);
        return ResponseEntity.ok(Map.of("message", "Member deactivated successfully"));
    }

    @GetMapping("/{id}/financial-summary")
    @Operation(summary = "Get member-wise financial summary and ledger")
    public ResponseEntity<MemberFinancialSummaryDto> getMemberFinancialSummary(@PathVariable Long id) {
        return ResponseEntity.ok(memberService.getMemberFinancialSummary(id));
    }
}
