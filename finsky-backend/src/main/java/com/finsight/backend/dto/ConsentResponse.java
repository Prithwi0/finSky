package com.finsight.backend.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ConsentResponse {
    private boolean success;
    private int transactionCount;
    private String accountSummary;
}
