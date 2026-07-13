package com.finsight.backend.dto;

import lombok.*;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TopMerchant {
    private String merchantName;
    private BigDecimal totalSpent;
    private long transactionCount;
    private BigDecimal averageAmount;
}
