package com.vsexpense.service;

import com.lowagie.text.*;
import com.lowagie.text.pdf.*;
import com.vsexpense.dto.*;
import com.vsexpense.entity.*;
import com.vsexpense.enums.BillStatus;
import com.vsexpense.enums.MemberStatus;
import com.vsexpense.repository.*;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.ss.usermodel.Font;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ReportService {

    private final BillRepository billRepository;
    private final BillAllocationRepository billAllocationRepository;
    private final PaymentRepository paymentRepository;
    private final ExpenseRepository expenseRepository;
    private final ExpenseCategoryRepository categoryRepository;
    private final MemberRepository memberRepository;
    private final HouseRepository houseRepository;

    public ReportService(BillRepository billRepository,
                         BillAllocationRepository billAllocationRepository,
                         PaymentRepository paymentRepository,
                         ExpenseRepository expenseRepository,
                         ExpenseCategoryRepository categoryRepository,
                         MemberRepository memberRepository,
                         HouseRepository houseRepository) {
        this.billRepository = billRepository;
        this.billAllocationRepository = billAllocationRepository;
        this.paymentRepository = paymentRepository;
        this.expenseRepository = expenseRepository;
        this.categoryRepository = categoryRepository;
        this.memberRepository = memberRepository;
        this.houseRepository = houseRepository;
    }

    @Transactional(readOnly = true)
    public MonthlyReportDto generateMonthlyReport(String month) {
        String billingMonth = (month != null && !month.trim().isEmpty())
                ? month.trim()
                : YearMonth.now().format(DateTimeFormatter.ofPattern("yyyy-MM"));

        YearMonth ym = YearMonth.parse(billingMonth);
        LocalDate startOfMonth = ym.atDay(1);
        LocalDate endOfMonth = ym.atEndOfMonth();

        MonthlyReportDto report = new MonthlyReportDto();
        report.setBillingMonth(billingMonth);
        report.setGeneratedAt(OffsetDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")));
        report.setGeneratedBy(getCurrentUsername());

        // 1. Total Bills Issued & Allocated
        List<Bill> monthBills = billRepository.findByBillingMonth(billingMonth);
        BigDecimal totalBilled = BigDecimal.ZERO;
        int activeBillsCount = 0;
        for (Bill b : monthBills) {
            if (b.getStatus() != BillStatus.CANCELLED) {
                totalBilled = totalBilled.add(b.getTotalAmount());
                activeBillsCount++;
            }
        }
        report.setTotalBillsCount(activeBillsCount);
        report.setTotalBilledAmount(totalBilled);

        BigDecimal totalAllocated = billAllocationRepository.sumAllocatedAmountByMonth(billingMonth);
        report.setTotalAllocatedAmount(totalAllocated != null ? totalAllocated : BigDecimal.ZERO);

        // 2. Total Collections received in this month
        BigDecimal totalCollections = paymentRepository.sumCollectedBetween(startOfMonth, endOfMonth);
        report.setTotalCollectionsReceived(totalCollections != null ? totalCollections : BigDecimal.ZERO);

        // 3. Outstanding Receivables
        BigDecimal outstanding = billAllocationRepository.sumTotalOutstandingReceivables();
        report.setTotalOutstandingReceivables(outstanding != null ? outstanding : BigDecimal.ZERO);

        // 4. Expenses (Separated by Shared vs General Admin)
        List<Expense> monthExpenses = expenseRepository.searchExpenses(null, null, null, null, startOfMonth, endOfMonth, null);
        BigDecimal totalExp = BigDecimal.ZERO;
        BigDecimal sharedExp = BigDecimal.ZERO;
        BigDecimal generalExp = BigDecimal.ZERO;

        for (Expense e : monthExpenses) {
            totalExp = totalExp.add(e.getAmount());
            if (Boolean.TRUE.equals(e.getIsSharedBill())) {
                sharedExp = sharedExp.add(e.getAmount());
            } else {
                generalExp = generalExp.add(e.getAmount());
            }
        }
        report.setTotalExpensesPaid(totalExp);
        report.setSharedBillsExpense(sharedExp);
        report.setGeneralAdminExpenses(generalExp);
        report.setNetCashBalance(report.getTotalCollectionsReceived().subtract(totalExp));

        // Counts
        report.setTotalHouses((int) houseRepository.count());
        report.setTotalRooms((int) houseRepository.findAll().stream().mapToLong(h -> h.getRooms().size()).sum());
        report.setTotalActiveMembers(memberRepository.findByStatus(MemberStatus.ACTIVE).size());

        // Member-wise summary
        List<Member> allMembers = memberRepository.findAll();
        List<MemberReportRowDto> memberRows = new ArrayList<>();
        for (Member m : allMembers) {
            List<BillAllocation> mAllocations = billAllocationRepository.searchAllocations(m.getId(), null, billingMonth, null);
            BigDecimal mBilled = mAllocations.stream().map(BillAllocation::getAllocatedAmount).reduce(BigDecimal.ZERO, BigDecimal::add);
            BigDecimal mPaid = mAllocations.stream().map(BillAllocation::getPaidAmount).reduce(BigDecimal.ZERO, BigDecimal::add);
            BigDecimal mRemaining = mAllocations.stream().map(BillAllocation::getRemainingBalance).reduce(BigDecimal.ZERO, BigDecimal::add);

            if (mBilled.compareTo(BigDecimal.ZERO) > 0 || m.getStatus() == MemberStatus.ACTIVE) {
                MemberReportRowDto row = new MemberReportRowDto();
                row.setMemberId(m.getId());
                row.setMemberName(m.getFullName());
                row.setRoomNumber(m.getRoom() != null ? m.getRoom().getRoomNumber() : "N/A");
                row.setHouseName(m.getRoom() != null && m.getRoom().getHouse() != null ? m.getRoom().getHouse().getName() : "N/A");
                row.setBilledAmount(mBilled);
                row.setPaidAmount(mPaid);
                row.setOutstandingBalance(mRemaining);
                row.setPaymentStatus(mRemaining.compareTo(BigDecimal.ZERO) == 0 ? "PAID" : (mPaid.compareTo(BigDecimal.ZERO) > 0 ? "PARTIAL" : "UNPAID"));
                memberRows.add(row);
            }
        }
        report.setMemberRows(memberRows);

        // Category-wise summary
        Map<ExpenseCategory, List<Expense>> catGroup = monthExpenses.stream()
                .collect(Collectors.groupingBy(Expense::getCategory));
        List<CategoryReportRowDto> categoryRows = new ArrayList<>();

        for (Map.Entry<ExpenseCategory, List<Expense>> entry : catGroup.entrySet()) {
            ExpenseCategory cat = entry.getKey();
            List<Expense> exps = entry.getValue();
            BigDecimal catSum = exps.stream().map(Expense::getAmount).reduce(BigDecimal.ZERO, BigDecimal::add);
            double pct = totalExp.compareTo(BigDecimal.ZERO) > 0
                    ? catSum.divide(totalExp, 4, RoundingMode.HALF_UP).multiply(BigDecimal.valueOf(100)).doubleValue()
                    : 0.0;

            CategoryReportRowDto catRow = new CategoryReportRowDto();
            catRow.setCategoryId(cat.getId());
            catRow.setCategoryName(cat.getName());
            catRow.setCategoryCode(cat.getCode());
            catRow.setCategoryColor(cat.getColor());
            catRow.setTotalAmount(catSum);
            catRow.setTransactionCount(exps.size());
            catRow.setPercentageOfTotal(Math.round(pct * 10.0) / 10.0);
            categoryRows.add(catRow);
        }
        report.setCategoryRows(categoryRows);

        // House-wise summary
        List<House> houses = houseRepository.findAll();
        List<HouseReportRowDto> houseRows = new ArrayList<>();
        for (House h : houses) {
            HouseReportRowDto hRow = new HouseReportRowDto();
            hRow.setHouseId(h.getId());
            hRow.setHouseName(h.getName());
            hRow.setRoomsCount(h.getRooms() != null ? h.getRooms().size() : 0);
            int mCount = 0;
            if (h.getRooms() != null) {
                for (Room r : h.getRooms()) {
                    if (r.getMembers() != null) {
                        mCount += (int) r.getMembers().stream().filter(m -> m.getStatus() == MemberStatus.ACTIVE).count();
                    }
                }
            }
            hRow.setMembersCount(mCount);

            BigDecimal hBilled = BigDecimal.ZERO;
            BigDecimal hPaid = BigDecimal.ZERO;
            BigDecimal hRemaining = BigDecimal.ZERO;

            for (MemberReportRowDto mr : memberRows) {
                if (h.getName().equalsIgnoreCase(mr.getHouseName())) {
                    hBilled = hBilled.add(mr.getBilledAmount());
                    hPaid = hPaid.add(mr.getPaidAmount());
                    hRemaining = hRemaining.add(mr.getOutstandingBalance());
                }
            }
            hRow.setBilledAmount(hBilled);
            hRow.setCollectionsAmount(hPaid);
            hRow.setOutstandingAmount(hRemaining);

            BigDecimal hExp = monthExpenses.stream()
                    .filter(e -> e.getHouse() != null && e.getHouse().getId().equals(h.getId()))
                    .map(Expense::getAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            hRow.setExpensesIncurred(hExp);

            houseRows.add(hRow);
        }
        report.setHouseRows(houseRows);

        return report;
    }

    public byte[] exportToExcel(String month) throws Exception {
        MonthlyReportDto report = generateMonthlyReport(month);

        try (Workbook workbook = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            // Title style
            CellStyle headerStyle = workbook.createCellStyle();
            Font headerFont = workbook.createFont();
            headerFont.setBold(true);
            headerFont.setFontHeightInPoints((short) 12);
            headerStyle.setFont(headerFont);
            headerStyle.setFillForegroundColor(IndexedColors.GREY_25_PERCENT.getIndex());
            headerStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);

            // 1. Summary Sheet
            org.apache.poi.ss.usermodel.Sheet summarySheet = workbook.createSheet("Monthly Summary");
            int rowIdx = 0;

            org.apache.poi.ss.usermodel.Row titleRow = summarySheet.createRow(rowIdx++);
            titleRow.createCell(0).setCellValue("VS EXPENSE MANAGER - MONTHLY FINANCIAL REPORT");
            titleRow.getCell(0).setCellStyle(headerStyle);

            summarySheet.createRow(rowIdx++).createCell(0).setCellValue("Billing Month: " + report.getBillingMonth());
            summarySheet.createRow(rowIdx++).createCell(0).setCellValue("Generated At: " + report.getGeneratedAt());
            summarySheet.createRow(rowIdx++).createCell(0).setCellValue("Generated By: " + report.getGeneratedBy());
            rowIdx++;

            String[][] kpis = {
                    {"Total Billed Amount", "₹ " + report.getTotalBilledAmount()},
                    {"Total Allocated Amount", "₹ " + report.getTotalAllocatedAmount()},
                    {"Total Collections Received", "₹ " + report.getTotalCollectionsReceived()},
                    {"Total Outstanding Receivables", "₹ " + report.getTotalOutstandingReceivables()},
                    {"Total Expenses Paid", "₹ " + report.getTotalExpensesPaid()},
                    {"Shared Bills Expenses", "₹ " + report.getSharedBillsExpense()},
                    {"General Admin Expenses", "₹ " + report.getGeneralAdminExpenses()},
                    {"Net Cash Balance", "₹ " + report.getNetCashBalance()}
            };

            for (String[] kpi : kpis) {
                org.apache.poi.ss.usermodel.Row row = summarySheet.createRow(rowIdx++);
                row.createCell(0).setCellValue(kpi[0]);
                row.createCell(1).setCellValue(kpi[1]);
            }

            summarySheet.autoSizeColumn(0);
            summarySheet.autoSizeColumn(1);

            // 2. Member Breakdown Sheet
            org.apache.poi.ss.usermodel.Sheet memberSheet = workbook.createSheet("Member Breakdown");
            String[] memberHeaders = {"Member ID", "Member Name", "Room", "House", "Billed (₹)", "Paid (₹)", "Outstanding (₹)", "Status"};
            org.apache.poi.ss.usermodel.Row mHeaderRow = memberSheet.createRow(0);
            for (int i = 0; i < memberHeaders.length; i++) {
                org.apache.poi.ss.usermodel.Cell cell = mHeaderRow.createCell(i);
                cell.setCellValue(memberHeaders[i]);
                cell.setCellStyle(headerStyle);
            }

            int mIdx = 1;
            for (MemberReportRowDto m : report.getMemberRows()) {
                org.apache.poi.ss.usermodel.Row r = memberSheet.createRow(mIdx++);
                r.createCell(0).setCellValue(m.getMemberId());
                r.createCell(1).setCellValue(m.getMemberName());
                r.createCell(2).setCellValue(m.getRoomNumber());
                r.createCell(3).setCellValue(m.getHouseName());
                r.createCell(4).setCellValue(m.getBilledAmount().doubleValue());
                r.createCell(5).setCellValue(m.getPaidAmount().doubleValue());
                r.createCell(6).setCellValue(m.getOutstandingBalance().doubleValue());
                r.createCell(7).setCellValue(m.getPaymentStatus());
            }
            for (int i = 0; i < memberHeaders.length; i++) memberSheet.autoSizeColumn(i);

            // 3. Category Breakdown Sheet
            org.apache.poi.ss.usermodel.Sheet catSheet = workbook.createSheet("Category Breakdown");
            String[] catHeaders = {"Category Name", "Code", "Total Amount (₹)", "Transactions", "Percentage (%)"};
            org.apache.poi.ss.usermodel.Row cHeaderRow = catSheet.createRow(0);
            for (int i = 0; i < catHeaders.length; i++) {
                org.apache.poi.ss.usermodel.Cell cell = cHeaderRow.createCell(i);
                cell.setCellValue(catHeaders[i]);
                cell.setCellStyle(headerStyle);
            }

            int cIdx = 1;
            for (CategoryReportRowDto c : report.getCategoryRows()) {
                org.apache.poi.ss.usermodel.Row r = catSheet.createRow(cIdx++);
                r.createCell(0).setCellValue(c.getCategoryName());
                r.createCell(1).setCellValue(c.getCategoryCode());
                r.createCell(2).setCellValue(c.getTotalAmount().doubleValue());
                r.createCell(3).setCellValue(c.getTransactionCount());
                r.createCell(4).setCellValue(c.getPercentageOfTotal());
            }
            for (int i = 0; i < catHeaders.length; i++) catSheet.autoSizeColumn(i);

            workbook.write(out);
            return out.toByteArray();
        }
    }

    public byte[] exportToPdf(String month) throws Exception {
        MonthlyReportDto report = generateMonthlyReport(month);

        ByteArrayOutputStream out = new ByteArrayOutputStream();
        Document document = new Document(PageSize.A4, 36, 36, 36, 36);
        PdfWriter.getInstance(document, out);
        document.open();

        // Title
        com.lowagie.text.Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 18, java.awt.Color.DARK_GRAY);
        Paragraph title = new Paragraph("VS Expense Manager", titleFont);
        title.setAlignment(Element.ALIGN_CENTER);
        document.add(title);

        com.lowagie.text.Font subTitleFont = FontFactory.getFont(FontFactory.HELVETICA, 12, java.awt.Color.GRAY);
        Paragraph subTitle = new Paragraph("Monthly Financial Statement - " + report.getBillingMonth() + "\nUniversal Shared Living Platform • A product of VSFreedomSolutions", subTitleFont);
        subTitle.setAlignment(Element.ALIGN_CENTER);
        subTitle.setSpacingAfter(15);
        document.add(subTitle);

        // Summary Table
        PdfPTable summaryTable = new PdfPTable(2);
        summaryTable.setWidthPercentage(100);
        summaryTable.setSpacingAfter(15);

        addPdfRow(summaryTable, "Total Billed Amount", "₹ " + report.getTotalBilledAmount());
        addPdfRow(summaryTable, "Total Collections Received", "₹ " + report.getTotalCollectionsReceived());
        addPdfRow(summaryTable, "Outstanding Receivables", "₹ " + report.getTotalOutstandingReceivables());
        addPdfRow(summaryTable, "Total Expenses Paid", "₹ " + report.getTotalExpensesPaid());
        addPdfRow(summaryTable, "Net Cash Flow (Collections - Expenses)", "₹ " + report.getNetCashBalance());
        document.add(summaryTable);

        // Members Section
        com.lowagie.text.Font secFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 13, java.awt.Color.BLACK);
        Paragraph memberSec = new Paragraph("Member Ledger Breakdown", secFont);
        memberSec.setSpacingAfter(8);
        document.add(memberSec);

        PdfPTable memberTable = new PdfPTable(6);
        memberTable.setWidthPercentage(100);
        memberTable.setWidths(new float[]{3f, 2f, 2f, 2f, 2f, 2f});
        memberTable.setSpacingAfter(15);

        String[] headers = {"Member Name", "Room", "Billed (₹)", "Paid (₹)", "Balance (₹)", "Status"};
        for (String h : headers) {
            PdfPCell cell = new PdfPCell(new Phrase(h, FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10)));
            cell.setBackgroundColor(new java.awt.Color(240, 240, 240));
            cell.setPadding(5);
            memberTable.addCell(cell);
        }

        for (MemberReportRowDto mr : report.getMemberRows()) {
            memberTable.addCell(new Phrase(mr.getMemberName(), FontFactory.getFont(FontFactory.HELVETICA, 9)));
            memberTable.addCell(new Phrase(mr.getRoomNumber(), FontFactory.getFont(FontFactory.HELVETICA, 9)));
            memberTable.addCell(new Phrase("₹" + mr.getBilledAmount(), FontFactory.getFont(FontFactory.HELVETICA, 9)));
            memberTable.addCell(new Phrase("₹" + mr.getPaidAmount(), FontFactory.getFont(FontFactory.HELVETICA, 9)));
            memberTable.addCell(new Phrase("₹" + mr.getOutstandingBalance(), FontFactory.getFont(FontFactory.HELVETICA, 9)));
            memberTable.addCell(new Phrase(mr.getPaymentStatus(), FontFactory.getFont(FontFactory.HELVETICA, 9)));
        }
        document.add(memberTable);

        // Footer
        Paragraph footer = new Paragraph("Generated on " + report.getGeneratedAt() + " by " + report.getGeneratedBy(),
                FontFactory.getFont(FontFactory.HELVETICA_OBLIQUE, 8, java.awt.Color.GRAY));
        footer.setAlignment(Element.ALIGN_RIGHT);
        document.add(footer);

        document.close();
        return out.toByteArray();
    }

    private void addPdfRow(PdfPTable table, String label, String value) {
        PdfPCell c1 = new PdfPCell(new Phrase(label, FontFactory.getFont(FontFactory.HELVETICA, 10)));
        c1.setPadding(5);
        PdfPCell c2 = new PdfPCell(new Phrase(value, FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10)));
        c2.setPadding(5);
        table.addCell(c1);
        table.addCell(c2);
    }

    private String getCurrentUsername() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && !"anonymousUser".equals(auth.getPrincipal())) {
            return auth.getName();
        }
        return "admin";
    }
}
