// Initial Seed Data for Apex Financial Wealth Platform
// Operating Currency: RWF

export const INITIAL_VIP_PACKAGES = [
  {
    id: 'vip-1',
    level: 1,
    name: 'VIP 1 — Starter Pool',
    tier: 'Starter',
    purpose: 'Entry-level participation',
    investment: 6000,
    dailyEarning: 1200,
    dailyFee: 240, // 20%
    netDailyIncome: 960,
    referralBonus: 2500,
    durationDays: 365,
    totalReturn: 438000,
    badge: 'STARTER',
    badgeType: 'badge-primary',
    image: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=800&q=80',
    vehicleName: 'Toyota Yaris Urban Pool',
    vehicleCategory: 'Urban Compact Fleet',
    activeCount: 312
  },
  {
    id: 'vip-2',
    level: 2,
    name: 'VIP 2 — Basic Pool',
    tier: 'Basic',
    purpose: 'Small asset pool',
    investment: 12000,
    dailyEarning: 3000,
    dailyFee: 600, // 20%
    netDailyIncome: 2400,
    referralBonus: 3000,
    durationDays: 365,
    totalReturn: 1095000,
    badge: 'BASIC',
    badgeType: 'badge-primary',
    image: 'https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=800&q=80',
    vehicleName: 'Toyota RAV4 Compact',
    vehicleCategory: 'City Crossover Pool',
    activeCount: 248
  },
  {
    id: 'vip-3',
    level: 3,
    name: 'VIP 3 — Vehicle Pool',
    tier: 'Vehicle Pool',
    purpose: 'Vehicle participation',
    investment: 25000,
    dailyEarning: 5500,
    dailyFee: 1100, // 20%
    netDailyIncome: 4400,
    referralBonus: 5000,
    durationDays: 365,
    totalReturn: 2007500,
    badge: 'POPULAR',
    badgeType: 'badge-popular',
    image: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=800&q=80',
    vehicleName: 'Toyota Vanguard AWD',
    vehicleCategory: 'Midsize Transport Pool',
    activeCount: 189
  },
  {
    id: 'vip-4',
    level: 4,
    name: 'VIP 4 — Vehicle Pool',
    tier: 'Vehicle Pool',
    purpose: 'Vehicle participation',
    investment: 50000,
    dailyEarning: 11500,
    dailyFee: 2300, // 20%
    netDailyIncome: 9200,
    referralBonus: 7500,
    durationDays: 365,
    totalReturn: 4197500,
    badge: 'TRENDING',
    badgeType: 'badge-popular',
    image: 'https://images.unsplash.com/photo-1506015391300-4802dc74de2e?auto=format&fit=crop&w=800&q=80',
    vehicleName: 'Mitsubishi Pajero 4x4',
    vehicleCategory: 'Regional Transport Pool',
    activeCount: 154
  },
  {
    id: 'vip-5',
    level: 5,
    name: 'VIP 5 — Premium Vehicle Pool',
    tier: 'Premium Vehicle Pool',
    purpose: 'Larger allocation',
    investment: 100000,
    dailyEarning: 25000,
    dailyFee: 5000, // 20%
    netDailyIncome: 20000,
    referralBonus: 10000,
    durationDays: 365,
    totalReturn: 9125000,
    badge: 'HOT',
    badgeType: 'badge-hot',
    image: 'https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?auto=format&fit=crop&w=800&q=80',
    vehicleName: 'Toyota Prado TX Premium',
    vehicleCategory: 'Corporate Rental Pool',
    activeCount: 112
  },
  {
    id: 'vip-6',
    level: 6,
    name: 'VIP 6 — Premium Vehicle Pool',
    tier: 'Premium Vehicle Pool',
    purpose: 'Larger allocation',
    investment: 150000,
    dailyEarning: 37500,
    dailyFee: 7500, // 20%
    netDailyIncome: 30000,
    referralBonus: 15000,
    durationDays: 365,
    totalReturn: 13687500,
    badge: 'PREMIUM',
    badgeType: 'badge-hot',
    image: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=800&q=80',
    vehicleName: 'Land Cruiser V8 Executive',
    vehicleCategory: 'Executive Fleet Pool',
    activeCount: 86
  },
  {
    id: 'vip-7',
    level: 7,
    name: 'VIP 7 — Executive Fleet',
    tier: 'Executive Fleet',
    purpose: 'Higher asset allocation',
    investment: 250000,
    dailyEarning: 62500,
    dailyFee: 12500, // 20%
    netDailyIncome: 50000,
    referralBonus: 25000,
    durationDays: 365,
    totalReturn: 22812500,
    badge: 'EXECUTIVE',
    badgeType: 'badge-elite',
    image: 'https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&w=800&q=80',
    vehicleName: 'Mercedes-Benz E-Class Fleet',
    vehicleCategory: 'VIP Hospitality Transport',
    activeCount: 42
  },
  {
    id: 'vip-8',
    level: 8,
    name: 'VIP 8 — Business Fleet',
    tier: 'Business Fleet',
    purpose: 'Fleet participation',
    investment: 500000,
    dailyEarning: 125000,
    dailyFee: 25000, // 20%
    netDailyIncome: 100000,
    referralBonus: 50000,
    durationDays: 365,
    totalReturn: 45625000,
    badge: 'BUSINESS',
    badgeType: 'badge-elite',
    image: 'https://images.unsplash.com/photo-1570125909232-eb263c188f7e?auto=format&fit=crop&w=800&q=80',
    vehicleName: 'Toyota Coaster Passenger Fleet',
    vehicleCategory: 'Commercial Intercity Fleet',
    activeCount: 29
  },
  {
    id: 'vip-9',
    level: 9,
    name: 'VIP 9 — Elite Fleet',
    tier: 'Elite Fleet',
    purpose: 'Large asset allocation',
    investment: 750000,
    dailyEarning: 187500,
    dailyFee: 37500, // 20%
    netDailyIncome: 150000,
    referralBonus: 75000,
    durationDays: 365,
    totalReturn: 68437500,
    badge: 'ELITE',
    badgeType: 'badge-elite',
    image: 'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=800&q=80',
    vehicleName: 'Porsche Cayenne Turbo Fleet',
    vehicleCategory: 'Luxury Diplomatic Fleet',
    activeCount: 18
  },
  {
    id: 'vip-10',
    level: 10,
    name: 'VIP 10 — Apex Fleet',
    tier: 'Apex Fleet',
    purpose: 'Highest investment tier',
    investment: 1000000,
    dailyEarning: 250000,
    dailyFee: 50000, // 20%
    netDailyIncome: 200000,
    referralBonus: 100000,
    durationDays: 365,
    totalReturn: 91250000,
    badge: 'APEX FLAGSHIP',
    badgeType: 'badge-hot',
    image: 'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&w=800&q=80',
    vehicleName: 'Range Rover Autobiography Flagship',
    vehicleCategory: 'Apex Premier Fleet',
    activeCount: 14
  }
];

export const INITIAL_SETTINGS = {
  minimumWithdrawal: 2000, // RWF
  withdrawalFeePercent: 20, // 20%
  welcomeBonus: 500, // RWF
  dailyCheckInBonus: 100, // RWF
  paymentNumber: '0788459900',
  paymentAccountName: 'APEX WEALTH ASSETS LTD',
  paymentProvider: 'MTN Mobile Money / Airtel Money',
  paymentInstructions: 'Send {amount} RWF to MTN MoMo 0788459900 (Name: APEX WEALTH ASSETS LTD). After payment is complete, copy the ENTIRE SMS confirmation message and paste it into the confirmation box below.',
  referralRewardEnabled: true,
  systemAnnouncements: 'Welcome to Apex Financial Wealth. Daily withdrawals are processed between 08:00 AM and 06:00 PM CAT.'
};

export const INITIAL_USER = {
  id: 'usr_mugisha_01',
  fullName: 'Mugisha Jean',
  phone: '+250788123456',
  email: 'mugisha@apexfinancialwealth.com',
  referralCode: 'AFW8K2P',
  referredBy: null,
  role: 'user',
  walletBalance: 250000, // 250,000 RWF
  totalEarned: 375000,
  totalWithdrawn: 100000,
  activeVipId: 'vip-5',
  activeVipLevel: 5,
  vipActivatedAt: '2026-08-01T10:00:00Z',
  dailyEarningsAccumulated: 125000,
  lastDailyPayout: '2026-08-15T00:00:00Z',
  nextDailyPayout: '2026-08-16T00:00:00Z',
  checkInStreak: 5,
  lastCheckInDate: '2026-08-14',
  hasCheckedInToday: false,
  status: 'active'
};

export const INITIAL_ADMIN = {
  id: 'adm_kigali_01',
  fullName: 'Administrator',
  phone: '+250788459900',
  email: 'admin@apexfinancialwealth.com',
  role: 'admin',
  status: 'active'
};

export const INITIAL_DEPOSITS = [
  {
    id: 'dep_901',
    userId: 'usr_mugisha_01',
    userPhone: '+250788123456',
    userName: 'Mugisha Jean',
    vipId: 'vip-5',
    vipLevel: 5,
    amount: 100000,
    status: 'APPROVED', // PENDING, APPROVED, REJECTED
    paymentMessage: 'TxId: 10948920194. You have sent 100,000 RWF to APEX WEALTH ASSETS LTD (0788459900) on 01/08/2026 09:45:12. Fee: 100 RWF. New balance: 45,200 RWF.',
    submittedAt: '2026-08-01T09:47:00Z',
    reviewedAt: '2026-08-01T10:00:00Z',
    reviewedBy: 'adm_kigali_01',
    rejectionReason: null
  },
  {
    id: 'dep_902',
    userId: 'usr_keza_02',
    userPhone: '+250785667788',
    userName: 'Keza Diane',
    vipId: 'vip-3',
    vipLevel: 3,
    amount: 25000,
    status: 'PENDING',
    paymentMessage: 'TxId: 10998471203. You have transferred 25,000 RWF to APEX WEALTH ASSETS LTD (0788459900) on 15/08/2026 17:45:30. Reference: VIP3-Asset. New balance: 12,000 RWF.',
    submittedAt: '2026-08-15T17:46:00Z',
    reviewedAt: null,
    reviewedBy: null,
    rejectionReason: null
  },
  {
    id: 'dep_903',
    userId: 'usr_eric_03',
    userPhone: '+250781223344',
    userName: 'Eric Nshimiyimana',
    vipId: 'vip-7',
    vipLevel: 7,
    amount: 250000,
    status: 'PENDING',
    paymentMessage: 'TxId: 11029384910. You have sent 250,000 RWF to APEX WEALTH ASSETS LTD (0788459900) on 15/08/2026 18:20:11. Fee: 250 RWF. New balance: 840,000 RWF.',
    submittedAt: '2026-08-15T18:22:00Z',
    reviewedAt: null,
    reviewedBy: null,
    rejectionReason: null
  }
];

export const INITIAL_WITHDRAWALS = [
  {
    id: 'wth_701',
    userId: 'usr_mugisha_01',
    userPhone: '+250788123456',
    userName: 'Mugisha Jean',
    amount: 50000,
    fee: 10000, // 20%
    netPayout: 40000,
    payoutPhone: '+250788123456',
    status: 'COMPLETED',
    requestedAt: '2026-08-10T14:30:00Z',
    processedAt: '2026-08-10T15:00:00Z'
  },
  {
    id: 'wth_702',
    userId: 'usr_mugisha_01',
    userPhone: '+250788123456',
    userName: 'Mugisha Jean',
    amount: 50000,
    fee: 10000,
    netPayout: 40000,
    payoutPhone: '+250788123456',
    status: 'PENDING',
    requestedAt: '2026-08-15T16:15:00Z',
    processedAt: null
  }
];

export const INITIAL_TRANSACTIONS = [
  {
    id: 'tx_501',
    userId: 'usr_mugisha_01',
    date: '2026-08-15 00:00',
    type: 'Daily Earning',
    category: 'earning',
    amount: 25000,
    direction: 'credit',
    fee: 0,
    status: 'Completed',
    description: 'VIP 5 Daily Return distribution'
  },
  {
    id: 'tx_502',
    userId: 'usr_mugisha_01',
    date: '2026-08-15 16:15',
    type: 'Withdrawal',
    category: 'withdrawal',
    amount: -50000,
    direction: 'debit',
    fee: 10000,
    status: 'Pending',
    description: 'MTN MoMo Payout (+250788123456)'
  },
  {
    id: 'tx_503',
    userId: 'usr_mugisha_01',
    date: '2026-08-14 11:20',
    type: 'Referral Bonus',
    category: 'referral',
    amount: 10000,
    direction: 'credit',
    fee: 0,
    status: 'Completed',
    description: 'Bonus for friend VIP 5 activation (Keza)'
  },
  {
    id: 'tx_504',
    userId: 'usr_mugisha_01',
    date: '2026-08-14 09:00',
    type: 'Daily Check-in',
    category: 'bonus',
    amount: 100,
    direction: 'credit',
    fee: 0,
    status: 'Completed',
    description: 'Day 5 Streak Check-in Reward'
  },
  {
    id: 'tx_505',
    userId: 'usr_mugisha_01',
    date: '2026-08-14 00:00',
    type: 'Daily Earning',
    category: 'earning',
    amount: 25000,
    direction: 'credit',
    fee: 0,
    status: 'Completed',
    description: 'VIP 5 Daily Return distribution'
  },
  {
    id: 'tx_506',
    userId: 'usr_mugisha_01',
    date: '2026-08-10 14:30',
    type: 'Withdrawal',
    category: 'withdrawal',
    amount: -50000,
    direction: 'debit',
    fee: 10000,
    status: 'Completed',
    description: 'MTN MoMo Payout (+250788123456)'
  },
  {
    id: 'tx_507',
    userId: 'usr_mugisha_01',
    date: '2026-08-01 10:00',
    type: 'VIP Activation',
    category: 'deposit',
    amount: -100000,
    direction: 'debit',
    fee: 0,
    status: 'Completed',
    description: 'VIP 5 Toyota Prado Fleet activation'
  },
  {
    id: 'tx_508',
    userId: 'usr_mugisha_01',
    date: '2026-08-01 09:30',
    type: 'Welcome Bonus',
    category: 'bonus',
    amount: 500,
    direction: 'credit',
    fee: 0,
    status: 'Completed',
    description: 'Apex Account Registration Gift'
  }
];

export const INITIAL_REFERRALS = [
  {
    id: 'ref_1',
    referrerId: 'usr_mugisha_01',
    referredUser: 'Diane Keza',
    phone: '+250785667788',
    joinedDate: '2026-08-12',
    activeVip: 'VIP 3',
    vipStatus: 'Pending Deposit',
    bonusAmount: 5000,
    bonusEarned: false
  },
  {
    id: 'ref_2',
    referrerId: 'usr_mugisha_01',
    referredUser: 'Patrick Hakizimana',
    phone: '+250788990011',
    joinedDate: '2026-08-08',
    activeVip: 'VIP 5',
    vipStatus: 'Active',
    bonusAmount: 10000,
    bonusEarned: true
  },
  {
    id: 'ref_3',
    referrerId: 'usr_mugisha_01',
    referredUser: 'Claudine Uwase',
    phone: '+250783112233',
    joinedDate: '2026-08-05',
    activeVip: 'VIP 2',
    vipStatus: 'Active',
    bonusAmount: 3000,
    bonusEarned: true
  },
  {
    id: 'ref_4',
    referrerId: 'usr_mugisha_01',
    referredUser: 'Emmanuel Bizimana',
    phone: '+250789445566',
    joinedDate: '2026-08-02',
    activeVip: 'None',
    vipStatus: 'Unactivated',
    bonusAmount: 0,
    bonusEarned: false
  }
];

export const INITIAL_AUDIT_LOGS = [
  {
    id: 'aud_101',
    adminId: 'adm_kigali_01',
    adminName: 'Administrator',
    action: 'APPROVED_DEPOSIT',
    entityType: 'deposit',
    entityId: 'dep_901',
    oldValue: 'PENDING',
    newValue: 'APPROVED (VIP 5 - 100,000 RWF)',
    ipAddress: '197.243.22.84',
    timestamp: '2026-08-01 10:00:00'
  },
  {
    id: 'aud_102',
    adminId: 'adm_kigali_01',
    adminName: 'Administrator',
    action: 'UPDATE_SETTING',
    entityType: 'settings',
    entityId: 'minimum_withdrawal',
    oldValue: '1,500 RWF',
    newValue: '2,000 RWF',
    ipAddress: '197.243.22.84',
    timestamp: '2026-08-05 14:10:20'
  },
  {
    id: 'aud_103',
    adminId: 'adm_kigali_01',
    adminName: 'Administrator',
    action: 'PROCESSED_WITHDRAWAL',
    entityType: 'withdrawal',
    entityId: 'wth_701',
    oldValue: 'PENDING',
    newValue: 'COMPLETED (Net: 40,000 RWF, Fee: 10,000 RWF)',
    ipAddress: '197.243.22.84',
    timestamp: '2026-08-10 15:00:00'
  }
];

export const INITIAL_PLATFORM_STATS = {
  totalUsers: 1250,
  activeVips: 847,
  totalInvestments: 142650000, // RWF
  totalWithdrawals: 48920000, // RWF
  withdrawalFees: 9784000, // RWF (20%)
  referralBonusesPaid: 14500000, // RWF
  welcomeBonusesPaid: 625000, // RWF
  platformNetRevenue: 34150000 // RWF
};
