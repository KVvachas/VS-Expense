package com.vsexpense.repository;

import com.vsexpense.entity.Expense;
import com.vsexpense.enums.PaymentMethod;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface ExpenseRepository extends JpaRepository<Expense, Long> {

    @Query("SELECT e FROM Expense e JOIN FETCH e.category LEFT JOIN FETCH e.house LEFT JOIN FETCH e.room LEFT JOIN FETCH e.bill WHERE " +
           "(:categoryId IS NULL OR e.category.id = :categoryId) AND " +
           "(:houseId IS NULL OR (e.house IS NOT NULL AND e.house.id = :houseId)) AND " +
           "(:roomId IS NULL OR (e.room IS NOT NULL AND e.room.id = :roomId)) AND " +
           "(:paymentMethod IS NULL OR e.paymentMethod = :paymentMethod) AND " +
           "(:startDate IS NULL OR e.expenseDate >= :startDate) AND " +
           "(:endDate IS NULL OR e.expenseDate <= :endDate) AND " +
           "(:isSharedBill IS NULL OR e.isSharedBill = :isSharedBill) " +
           "ORDER BY e.expenseDate DESC, e.id DESC")
    List<Expense> searchExpenses(@Param("categoryId") Long categoryId,
                                 @Param("houseId") Long houseId,
                                 @Param("roomId") Long roomId,
                                 @Param("paymentMethod") PaymentMethod paymentMethod,
                                 @Param("startDate") LocalDate startDate,
                                 @Param("endDate") LocalDate endDate,
                                 @Param("isSharedBill") Boolean isSharedBill);

    @Query("SELECT COALESCE(SUM(e.amount), 0) FROM Expense e WHERE e.expenseDate >= :startDate AND e.expenseDate <= :endDate")
    BigDecimal sumExpensesBetween(@Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);

    @Query("SELECT COALESCE(SUM(e.amount), 0) FROM Expense e WHERE e.isSharedBill = false AND e.expenseDate >= :startDate AND e.expenseDate <= :endDate")
    BigDecimal sumGeneralExpensesBetween(@Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);

    @Query("SELECT e FROM Expense e JOIN FETCH e.category LEFT JOIN FETCH e.house ORDER BY e.expenseDate DESC")
    List<Expense> findRecentExpenses();
}
