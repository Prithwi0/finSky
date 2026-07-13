package com.finsight.backend.controller;

import com.finsight.backend.dto.BudgetRequest;
import com.finsight.backend.dto.BudgetResponse;
import com.finsight.backend.service.BudgetService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.YearMonth;
import java.util.List;

@RestController
@RequestMapping("/api/budgets")
@RequiredArgsConstructor
public class BudgetController {

    private final BudgetService budgetService;

    @GetMapping
    public ResponseEntity<List<BudgetResponse>> getBudgets(
            Authentication auth,
            @RequestParam(defaultValue = "") String month) {
        Long userId = (Long) auth.getPrincipal();
        YearMonth yearMonth;
        try {
            yearMonth = month.isEmpty() ? YearMonth.now() : YearMonth.parse(month);
        } catch (Exception e) {
            yearMonth = YearMonth.now();
        }
        return ResponseEntity.ok(budgetService.getBudgets(
                userId, yearMonth.getMonthValue(), yearMonth.getYear()));
    }

    @PostMapping
    public ResponseEntity<BudgetResponse> createBudget(
            Authentication auth,
            @Valid @RequestBody BudgetRequest request) {
        Long userId = (Long) auth.getPrincipal();
        return ResponseEntity.ok(budgetService.createOrUpdateBudget(userId, request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<BudgetResponse> updateBudget(
            Authentication auth,
            @PathVariable Long id,
            @RequestBody BudgetRequest request) {
        Long userId = (Long) auth.getPrincipal();
        return ResponseEntity.ok(budgetService.updateBudget(userId, id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBudget(
            Authentication auth,
            @PathVariable Long id) {
        Long userId = (Long) auth.getPrincipal();
        budgetService.deleteBudget(userId, id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/summary")
    public ResponseEntity<com.finsight.backend.dto.BudgetSummaryResponse> getBudgetSummary(
            Authentication auth,
            @RequestParam int month,
            @RequestParam int year) {
        Long userId = (Long) auth.getPrincipal();
        return ResponseEntity.ok(budgetService.getBudgetSummary(userId, month, year));
    }
}
