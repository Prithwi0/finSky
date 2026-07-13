package com.finsight.backend.service;

import com.finsight.backend.dto.*;
import com.finsight.backend.exception.BadRequestException;
import com.finsight.backend.exception.ResourceNotFoundException;
import com.finsight.backend.model.LinkedAccount;
import com.finsight.backend.model.User;
import com.finsight.backend.repository.LinkedAccountRepository;
import com.finsight.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Random;

@Service
@RequiredArgsConstructor
public class BankLinkService {

    private final LinkedAccountRepository linkedAccountRepository;
    private final UserRepository userRepository;
    private final TransactionService transactionService;

    private static final List<BankInfo> INDIAN_BANKS = List.of(
            new BankInfo("State Bank of India", "SBI"),
            new BankInfo("HDFC Bank", "HDFC"),
            new BankInfo("ICICI Bank", "ICICI"),
            new BankInfo("Axis Bank", "AXIS"),
            new BankInfo("Kotak Mahindra Bank", "KOTAK"),
            new BankInfo("Punjab National Bank", "PNB"),
            new BankInfo("Bank of Baroda", "BOB"),
            new BankInfo("Canara Bank", "CANARA"),
            new BankInfo("Union Bank of India", "UNION"),
            new BankInfo("IndusInd Bank", "INDUSIND"),
            new BankInfo("Yes Bank", "YES"),
            new BankInfo("Federal Bank", "FEDERAL")
    );

    public List<BankInfo> getAvailableBanks() {
        return INDIAN_BANKS;
    }

    public LinkBankResponse linkBank(Long userId, LinkBankRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        String maskedAccount = "XXXX-XXXX-" + String.format("%04d", new Random().nextInt(9999));

        LinkedAccount account = LinkedAccount.builder()
                .user(user)
                .bankName(request.getBankName())
                .accountNumberMasked(maskedAccount)
                .consentGiven(false)
                .build();

        LinkedAccount saved = linkedAccountRepository.save(account);
        return new LinkBankResponse(saved.getId());
    }

    @Transactional
    public ConsentResponse approveConsent(Long userId, ConsentRequest request) {
        LinkedAccount account = linkedAccountRepository.findByIdAndUserId(
                request.getLinkRequestId(), userId
        ).orElseThrow(() -> new ResourceNotFoundException("Linked account not found"));

        if (!request.isConsentGiven()) {
            throw new BadRequestException("Consent must be given to proceed");
        }

        account.setConsentGiven(true);
        linkedAccountRepository.save(account);

        // Generate mock transactions
        int txnCount = transactionService.generateMockTransactions(userId, account);

        // Mark onboarding as complete
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setOnboardingComplete(true);
        userRepository.save(user);

        return ConsentResponse.builder()
                .success(true)
                .transactionCount(txnCount)
                .accountSummary(account.getBankName() + " - " + account.getAccountNumberMasked())
                .build();
    }
}
