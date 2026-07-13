package com.finsight.backend.controller;

import com.finsight.backend.dto.DashboardSummary;
import com.finsight.backend.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/summary")
    public ResponseEntity<DashboardSummary> getSummary(
            Authentication auth,
            @RequestParam int month,
            @RequestParam int year) {
        Long userId = (Long) auth.getPrincipal();
        return ResponseEntity.ok(dashboardService.getDashboardSummary(userId, month, year));
    }
}
