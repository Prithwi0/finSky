package com.finsight.backend.dto;

import lombok.*;

import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DashboardSummary {
    private BigDecimal totalSpent;
    private BigDecimal budgetRemaining;
    private BigDecimal largestExpense;
    private BigDecimal atmWithdrawn;
    private List<CategoryBreakdown> categoryBreakdown;
}
