package com.finsight.backend.service;

import com.finsight.backend.dto.AlertResponse;
import com.finsight.backend.model.Budget;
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
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AlertService {

    private final BudgetRepository budgetRepository;
    private final TransactionRepository transactionRepository;

    public List<AlertResponse> getSpendingAlerts(Long userId) {
        YearMonth currentMonth = YearMonth.now();
        LocalDateTime start = currentMonth.atDay(1).atStartOfDay();
        LocalDateTime end = currentMonth.atEndOfMonth().atTime(23, 59, 59);

        List<Budget> budgets = budgetRepository.findByUserIdAndMonthAndYear(userId, currentMonth.getMonthValue(), currentMonth.getYear());
        List<Transaction> transactions = transactionRepository.findByUserIdAndDateBetween(userId, start, end);

        List<AlertResponse> alerts = new ArrayList<>();

        for (Budget budget : budgets) {
            BigDecimal spent = transactions.stream()
                    .filter(t -> t.getType() == TransactionType.DEBIT)
                    .filter(t -> t.getCategory().equalsIgnoreCase(budget.getCategory()))
                    .map(Transaction::getAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);

            BigDecimal limit = budget.getMonthlyLimit();
            
            if (limit.compareTo(BigDecimal.ZERO) == 0) continue;

            double percentage = spent.divide(limit, 4, RoundingMode.HALF_UP).doubleValue() * 100;

            if (percentage >= 100) {
                alerts.add(AlertResponse.builder()
                        .category(budget.getCategory())
                        .type("DANGER")
                        .message("You've exceeded your " + budget.getCategory() + " budget")
                        .spent(spent)
                        .limit(limit)
                        .percentage(percentage)
                        .build());
            } else if (percentage >= 80) {
                alerts.add(AlertResponse.builder()
                        .category(budget.getCategory())
                        .type("WARNING")
                        .message("You've used 80% of your " + budget.getCategory() + " budget")
                        .spent(spent)
                        .limit(limit)
                        .percentage(percentage)
                        .build());
            } else if (percentage >= 50) {
                alerts.add(AlertResponse.builder()
                        .category(budget.getCategory())
                        .type("INFO")
                        .message("You've used half of your " + budget.getCategory() + " budget")
                        .spent(spent)
                        .limit(limit)
                        .percentage(percentage)
                        .build());
            }
        }
        return alerts;
    }
}
