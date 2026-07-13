package com.finsight.backend.dto;

import jakarta.validation.constraints.NotNull;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ConsentRequest {
    @NotNull(message = "Link request ID is required")
    private Long linkRequestId;

    private boolean consentGiven;
}
