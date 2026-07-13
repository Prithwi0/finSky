package com.finsight.backend.service;

import com.finsight.backend.dto.BudgetRequest;
import com.finsight.backend.dto.BudgetResponse;
import com.finsight.backend.exception.ResourceNotFoundException;
import com.finsight.backend.model.Budget;
import com.finsight.backend.model.Transaction;
import com.finsight.backend.model.TransactionType;
import com.finsight.backend.repository.BudgetRepository;
import com.finsight.backend.repository.TransactionRepository;
import com.finsight.backend.repository.UserRepository;
import com.finsight.backend.model.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BudgetService {

    private final BudgetRepository budgetRepository;
    private final TransactionRepository transactionRepository;
    private final UserRepository userRepository;

    public List<BudgetResponse> getBudgets(Long userId, int month, int year) {
        List<Budget> budgets = budgetRepository.findByUserIdAndMonthAndYear(userId, month, year);

        YearMonth yearMonth = YearMonth.of(year, month);
        LocalDateTime start = yearMonth.atDay(1).atStartOfDay();
        LocalDateTime end = yearMonth.atEndOfMonth().atTime(23, 59, 59);
        List<Transaction> transactions = transactionRepository
                .findByUserIdAndDateBetween(userId, start, end);

        return budgets.stream().map(budget -> {
            BigDecimal spent = transactions.stream()
                    .filter(t -> t.getType() == TransactionType.DEBIT)
                    .filter(t -> t.getCategory().equalsIgnoreCase(budget.getCategory()))
                    .map(Transaction::getAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);

            return BudgetResponse.builder()
                    .id(budget.getId())
                    .category(budget.getCategory())
                    .monthlyLimit(budget.getMonthlyLimit())
                    .spent(spent)
                    .remaining(budget.getMonthlyLimit().subtract(spent))
                    .month(budget.getMonth())
                    .year(budget.getYear())
                    .build();
        }).collect(Collectors.toList());
    }

    public BudgetResponse createOrUpdateBudget(Long userId, BudgetRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Budget budget = budgetRepository
                .findByUserIdAndCategoryAndMonthAndYear(
                        userId, request.getCategory(), request.getMonth(), request.getYear())
                .orElse(Budget.builder()
                        .user(user)
                        .category(request.getCategory())
                        .month(request.getMonth())
                        .year(request.getYear())
                        .build());

        budget.setMonthlyLimit(request.getMonthlyLimit());
        Budget saved = budgetRepository.save(budget);

        // Calculate spent for the response
        YearMonth yearMonth = YearMonth.of(request.getYear(), request.getMonth());
        LocalDateTime start = yearMonth.atDay(1).atStartOfDay();
        LocalDateTime end = yearMonth.atEndOfMonth().atTime(23, 59, 59);
        List<Transaction> transactions = transactionRepository
                .findByUserIdAndDateBetween(userId, start, end);

        BigDecimal spent = transactions.stream()
                .filter(t -> t.getType() == TransactionType.DEBIT)
                .filter(t -> t.getCategory().equalsIgnoreCase(saved.getCategory()))
                .map(Transaction::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return BudgetResponse.builder()
                .id(saved.getId())
                .category(saved.getCategory())
                .monthlyLimit(saved.getMonthlyLimit())
                .spent(spent)
                .remaining(saved.getMonthlyLimit().subtract(spent))
                .month(saved.getMonth())
                .year(saved.getYear())
                .build();
    }

    public BudgetResponse updateBudget(Long userId, Long id, BudgetRequest request) {
        Budget budget = budgetRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Budget not found"));

        if (!budget.getUser().getId().equals(userId)) {
            throw new org.springframework.security.access.AccessDeniedException("You do not have permission to access this budget");
        }

        budget.setMonthlyLimit(request.getMonthlyLimit());
        Budget saved = budgetRepository.save(budget);

        YearMonth yearMonth = YearMonth.of(saved.getYear(), saved.getMonth());
        LocalDateTime start = yearMonth.atDay(1).atStartOfDay();
        LocalDateTime end = yearMonth.atEndOfMonth().atTime(23, 59, 59);
        List<Transaction> transactions = transactionRepository
                .findByUserIdAndDateBetween(userId, start, end);

        BigDecimal spent = transactions.stream()
                .filter(t -> t.getType() == TransactionType.DEBIT)
                .filter(t -> t.getCategory().equalsIgnoreCase(saved.getCategory()))
                .map(Transaction::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return BudgetResponse.builder()
                .id(saved.getId())
                .category(saved.getCategory())
                .monthlyLimit(saved.getMonthlyLimit())
                .spent(spent)
                .remaining(saved.getMonthlyLimit().subtract(spent))
                .month(saved.getMonth())
                .year(saved.getYear())
                .build();
    }

    public void deleteBudget(Long userId, Long id) {
        Budget budget = budgetRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Budget not found"));

        if (!budget.getUser().getId().equals(userId)) {
            throw new org.springframework.security.access.AccessDeniedException("You do not have permission to delete this budget");
        }

        budgetRepository.delete(budget);
    }

    public com.finsight.backend.dto.BudgetSummaryResponse getBudgetSummary(Long userId, int month, int year) {
        List<Budget> budgets = budgetRepository.findByUserIdAndMonthAndYear(userId, month, year);
        
        BigDecimal totalBudget = budgets.stream()
                .map(Budget::getMonthlyLimit)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        YearMonth yearMonth = YearMonth.of(year, month);
        LocalDateTime start = yearMonth.atDay(1).atStartOfDay();
        LocalDateTime end = yearMonth.atEndOfMonth().atTime(23, 59, 59);
        List<Transaction> transactions = transactionRepository
                .findByUserIdAndDateBetween(userId, start, end);

        BigDecimal totalSpent = BigDecimal.ZERO;
        for (Budget budget : budgets) {
            BigDecimal spentForCategory = transactions.stream()
                    .filter(t -> t.getType() == TransactionType.DEBIT)
                    .filter(t -> t.getCategory().equalsIgnoreCase(budget.getCategory()))
                    .map(Transaction::getAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            totalSpent = totalSpent.add(spentForCategory);
        }

        return com.finsight.backend.dto.BudgetSummaryResponse.builder()
                .totalBudget(totalBudget)
                .totalSpent(totalSpent)
                .totalRemaining(totalBudget.subtract(totalSpent))
                .build();
    }
}
