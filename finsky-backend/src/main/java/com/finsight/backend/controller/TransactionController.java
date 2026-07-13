package com.finsight.backend.controller;

import com.finsight.backend.dto.DashboardSummary;
import com.finsight.backend.model.Transaction;
import com.finsight.backend.service.TransactionService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.time.YearMonth;

@RestController
@RequiredArgsConstructor
public class TransactionController {

    private final TransactionService transactionService;



    @GetMapping("/api/transactions")
    public ResponseEntity<Page<Transaction>> getTransactions(
            Authentication auth,
            @RequestParam(required = false) String filter,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Integer month,
            @RequestParam(required = false) Integer year,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Long userId = (Long) auth.getPrincipal();
        LocalDateTime startDate = null;
        LocalDateTime endDate = null;
        if (month != null && year != null) {
            YearMonth ym = YearMonth.of(year, month);
            startDate = ym.atDay(1).atStartOfDay();
            endDate = ym.atEndOfMonth().atTime(23, 59, 59, 999999999);
        }
        return ResponseEntity.ok(transactionService.getTransactions(
                userId, filter, search, startDate, endDate, page, size));
    }

    @GetMapping("/api/transactions/{id}")
    public ResponseEntity<Transaction> getTransaction(
            Authentication auth,
            @PathVariable Long id) {
        Long userId = (Long) auth.getPrincipal();
        return ResponseEntity.ok(transactionService.getTransactionById(userId, id));
    }
}
