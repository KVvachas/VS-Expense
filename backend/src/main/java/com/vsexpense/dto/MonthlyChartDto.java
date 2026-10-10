package com.vsexpense.dto;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

public class MonthlyChartDto {
    private List<String> months = new ArrayList<>();
    private List<BigDecimal> billedSeries = new ArrayList<>();
    private List<BigDecimal> collectedSeries = new ArrayList<>();
    private List<BigDecimal> expenseSeries = new ArrayList<>();

    public MonthlyChartDto() {}

    public MonthlyChartDto(List<String> months, List<BigDecimal> billedSeries, List<BigDecimal> collectedSeries, List<BigDecimal> expenseSeries) {
        this.months = months;
        this.billedSeries = billedSeries;
        this.collectedSeries = collectedSeries;
        this.expenseSeries = expenseSeries;
    }

    public List<String> getMonths() { return months; }
    public void setMonths(List<String> months) { this.months = months; }

    public List<BigDecimal> getBilledSeries() { return billedSeries; }
    public void setBilledSeries(List<BigDecimal> billedSeries) { this.billedSeries = billedSeries; }

    public List<BigDecimal> getCollectedSeries() { return collectedSeries; }
    public void setCollectedSeries(List<BigDecimal> collectedSeries) { this.collectedSeries = collectedSeries; }

    public List<BigDecimal> getExpenseSeries() { return expenseSeries; }
    public void setExpenseSeries(List<BigDecimal> expenseSeries) { this.expenseSeries = expenseSeries; }
}
