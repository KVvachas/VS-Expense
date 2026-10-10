package com.vsexpense.controller;

import com.vsexpense.dto.DashboardStatsDto;
import com.vsexpense.dto.MonthlyChartDto;
import com.vsexpense.dto.RecentActivityDto;
import com.vsexpense.service.DashboardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/dashboard")
@Tag(name = "Dashboard Analytics", description = "Endpoints for dashboard metrics, charts, and activity feeds")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/stats")
    @Operation(summary = "Get overall and monthly dashboard statistics")
    public ResponseEntity<DashboardStatsDto> getStats(@RequestParam(required = false) String month) {
        return ResponseEntity.ok(dashboardService.getDashboardStats(month));
    }

    @GetMapping("/charts")
    @Operation(summary = "Get monthly financial chart trends (Billed vs Collected vs Expenses)")
    public ResponseEntity<MonthlyChartDto> getCharts(@RequestParam(defaultValue = "6") int months) {
        return ResponseEntity.ok(dashboardService.getMonthlyChartData(months));
    }

    @GetMapping("/recent")
    @Operation(summary = "Get recent payments, expenses, and bills")
    public ResponseEntity<RecentActivityDto> getRecentActivity() {
        return ResponseEntity.ok(dashboardService.getRecentActivity());
    }
}
