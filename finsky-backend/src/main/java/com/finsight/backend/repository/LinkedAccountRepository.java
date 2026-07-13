package com.finsight.backend.repository;

import com.finsight.backend.model.LinkedAccount;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface LinkedAccountRepository extends JpaRepository<LinkedAccount, Long> {
    List<LinkedAccount> findByUserId(Long userId);
    Optional<LinkedAccount> findByIdAndUserId(Long id, Long userId);
}
