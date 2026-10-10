package com.vsexpense.controller;

import com.vsexpense.dto.MonthlyReportDto;
import com.vsexpense.service.ReportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/reports")
@Tag(name = "Financial Reports", description = "Endpoints for monthly financial reporting, Excel and PDF exports")
public class ReportController {

    private final ReportService reportService;

    public ReportController(ReportService reportService) {
        this.reportService = reportService;
    }

    @GetMapping("/monthly")
    @Operation(summary = "Generate detailed monthly financial statement")
    public ResponseEntity<MonthlyReportDto> getMonthlyReport(@RequestParam(required = false) String month) {
        return ResponseEntity.ok(reportService.generateMonthlyReport(month));
    }

    @GetMapping("/export/excel")
    @Operation(summary = "Export monthly report as Excel workbook (.xlsx)")
    public ResponseEntity<byte[]> exportExcel(@RequestParam(required = false) String month) throws Exception {
        byte[] data = reportService.exportToExcel(month);
        String filename = "VS_Expense_Report_" + (month != null ? month : "Current") + ".xlsx";

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=" + filename)
                .contentType(MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                .body(data);
    }

    @GetMapping("/export/pdf")
    @Operation(summary = "Export monthly report as printable PDF statement (.pdf)")
    public ResponseEntity<byte[]> exportPdf(@RequestParam(required = false) String month) throws Exception {
        byte[] data = reportService.exportToPdf(month);
        String filename = "VS_Expense_Report_" + (month != null ? month : "Current") + ".pdf";

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=" + filename)
                .contentType(MediaType.APPLICATION_PDF)
                .body(data);
    }
}
