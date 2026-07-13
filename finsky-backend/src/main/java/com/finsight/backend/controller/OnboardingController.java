package com.finsight.backend.controller;

import com.finsight.backend.dto.*;
import com.finsight.backend.service.BankLinkService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/onboarding")
@RequiredArgsConstructor
public class OnboardingController {

    private final BankLinkService bankLinkService;

    @GetMapping("/banks")
    public ResponseEntity<List<BankInfo>> getBanks() {
        return ResponseEntity.ok(bankLinkService.getAvailableBanks());
    }

    @PostMapping("/link-bank")
    public ResponseEntity<LinkBankResponse> linkBank(
            Authentication auth,
            @Valid @RequestBody LinkBankRequest request) {
        Long userId = (Long) auth.getPrincipal();
        return ResponseEntity.ok(bankLinkService.linkBank(userId, request));
    }

    @PostMapping("/consent")
    public ResponseEntity<ConsentResponse> consent(
            Authentication auth,
            @Valid @RequestBody ConsentRequest request) {
        Long userId = (Long) auth.getPrincipal();
        return ResponseEntity.ok(bankLinkService.approveConsent(userId, request));
    }
}
