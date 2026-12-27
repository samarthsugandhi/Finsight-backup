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
  // ── JUNE 2026 (Income: ₹87,750 | Expense: ₹45,929) ───────────────────────
  { date: "2026-06-01T09:30:00Z", amount: 72000, type: TransactionType.INCOME, category: "Salary", description: "Monthly Salary Credit - Senior Product Engineer", account: "HDFC Bank Salary" },
  { date: "2026-06-02T10:15:00Z", amount: 18500, type: TransactionType.EXPENSE, category: "Rent & Housing", description: "Apartment Rent & Maintenance - Koramangala", account: "HDFC Bank Salary" },
  { date: "2026-06-04T13:20:00Z", amount: 3650, type: TransactionType.EXPENSE, category: "Groceries", description: "BigBasket Weekly Pantry & Fruits", account: "ICICI Credit Card" },
  { date: "2026-06-06T15:10:00Z", amount: 1650, type: TransactionType.EXPENSE, category: "Healthcare & Fitness", description: "Cult.fit Monthly Membership Renewal", account: "HDFC Bank Salary" },
  { date: "2026-06-08T14:40:00Z", amount: 1950, type: TransactionType.EXPENSE, category: "Food & Dining", description: "Swiggy Weekday Lunches & Dinner", account: "HDFC Bank UPI" },
  { date: "2026-06-10T11:00:00Z", amount: 2140, type: TransactionType.EXPENSE, category: "Bills & Utilities", description: "BESCOM Electricity Bill Payment", account: "HDFC Bank UPI" },
  { date: "2026-06-12T08:45:00Z", amount: 2400, type: TransactionType.EXPENSE, category: "Travel & Transport", description: "Shell Petrol Refill", account: "ICICI Credit Card" },
  { date: "2026-06-14T16:00:00Z", amount: 14500, type: TransactionType.INCOME, category: "Freelance", description: "Freelance UI Performance Audit Invoice", account: "HDFC Bank Salary" },
  { date: "2026-06-15T12:30:00Z", amount: 1250, type: TransactionType.EXPENSE, category: "Bills & Utilities", description: "ACT Fibernet Broadband Plan", account: "HDFC Bank UPI" },
  { date: "2026-06-17T17:15:00Z", amount: 3190, type: TransactionType.EXPENSE, category: "Shopping", description: "Amazon Desk Lamp & Ergonomic Mousepad", account: "ICICI Credit Card" },
  { date: "2026-06-19T14:00:00Z", amount: 2770, type: TransactionType.EXPENSE, category: "Groceries", description: "DMart Household & Kitchen Supplies", account: "HDFC Bank UPI" },
  { date: "2026-06-21T15:30:00Z", amount: 1550, type: TransactionType.EXPENSE, category: "Food & Dining", description: "Mainland China Weekend Dinner", account: "ICICI Credit Card" },
  { date: "2026-06-22T10:00:00Z", amount: 1000, type: TransactionType.EXPENSE, category: "Bills & Utilities", description: "Airtel Postpaid Mobile Bill", account: "HDFC Bank UPI" },
  { date: "2026-06-24T13:10:00Z", amount: 1450, type: TransactionType.EXPENSE, category: "Travel & Transport", description: "Uber Airport & Office Rides", account: "HDFC Bank UPI" },
  { date: "2026-06-25T16:20:00Z", amount: 1700, type: TransactionType.EXPENSE, category: "Shopping", description: "Decathlon Running Shorts & Bottle", account: "ICICI Credit Card" },
  { date: "2026-06-26T12:15:00Z", amount: 550, type: TransactionType.EXPENSE, category: "Healthcare & Fitness", description: "Apollo Pharmacy Vitamins", account: "HDFC Bank UPI" },
  { date: "2026-06-27T14:45:00Z", amount: 1499, type: TransactionType.EXPENSE, category: "Entertainment", description: "BookMyShow IMAX Tickets & Spotify", account: "ICICI Credit Card" },
  { date: "2026-06-28T11:30:00Z", amount: 1250, type: TransactionType.INCOME, category: "Miscellaneous Income", description: "Quarterly Savings Account Interest", account: "HDFC Bank Salary" },
  { date: "2026-06-29T10:20:00Z", amount: 680, type: TransactionType.EXPENSE, category: "Food & Dining", description: "Third Wave Coffee Roasters", account: "HDFC Bank UPI" },

  // ── JULY 2026 (Income: ₹77,299 | Expense: ₹52,139) ───────────────────────
  { date: "2026-07-01T09:30:00Z", amount: 72000, type: TransactionType.INCOME, category: "Salary", description: "Monthly Salary Credit - Senior Product Engineer", account: "HDFC Bank Salary" },
  { date: "2026-07-02T10:15:00Z", amount: 18500, type: TransactionType.EXPENSE, category: "Rent & Housing", description: "Apartment Rent & Maintenance - Koramangala", account: "HDFC Bank Salary" },
  { date: "2026-07-05T14:00:00Z", amount: 2450, type: TransactionType.EXPENSE, category: "Groceries", description: "Zepto Fresh Produce & Dairy", account: "HDFC Bank UPI" },
  { date: "2026-07-07T15:30:00Z", amount: 2670, type: TransactionType.EXPENSE, category: "Bills & Utilities", description: "BESCOM Monsoon AC Electricity Bill", account: "HDFC Bank UPI" },
  { date: "2026-07-09T13:10:00Z", amount: 2120, type: TransactionType.EXPENSE, category: "Food & Dining", description: "Zomato Office Lunches", account: "HDFC Bank UPI" },
  { date: "2026-07-11T16:40:00Z", amount: 6499, type: TransactionType.EXPENSE, category: "Education & Stationery", description: "System Design Course & O'Reilly Books", account: "ICICI Credit Card" },
  { date: "2026-07-13T11:20:00Z", amount: 2900, type: TransactionType.EXPENSE, category: "Travel & Transport", description: "Shell Fuel & Highway FASTag Recharge", account: "ICICI Credit Card" },
  { date: "2026-07-15T10:05:00Z", amount: 1250, type: TransactionType.EXPENSE, category: "Bills & Utilities", description: "ACT Fibernet Broadband Plan", account: "HDFC Bank UPI" },
  { date: "2026-07-16T12:00:00Z", amount: 3400, type: TransactionType.INCOME, category: "Investments", description: "TCS & ITC Equity Dividend Payout", account: "HDFC Bank Salary" },
  { date: "2026-07-18T15:45:00Z", amount: 4700, type: TransactionType.EXPENSE, category: "Groceries", description: "Reliance Fresh Monthly Staples", account: "ICICI Credit Card" },
  { date: "2026-07-19T14:20:00Z", amount: 3250, type: TransactionType.EXPENSE, category: "Shopping", description: "Myntra Office Shirts & Formal Trousers", account: "ICICI Credit Card" },
  { date: "2026-07-21T16:00:00Z", amount: 1850, type: TransactionType.EXPENSE, category: "Healthcare & Fitness", description: "Dental Scaling & Checkup", account: "HDFC Bank UPI" },
  { date: "2026-07-22T11:30:00Z", amount: 1899, type: TransactionType.INCOME, category: "Refunds", description: "Amazon Returned Keyboard Refund", account: "ICICI Credit Card" },
  { date: "2026-07-23T10:15:00Z", amount: 1000, type: TransactionType.EXPENSE, category: "Bills & Utilities", description: "Airtel Postpaid Mobile Bill", account: "HDFC Bank UPI" },
  { date: "2026-07-25T15:00:00Z", amount: 2500, type: TransactionType.EXPENSE, category: "Travel & Transport", description: "Namma Metro Card & Uber Commutes", account: "HDFC Bank UPI" },
  { date: "2026-07-27T14:30:00Z", amount: 1500, type: TransactionType.EXPENSE, category: "Food & Dining", description: "Truffles Burger Dinner with Friends", account: "HDFC Bank UPI" },
  { date: "2026-07-29T16:10:00Z", amount: 950, type: TransactionType.EXPENSE, category: "Entertainment", description: "PVR Multiplex Weekend Movie", account: "ICICI Credit Card" },

  // ── AUGUST 2026 (Income: ₹94,850 | Expense: ₹52,689) ─────────────────────
  { date: "2026-08-01T09:30:00Z", amount: 72000, type: TransactionType.INCOME, category: "Salary", description: "Monthly Salary Credit - Senior Product Engineer", account: "HDFC Bank Salary" },
  { date: "2026-08-02T10:15:00Z", amount: 18500, type: TransactionType.EXPENSE, category: "Rent & Housing", description: "Apartment Rent & Maintenance - Koramangala", account: "HDFC Bank Salary" },
  { date: "2026-08-04T14:15:00Z", amount: 3490, type: TransactionType.EXPENSE, category: "Groceries", description: "BigBasket Monthly Grains & Oil", account: "ICICI Credit Card" },
  { date: "2026-08-06T12:30:00Z", amount: 1650, type: TransactionType.EXPENSE, category: "Healthcare & Fitness", description: "Cult.fit Monthly Membership Renewal", account: "HDFC Bank Salary" },
  { date: "2026-08-08T15:20:00Z", amount: 2340, type: TransactionType.EXPENSE, category: "Food & Dining", description: "Swiggy Meals & Snacks", account: "HDFC Bank UPI" },
  { date: "2026-08-10T11:00:00Z", amount: 1860, type: TransactionType.EXPENSE, category: "Bills & Utilities", description: "BESCOM Electricity Bill Payment", account: "HDFC Bank UPI" },
  { date: "2026-08-12T16:45:00Z", amount: 4200, type: TransactionType.EXPENSE, category: "Shopping", description: "Uniqlo Casual Wear & Polo Tees", account: "ICICI Credit Card" },
  { date: "2026-08-15T13:00:00Z", amount: 6800, type: TransactionType.EXPENSE, category: "Travel & Transport", description: "Independence Weekend Coorg Drive & Resort Fuel", account: "ICICI Credit Card" },
  { date: "2026-08-16T10:20:00Z", amount: 1250, type: TransactionType.EXPENSE, category: "Bills & Utilities", description: "ACT Fibernet Broadband Plan", account: "HDFC Bank UPI" },
  { date: "2026-08-18T14:10:00Z", amount: 22000, type: TransactionType.INCOME, category: "Freelance", description: "Freelance Payment Gateway Consulting", account: "HDFC Bank Salary" },
  { date: "2026-08-20T15:35:00Z", amount: 2400, type: TransactionType.EXPENSE, category: "Groceries", description: "Nature's Basket Fresh Organic Basket", account: "HDFC Bank UPI" },
  { date: "2026-08-22T10:00:00Z", amount: 1000, type: TransactionType.EXPENSE, category: "Bills & Utilities", description: "Airtel Postpaid Mobile Bill", account: "HDFC Bank UPI" },
  { date: "2026-08-23T14:50:00Z", amount: 2800, type: TransactionType.EXPENSE, category: "Food & Dining", description: "Barbeque Nation Team Treat", account: "ICICI Credit Card" },
  { date: "2026-08-24T13:25:00Z", amount: 2850, type: TransactionType.EXPENSE, category: "Travel & Transport", description: "Uber Commutes & Airport Drop", account: "HDFC Bank UPI" },
  { date: "2026-08-25T11:40:00Z", amount: 850, type: TransactionType.INCOME, category: "Miscellaneous Income", description: "ICICI Credit Card Reward Cashback", account: "ICICI Credit Card" },
  { date: "2026-08-26T16:15:00Z", amount: 2250, type: TransactionType.EXPENSE, category: "Shopping", description: "Croma USB-C Hub & Cables", account: "ICICI Credit Card" },
  { date: "2026-08-29T15:00:00Z", amount: 1299, type: TransactionType.EXPENSE, category: "Entertainment", description: "Netflix, Prime & Weekend Cinema", account: "ICICI Credit Card" },

  // ── SEPTEMBER 2026 (Income: ₹85,000 | Expense: ₹49,100) ──────────────────
  { date: "2026-09-01T09:30:00Z", amount: 75500, type: TransactionType.INCOME, category: "Salary", description: "Monthly Salary Credit (Post-Appraisal Hike)", account: "HDFC Bank Salary" },
  { date: "2026-09-02T10:15:00Z", amount: 19500, type: TransactionType.EXPENSE, category: "Rent & Housing", description: "Apartment Rent Renewal - Koramangala", account: "HDFC Bank Salary" },
  { date: "2026-09-05T13:45:00Z", amount: 2980, type: TransactionType.EXPENSE, category: "Groceries", description: "Zepto Weekly Groceries & Dairy", account: "HDFC Bank UPI" },
  { date: "2026-09-07T15:10:00Z", amount: 2600, type: TransactionType.EXPENSE, category: "Healthcare & Fitness", description: "Annual Preventive Full-Body Blood Panel", account: "HDFC Bank UPI" },
  { date: "2026-09-09T11:30:00Z", amount: 2310, type: TransactionType.EXPENSE, category: "Bills & Utilities", description: "BESCOM Electricity Bill Payment", account: "HDFC Bank UPI" },
  { date: "2026-09-11T14:20:00Z", amount: 2650, type: TransactionType.EXPENSE, category: "Food & Dining", description: "Zomato Weekday Bowls & Wraps", account: "HDFC Bank UPI" },
  { date: "2026-09-12T16:00:00Z", amount: 9500, type: TransactionType.INCOME, category: "Freelance", description: "Freelance Webhook Integration Sprint", account: "HDFC Bank Salary" },
  { date: "2026-09-14T12:15:00Z", amount: 1920, type: TransactionType.EXPENSE, category: "Travel & Transport", description: "IndianOil Petrol Refill", account: "ICICI Credit Card" },
  { date: "2026-09-15T10:00:00Z", amount: 1250, type: TransactionType.EXPENSE, category: "Bills & Utilities", description: "ACT Fibernet Broadband Plan", account: "HDFC Bank UPI" },
  { date: "2026-09-17T15:45:00Z", amount: 3800, type: TransactionType.EXPENSE, category: "Groceries", description: "DMart Monthly Pantry Bulk Purchase", account: "HDFC Bank UPI" },
  { date: "2026-09-19T14:30:00Z", amount: 2400, type: TransactionType.EXPENSE, category: "Education & Stationery", description: "AWS Solutions Architect Practice Tests", account: "ICICI Credit Card" },
  { date: "2026-09-21T16:20:00Z", amount: 2890, type: TransactionType.EXPENSE, category: "Shopping", description: "Nike Running Apparel & Socks", account: "ICICI Credit Card" },
  { date: "2026-09-22T10:05:00Z", amount: 1000, type: TransactionType.EXPENSE, category: "Bills & Utilities", description: "Airtel Postpaid Mobile Bill", account: "HDFC Bank UPI" },
  { date: "2026-09-24T13:00:00Z", amount: 1650, type: TransactionType.EXPENSE, category: "Healthcare & Fitness", description: "Cult.fit Monthly Membership Renewal", account: "HDFC Bank Salary" },
  { date: "2026-09-25T15:25:00Z", amount: 1800, type: TransactionType.EXPENSE, category: "Food & Dining", description: "Corner House & Artisanal Cafe", account: "HDFC Bank UPI" },
  { date: "2026-09-27T11:45:00Z", amount: 1200, type: TransactionType.EXPENSE, category: "Travel & Transport", description: "Uber & Namma Metro Rides", account: "HDFC Bank UPI" },
  { date: "2026-09-28T16:10:00Z", amount: 1150, type: TransactionType.EXPENSE, category: "Entertainment", description: "Live Acoustic Show & Streaming", account: "ICICI Credit Card" },

  // ── OCTOBER 2026 (Income: ₹1,05,650 | Expense: ₹72,100) ───────────────────
  { date: "2026-10-01T09:30:00Z", amount: 75500, type: TransactionType.INCOME, category: "Salary", description: "Monthly Salary Credit - Senior Product Engineer", account: "HDFC Bank Salary" },
  { date: "2026-10-02T10:15:00Z", amount: 19500, type: TransactionType.EXPENSE, category: "Rent & Housing", description: "Apartment Rent - Koramangala", account: "HDFC Bank Salary" },
  { date: "2026-10-05T14:20:00Z", amount: 5220, type: TransactionType.EXPENSE, category: "Groceries", description: "BigBasket Festive Dry Fruits & Pantry", account: "ICICI Credit Card" },
  { date: "2026-10-07T11:30:00Z", amount: 2930, type: TransactionType.EXPENSE, category: "Bills & Utilities", description: "BESCOM Electricity Bill Payment", account: "HDFC Bank UPI" },
  { date: "2026-10-09T15:00:00Z", amount: 2900, type: TransactionType.EXPENSE, category: "Food & Dining", description: "Swiggy Meals & Festive Snacks", account: "HDFC Bank UPI" },
  { date: "2026-10-12T13:15:00Z", amount: 9200, type: TransactionType.EXPENSE, category: "Travel & Transport", description: "IndiGo Round-Trip Diwali Flight Booking", account: "ICICI Credit Card" },
  { date: "2026-10-15T10:00:00Z", amount: 28000, type: TransactionType.INCOME, category: "Salary", description: "Annual Diwali Performance Bonus", account: "HDFC Bank Salary" },
  { date: "2026-10-16T12:10:00Z", amount: 1250, type: TransactionType.EXPENSE, category: "Bills & Utilities", description: "ACT Fibernet Broadband Plan", account: "HDFC Bank UPI" },
  { date: "2026-10-18T16:30:00Z", amount: 11900, type: TransactionType.EXPENSE, category: "Shopping", description: "Diwali Family Gifts & Ethnic Kurta Set", account: "ICICI Credit Card" },
  { date: "2026-10-20T14:40:00Z", amount: 3200, type: TransactionType.EXPENSE, category: "Groceries", description: "DMart Sweets, Ghee & Household Supplies", account: "HDFC Bank UPI" },
  { date: "2026-10-21T11:15:00Z", amount: 2150, type: TransactionType.INCOME, category: "Investments", description: "Mutual Fund Quarterly Distribution", account: "HDFC Bank Salary" },
  { date: "2026-10-22T10:05:00Z", amount: 1000, type: TransactionType.EXPENSE, category: "Bills & Utilities", description: "Airtel Postpaid Mobile Bill", account: "HDFC Bank UPI" },
  { date: "2026-10-23T15:20:00Z", amount: 4500, type: TransactionType.EXPENSE, category: "Shopping", description: "Amazon Sale Noise-Canceling Earbuds", account: "ICICI Credit Card" },
  { date: "2026-10-25T16:00:00Z", amount: 3950, type: TransactionType.EXPENSE, category: "Food & Dining", description: "Family Diwali Celebration Dinner", account: "ICICI Credit Card" },
  { date: "2026-10-26T13:10:00Z", amount: 2600, type: TransactionType.EXPENSE, category: "Travel & Transport", description: "Airport Cab & Intercity Travel", account: "HDFC Bank UPI" },
  { date: "2026-10-27T14:30:00Z", amount: 2100, type: TransactionType.EXPENSE, category: "Healthcare & Fitness", description: "Cult.fit Renewal & Multivitamins", account: "HDFC Bank UPI" },
  { date: "2026-10-29T15:45:00Z", amount: 1850, type: TransactionType.EXPENSE, category: "Entertainment", description: "BookMyShow Festive Events", account: "ICICI Credit Card" },

  // ── NOVEMBER 2026 (Income: ₹94,640 | Expense: ₹48,510) ───────────────────
  { date: "2026-11-01T09:30:00Z", amount: 75500, type: TransactionType.INCOME, category: "Salary", description: "Monthly Salary Credit - Senior Product Engineer", account: "HDFC Bank Salary" },
  { date: "2026-11-02T10:15:00Z", amount: 19500, type: TransactionType.EXPENSE, category: "Rent & Housing", description: "Apartment Rent - Koramangala", account: "HDFC Bank Salary" },
  { date: "2026-11-04T14:00:00Z", amount: 2520, type: TransactionType.EXPENSE, category: "Groceries", description: "Zepto Weekly Groceries & Milk", account: "HDFC Bank UPI" },
  { date: "2026-11-06T12:20:00Z", amount: 1980, type: TransactionType.EXPENSE, category: "Healthcare & Fitness", description: "Cult.fit & Pharmacy Prescription", account: "HDFC Bank UPI" },
  { date: "2026-11-08T15:15:00Z", amount: 2090, type: TransactionType.EXPENSE, category: "Food & Dining", description: "Zomato Weekday Lunches", account: "HDFC Bank UPI" },
  { date: "2026-11-10T11:30:00Z", amount: 2030, type: TransactionType.EXPENSE, category: "Bills & Utilities", description: "BESCOM Electricity Bill Payment", account: "HDFC Bank UPI" },
  { date: "2026-11-12T14:45:00Z", amount: 2350, type: TransactionType.EXPENSE, category: "Travel & Transport", description: "Shell Petrol Refill", account: "ICICI Credit Card" },
  { date: "2026-11-15T10:10:00Z", amount: 1250, type: TransactionType.EXPENSE, category: "Bills & Utilities", description: "ACT Fibernet Broadband Plan", account: "HDFC Bank UPI" },
  { date: "2026-11-16T16:30:00Z", amount: 17500, type: TransactionType.INCOME, category: "Freelance", description: "Freelance Analytics Dashboard Optimization", account: "HDFC Bank Salary" },
  { date: "2026-11-18T13:40:00Z", amount: 3600, type: TransactionType.EXPENSE, category: "Groceries", description: "Reliance Smart Monthly Provisions", account: "ICICI Credit Card" },
  { date: "2026-11-20T15:30:00Z", amount: 5320, type: TransactionType.EXPENSE, category: "Shopping", description: "Winter Jacket & Home Kettle", account: "ICICI Credit Card" },
  { date: "2026-11-21T11:50:00Z", amount: 1850, type: TransactionType.EXPENSE, category: "Education & Stationery", description: "Frontend Architecture Summit Pass", account: "ICICI Credit Card" },
  { date: "2026-11-22T10:00:00Z", amount: 1000, type: TransactionType.EXPENSE, category: "Bills & Utilities", description: "Airtel Postpaid Mobile Bill", account: "HDFC Bank UPI" },
  { date: "2026-11-24T14:25:00Z", amount: 1800, type: TransactionType.EXPENSE, category: "Travel & Transport", description: "Uber City Rides & Parking", account: "HDFC Bank UPI" },
  { date: "2026-11-25T15:10:00Z", amount: 1800, type: TransactionType.EXPENSE, category: "Food & Dining", description: "Cafe Araku Brunch", account: "HDFC Bank UPI" },
  { date: "2026-11-26T12:00:00Z", amount: 1640, type: TransactionType.INCOME, category: "Miscellaneous Income", description: "FD Quarterly Interest & Cashback", account: "HDFC Bank Salary" },
  { date: "2026-11-28T16:15:00Z", amount: 1420, type: TransactionType.EXPENSE, category: "Entertainment", description: "Cinema Tickets & Spotify Duo", account: "ICICI Credit Card" },

  // ── DECEMBER 2026 (through Dec 27) (Income: ₹92,250 | Expense: ₹55,930) ───
  { date: "2026-12-01T09:30:00Z", amount: 75500, type: TransactionType.INCOME, category: "Salary", description: "Monthly Salary Credit - Senior Product Engineer", account: "HDFC Bank Salary" },
  { date: "2026-12-02T10:15:00Z", amount: 19500, type: TransactionType.EXPENSE, category: "Rent & Housing", description: "Apartment Rent - Koramangala", account: "HDFC Bank Salary" },
  { date: "2026-12-04T14:20:00Z", amount: 3290, type: TransactionType.EXPENSE, category: "Groceries", description: "BigBasket Monthly Pantry Stockup", account: "ICICI Credit Card" },
  { date: "2026-12-06T12:40:00Z", amount: 2450, type: TransactionType.EXPENSE, category: "Healthcare & Fitness", description: "Cult.fit Renewal & Blue-Light Glasses", account: "ICICI Credit Card" },
  { date: "2026-12-08T15:10:00Z", amount: 2280, type: TransactionType.EXPENSE, category: "Food & Dining", description: "Swiggy Weekday Orders", account: "HDFC Bank UPI" },
  { date: "2026-12-10T11:30:00Z", amount: 2160, type: TransactionType.EXPENSE, category: "Bills & Utilities", description: "BESCOM Electricity Bill Payment", account: "HDFC Bank UPI" },
  { date: "2026-12-12T16:15:00Z", amount: 12800, type: TransactionType.INCOME, category: "Freelance", description: "Year-End Design System Retainer", account: "HDFC Bank Salary" },
  { date: "2026-12-14T13:20:00Z", amount: 4450, type: TransactionType.EXPENSE, category: "Travel & Transport", description: "Holiday Express Train & Cab Booking", account: "ICICI Credit Card" },
  { date: "2026-12-15T10:00:00Z", amount: 1250, type: TransactionType.EXPENSE, category: "Bills & Utilities", description: "ACT Fibernet Broadband Plan", account: "HDFC Bank UPI" },
  { date: "2026-12-17T14:50:00Z", amount: 2450, type: TransactionType.EXPENSE, category: "Groceries", description: "Blinkit Fresh Produce & Bakery", account: "HDFC Bank UPI" },
  { date: "2026-12-19T11:00:00Z", amount: 3950, type: TransactionType.INCOME, category: "Refunds", description: "Rescheduled Trip Cancellation Refund", account: "ICICI Credit Card" },
  { date: "2026-12-20T15:30:00Z", amount: 7600, type: TransactionType.EXPENSE, category: "Shopping", description: "Holiday Gifts & Mechanical Keyboard", account: "ICICI Credit Card" },
  { date: "2026-12-22T10:05:00Z", amount: 1000, type: TransactionType.EXPENSE, category: "Bills & Utilities", description: "Airtel Postpaid Mobile Bill", account: "HDFC Bank UPI" },
  { date: "2026-12-23T14:00:00Z", amount: 3200, type: TransactionType.EXPENSE, category: "Food & Dining", description: "Year-End Dinner at Toit Brewpub", account: "ICICI Credit Card" },
  { date: "2026-12-24T13:30:00Z", amount: 2500, type: TransactionType.EXPENSE, category: "Travel & Transport", description: "Shell Fuel & Holiday Uber Rides", account: "HDFC Bank UPI" },
  { date: "2026-12-26T16:10:00Z", amount: 2150, type: TransactionType.EXPENSE, category: "Entertainment", description: "Stand-Up Comedy Live & Cinema", account: "ICICI Credit Card" },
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

  // 1. Insert 6+ months of varied transactions (June 1, 2026 – Dec 27, 2026)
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

  // Update User cumulative totalIncome / totalExpense
  const totalInc = TRANSACTIONS.filter((t) => t.type === TransactionType.INCOME).reduce((s, t) => s + t.amount, 0);
  const totalExp = TRANSACTIONS.filter((t) => t.type === TransactionType.EXPENSE).reduce((s, t) => s + t.amount, 0);
  await prisma.user.update({
    where: { id: user.id },
    data: { totalIncome: totalInc, totalExpense: totalExp },
  });
  console.log(`  ✓ Seeded ${TRANSACTIONS.length} transactions (Total Income: ₹${totalInc.toLocaleString("en-IN")}, Total Expense: ₹${totalExp.toLocaleString("en-IN")})`);

  // 2. Monthly Budgets (Months 6..12 of 2026)
  const monthlyBudgetPlan: Record<number, Array<{ cat: string; limit: number }>> = {
    6: [
      { cat: "Rent & Housing", limit: 19000 },
      { cat: "Groceries", limit: 7000 },
      { cat: "Food & Dining", limit: 4500 },
      { cat: "Bills & Utilities", limit: 5000 },
      { cat: "Travel & Transport", limit: 4500 },
      { cat: "Shopping", limit: 5000 },
      { cat: "Healthcare & Fitness", limit: 3000 },
      { cat: "Entertainment", limit: 2000 },
    ],
    7: [
      { cat: "Rent & Housing", limit: 19000 },
      { cat: "Groceries", limit: 7500 },
      { cat: "Food & Dining", limit: 4500 },
      { cat: "Bills & Utilities", limit: 5200 },
      { cat: "Travel & Transport", limit: 5500 },
      { cat: "Shopping", limit: 4000 },
      { cat: "Education & Stationery", limit: 6000 },
    ],
    8: [
      { cat: "Rent & Housing", limit: 19000 },
      { cat: "Groceries", limit: 7000 },
      { cat: "Food & Dining", limit: 5500 },
      { cat: "Bills & Utilities", limit: 5000 },
      { cat: "Travel & Transport", limit: 9000 },
      { cat: "Shopping", limit: 6500 },
    ],
    9: [
      { cat: "Rent & Housing", limit: 20000 },
      { cat: "Groceries", limit: 7200 },
      { cat: "Food & Dining", limit: 5000 },
      { cat: "Bills & Utilities", limit: 5000 },
      { cat: "Travel & Transport", limit: 4000 },
      { cat: "Healthcare & Fitness", limit: 4500 },
      { cat: "Shopping", limit: 4000 },
    ],
    10: [
      { cat: "Rent & Housing", limit: 20000 },
      { cat: "Groceries", limit: 9000 },
      { cat: "Food & Dining", limit: 7000 },
      { cat: "Bills & Utilities", limit: 5500 },
      { cat: "Travel & Transport", limit: 12000 },
      { cat: "Shopping", limit: 15000 },
      { cat: "Entertainment", limit: 2500 },
    ],
    11: [
      { cat: "Rent & Housing", limit: 20000 },
      { cat: "Groceries", limit: 7000 },
      { cat: "Food & Dining", limit: 4500 },
      { cat: "Bills & Utilities", limit: 5000 },
      { cat: "Travel & Transport", limit: 5000 },
      { cat: "Shopping", limit: 6000 },
    ],
    12: [
      { cat: "Rent & Housing", limit: 20000 },
      { cat: "Groceries", limit: 7000 },
      { cat: "Food & Dining", limit: 6000 },
      { cat: "Bills & Utilities", limit: 5000 },
      { cat: "Travel & Transport", limit: 7500 },
      { cat: "Shopping", limit: 8000 },
      { cat: "Entertainment", limit: 2500 },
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

  // 3. Savings Goals & Contributions (Total savings = ₹2,61,041; allocated = ₹1,85,000)
  const emergencyGoal = await prisma.goal.create({
    data: {
      userId: user.id,
      title: "6-Month Emergency Fund",
      targetAmount: 300000,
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
      { userId: user.id, goalId: emergencyGoal.id, amount: 25000, date: new Date("2026-06-28"), note: "June emergency buffer" },
      { userId: user.id, goalId: techGoal.id, amount: 12000, date: new Date("2026-07-28"), note: "July tech savings" },
      { userId: user.id, goalId: emergencyGoal.id, amount: 25000, date: new Date("2026-08-28"), note: "August freelance surplus" },
      { userId: user.id, goalId: japanGoal.id, amount: 20000, date: new Date("2026-09-28"), note: "September travel allocation" },
      { userId: user.id, goalId: emergencyGoal.id, amount: 30000, date: new Date("2026-10-28"), note: "Diwali bonus reserve" },
      { userId: user.id, goalId: techGoal.id, amount: 25000, date: new Date("2026-11-28"), note: "November laptop allocation" },
      { userId: user.id, goalId: japanGoal.id, amount: 23000, date: new Date("2026-12-26"), note: "December holiday fund" },
      { userId: user.id, goalId: emergencyGoal.id, amount: 25000, date: new Date("2026-12-27"), note: "Year-end safety allocation" },
    ],
  });
  console.log("  ✓ Seeded 3 savings goals and monthly contributions");

  // 4. Portfolio Holdings (Stocks, Mutual Funds, Gold, Fixed Deposit)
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
      manualCurrentValue: 138400,
      manualPrice: 86.5,
    },
  });
  const niftyIndex = await prisma.portfolioHolding.create({
    data: {
      userId: user.id,
      type: HoldingType.MUTUAL_FUND,
      subType: "MUTUAL_FUND",
      name: "UTI Nifty 50 Index Fund Direct",
      source: "MANUAL",
      manualCurrentValue: 81900,
      manualPrice: 163.8,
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
  await prisma.portfolioHolding.create({
    data: {
      userId: user.id,
      type: HoldingType.FIXED_DEPOSIT,
      subType: "FD",
      name: "HDFC 1-Year Sweep Fixed Deposit",
      source: "MANUAL",
      principal: 90000,
      interestRate: 7.35,
      startDate: new Date("2026-06-15"),
      maturityDate: new Date("2027-06-15"),
      maturityAmount: 96798,
    },
  });

  await prisma.portfolioTransaction.createMany({
    data: [
      { userId: user.id, holdingId: tcs.id, side: TransactionSide.BUY, quantity: 15, price: 3420, date: new Date("2026-06-10") },
      { userId: user.id, holdingId: tcs.id, side: TransactionSide.BUY, quantity: 10, price: 3610, date: new Date("2026-09-18") },
      { userId: user.id, holdingId: hdfc.id, side: TransactionSide.BUY, quantity: 25, price: 1640, date: new Date("2026-07-08") },
      { userId: user.id, holdingId: hdfc.id, side: TransactionSide.BUY, quantity: 15, price: 1710, date: new Date("2026-11-12") },
      { userId: user.id, holdingId: ppfas.id, side: TransactionSide.BUY, quantity: 900, price: 76.2, date: new Date("2026-06-18") },
      { userId: user.id, holdingId: ppfas.id, side: TransactionSide.BUY, quantity: 700, price: 81.4, date: new Date("2026-10-20") },
      { userId: user.id, holdingId: niftyIndex.id, side: TransactionSide.BUY, quantity: 500, price: 149.5, date: new Date("2026-08-14") },
      { userId: user.id, holdingId: gold.id, side: TransactionSide.BUY, quantity: 8, price: 7350, date: new Date("2026-10-24") },
    ],
  });

  await portfolioService.captureDailySnapshot(user.id);
  console.log("  ✓ Seeded 6 diversified holdings + transactions");

  // Print per-month summary verification
  console.log("\n📊 Monthly Breakdown (Jun–Dec 2026):");
  for (const m of [6, 7, 8, 9, 10, 11, 12]) {
    const monthTxs = TRANSACTIONS.filter((t) => new Date(t.date).getUTCMonth() + 1 === m);
    const inc = monthTxs.filter((t) => t.type === "INCOME").reduce((s, t) => s + t.amount, 0);
    const exp = monthTxs.filter((t) => t.type === "EXPENSE").reduce((s, t) => s + t.amount, 0);
    const hs = await healthScoreService.compute(user.id, { period: "monthly", month: m, year: 2026 });
    console.log(
      `  2026-${String(m).padStart(2, "0")}: Income ₹${inc.toLocaleString("en-IN").padEnd(8)} | Expense ₹${exp.toLocaleString("en-IN").padEnd(8)} | Savings ₹${(inc - exp).toLocaleString("en-IN").padEnd(8)} | FinScore: ${hs.score} (${hs.rating})`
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
