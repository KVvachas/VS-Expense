package com.vsexpense.repository;

import com.vsexpense.entity.BillAllocation;
import com.vsexpense.enums.PaymentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface BillAllocationRepository extends JpaRepository<BillAllocation, Long> {

    List<BillAllocation> findByBillId(Long billId);

    List<BillAllocation> findByMemberId(Long memberId);

    Optional<BillAllocation> findByBillIdAndMemberId(Long billId, Long memberId);

    @Query("SELECT ba FROM BillAllocation ba JOIN FETCH ba.bill b JOIN FETCH b.category WHERE ba.member.id = :memberId ORDER BY b.billDate DESC")
    List<BillAllocation> findByMemberIdWithBill(@Param("memberId") Long memberId);

    @Query("SELECT ba FROM BillAllocation ba JOIN FETCH ba.member m LEFT JOIN FETCH m.room r LEFT JOIN FETCH r.house WHERE ba.bill.id = :billId")
    List<BillAllocation> findByBillIdWithMemberDetails(@Param("billId") Long billId);

    @Query("SELECT ba FROM BillAllocation ba JOIN FETCH ba.bill b JOIN FETCH b.category JOIN FETCH ba.member m WHERE " +
           "(:memberId IS NULL OR m.id = :memberId) AND " +
           "(:billId IS NULL OR b.id = :billId) AND " +
           "(:month IS NULL OR b.billingMonth = :month) AND " +
           "(:status IS NULL OR ba.paymentStatus = :status) " +
           "ORDER BY b.billDate DESC")
    List<BillAllocation> searchAllocations(@Param("memberId") Long memberId,
                                          @Param("billId") Long billId,
                                          @Param("month") String month,
                                          @Param("status") PaymentStatus status);

    @Query("SELECT COALESCE(SUM(ba.allocatedAmount), 0) FROM BillAllocation ba WHERE ba.bill.billingMonth = :month AND ba.bill.status <> 'CANCELLED'")
    BigDecimal sumAllocatedAmountByMonth(@Param("month") String month);

    @Query("SELECT COALESCE(SUM(ba.paidAmount), 0) FROM BillAllocation ba WHERE ba.bill.billingMonth = :month AND ba.bill.status <> 'CANCELLED'")
    BigDecimal sumPaidAmountByMonth(@Param("month") String month);

    @Query("SELECT COALESCE(SUM(ba.remainingBalance), 0) FROM BillAllocation ba WHERE ba.bill.status <> 'CANCELLED'")
    BigDecimal sumTotalOutstandingReceivables();

    @Query("SELECT COALESCE(SUM(ba.remainingBalance), 0) FROM BillAllocation ba WHERE ba.member.id = :memberId AND ba.bill.status <> 'CANCELLED'")
    BigDecimal sumOutstandingByMemberId(@Param("memberId") Long memberId);

    @Query("SELECT COUNT(ba) FROM BillAllocation ba WHERE ba.paymentStatus IN ('UNPAID', 'PARTIALLY_PAID') AND ba.bill.status <> 'CANCELLED'")
    long countUnpaidAllocations();
}
