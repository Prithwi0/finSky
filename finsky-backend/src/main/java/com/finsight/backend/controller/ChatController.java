package com.finsight.backend.controller;

import com.finsight.backend.dto.ChatRequest;
import com.finsight.backend.dto.ChatResponse;
import com.finsight.backend.service.GeminiService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/chat")
@RequiredArgsConstructor
public class ChatController {

    private final GeminiService geminiService;

    @PostMapping
    public ResponseEntity<ChatResponse> chat(
            Authentication auth,
            @Valid @RequestBody ChatRequest request) {
        Long userId = (Long) auth.getPrincipal();
        String reply = geminiService.getChatReply(userId, request.getMessage(), request.getConversationHistory());
        return ResponseEntity.ok(new ChatResponse(reply));
    }
}
