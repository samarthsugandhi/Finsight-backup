import {
  PrismaClient,
  TransactionType,
  HoldingType,
  TransactionSide,
  GoldPurity,
} from "@prisma/client";
import bcrypt from "bcryptjs";
import { computeTransactionHash } from "../src/utils/categorizationRules";
import { healthScoreService } from "../src/services/healthScore.service";
import { portfolioService } from "../src/services/portfolio.service";

const prisma = new PrismaClient();
const SALT_ROUNDS = 12;

const VIRAT_USER = {
  email: "demo1@gmail.com",
  password: "Demo1@gmail.com",
  name: "Virat",
};

interface SeedTx {
  date: string;
  amount: number;
  type: TransactionType;
  category: string;
  description: string;
  account: string;
}

const TRANSACTIONS: SeedTx[] = [
  // ── JUNE 2026 (Target: Good ~75) ──────────────────────────────────────────
  // Income: ₹84,500 | Expense: ₹72,200 (Savings ~14.6%)
  { date: "2026-06-01T09:30:00Z", amount: 72000, type: TransactionType.INCOME, category: "Salary", description: "Monthly Salary Credit - Product Engineer", account: "HDFC Bank Salary" },
  { date: "2026-06-02T10:15:00Z", amount: 18500, type: TransactionType.EXPENSE, category: "Rent & Housing", description: "Apartment Rent & Maintenance - Koramangala", account: "HDFC Bank Salary" },
  { date: "2026-06-04T13:20:00Z", amount: 4650, type: TransactionType.EXPENSE, category: "Groceries", description: "BigBasket Monthly Pantry & Fruits", account: "ICICI Credit Card" },
  { date: "2026-06-06T15:10:00Z", amount: 1850, type: TransactionType.EXPENSE, category: "Healthcare & Fitness", description: "Cult.fit Monthly Membership Renewal", account: "HDFC Bank Salary" },
  { date: "2026-06-08T14:40:00Z", amount: 5400, type: TransactionType.EXPENSE, category: "Food & Dining", description: "Swiggy Weekday Orders & Cafe Visits", account: "HDFC Bank UPI" },
  { date: "2026-06-10T11:00:00Z", amount: 2450, type: TransactionType.EXPENSE, category: "Bills & Utilities", description: "BESCOM Electricity Bill Payment", account: "HDFC Bank UPI" },
  { date: "2026-06-12T08:45:00Z", amount: 3400, type: TransactionType.EXPENSE, category: "Travel & Transport", description: "Shell Petrol Refill & Cab Commutes", account: "ICICI Credit Card" },
  { date: "2026-06-14T16:00:00Z", amount: 12500, type: TransactionType.INCOME, category: "Freelance", description: "Freelance UI Performance Audit Invoice", account: "HDFC Bank Salary" },
  { date: "2026-06-15T12:30:00Z", amount: 1250, type: TransactionType.EXPENSE, category: "Bills & Utilities", description: "ACT Fibernet Broadband Plan", account: "HDFC Bank UPI" },
  { date: "2026-06-17T17:15:00Z", amount: 11200, type: TransactionType.EXPENSE, category: "Shopping", description: "Standing Desk & Monitor Arm Setup", account: "ICICI Credit Card" },
  { date: "2026-06-19T14:00:00Z", amount: 3950, type: TransactionType.EXPENSE, category: "Groceries", description: "DMart Household & Kitchen Supplies", account: "HDFC Bank UPI" },
  { date: "2026-06-21T15:30:00Z", amount: 3850, type: TransactionType.EXPENSE, category: "Food & Dining", description: "Weekend Team Dinner at Mainland China", account: "ICICI Credit Card" },
  { date: "2026-06-22T10:00:00Z", amount: 1000, type: TransactionType.EXPENSE, category: "Bills & Utilities", description: "Airtel Postpaid Mobile Bill", account: "HDFC Bank UPI" },
  { date: "2026-06-24T13:10:00Z", amount: 4600, type: TransactionType.EXPENSE, category: "Travel & Transport", description: "Weekend Mysore Road Trip & Fuel", account: "HDFC Bank UPI" },
  { date: "2026-06-25T16:20:00Z", amount: 5200, type: TransactionType.EXPENSE, category: "Shopping", description: "Decathlon Running Shoes & Gear", account: "ICICI Credit Card" },
  { date: "2026-06-26T12:15:00Z", amount: 1450, type: TransactionType.EXPENSE, category: "Healthcare & Fitness", description: "Apollo Pharmacy Vitamins & Supplements", account: "HDFC Bank UPI" },
  { date: "2026-06-27T14:45:00Z", amount: 3450, type: TransactionType.EXPENSE, category: "Entertainment", description: "IPL Screening, IMAX Tickets & Spotify", account: "ICICI Credit Card" },

  // ── JULY 2026 (Target: Fair ~62) ──────────────────────────────────────────
  // Income: ₹74,800 | Expense: ₹75,900 (Slight deficit + multiple budget overruns)
  { date: "2026-07-01T09:30:00Z", amount: 72000, type: TransactionType.INCOME, category: "Salary", description: "Monthly Salary Credit - Product Engineer", account: "HDFC Bank Salary" },
  { date: "2026-07-02T10:15:00Z", amount: 18500, type: TransactionType.EXPENSE, category: "Rent & Housing", description: "Apartment Rent & Maintenance - Koramangala", account: "HDFC Bank Salary" },
  { date: "2026-07-05T14:00:00Z", amount: 4250, type: TransactionType.EXPENSE, category: "Groceries", description: "Zepto Fresh Produce & Dairy", account: "HDFC Bank UPI" },
  { date: "2026-07-07T15:30:00Z", amount: 3150, type: TransactionType.EXPENSE, category: "Bills & Utilities", description: "BESCOM Monsoon AC Electricity Bill", account: "HDFC Bank UPI" },
  { date: "2026-07-09T13:10:00Z", amount: 5200, type: TransactionType.EXPENSE, category: "Food & Dining", description: "Zomato Office Lunches & Coffee", account: "HDFC Bank UPI" },
  { date: "2026-07-11T16:40:00Z", amount: 8900, type: TransactionType.EXPENSE, category: "Education & Stationery", description: "System Design Bootcamp & Books", account: "ICICI Credit Card" },
  { date: "2026-07-13T11:20:00Z", amount: 4200, type: TransactionType.EXPENSE, category: "Travel & Transport", description: "Shell Fuel & Highway FASTag Recharge", account: "ICICI Credit Card" },
  { date: "2026-07-15T10:05:00Z", amount: 1250, type: TransactionType.EXPENSE, category: "Bills & Utilities", description: "ACT Fibernet Broadband Plan", account: "HDFC Bank UPI" },
  { date: "2026-07-16T12:00:00Z", amount: 2800, type: TransactionType.INCOME, category: "Investments", description: "TCS & HDFC Dividend Payout", account: "HDFC Bank Salary" },
  { date: "2026-07-18T15:45:00Z", amount: 5400, type: TransactionType.EXPENSE, category: "Groceries", description: "Reliance Fresh Monthly Staples", account: "ICICI Credit Card" },
  { date: "2026-07-19T14:20:00Z", amount: 9800, type: TransactionType.EXPENSE, category: "Shopping", description: "Myntra Wedding Suit & Accessories", account: "ICICI Credit Card" },
  { date: "2026-07-21T16:00:00Z", amount: 6450, type: TransactionType.EXPENSE, category: "Healthcare & Fitness", description: "Dental Crown Procedure & Checkup", account: "HDFC Bank UPI" },
  { date: "2026-07-23T10:15:00Z", amount: 1000, type: TransactionType.EXPENSE, category: "Bills & Utilities", description: "Airtel Postpaid Mobile Bill", account: "HDFC Bank UPI" },
  { date: "2026-07-25T15:00:00Z", amount: 3100, type: TransactionType.EXPENSE, category: "Travel & Transport", description: "Namma Metro Card & Uber Commutes", account: "HDFC Bank UPI" },
  { date: "2026-07-27T14:30:00Z", amount: 2900, type: TransactionType.EXPENSE, category: "Food & Dining", description: "Truffles Dinner & Friend Farewell", account: "HDFC Bank UPI" },
  { date: "2026-07-29T16:10:00Z", amount: 1800, type: TransactionType.EXPENSE, category: "Entertainment", description: "PVR IMAX & Gaming Subscription", account: "ICICI Credit Card" },

  // ── AUGUST 2026 (Target: Excellent ~88) ───────────────────────────────────
  // Income: ₹96,400 | Expense: ₹50,200 (Strong savings, mostly within budget)
  { date: "2026-08-01T09:30:00Z", amount: 72000, type: TransactionType.INCOME, category: "Salary", description: "Monthly Salary Credit - Product Engineer", account: "HDFC Bank Salary" },
  { date: "2026-08-02T10:15:00Z", amount: 18500, type: TransactionType.EXPENSE, category: "Rent & Housing", description: "Apartment Rent & Maintenance - Koramangala", account: "HDFC Bank Salary" },
  { date: "2026-08-04T14:15:00Z", amount: 3490, type: TransactionType.EXPENSE, category: "Groceries", description: "BigBasket Monthly Grains & Oil", account: "ICICI Credit Card" },
  { date: "2026-08-06T12:30:00Z", amount: 1650, type: TransactionType.EXPENSE, category: "Healthcare & Fitness", description: "Cult.fit Monthly Membership Renewal", account: "HDFC Bank Salary" },
  { date: "2026-08-08T15:20:00Z", amount: 2450, type: TransactionType.EXPENSE, category: "Food & Dining", description: "Swiggy Meals & Snacks", account: "HDFC Bank UPI" },
  { date: "2026-08-10T11:00:00Z", amount: 1860, type: TransactionType.EXPENSE, category: "Bills & Utilities", description: "BESCOM Electricity Bill Payment", account: "HDFC Bank UPI" },
  { date: "2026-08-12T16:45:00Z", amount: 4800, type: TransactionType.EXPENSE, category: "Shopping", description: "Uniqlo Casual Wear & Polo Tees", account: "ICICI Credit Card" },
  { date: "2026-08-15T13:00:00Z", amount: 5200, type: TransactionType.EXPENSE, category: "Travel & Transport", description: "Independence Weekend Coorg Drive Fuel", account: "ICICI Credit Card" },
  { date: "2026-08-16T10:20:00Z", amount: 1250, type: TransactionType.EXPENSE, category: "Bills & Utilities", description: "ACT Fibernet Broadband Plan", account: "HDFC Bank UPI" },
  { date: "2026-08-18T14:10:00Z", amount: 23500, type: TransactionType.INCOME, category: "Freelance", description: "Freelance Payment Gateway Consulting", account: "HDFC Bank Salary" },
  { date: "2026-08-20T15:35:00Z", amount: 2250, type: TransactionType.EXPENSE, category: "Groceries", description: "Nature's Basket Fresh Organic Basket", account: "HDFC Bank UPI" },
  { date: "2026-08-22T10:00:00Z", amount: 1000, type: TransactionType.EXPENSE, category: "Bills & Utilities", description: "Airtel Postpaid Mobile Bill", account: "HDFC Bank UPI" },
  { date: "2026-08-23T14:50:00Z", amount: 2650, type: TransactionType.EXPENSE, category: "Food & Dining", description: "Barbeque Nation Team Dinner", account: "ICICI Credit Card" },
  { date: "2026-08-24T13:25:00Z", amount: 1850, type: TransactionType.EXPENSE, category: "Travel & Transport", description: "Uber Commutes & Parking", account: "HDFC Bank UPI" },
  { date: "2026-08-25T11:40:00Z", amount: 900, type: TransactionType.INCOME, category: "Miscellaneous Income", description: "ICICI Credit Card Reward Cashback", account: "ICICI Credit Card" },
  { date: "2026-08-26T16:15:00Z", amount: 1950, type: TransactionType.EXPENSE, category: "Shopping", description: "Croma USB-C Hub & Cables", account: "ICICI Credit Card" },
  { date: "2026-08-29T15:00:00Z", amount: 1300, type: TransactionType.EXPENSE, category: "Entertainment", description: "Netflix, Prime & Weekend Cinema", account: "ICICI Credit Card" },

  // ── SEPTEMBER 2026 (Target: Excellent ~92) ────────────────────────────────
  // Income: ₹90,200 | Expense: ₹41,200 (High savings, tight budgets respected, low essentials -> higher emergency coverage)
  { date: "2026-09-01T09:30:00Z", amount: 76000, type: TransactionType.INCOME, category: "Salary", description: "Monthly Salary Credit (Post-Appraisal Hike)", account: "HDFC Bank Salary" },
  { date: "2026-09-02T10:15:00Z", amount: 14500, type: TransactionType.EXPENSE, category: "Rent & Housing", description: "Shared 2BHK Apartment Rent Split", account: "HDFC Bank Salary" },
  { date: "2026-09-05T13:45:00Z", amount: 2300, type: TransactionType.EXPENSE, category: "Groceries", description: "Zepto Weekly Groceries & Dairy", account: "HDFC Bank UPI" },
  { date: "2026-09-07T15:10:00Z", amount: 1650, type: TransactionType.EXPENSE, category: "Healthcare & Fitness", description: "Cult.fit Monthly Membership Renewal", account: "HDFC Bank Salary" },
  { date: "2026-09-09T11:30:00Z", amount: 1750, type: TransactionType.EXPENSE, category: "Bills & Utilities", description: "BESCOM Electricity Bill Payment", account: "HDFC Bank UPI" },
  { date: "2026-09-11T14:20:00Z", amount: 2150, type: TransactionType.EXPENSE, category: "Food & Dining", description: "Zomato Weekday Bowls & Wraps", account: "HDFC Bank UPI" },
  { date: "2026-09-12T16:00:00Z", amount: 14200, type: TransactionType.INCOME, category: "Freelance", description: "Freelance Webhook Integration Sprint", account: "HDFC Bank Salary" },
  { date: "2026-09-14T12:15:00Z", amount: 1920, type: TransactionType.EXPENSE, category: "Travel & Transport", description: "IndianOil Petrol Refill", account: "ICICI Credit Card" },
  { date: "2026-09-15T10:00:00Z", amount: 1250, type: TransactionType.EXPENSE, category: "Bills & Utilities", description: "ACT Fibernet Broadband Plan", account: "HDFC Bank UPI" },
  { date: "2026-09-17T15:45:00Z", amount: 2550, type: TransactionType.EXPENSE, category: "Groceries", description: "DMart Monthly Pantry Supplies", account: "HDFC Bank UPI" },
  { date: "2026-09-19T14:30:00Z", amount: 1800, type: TransactionType.EXPENSE, category: "Education & Stationery", description: "AWS Solutions Architect Practice Tests", account: "ICICI Credit Card" },
  { date: "2026-09-21T16:20:00Z", amount: 3480, type: TransactionType.EXPENSE, category: "Shopping", description: "Nike Running Apparel & Socks", account: "ICICI Credit Card" },
  { date: "2026-09-22T10:05:00Z", amount: 1000, type: TransactionType.EXPENSE, category: "Bills & Utilities", description: "Airtel Postpaid Mobile Bill", account: "HDFC Bank UPI" },
  { date: "2026-09-25T15:25:00Z", amount: 2450, type: TransactionType.EXPENSE, category: "Food & Dining", description: "Corner House & Artisanal Cafe", account: "HDFC Bank UPI" },
  { date: "2026-09-27T11:45:00Z", amount: 1950, type: TransactionType.EXPENSE, category: "Travel & Transport", description: "Uber & Namma Metro Rides", account: "HDFC Bank UPI" },
  { date: "2026-09-28T16:10:00Z", amount: 1450, type: TransactionType.EXPENSE, category: "Entertainment", description: "Live Acoustic Show & Streaming", account: "ICICI Credit Card" },

  // ── OCTOBER 2026 (Target: Fair ~67) ───────────────────────────────────────
  // Income: ₹84,250 | Expense: ₹95,800 (Festive Diwali splurge + flight + family gifts, budget overshoot)
  { date: "2026-10-01T09:30:00Z", amount: 76000, type: TransactionType.INCOME, category: "Salary", description: "Monthly Salary Credit - Product Engineer", account: "HDFC Bank Salary" },
  { date: "2026-10-02T10:15:00Z", amount: 19500, type: TransactionType.EXPENSE, category: "Rent & Housing", description: "Apartment Rent - Koramangala", account: "HDFC Bank Salary" },
  { date: "2026-10-05T14:20:00Z", amount: 5800, type: TransactionType.EXPENSE, category: "Groceries", description: "BigBasket Festive Dry Fruits & Pantry", account: "ICICI Credit Card" },
  { date: "2026-10-07T11:30:00Z", amount: 2950, type: TransactionType.EXPENSE, category: "Bills & Utilities", description: "BESCOM Electricity Bill Payment", account: "HDFC Bank UPI" },
  { date: "2026-10-09T15:00:00Z", amount: 4850, type: TransactionType.EXPENSE, category: "Food & Dining", description: "Swiggy Meals & Festive Snacks", account: "HDFC Bank UPI" },
  { date: "2026-10-12T13:15:00Z", amount: 11400, type: TransactionType.EXPENSE, category: "Travel & Transport", description: "IndiGo Round-Trip Diwali Flight Booking", account: "ICICI Credit Card" },
  { date: "2026-10-15T10:00:00Z", amount: 6500, type: TransactionType.INCOME, category: "Salary", description: "Festive Diwali Allowance", account: "HDFC Bank Salary" },
  { date: "2026-10-16T12:10:00Z", amount: 1250, type: TransactionType.EXPENSE, category: "Bills & Utilities", description: "ACT Fibernet Broadband Plan", account: "HDFC Bank UPI" },
  { date: "2026-10-18T16:30:00Z", amount: 12900, type: TransactionType.EXPENSE, category: "Shopping", description: "Diwali Family Gifts & Ethnic Kurta Set", account: "ICICI Credit Card" },
  { date: "2026-10-20T14:40:00Z", amount: 3900, type: TransactionType.EXPENSE, category: "Groceries", description: "DMart Sweets, Ghee & Household Supplies", account: "HDFC Bank UPI" },
  { date: "2026-10-21T11:15:00Z", amount: 1750, type: TransactionType.INCOME, category: "Investments", description: "Mutual Fund Quarterly Distribution", account: "HDFC Bank Salary" },
  { date: "2026-10-22T10:05:00Z", amount: 1000, type: TransactionType.EXPENSE, category: "Bills & Utilities", description: "Airtel Postpaid Mobile Bill", account: "HDFC Bank UPI" },
  { date: "2026-10-23T15:20:00Z", amount: 11900, type: TransactionType.EXPENSE, category: "Shopping", description: "Amazon Great Indian Sale Home Appliances", account: "ICICI Credit Card" },
  { date: "2026-10-25T16:00:00Z", amount: 5250, type: TransactionType.EXPENSE, category: "Food & Dining", description: "Family Diwali Celebration Dinner", account: "ICICI Credit Card" },
  { date: "2026-10-26T13:10:00Z", amount: 3400, type: TransactionType.EXPENSE, category: "Travel & Transport", description: "Airport Cab & Intercity Travel", account: "HDFC Bank UPI" },
  { date: "2026-10-27T14:30:00Z", amount: 5900, type: TransactionType.EXPENSE, category: "Healthcare & Fitness", description: "Parents Annual Health Screening", account: "HDFC Bank UPI" },
  { date: "2026-10-29T15:45:00Z", amount: 5850, type: TransactionType.EXPENSE, category: "Entertainment", description: "BookMyShow Festive Events & Concert", account: "ICICI Credit Card" },

  // ── NOVEMBER 2026 (Target: Good ~78) ──────────────────────────────────────
  // Income: ₹83,200 | Expense: ₹72,400 (Moderate ~13% savings, minor budget overshoot)
  { date: "2026-11-01T09:30:00Z", amount: 76000, type: TransactionType.INCOME, category: "Salary", description: "Monthly Salary Credit - Product Engineer", account: "HDFC Bank Salary" },
  { date: "2026-11-02T10:15:00Z", amount: 19500, type: TransactionType.EXPENSE, category: "Rent & Housing", description: "Apartment Rent - Koramangala", account: "HDFC Bank Salary" },
  { date: "2026-11-04T14:00:00Z", amount: 3820, type: TransactionType.EXPENSE, category: "Groceries", description: "Zepto Weekly Groceries & Milk", account: "HDFC Bank UPI" },
  { date: "2026-11-06T12:20:00Z", amount: 2980, type: TransactionType.EXPENSE, category: "Healthcare & Fitness", description: "Cult.fit & Annual Eye Checkup", account: "HDFC Bank UPI" },
  { date: "2026-11-08T15:15:00Z", amount: 3890, type: TransactionType.EXPENSE, category: "Food & Dining", description: "Zomato Weekday Lunches", account: "HDFC Bank UPI" },
  { date: "2026-11-10T11:30:00Z", amount: 2230, type: TransactionType.EXPENSE, category: "Bills & Utilities", description: "BESCOM Electricity Bill Payment", account: "HDFC Bank UPI" },
  { date: "2026-11-12T14:45:00Z", amount: 3450, type: TransactionType.EXPENSE, category: "Travel & Transport", description: "Shell Petrol Refill & Car Service", account: "ICICI Credit Card" },
  { date: "2026-11-15T10:10:00Z", amount: 1250, type: TransactionType.EXPENSE, category: "Bills & Utilities", description: "ACT Fibernet Broadband Plan", account: "HDFC Bank UPI" },
  { date: "2026-11-16T16:30:00Z", amount: 5800, type: TransactionType.INCOME, category: "Freelance", description: "Freelance Analytics Code Review", account: "HDFC Bank Salary" },
  { date: "2026-11-18T13:40:00Z", amount: 4100, type: TransactionType.EXPENSE, category: "Groceries", description: "Reliance Smart Monthly Provisions", account: "ICICI Credit Card" },
  { date: "2026-11-20T15:30:00Z", amount: 12800, type: TransactionType.EXPENSE, category: "Shopping", description: "Winter Jacket, Boots & Espresso Maker", account: "ICICI Credit Card" },
  { date: "2026-11-21T11:50:00Z", amount: 4850, type: TransactionType.EXPENSE, category: "Education & Stationery", description: "Frontend Architecture Conference Pass", account: "ICICI Credit Card" },
  { date: "2026-11-22T10:00:00Z", amount: 1000, type: TransactionType.EXPENSE, category: "Bills & Utilities", description: "Airtel Postpaid Mobile Bill", account: "HDFC Bank UPI" },
  { date: "2026-11-24T14:25:00Z", amount: 4600, type: TransactionType.EXPENSE, category: "Travel & Transport", description: "Coorg Weekend Cab & Rides", account: "HDFC Bank UPI" },
  { date: "2026-11-25T15:10:00Z", amount: 3450, type: TransactionType.EXPENSE, category: "Food & Dining", description: "Cafe Araku & Weekend Bistro", account: "HDFC Bank UPI" },
  { date: "2026-11-26T12:00:00Z", amount: 1400, type: TransactionType.INCOME, category: "Miscellaneous Income", description: "Bank Reward & Cashback Credit", account: "HDFC Bank Salary" },
  { date: "2026-11-28T16:15:00Z", amount: 4480, type: TransactionType.EXPENSE, category: "Entertainment", description: "Music Festival Passes & Cinema", account: "ICICI Credit Card" },

  // ── DECEMBER 2026 (through Dec 27) (Target: Good ~83) ────────────────────
  // Income: ₹89,450 | Expense: ₹58,400 (Healthy rebound ~34% savings, minor holiday shopping overshoot)
  { date: "2026-12-01T09:30:00Z", amount: 76000, type: TransactionType.INCOME, category: "Salary", description: "Monthly Salary Credit - Product Engineer", account: "HDFC Bank Salary" },
  { date: "2026-12-02T10:15:00Z", amount: 19500, type: TransactionType.EXPENSE, category: "Rent & Housing", description: "Apartment Rent - Koramangala", account: "HDFC Bank Salary" },
  { date: "2026-12-04T14:20:00Z", amount: 3290, type: TransactionType.EXPENSE, category: "Groceries", description: "BigBasket Monthly Pantry Stockup", account: "ICICI Credit Card" },
  { date: "2026-12-06T12:40:00Z", amount: 2450, type: TransactionType.EXPENSE, category: "Healthcare & Fitness", description: "Cult.fit Renewal & Blue-Light Glasses", account: "ICICI Credit Card" },
  { date: "2026-12-08T15:10:00Z", amount: 2580, type: TransactionType.EXPENSE, category: "Food & Dining", description: "Swiggy Weekday Orders", account: "HDFC Bank UPI" },
  { date: "2026-12-10T11:30:00Z", amount: 2160, type: TransactionType.EXPENSE, category: "Bills & Utilities", description: "BESCOM Electricity Bill Payment", account: "HDFC Bank UPI" },
  { date: "2026-12-12T16:15:00Z", amount: 9500, type: TransactionType.INCOME, category: "Freelance", description: "Year-End Design System Retainer", account: "HDFC Bank Salary" },
  { date: "2026-12-14T13:20:00Z", amount: 4850, type: TransactionType.EXPENSE, category: "Travel & Transport", description: "Holiday Express Train & Cab Booking", account: "ICICI Credit Card" },
  { date: "2026-12-15T10:00:00Z", amount: 1250, type: TransactionType.EXPENSE, category: "Bills & Utilities", description: "ACT Fibernet Broadband Plan", account: "HDFC Bank UPI" },
  { date: "2026-12-17T14:50:00Z", amount: 2450, type: TransactionType.EXPENSE, category: "Groceries", description: "Blinkit Fresh Produce & Bakery", account: "HDFC Bank UPI" },
  { date: "2026-12-19T11:00:00Z", amount: 3950, type: TransactionType.INCOME, category: "Refunds", description: "Rescheduled Trip Cancellation Refund", account: "ICICI Credit Card" },
  { date: "2026-12-20T15:30:00Z", amount: 8600, type: TransactionType.EXPENSE, category: "Shopping", description: "Holiday Gifts & Mechanical Keyboard", account: "ICICI Credit Card" },
  { date: "2026-12-22T10:05:00Z", amount: 1000, type: TransactionType.EXPENSE, category: "Bills & Utilities", description: "Airtel Postpaid Mobile Bill", account: "HDFC Bank UPI" },
  { date: "2026-12-23T14:00:00Z", amount: 3500, type: TransactionType.EXPENSE, category: "Food & Dining", description: "Year-End Dinner at Toit Brewpub", account: "ICICI Credit Card" },
  { date: "2026-12-24T13:30:00Z", amount: 2670, type: TransactionType.EXPENSE, category: "Travel & Transport", description: "Shell Fuel & Holiday Uber Rides", account: "HDFC Bank UPI" },
  { date: "2026-12-26T16:10:00Z", amount: 2450, type: TransactionType.EXPENSE, category: "Entertainment", description: "Stand-Up Comedy Live & Cinema", account: "ICICI Credit Card" },
  { date: "2026-12-27T11:20:00Z", amount: 1650, type: TransactionType.EXPENSE, category: "Miscellaneous Expense", description: "Apartment Staff Year-End Appreciation", account: "HDFC Bank UPI" },
];

export async function seedViratUser() {
  console.log("▶ Seeding Virat (demo1@gmail.com) for Jun–Dec 2026...\n");

  const categories = await prisma.category.findMany();
  const catMap = new Map<string, number>();
  for (const c of categories) {
    catMap.set(c.name.toLowerCase(), c.id);
  }
  const getCatId = (name: string) => {
    const id = catMap.get(name.toLowerCase());
    if (!id) throw new Error(`Missing category: ${name}`);
    return id;
  };

  // Upsert user with requested credentials
  const passwordHash = await bcrypt.hash(VIRAT_USER.password, SALT_ROUNDS);
  let user = await prisma.user.findUnique({ where: { email: VIRAT_USER.email } });
  if (!user) {
    user = await prisma.user.create({
      data: {
        email: VIRAT_USER.email,
        name: VIRAT_USER.name,
        passwordHash,
      },
    });
    console.log(`  ✓ Created user ${user.name} (${user.email})`);
  } else {
    user = await prisma.user.update({
      where: { id: user.id },
      data: { name: VIRAT_USER.name, passwordHash },
    });
    console.log(`  ✓ Updated user ${user.name} (${user.email})`);
  }

  // Clear previous records strictly for demo1@gmail.com (idempotent re-runs)
  await prisma.realizedGain.deleteMany({ where: { userId: user.id } });
  await prisma.portfolioTransaction.deleteMany({ where: { userId: user.id } });
  await prisma.portfolioHolding.deleteMany({ where: { userId: user.id } });
  await prisma.portfolioAllocationTarget.deleteMany({ where: { userId: user.id } });
  await prisma.portfolioValueSnapshot.deleteMany({ where: { userId: user.id } });
  await prisma.goalContribution.deleteMany({ where: { userId: user.id } });
  await prisma.goal.deleteMany({ where: { userId: user.id } });
  await prisma.budget.deleteMany({ where: { userId: user.id } });
  await prisma.transaction.deleteMany({ where: { userId: user.id } });

  // 1. Insert 7 months of varied transactions (June 1, 2026 – Dec 27, 2026)
  for (const t of TRANSACTIONS) {
    const dt = new Date(t.date);
    const hash = computeTransactionHash(user.id, dt, t.amount, t.description, t.type);
    await prisma.transaction.create({
      data: {
        userId: user.id,
        categoryId: getCatId(t.category),
        type: t.type,
        amount: t.amount,
        description: t.description,
        date: dt,
        sourceAccount: t.account,
        transactionHash: hash,
      },
    });
  }

  const totalInc = TRANSACTIONS.filter((t) => t.type === TransactionType.INCOME).reduce((s, t) => s + t.amount, 0);
  const totalExp = TRANSACTIONS.filter((t) => t.type === TransactionType.EXPENSE).reduce((s, t) => s + t.amount, 0);
  await prisma.user.update({
    where: { id: user.id },
    data: { totalIncome: totalInc, totalExpense: totalExp },
  });
  console.log(`  ✓ Seeded ${TRANSACTIONS.length} transactions (Total Income: ₹${totalInc.toLocaleString("en-IN")}, Total Expense: ₹${totalExp.toLocaleString("en-IN")})`);

  // 2. Monthly Budgets (Months 6..12 of 2026 — tuned per month so budget adherence realistically fluctuates)
  const monthlyBudgetPlan: Record<number, Array<{ cat: string; limit: number }>> = {
    6: [
      { cat: "Rent & Housing", limit: 19000 },
      { cat: "Groceries", limit: 8500 },
      { cat: "Food & Dining", limit: 8500 },
      { cat: "Bills & Utilities", limit: 5000 },
      { cat: "Travel & Transport", limit: 7500 },
      { cat: "Shopping", limit: 10000 }, // Overspent (16,400) -> ~75 FinScore
      { cat: "Entertainment", limit: 3500 },
    ],
    7: [
      { cat: "Rent & Housing", limit: 19000 },
      { cat: "Groceries", limit: 8500 },     // Slight overspend (9,650)
      { cat: "Food & Dining", limit: 6500 }, // Overspent (8,100)
      { cat: "Bills & Utilities", limit: 5500 },
      { cat: "Travel & Transport", limit: 6000 }, // Overspent (7,300)
      { cat: "Shopping", limit: 7000 },      // Overspent (9,800)
      { cat: "Education & Stationery", limit: 6500 }, // Overspent (8,900)
      { cat: "Healthcare & Fitness", limit: 5000 },   // Overspent (6,450)
    ],
    8: [
      { cat: "Rent & Housing", limit: 19000 },
      { cat: "Groceries", limit: 6500 },
      { cat: "Food & Dining", limit: 5500 },
      { cat: "Bills & Utilities", limit: 5000 },
      { cat: "Travel & Transport", limit: 7500 },
      { cat: "Shopping", limit: 5500 },
    ],
    9: [
      { cat: "Rent & Housing", limit: 15500 },
      { cat: "Groceries", limit: 6000 },
      { cat: "Food & Dining", limit: 5000 },
      { cat: "Bills & Utilities", limit: 4500 },
      { cat: "Travel & Transport", limit: 4500 },
      { cat: "Healthcare & Fitness", limit: 2500 },
      { cat: "Shopping", limit: 4000 },
    ],
    10: [
      { cat: "Rent & Housing", limit: 20000 },
      { cat: "Groceries", limit: 6500 },      // Overspent (9,700)
      { cat: "Food & Dining", limit: 5500 },  // Overspent (10,100)
      { cat: "Bills & Utilities", limit: 5500 },
      { cat: "Travel & Transport", limit: 8500 }, // Overspent (14,800)
      { cat: "Shopping", limit: 9500 },       // Overspent (24,800)
      { cat: "Entertainment", limit: 2500 },  // Overspent (5,850)
    ],
    11: [
      { cat: "Rent & Housing", limit: 20000 },
      { cat: "Groceries", limit: 8000 },
      { cat: "Food & Dining", limit: 7500 },
      { cat: "Bills & Utilities", limit: 5000 },
      { cat: "Travel & Transport", limit: 6000 }, // Overspent (8,050)
      { cat: "Shopping", limit: 7000 },       // Overspent (12,800)
      { cat: "Entertainment", limit: 3000 },  // Overspent (4,480)
    ],
    12: [
      { cat: "Rent & Housing", limit: 20000 },
      { cat: "Groceries", limit: 7000 },
      { cat: "Food & Dining", limit: 6500 },
      { cat: "Bills & Utilities", limit: 5000 },
      { cat: "Travel & Transport", limit: 6000 }, // Overspent (7,520)
      { cat: "Shopping", limit: 5000 },       // Overspent (8,600)
      { cat: "Entertainment", limit: 2000 },  // Overspent (2,450)
    ],
  };

  for (const [mStr, entries] of Object.entries(monthlyBudgetPlan)) {
    const month = Number(mStr);
    for (const b of entries) {
      await prisma.budget.create({
        data: {
          userId: user.id,
          categoryId: getCatId(b.cat),
          monthlyLimit: b.limit,
          month,
          year: 2026,
        },
      });
    }
  }
  console.log("  ✓ Seeded monthly budgets for June–December 2026");

  // 3. Savings Goals & Contributions (Emergency fund = ₹50,000 + ₹30,000 liquid MF = ₹80,000 reserves)
  const emergencyGoal = await prisma.goal.create({
    data: {
      userId: user.id,
      title: "6-Month Emergency Fund",
      targetAmount: 200000,
      targetDate: new Date("2027-06-30"),
      isEmergencyFund: true,
    },
  });
  const techGoal = await prisma.goal.create({
    data: {
      userId: user.id,
      title: "MacBook Pro Upgrade",
      targetAmount: 160000,
      targetDate: new Date("2027-04-30"),
      isEmergencyFund: false,
    },
  });
  const japanGoal = await prisma.goal.create({
    data: {
      userId: user.id,
      title: "Autumn Trip to Japan",
      targetAmount: 180000,
      targetDate: new Date("2027-10-15"),
      isEmergencyFund: false,
    },
  });

  await prisma.goalContribution.createMany({
    data: [
      { userId: user.id, goalId: emergencyGoal.id, amount: 20000, date: new Date("2026-06-28"), note: "June emergency buffer" },
      { userId: user.id, goalId: techGoal.id, amount: 10000, date: new Date("2026-07-28"), note: "July tech savings" },
      { userId: user.id, goalId: emergencyGoal.id, amount: 25000, date: new Date("2026-08-28"), note: "August freelance surplus" },
      { userId: user.id, goalId: japanGoal.id, amount: 18000, date: new Date("2026-09-28"), note: "September travel allocation" },
      { userId: user.id, goalId: techGoal.id, amount: 12000, date: new Date("2026-11-28"), note: "November laptop allocation" },
      { userId: user.id, goalId: emergencyGoal.id, amount: 20000, date: new Date("2026-12-27"), note: "Year-end safety allocation" },
    ],
  });
  console.log("  ✓ Seeded 3 savings goals and monthly contributions");

  // 4. Portfolio Holdings (Balanced 3-class allocation -> Diversification score ~89, MF liquid credit ₹30k)
  const tcs = await prisma.portfolioHolding.create({
    data: {
      userId: user.id,
      type: HoldingType.STOCK,
      subType: "STOCK",
      name: "Tata Consultancy Services",
      symbol: "TCS.NS",
      source: "MANUAL",
      manualCurrentValue: 96250,
      manualPrice: 3850,
    },
  });
  const hdfc = await prisma.portfolioHolding.create({
    data: {
      userId: user.id,
      type: HoldingType.STOCK,
      subType: "STOCK",
      name: "HDFC Bank Ltd",
      symbol: "HDFCBANK.NS",
      source: "MANUAL",
      manualCurrentValue: 74400,
      manualPrice: 1860,
    },
  });
  const ppfas = await prisma.portfolioHolding.create({
    data: {
      userId: user.id,
      type: HoldingType.MUTUAL_FUND,
      subType: "MUTUAL_FUND",
      name: "Parag Parikh Flexi Cap Direct Growth",
      source: "MANUAL",
      manualCurrentValue: 60000,
      manualPrice: 80,
    },
  });
  const gold = await prisma.portfolioHolding.create({
    data: {
      userId: user.id,
      type: HoldingType.GOLD,
      subType: "DIGITAL_GOLD",
      purity: GoldPurity.PURITY_24K,
      name: "24K Digital Gold Vault",
      source: "MANUAL",
      manualCurrentValue: 64800,
      manualPrice: 8100,
    },
  });

  await prisma.portfolioTransaction.createMany({
    data: [
      { userId: user.id, holdingId: tcs.id, side: TransactionSide.BUY, quantity: 15, price: 3420, date: new Date("2026-06-10") },
      { userId: user.id, holdingId: tcs.id, side: TransactionSide.BUY, quantity: 10, price: 3610, date: new Date("2026-09-18") },
      { userId: user.id, holdingId: hdfc.id, side: TransactionSide.BUY, quantity: 25, price: 1640, date: new Date("2026-07-08") },
      { userId: user.id, holdingId: hdfc.id, side: TransactionSide.BUY, quantity: 15, price: 1710, date: new Date("2026-11-12") },
      { userId: user.id, holdingId: ppfas.id, side: TransactionSide.BUY, quantity: 750, price: 74.5, date: new Date("2026-06-18") },
      { userId: user.id, holdingId: gold.id, side: TransactionSide.BUY, quantity: 8, price: 7350, date: new Date("2026-10-24") },
    ],
  });

  await portfolioService.captureDailySnapshot(user.id);
  console.log("  ✓ Seeded 4 diversified holdings + transactions");

  // Print per-month summary verification
  console.log("\n📊 Monthly Breakdown (Jun–Dec 2026):");
  for (const m of [6, 7, 8, 9, 10, 11, 12]) {
    const monthTxs = TRANSACTIONS.filter((t) => new Date(t.date).getUTCMonth() + 1 === m);
    const inc = monthTxs.filter((t) => t.type === "INCOME").reduce((s, t) => s + t.amount, 0);
    const exp = monthTxs.filter((t) => t.type === "EXPENSE").reduce((s, t) => s + t.amount, 0);
    const hs = await healthScoreService.compute(user.id, { period: "monthly", month: m, year: 2026 });
    console.log(
      `  2026-${String(m).padStart(2, "0")}: Income ₹${inc.toLocaleString("en-IN").padEnd(8)} | Expense ₹${exp.toLocaleString("en-IN").padEnd(8)} | FinScore: ${hs.score} (${hs.rating}) [Sav=${hs.breakdown.savingsRate}, Bud=${hs.breakdown.budgetDiscipline}, Emg=${hs.breakdown.emergencyFund}, Div=${hs.breakdown.diversification}]`
    );
  }
}

if (require.main === module) {
  seedViratUser()
    .then(() => {
      console.log("\n✅ Virat demo profile seeded successfully.");
      process.exit(0);
    })
    .catch((err) => {
      console.error("❌ Failed to seed Virat profile:", err);
      process.exit(1);
    })
    .finally(() => prisma.$disconnect());
}
