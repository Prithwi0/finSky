package com.finsight.backend.controller;

import com.finsight.backend.dto.*;
import com.finsight.backend.service.AnalyticsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/analytics")
@RequiredArgsConstructor
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    @GetMapping("/summary")
    public ResponseEntity<AnalyticsSummary> getSummary(
            Authentication auth,
            @RequestParam int month,
            @RequestParam int year) {
        Long userId = (Long) auth.getPrincipal();
        return ResponseEntity.ok(analyticsService.getAnalyticsSummary(userId, month, year));
    }

    @GetMapping("/category-breakdown")
    public ResponseEntity<List<CategoryBreakdown>> getCategoryBreakdown(
            Authentication auth,
            @RequestParam int month,
            @RequestParam int year) {
        Long userId = (Long) auth.getPrincipal();
        return ResponseEntity.ok(analyticsService.getCategoryBreakdown(userId, month, year));
    }

    @GetMapping("/monthly-trend")
    public ResponseEntity<List<MonthlyTrend>> getMonthlyTrend(
            Authentication auth,
            @RequestParam int year) {
        Long userId = (Long) auth.getPrincipal();
        return ResponseEntity.ok(analyticsService.getMonthlyTrend(userId, year));
    }

    @GetMapping("/payment-mode-breakdown")
    public ResponseEntity<List<PaymentModeSplit>> getPaymentModeBreakdown(
            Authentication auth,
            @RequestParam int month,
            @RequestParam int year) {
        Long userId = (Long) auth.getPrincipal();
        return ResponseEntity.ok(analyticsService.getPaymentModeBreakdown(userId, month, year));
    }

    @GetMapping("/top-merchants")
    public ResponseEntity<List<TopMerchant>> getTopMerchants(
            Authentication auth,
            @RequestParam int month,
            @RequestParam int year) {
        Long userId = (Long) auth.getPrincipal();
        return ResponseEntity.ok(analyticsService.getTopMerchants(userId, month, year));
    }
}
