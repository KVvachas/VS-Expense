package com.vsexpense.util;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class PaiseMathUtilTest {

    @Test
    @DisplayName("Exact division among 3 members with 1 paise remainder")
    void testEquallyDivided3Members() {
        BigDecimal total = new BigDecimal("100.00");
        List<BigDecimal> shares = PaiseMathUtil.distributeEqually(total, 3);

        assertEquals(3, shares.size());
        assertEquals(new BigDecimal("33.34"), shares.get(0));
        assertEquals(new BigDecimal("33.33"), shares.get(1));
        assertEquals(new BigDecimal("33.33"), shares.get(2));

        BigDecimal sum = shares.stream().reduce(BigDecimal.ZERO, BigDecimal::add);
        assertEquals(total, sum, "Sum of distributed shares must exactly equal total amount");
    }

    @Test
    @DisplayName("Exact division among 7 members with odd total")
    void testEquallyDivided7Members() {
        BigDecimal total = new BigDecimal("2500.50");
        List<BigDecimal> shares = PaiseMathUtil.distributeEqually(total, 7);

        assertEquals(7, shares.size());
        BigDecimal sum = shares.stream().reduce(BigDecimal.ZERO, BigDecimal::add);
        assertEquals(total, sum, "Sum must match ₹2500.50 exactly");
    }

    @Test
    @DisplayName("Single member takes 100% share")
    void testSingleMember() {
        BigDecimal total = new BigDecimal("1499.99");
        List<BigDecimal> shares = PaiseMathUtil.distributeEqually(total, 1);

        assertEquals(1, shares.size());
        assertEquals(total, shares.get(0));
    }
}
