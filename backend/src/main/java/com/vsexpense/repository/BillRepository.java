package com.vsexpense.repository;

import com.vsexpense.entity.Bill;
import com.vsexpense.enums.BillStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface BillRepository extends JpaRepository<Bill, Long> {

    @Query("SELECT b FROM Bill b JOIN FETCH b.category LEFT JOIN FETCH b.house WHERE b.id = :id")
    Optional<Bill> findByIdWithDetails(@Param("id") Long id);

    @Query("SELECT b FROM Bill b JOIN FETCH b.category LEFT JOIN FETCH b.house WHERE " +
           "(:month IS NULL OR b.billingMonth = :month) AND " +
           "(:categoryId IS NULL OR b.category.id = :categoryId) AND " +
           "(:houseId IS NULL OR (b.house IS NOT NULL AND b.house.id = :houseId)) AND " +
           "(:status IS NULL OR b.status = :status) " +
           "ORDER BY b.billDate DESC, b.id DESC")
    List<Bill> searchBills(@Param("month") String month,
                           @Param("categoryId") Long categoryId,
                           @Param("houseId") Long houseId,
                           @Param("status") BillStatus status);

    List<Bill> findByBillingMonth(String billingMonth);

    @Query("SELECT COUNT(b) FROM Bill b WHERE b.billingMonth = :month AND b.status <> 'CANCELLED'")
    long countActiveBillsByMonth(@Param("month") String month);

    @Query("SELECT b FROM Bill b WHERE b.dueDate < :today AND b.status IN ('ISSUED', 'PARTIALLY_PAID')")
    List<Bill> findOverdueBills(@Param("today") LocalDate today);
}
