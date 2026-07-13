package com.finsight.backend.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BankInfo {
    private String name;
    private String code;
}
