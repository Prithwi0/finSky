package com.finsight.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AnalyticsSummary {
    private BigDecimal totalSpent;
    private BigDecimal totalIncome;
    private BigDecimal netSavings;
    private int transactionCount;
}
