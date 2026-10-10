package com.vsexpense.util;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;

public class PaiseMathUtil {

    private PaiseMathUtil() {}

    /**
     * Splits totalAmount equally among numberOfMembers using a deterministic paise-remainder rule.
     * The sum of returned BigDecimals is guaranteed to exactly equal totalAmount.
     */
    public static List<BigDecimal> distributeEqually(BigDecimal totalAmount, int numberOfMembers) {
        if (numberOfMembers <= 0) {
            return new ArrayList<>();
        }
        if (totalAmount == null || totalAmount.compareTo(BigDecimal.ZERO) <= 0) {
            List<BigDecimal> zeros = new ArrayList<>(numberOfMembers);
            for (int i = 0; i < numberOfMembers; i++) {
                zeros.add(BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP));
            }
            return zeros;
        }

        // Convert to total paise (cents)
        long totalPaise = totalAmount.multiply(BigDecimal.valueOf(100))
                .setScale(0, RoundingMode.HALF_UP)
                .longValueExact();

        long basePaise = totalPaise / numberOfMembers;
        long remainderPaise = totalPaise % numberOfMembers;

        List<BigDecimal> shares = new ArrayList<>(numberOfMembers);
        for (int i = 0; i < numberOfMembers; i++) {
            long memberPaise = basePaise + (i < remainderPaise ? 1 : 0);
            BigDecimal share = BigDecimal.valueOf(memberPaise)
                    .divide(BigDecimal.valueOf(100), 2, RoundingMode.UNNECESSARY);
            shares.add(share);
        }

        return shares;
    }

    public static BigDecimal formatCurrency(BigDecimal amount) {
        if (amount == null) return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        return amount.setScale(2, RoundingMode.HALF_UP);
    }
}
