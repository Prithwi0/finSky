package com.finsight.backend.dto;

import lombok.*;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MonthlyTrend {
    private int month;
    private BigDecimal amount;
}
