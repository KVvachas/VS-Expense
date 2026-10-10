package com.vsexpense.service;

import com.vsexpense.config.JwtTokenProvider;
import com.vsexpense.dto.*;
import com.vsexpense.entity.Admin;
import com.vsexpense.entity.Member;
import com.vsexpense.enums.AuditActionType;
import com.vsexpense.exception.BadRequestException;
import com.vsexpense.exception.ResourceNotFoundException;
import com.vsexpense.exception.UnauthorizedException;
import com.vsexpense.repository.AdminRepository;
import com.vsexpense.repository.MemberRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AuthService {

    private final AdminRepository adminRepository;
    private final MemberRepository memberRepository;
    private final MemberService memberService;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final AuditLogService auditLogService;

    public AuthService(AdminRepository adminRepository,
                       MemberRepository memberRepository,
                       MemberService memberService,
                       PasswordEncoder passwordEncoder,
                       JwtTokenProvider jwtTokenProvider,
                       AuditLogService auditLogService) {
        this.adminRepository = adminRepository;
        this.memberRepository = memberRepository;
        this.memberService = memberService;
        this.passwordEncoder = passwordEncoder;
        this.jwtTokenProvider = jwtTokenProvider;
        this.auditLogService = auditLogService;
    }

    @Transactional
    public AuthResponse login(AuthRequest request) {
        Admin admin = adminRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new UnauthorizedException("Invalid username or password"));

        if (!passwordEncoder.matches(request.getPassword(), admin.getPasswordHash())) {
            throw new UnauthorizedException("Invalid username or password");
        }

        String token = jwtTokenProvider.generateToken(admin.getUsername());
        auditLogService.logAction(AuditActionType.LOGIN, "Admin", admin.getId().toString(),
                "Admin '" + admin.getUsername() + "' logged in successfully", null);

        return new AuthResponse(token, admin.getId(), admin.getUsername(), admin.getFullName(), admin.getEmail());
    }

    @Transactional
    public MemberAuthResponse memberLogin(MemberLoginRequest request) {
        if (request.getPhone() == null || request.getPhone().trim().isEmpty()) {
            throw new BadRequestException("Please enter your 10-digit mobile number");
        }

        String digits = request.getPhone().replaceAll("[^0-9]", "");
        if (digits.length() < 10) {
            throw new BadRequestException("Please enter a valid 10-digit mobile number");
        }

        String last10 = digits.substring(digits.length() - 10);

        List<Member> allMembers = memberRepository.findAll();
        Member matchedMember = allMembers.stream()
                .filter(m -> {
                    if (m.getPhone() == null) return false;
                    String mDigits = m.getPhone().replaceAll("[^0-9]", "");
                    return mDigits.endsWith(last10);
                })
                .findFirst()
                .orElseThrow(() -> new UnauthorizedException("No resident found registered with mobile number ending in '" + last10 + "'. Please contact hostel administrator."));

        String token = jwtTokenProvider.generateToken("member:" + matchedMember.getId(), "ROLE_MEMBER", matchedMember.getId());

        auditLogService.logAction(AuditActionType.LOGIN, "Member", matchedMember.getId().toString(),
                "Resident '" + matchedMember.getFullName() + "' logged in via phone (" + last10 + ")", null);

        MemberDto memberDto = memberService.getMemberById(matchedMember.getId());
        return new MemberAuthResponse(token, "ROLE_MEMBER", memberDto);
    }

    @Transactional(readOnly = true)
    public AdminProfileDto getCurrentAdmin() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            throw new UnauthorizedException("Not authenticated");
        }

        String username = auth.getName();
        Admin admin = adminRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("Admin not found: " + username));

        return new AdminProfileDto(admin.getId(), admin.getUsername(), admin.getFullName(), admin.getEmail(), admin.getPhone());
    }

    @Transactional
    public void changePassword(ChangePasswordRequest request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            throw new UnauthorizedException("Not authenticated");
        }

        String username = auth.getName();
        Admin admin = adminRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("Admin not found: " + username));

        if (!passwordEncoder.matches(request.getCurrentPassword(), admin.getPasswordHash())) {
            throw new BadRequestException("Current password does not match");
        }

        admin.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        adminRepository.save(admin);

        auditLogService.logAction(AuditActionType.UPDATE, "Admin", admin.getId().toString(),
                "Password changed for admin '" + admin.getUsername() + "'", null);
    }
}
