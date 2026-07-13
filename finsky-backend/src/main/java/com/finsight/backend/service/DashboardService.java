package com.finsight.backend.service;

import com.finsight.backend.dto.CategoryBreakdown;
import com.finsight.backend.dto.DashboardSummary;
import com.finsight.backend.model.Budget;
import com.finsight.backend.model.PaymentMode;
import com.finsight.backend.model.Transaction;
import com.finsight.backend.model.TransactionType;
import com.finsight.backend.repository.BudgetRepository;
import com.finsight.backend.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final TransactionRepository transactionRepository;
    private final BudgetRepository budgetRepository;

    public DashboardSummary getDashboardSummary(Long userId, int month, int year) {
        YearMonth yearMonth = YearMonth.of(year, month);
        LocalDateTime start = yearMonth.atDay(1).atStartOfDay();
        LocalDateTime end = yearMonth.atEndOfMonth().atTime(23, 59, 59);

        List<Transaction> transactions = transactionRepository
                .findByUserIdAndDateBetween(userId, start, end);

        List<Transaction> debits = transactions.stream()
                .filter(t -> t.getType() == TransactionType.DEBIT)
                .collect(Collectors.toList());

        BigDecimal totalSpent = debits.stream()
                .map(Transaction::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal largestExpense = debits.stream()
                .map(Transaction::getAmount)
                .max(BigDecimal::compareTo)
                .orElse(BigDecimal.ZERO);

        BigDecimal atmWithdrawn = debits.stream()
                .filter(t -> t.getPaymentMode() == PaymentMode.ATM)
                .map(Transaction::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Calculate total budget limit for the month
        List<Budget> budgets = budgetRepository.findByUserIdAndMonthAndYear(userId, month, year);
        BigDecimal totalBudget = budgets.stream()
                .map(Budget::getMonthlyLimit)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal budgetRemaining = totalBudget.subtract(totalSpent);

        // Category breakdown
        Map<String, BigDecimal> categoryMap = debits.stream()
                .collect(Collectors.groupingBy(
                        t -> t.getCategory() == null ? "Other" : t.getCategory(),
                        Collectors.reducing(BigDecimal.ZERO, Transaction::getAmount, BigDecimal::add)
                ));

        List<CategoryBreakdown> categoryBreakdown = categoryMap.entrySet().stream()
                .map(e -> CategoryBreakdown.builder()
                        .category(e.getKey())
                        .amount(e.getValue())
                        .percentage(totalSpent.compareTo(BigDecimal.ZERO) > 0
                                ? e.getValue().multiply(new BigDecimal("100"))
                                .divide(totalSpent, 1, RoundingMode.HALF_UP).doubleValue()
                                : 0.0)
                        .build())
                .sorted(Comparator.comparing(CategoryBreakdown::getAmount).reversed())
                .collect(Collectors.toList());

        return DashboardSummary.builder()
                .totalSpent(totalSpent)
                .budgetRemaining(budgetRemaining)
                .largestExpense(largestExpense)
                .atmWithdrawn(atmWithdrawn)
                .categoryBreakdown(categoryBreakdown)
                .build();
    }
}
