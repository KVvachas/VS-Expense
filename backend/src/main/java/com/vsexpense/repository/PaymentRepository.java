package com.vsexpense.repository;

import com.vsexpense.entity.Payment;
import com.vsexpense.enums.PaymentMethod;
import com.vsexpense.enums.PaymentRecordStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {

    List<Payment> findByBillAllocationId(Long billAllocationId);

    List<Payment> findByMemberId(Long memberId);

    Optional<Payment> findByReceiptNumber(String receiptNumber);

    @Query("SELECT p FROM Payment p JOIN FETCH p.billAllocation ba JOIN FETCH ba.bill b JOIN FETCH p.member m WHERE " +
           "(:memberId IS NULL OR m.id = :memberId) AND " +
           "(:billId IS NULL OR b.id = :billId) AND " +
           "(:status IS NULL OR p.status = :status) AND " +
           "(:paymentMethod IS NULL OR p.paymentMethod = :paymentMethod) AND " +
           "(:startDate IS NULL OR p.paymentDate >= :startDate) AND " +
           "(:endDate IS NULL OR p.paymentDate <= :endDate) " +
           "ORDER BY p.paymentDate DESC, p.id DESC")
    List<Payment> searchPayments(@Param("memberId") Long memberId,
                                 @Param("billId") Long billId,
                                 @Param("status") PaymentRecordStatus status,
                                 @Param("paymentMethod") PaymentMethod paymentMethod,
                                 @Param("startDate") LocalDate startDate,
                                 @Param("endDate") LocalDate endDate);

    @Query("SELECT COALESCE(SUM(p.amountPaid), 0) FROM Payment p WHERE p.status = 'ACTIVE' AND p.paymentDate >= :startDate AND p.paymentDate <= :endDate")
    BigDecimal sumCollectedBetween(@Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);

    @Query("SELECT p FROM Payment p JOIN FETCH p.billAllocation ba JOIN FETCH ba.bill b JOIN FETCH p.member m ORDER BY p.createdAt DESC")
    List<Payment> findRecentPayments();
}
