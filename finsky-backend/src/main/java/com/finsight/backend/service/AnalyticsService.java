package com.finsight.backend.service;

import com.finsight.backend.dto.*;
import com.finsight.backend.model.PaymentMode;
import com.finsight.backend.model.Transaction;
import com.finsight.backend.model.TransactionType;
import com.finsight.backend.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private final TransactionRepository transactionRepository;

    public AnalyticsSummary getAnalyticsSummary(Long userId, int month, int year) {
        YearMonth ym = YearMonth.of(year, month);
        LocalDateTime start = ym.atDay(1).atStartOfDay();
        LocalDateTime end = ym.atEndOfMonth().atTime(23, 59, 59);

        List<Transaction> txns = transactionRepository.findByUserIdAndDateBetween(userId, start, end);

        BigDecimal totalSpent = txns.stream()
                .filter(t -> t.getType() == TransactionType.DEBIT)
                .map(Transaction::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalIncome = txns.stream()
                .filter(t -> t.getType() == TransactionType.CREDIT)
                .map(Transaction::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal netSavings = totalIncome.subtract(totalSpent);

        return AnalyticsSummary.builder()
                .totalSpent(totalSpent)
                .totalIncome(totalIncome)
                .netSavings(netSavings)
                .transactionCount(txns.size())
                .build();
    }

    public List<CategoryBreakdown> getCategoryBreakdown(Long userId, int month, int year) {
        YearMonth ym = YearMonth.of(year, month);
        LocalDateTime start = ym.atDay(1).atStartOfDay();
        LocalDateTime end = ym.atEndOfMonth().atTime(23, 59, 59);

        List<Transaction> debits = transactionRepository
                .findByUserIdAndDateBetween(userId, start, end).stream()
                .filter(t -> t.getType() == TransactionType.DEBIT)
                .collect(Collectors.toList());

        BigDecimal totalSpent = debits.stream()
                .map(Transaction::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, BigDecimal> categoryMap = debits.stream()
                .collect(Collectors.groupingBy(
                        t -> t.getCategory() == null ? "Other" : t.getCategory(),
                        Collectors.reducing(BigDecimal.ZERO, Transaction::getAmount, BigDecimal::add)
                ));

        return categoryMap.entrySet().stream()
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
    }

    public List<MonthlyTrend> getMonthlyTrend(Long userId, int year) {
        List<MonthlyTrend> trends = new ArrayList<>();
        
        for (int m = 1; m <= 12; m++) {
            YearMonth ym = YearMonth.of(year, m);
            LocalDateTime start = ym.atDay(1).atStartOfDay();
            LocalDateTime end = ym.atEndOfMonth().atTime(23, 59, 59);

            List<Transaction> txns = transactionRepository.findByUserIdAndDateBetween(userId, start, end);

            BigDecimal total = txns.stream()
                    .filter(t -> t.getType() == TransactionType.DEBIT)
                    .map(Transaction::getAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);

            trends.add(MonthlyTrend.builder()
                    .month(m)
                    .amount(total) // Assuming we'll map this in the controller if needed
                    .build());
        }

        return trends;
    }

    public List<PaymentModeSplit> getPaymentModeBreakdown(Long userId, int month, int year) {
        YearMonth ym = YearMonth.of(year, month);
        LocalDateTime start = ym.atDay(1).atStartOfDay();
        LocalDateTime end = ym.atEndOfMonth().atTime(23, 59, 59);

        List<Transaction> debits = transactionRepository
                .findByUserIdAndDateBetween(userId, start, end).stream()
                .filter(t -> t.getType() == TransactionType.DEBIT)
                .collect(Collectors.toList());

        BigDecimal totalSpent = debits.stream()
                .map(Transaction::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<PaymentMode, BigDecimal> modeMap = debits.stream()
                .collect(Collectors.groupingBy(
                        Transaction::getPaymentMode,
                        Collectors.reducing(BigDecimal.ZERO, Transaction::getAmount, BigDecimal::add)
                ));

        return modeMap.entrySet().stream()
                .map(e -> PaymentModeSplit.builder()
                        .mode(e.getKey().name())
                        .amount(e.getValue())
                        .percentage(totalSpent.compareTo(BigDecimal.ZERO) > 0
                                ? e.getValue().multiply(new BigDecimal("100"))
                                .divide(totalSpent, 1, RoundingMode.HALF_UP).doubleValue()
                                : 0.0)
                        .build())
                .sorted(Comparator.comparing(PaymentModeSplit::getAmount).reversed())
                .collect(Collectors.toList());
    }

    public List<TopMerchant> getTopMerchants(Long userId, int month, int year) {
        YearMonth ym = YearMonth.of(year, month);
        LocalDateTime start = ym.atDay(1).atStartOfDay();
        LocalDateTime end = ym.atEndOfMonth().atTime(23, 59, 59);

        List<Transaction> debits = transactionRepository
                .findByUserIdAndDateBetween(userId, start, end).stream()
                .filter(t -> t.getType() == TransactionType.DEBIT)
                .collect(Collectors.toList());

        Map<String, List<Transaction>> merchantMap = debits.stream()
                .collect(Collectors.groupingBy(Transaction::getMerchantName));

        return merchantMap.entrySet().stream()
                .map(e -> {
                    BigDecimal total = e.getValue().stream()
                            .map(Transaction::getAmount)
                            .reduce(BigDecimal.ZERO, BigDecimal::add);
                    BigDecimal avg = total.divide(
                            new BigDecimal(e.getValue().size()), 2, RoundingMode.HALF_UP);
                    return TopMerchant.builder()
                            .merchantName(e.getKey())
                            .totalSpent(total)
                            .transactionCount(e.getValue().size())
                            .averageAmount(avg)
                            .build();
                })
                .sorted(Comparator.comparing(TopMerchant::getTotalSpent).reversed())
                .limit(10)
                .collect(Collectors.toList());
    }
}
