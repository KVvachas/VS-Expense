package com.vsexpense.service;

import com.vsexpense.dto.*;
import com.vsexpense.entity.*;
import com.vsexpense.enums.MemberStatus;
import com.vsexpense.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    private final HouseRepository houseRepository;
    private final RoomRepository roomRepository;
    private final MemberRepository memberRepository;
    private final BillRepository billRepository;
    private final BillAllocationRepository billAllocationRepository;
    private final PaymentRepository paymentRepository;
    private final ExpenseRepository expenseRepository;
    private final ExpenseCategoryRepository categoryRepository;
    private final HouseService houseService;
    private final PaymentService paymentService;
    private final ExpenseService expenseService;
    private final BillService billService;

    public DashboardService(HouseRepository houseRepository,
                            RoomRepository roomRepository,
                            MemberRepository memberRepository,
                            BillRepository billRepository,
                            BillAllocationRepository billAllocationRepository,
                            PaymentRepository paymentRepository,
                            ExpenseRepository expenseRepository,
                            ExpenseCategoryRepository categoryRepository,
                            HouseService houseService,
                            PaymentService paymentService,
                            ExpenseService expenseService,
                            BillService billService) {
        this.houseRepository = houseRepository;
        this.roomRepository = roomRepository;
        this.memberRepository = memberRepository;
        this.billRepository = billRepository;
        this.billAllocationRepository = billAllocationRepository;
        this.paymentRepository = paymentRepository;
        this.expenseRepository = expenseRepository;
        this.categoryRepository = categoryRepository;
        this.houseService = houseService;
        this.paymentService = paymentService;
        this.expenseService = expenseService;
        this.billService = billService;
    }

    @Transactional(readOnly = true)
    public DashboardStatsDto getDashboardStats(String month) {
        String currentMonth = (month != null && !month.trim().isEmpty())
                ? month.trim()
                : YearMonth.now().format(DateTimeFormatter.ofPattern("yyyy-MM"));

        YearMonth ym = YearMonth.parse(currentMonth);
        LocalDate startOfMonth = ym.atDay(1);
        LocalDate endOfMonth = ym.atEndOfMonth();

        DashboardStatsDto stats = new DashboardStatsDto();
        stats.setCurrentMonth(currentMonth);

        // 1. Current month billed
        BigDecimal billed = billAllocationRepository.sumAllocatedAmountByMonth(currentMonth);
        stats.setCurrentMonthBilled(billed != null ? billed : BigDecimal.ZERO);

        // 2. Current month collected
        BigDecimal collected = paymentRepository.sumCollectedBetween(startOfMonth, endOfMonth);
        stats.setCurrentMonthCollected(collected != null ? collected : BigDecimal.ZERO);

        // 3. Outstanding receivables
        BigDecimal outstanding = billAllocationRepository.sumTotalOutstandingReceivables();
        stats.setTotalOutstandingReceivables(outstanding != null ? outstanding : BigDecimal.ZERO);

        // 4. Current month expenses (all expenses)
        BigDecimal expenses = expenseRepository.sumExpensesBetween(startOfMonth, endOfMonth);
        stats.setCurrentMonthExpenses(expenses != null ? expenses : BigDecimal.ZERO);

        // Counts
        stats.setTotalHouses(houseRepository.count());
        stats.setTotalRooms(roomRepository.count());
        stats.setTotalActiveMembers(memberRepository.findByStatus(MemberStatus.ACTIVE).size());
        stats.setUnpaidBillsCount(billAllocationRepository.countUnpaidAllocations());
        stats.setOverdueBillsCount(billRepository.findOverdueBills(LocalDate.now()).size());

        // House summaries
        List<HouseFinancialSummaryDto> houseSummaries = houseRepository.findAll().stream()
                .map(h -> houseService.getHouseFinancialSummary(h.getId()))
                .collect(Collectors.toList());
        stats.setHouseSummaries(houseSummaries);

        // Category breakdown for the month
        List<Expense> monthlyExpenses = expenseRepository.searchExpenses(null, null, null, null, startOfMonth, endOfMonth, null);
        Map<ExpenseCategory, BigDecimal> categorySums = new HashMap<>();
        BigDecimal totalExp = BigDecimal.ZERO;

        for (Expense e : monthlyExpenses) {
            categorySums.merge(e.getCategory(), e.getAmount(), BigDecimal::add);
            totalExp = totalExp.add(e.getAmount());
        }

        List<DashboardStatsDto.CategoryBreakdownItem> categoryItems = new ArrayList<>();
        for (Map.Entry<ExpenseCategory, BigDecimal> entry : categorySums.entrySet()) {
            ExpenseCategory cat = entry.getKey();
            BigDecimal amount = entry.getValue();
            double pct = totalExp.compareTo(BigDecimal.ZERO) > 0
                    ? amount.divide(totalExp, 4, RoundingMode.HALF_UP).multiply(BigDecimal.valueOf(100)).doubleValue()
                    : 0.0;
            categoryItems.add(new DashboardStatsDto.CategoryBreakdownItem(
                    cat.getName(),
                    cat.getColor(),
                    cat.getIcon(),
                    amount,
                    Math.round(pct * 10.0) / 10.0
            ));
        }
        stats.setCategoryBreakdown(categoryItems);

        return stats;
    }

    @Transactional(readOnly = true)
    public MonthlyChartDto getMonthlyChartData(int numberOfMonths) {
        if (numberOfMonths <= 0) numberOfMonths = 6;
        YearMonth current = YearMonth.now();

        List<String> months = new ArrayList<>();
        List<BigDecimal> billedSeries = new ArrayList<>();
        List<BigDecimal> collectedSeries = new ArrayList<>();
        List<BigDecimal> expenseSeries = new ArrayList<>();

        for (int i = numberOfMonths - 1; i >= 0; i--) {
            YearMonth ym = current.minusMonths(i);
            String monthStr = ym.format(DateTimeFormatter.ofPattern("yyyy-MM"));
            LocalDate start = ym.atDay(1);
            LocalDate end = ym.atEndOfMonth();

            months.add(ym.format(DateTimeFormatter.ofPattern("MMM yyyy")));

            BigDecimal billed = billAllocationRepository.sumAllocatedAmountByMonth(monthStr);
            billedSeries.add(billed != null ? billed : BigDecimal.ZERO);

            BigDecimal collected = paymentRepository.sumCollectedBetween(start, end);
            collectedSeries.add(collected != null ? collected : BigDecimal.ZERO);

            BigDecimal exp = expenseRepository.sumExpensesBetween(start, end);
            expenseSeries.add(exp != null ? exp : BigDecimal.ZERO);
        }

        return new MonthlyChartDto(months, billedSeries, collectedSeries, expenseSeries);
    }

    @Transactional(readOnly = true)
    public RecentActivityDto getRecentActivity() {
        RecentActivityDto dto = new RecentActivityDto();

        dto.setRecentPayments(paymentService.searchPayments(null, null, null, null, null, null)
                .stream().limit(8).collect(Collectors.toList()));

        dto.setRecentExpenses(expenseService.searchExpenses(null, null, null, null, null, null, null)
                .stream().limit(8).collect(Collectors.toList()));

        dto.setRecentBills(billService.searchBills(null, null, null, null)
                .stream().limit(8).collect(Collectors.toList()));

        return dto;
    }
}
