package com.vsexpense.service;

import com.vsexpense.dto.BillCreateRequest;
import com.vsexpense.dto.ExpenseCreateRequest;
import com.vsexpense.dto.PaymentCreateRequest;
import com.vsexpense.entity.*;
import com.vsexpense.enums.*;
import com.vsexpense.repository.*;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

@Service
public class SeedDataService {

    private final AdminRepository adminRepository;
    private final PasswordEncoder passwordEncoder;
    private final ExpenseCategoryRepository categoryRepository;
    private final HouseRepository houseRepository;
    private final RoomRepository roomRepository;
    private final MemberRepository memberRepository;
    private final BillRepository billRepository;
    private final BillAllocationRepository billAllocationRepository;
    private final PaymentRepository paymentRepository;
    private final ExpenseRepository expenseRepository;
    private final AuditLogRepository auditLogRepository;
    private final BillService billService;
    private final PaymentService paymentService;
    private final ExpenseService expenseService;

    @Value("${app.admin.initial-username}")
    private String initialAdminUsername;

    @Value("${app.admin.initial-password}")
    private String initialAdminPassword;

    @Value("${app.admin.initial-fullname:VS Expense Administrator}")
    private String initialAdminFullName;

    @Value("${app.admin.initial-email:admin@vsexpense.in}")
    private String initialAdminEmail;

    public SeedDataService(AdminRepository adminRepository,
                           PasswordEncoder passwordEncoder,
                           ExpenseCategoryRepository categoryRepository,
                           HouseRepository houseRepository,
                           RoomRepository roomRepository,
                           MemberRepository memberRepository,
                           BillRepository billRepository,
                           BillAllocationRepository billAllocationRepository,
                           PaymentRepository paymentRepository,
                           ExpenseRepository expenseRepository,
                           AuditLogRepository auditLogRepository,
                           BillService billService,
                           PaymentService paymentService,
                           ExpenseService expenseService) {
        this.adminRepository = adminRepository;
        this.passwordEncoder = passwordEncoder;
        this.categoryRepository = categoryRepository;
        this.houseRepository = houseRepository;
        this.roomRepository = roomRepository;
        this.memberRepository = memberRepository;
        this.billRepository = billRepository;
        this.billAllocationRepository = billAllocationRepository;
        this.paymentRepository = paymentRepository;
        this.expenseRepository = expenseRepository;
        this.auditLogRepository = auditLogRepository;
        this.billService = billService;
        this.paymentService = paymentService;
        this.expenseService = expenseService;
    }

    @PostConstruct
    @Transactional
    public void initDefaultData() {
        // Ensure Admin exists
        if (!adminRepository.existsByUsername(initialAdminUsername)) {
            Admin admin = new Admin(
                    initialAdminUsername,
                    passwordEncoder.encode(initialAdminPassword),
                    initialAdminFullName,
                    initialAdminEmail,
                    "+91 98470 12345"
            );
            adminRepository.save(admin);
        }

        // Ensure Default Categories exist
        initDefaultCategories();
    }

    @Transactional
    public void initDefaultCategories() {
        List<ExpenseCategory> categories = List.of(
                new ExpenseCategory("Electricity (KSEB)", "ELEC", "Monthly electricity charges from KSEB", "Zap", "#F59E0B", true),
                new ExpenseCategory("Water Supply (KWA)", "WATER", "Water utility and tanker charges", "Droplets", "#06B6D4", true),
                new ExpenseCategory("High-Speed Wifi", "WIFI", "Broadband fiber internet connection", "Wifi", "#3B82F6", true),
                new ExpenseCategory("House Cleaning & Maid", "CLEANING", "Daily housekeeping and cleaning services", "Sparkles", "#10B981", true),
                new ExpenseCategory("Shared Groceries & Food", "GROCERY", "Common kitchen groceries, milk, and provisions", "ShoppingBag", "#8B5CF6", true),
                new ExpenseCategory("Repairs & Maintenance", "MAINT", "Plumbing, electrical, and structural repairs", "Wrench", "#EC4899", true),
                new ExpenseCategory("House Rent", "RENT", "Monthly house lease / room rent", "Home", "#6366F1", true),
                new ExpenseCategory("Newspaper & Miscellaneous", "MISC", "Daily newspaper and common provisions", "FileText", "#6B7280", true)
        );

        for (ExpenseCategory cat : categories) {
            if (!categoryRepository.existsByCodeIgnoreCase(cat.getCode())) {
                categoryRepository.save(cat);
            }
        }
    }

    @Transactional
    public String seedSampleData() {
        initDefaultData();

        if (houseRepository.count() > 0) {
            return "Sample data already exists. No new records were created.";
        }

        // 1. Create Houses
        House h1 = new House("Greenfield Heights Villa", "104 Park Avenue, Central District, Building A",
                "Spacious 2-storey house with good ventilation and parking.", HouseStatus.ACTIVE);
        House h2 = new House("Palm Grove Residency", "22 Sunrise Boulevard, Tech Corridor, Block B",
                "Modern apartment complex for working professionals and students.", HouseStatus.ACTIVE);
        h1 = houseRepository.save(h1);
        h2 = houseRepository.save(h2);

        // 2. Create Rooms
        Room r101 = roomRepository.save(new Room(h1, "Room 101 (Ground Floor)", 3, "Master bedroom with attached bathroom", RoomStatus.ACTIVE));
        Room r102 = roomRepository.save(new Room(h1, "Room 102 (Ground Floor)", 2, "Double sharing bedroom with balcony", RoomStatus.ACTIVE));
        Room r201 = roomRepository.save(new Room(h1, "Room 201 (First Floor)", 2, "Upper floor quiet room with hill view", RoomStatus.ACTIVE));
        Room r202 = roomRepository.save(new Room(h2, "Suite A (First Floor)", 2, "AC suite with workstation setup", RoomStatus.ACTIVE));
        Room r203 = roomRepository.save(new Room(h2, "Suite B (Second Floor)", 2, "Spacious room with kitchen access", RoomStatus.ACTIVE));

        // 3. Create Members
        LocalDate joinDate = LocalDate.now().minusMonths(3);
        Member m1 = memberRepository.save(new Member("Vivek Nair", "+91 94471 23456", "vivek.nair@gmail.com", r101, joinDate, MemberStatus.ACTIVE, "Software Engineer"));
        Member m2 = memberRepository.save(new Member("Rahul Menon", "+91 98472 34567", "rahul.menon@outlook.com", r101, joinDate, MemberStatus.ACTIVE, "Bank Officer"));
        Member m3 = memberRepository.save(new Member("Akhil Joy", "+91 97453 45678", "akhil.joy@yahoo.com", r101, joinDate, MemberStatus.ACTIVE, "Civil Engineer"));
        Member m4 = memberRepository.save(new Member("Vishnu Prasad", "+91 94954 56789", "vishnu.prasad@gmail.com", r102, joinDate, MemberStatus.ACTIVE, "Accountant"));
        Member m5 = memberRepository.save(new Member("Anoop Varghese", "+91 96055 67890", "anoop.v@gmail.com", r102, joinDate, MemberStatus.ACTIVE, "Teacher"));
        Member m6 = memberRepository.save(new Member("Joji Thomas", "+91 97446 78901", "joji.thomas@gmail.com", r201, joinDate, MemberStatus.ACTIVE, "Designer"));
        Member m7 = memberRepository.save(new Member("Abhiram K.", "+91 98467 89012", "abhiram.k@gmail.com", r202, joinDate, MemberStatus.ACTIVE, "Data Analyst"));
        Member m8 = memberRepository.save(new Member("Midhun Raj", "+91 94468 90123", "midhun.raj@gmail.com", r203, joinDate, MemberStatus.ACTIVE, "Photographer"));

        // 4. Create Sample Bills for Current Month and Previous Month
        YearMonth currYm = YearMonth.now();
        String currentMonth = currYm.format(DateTimeFormatter.ofPattern("yyyy-MM"));
        String prevMonth = currYm.minusMonths(1).format(DateTimeFormatter.ofPattern("yyyy-MM"));

        ExpenseCategory elecCat = categoryRepository.findByCodeIgnoreCase("ELEC").orElseThrow();
        ExpenseCategory wifiCat = categoryRepository.findByCodeIgnoreCase("WIFI").orElseThrow();
        ExpenseCategory cleaningCat = categoryRepository.findByCodeIgnoreCase("CLEANING").orElseThrow();
        ExpenseCategory groceryCat = categoryRepository.findByCodeIgnoreCase("GROCERY").orElseThrow();
        ExpenseCategory rentCat = categoryRepository.findByCodeIgnoreCase("RENT").orElseThrow();

        // Previous Month Bills
        BillCreateRequest prevElec = new BillCreateRequest();
        prevElec.setTitle("KSEB Electricity Bill - " + currYm.minusMonths(1).format(DateTimeFormatter.ofPattern("MMM yyyy")));
        prevElec.setCategoryId(elecCat.getId());
        prevElec.setHouseId(h1.getId());
        prevElec.setTotalAmount(BigDecimal.valueOf(2850.00));
        prevElec.setBillingMonth(prevMonth);
        prevElec.setBillDate(currYm.minusMonths(1).atDay(5));
        prevElec.setDueDate(currYm.minusMonths(1).atDay(15));
        prevElec.setDistributionMethod(DistributionMethod.ROOM_WISE);
        prevElec.setSelectedRoomIds(List.of(r101.getId(), r102.getId(), r201.getId()));
        var prevElecResp = billService.createBill(prevElec);

        // Record payments for prev elec (all paid)
        for (var alloc : prevElecResp.getAllocations()) {
            PaymentCreateRequest pay = new PaymentCreateRequest();
            pay.setBillAllocationId(alloc.getId());
            pay.setAmountPaid(alloc.getAllocatedAmount());
            pay.setPaymentDate(currYm.minusMonths(1).atDay(12));
            pay.setPaymentMethod(PaymentMethod.UPI);
            pay.setTransactionReference("UPI/KSEB/" + alloc.getMemberId() + "/PAID");
            pay.setNotes("Settled via GPay");
            paymentService.recordPayment(pay);
        }

        // Current Month Electricity Bill
        BillCreateRequest currElec = new BillCreateRequest();
        currElec.setTitle("KSEB Electricity Bill - " + currYm.format(DateTimeFormatter.ofPattern("MMM yyyy")));
        currElec.setCategoryId(elecCat.getId());
        currElec.setHouseId(h1.getId());
        currElec.setTotalAmount(BigDecimal.valueOf(3250.00));
        currElec.setBillingMonth(currentMonth);
        currElec.setBillDate(currYm.atDay(5));
        currElec.setDueDate(currYm.atDay(18));
        currElec.setDistributionMethod(DistributionMethod.ROOM_WISE);
        currElec.setSelectedRoomIds(List.of(r101.getId(), r102.getId(), r201.getId()));
        var currElecResp = billService.createBill(currElec);

        // Record some partial / full payments for current elec
        if (!currElecResp.getAllocations().isEmpty()) {
            var a1 = currElecResp.getAllocations().get(0);
            PaymentCreateRequest p1 = new PaymentCreateRequest();
            p1.setBillAllocationId(a1.getId());
            p1.setAmountPaid(a1.getAllocatedAmount());
            p1.setPaymentDate(LocalDate.now());
            p1.setPaymentMethod(PaymentMethod.UPI);
            p1.setTransactionReference("UPI-GPAY-994821");
            p1.setNotes("Paid in full");
            paymentService.recordPayment(p1);

            if (currElecResp.getAllocations().size() > 1) {
                var a2 = currElecResp.getAllocations().get(1);
                PaymentCreateRequest p2 = new PaymentCreateRequest();
                p2.setBillAllocationId(a2.getId());
                p2.setAmountPaid(BigDecimal.valueOf(300.00));
                p2.setPaymentDate(LocalDate.now());
                p2.setPaymentMethod(PaymentMethod.CASH);
                p2.setNotes("Partial cash advance");
                paymentService.recordPayment(p2);
            }
        }

        // Current Month Wifi Bill
        BillCreateRequest currWifi = new BillCreateRequest();
        currWifi.setTitle("High-Speed Fiber 200Mbps - " + currYm.format(DateTimeFormatter.ofPattern("MMM yyyy")));
        currWifi.setCategoryId(wifiCat.getId());
        currWifi.setHouseId(h1.getId());
        currWifi.setTotalAmount(BigDecimal.valueOf(1179.00));
        currWifi.setBillingMonth(currentMonth);
        currWifi.setBillDate(currYm.atDay(2));
        currWifi.setDueDate(currYm.atDay(10));
        currWifi.setDistributionMethod(DistributionMethod.MEMBER_WISE);
        currWifi.setSelectedMemberIds(List.of(m1.getId(), m2.getId(), m3.getId(), m4.getId(), m5.getId(), m6.getId()));
        billService.createBill(currWifi);

        // Current Month House Cleaning
        BillCreateRequest currClean = new BillCreateRequest();
        currClean.setTitle("Monthly Cleaning & Waste Disposal - " + currYm.format(DateTimeFormatter.ofPattern("MMM yyyy")));
        currClean.setCategoryId(cleaningCat.getId());
        currClean.setHouseId(h1.getId());
        currClean.setTotalAmount(BigDecimal.valueOf(2400.00));
        currClean.setBillingMonth(currentMonth);
        currClean.setBillDate(currYm.atDay(1));
        currClean.setDueDate(currYm.atDay(12));
        currClean.setDistributionMethod(DistributionMethod.ROOM_WISE);
        currClean.setSelectedRoomIds(List.of(r101.getId(), r102.getId(), r201.getId()));
        billService.createBill(currClean);

        // 5. Create Additional General Admin Expenses
        ExpenseCreateRequest exp1 = new ExpenseCreateRequest();
        exp1.setTitle("Plumbing Tap & Valve Repair (Ground Floor Bathroom)");
        exp1.setCategoryId(categoryRepository.findByCodeIgnoreCase("MAINT").orElseThrow().getId());
        exp1.setHouseId(h1.getId());
        exp1.setRoomId(r101.getId());
        exp1.setAmount(BigDecimal.valueOf(750.00));
        exp1.setExpenseDate(LocalDate.now().minusDays(4));
        exp1.setPayeeVendor("City Plumbing & Electricals");
        exp1.setPaymentMethod(PaymentMethod.CASH);
        exp1.setDescription("Replaced leaky bathroom tap and angle cock valve.");
        exp1.setIsSharedBill(false);
        expenseService.createExpense(exp1);

        ExpenseCreateRequest exp2 = new ExpenseCreateRequest();
        exp2.setTitle("Common Kitchen Gas Cylinder Refill (City Gas)");
        exp2.setCategoryId(groceryCat.getId());
        exp2.setHouseId(h1.getId());
        exp2.setAmount(BigDecimal.valueOf(980.00));
        exp2.setExpenseDate(LocalDate.now().minusDays(8));
        exp2.setPayeeVendor("City Gas Agency");
        exp2.setPaymentMethod(PaymentMethod.UPI);
        exp2.setDescription("14.2kg commercial domestic cylinder refill for mess.");
        exp2.setIsSharedBill(false);
        expenseService.createExpense(exp2);

        return "Successfully seeded 2 properties, 5 rooms, 8 members, 4 bills with equal allocations, payments, and expenses.";
    }

    @Transactional
    public void resetAllData() {
        paymentRepository.deleteAll();
        billAllocationRepository.deleteAll();
        expenseRepository.deleteAll();
        billRepository.deleteAll();
        memberRepository.deleteAll();
        roomRepository.deleteAll();
        houseRepository.deleteAll();
        categoryRepository.deleteAll();
        auditLogRepository.deleteAll();

        initDefaultData();
    }
}
