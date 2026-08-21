export interface CountryConfig {
  id: string;
  code: string;
  nameAr: string;
  nameEn: string;
  flag: string;
  phoneCode: string;
  shippingFee: number;
  freeShippingThreshold: number;
  estimatedDays: string;
  isActive: boolean;
  isDomestic?: boolean;
}

export interface LibyanCityConfig {
  id: string;
  nameAr: string;
  nameEn: string;
  shippingFee: number;
  freeShippingThreshold: number;
  estimatedDays: string;
  isActive: boolean;
}

export interface LibyanBankAccount {
  id: string;
  bankName: string;
  branchName: string;
  accountName: string;
  accountNumber: string;
  iban: string;
  swiftCode?: string;
  currency: string;
  isActive: boolean;
}

export interface StoreSettings {
  // Store Identity
  storeNameAr: string;
  storeNameEn: string;
  tagline: string;
  phonePrimary: string;
  phoneSecondary?: string;
  phoneLandline?: string;
  contactEmail: string;
  mainAddressTripoli: string;
  branchAddressBenghazi?: string;
  branchAddressMisrata?: string;

  // Regulatory Licenses
  commercialRegister: string;
  chamberOfCommerceNo: string;
  healthMinistryLicense: string;
  fdclLicense: string;

  // Currencies & FX
  defaultCurrency: 'LYD' | 'USD' | 'EUR';
  usdExchangeRate: number;
  eurExchangeRate: number;
  enableMultiCurrency: boolean;

  // Tax & Financials
  taxRate: number;
  enableTax: boolean;
  taxNumber: string;
  stampDutyFee: number;

  // Shipping Rules & Global Countries
  countries: CountryConfig[];
  cities: LibyanCityConfig[];
  defaultCourier: string;
  internationalCourier: string;

  // Universal & Local Payment Gateways Active Toggles
  paymentGateways: {
    creditCard: boolean; // International Visa, Mastercard, AMEX
    paypal: boolean; // PayPal International
    applePay: boolean; // Apple Pay / Google Pay
    internationalWire: boolean; // International Bank Wire (SWIFT/IBAN)
    sadad: boolean;
    mobicash: boolean;
    tadawul: boolean;
    edfa3ly: boolean;
    localCard: boolean;
    cod: boolean;
    bankTransfer: boolean;
    orgCredit: boolean;
  };

  // Merchant Credentials & Gateways Config
  stripePublishableKey?: string;
  paypalClientId?: string;
  sadadMerchantNumber?: string;
  mobicashMerchantNumber?: string;
  tadawulMerchantId?: string;

  // Bank Accounts (Local & International)
  bankAccounts: LibyanBankAccount[];

  // Emergency & Announcements
  announcement: {
    enabled: boolean;
    text: string;
    link?: string;
    variant: 'brand' | 'warning' | 'info' | 'success';
  };

  // Maintenance Mode
  maintenanceMode: boolean;
  maintenanceMessage?: string;
}

export interface DashboardStats {
  totalRevenue: number; // In LYD
  totalOrders: number;
  totalCustomers: number;
  totalOrganizations: number;
  revenueGrowth: number;
  ordersGrowth: number;
  customersGrowth: number;
  orgsGrowth: number;
  pendingOrdersCount: number;
  lowStockCount: number;
  expiringBatchesCount: number;
  rfqPendingCount: number;
}

export interface SalesChartData {
  date: string;
  revenue: number;
  orders: number;
}

export interface InventoryLog {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  batchNumber?: string;
  warehouseLocation?: string;
  change: number;
  type: 'restock' | 'sale' | 'adjustment' | 'return' | 'transfer';
  reason: string;
  performedBy: string;
  createdAt: string;
}

export interface Role {
  id: string;
  name: string;
  slug: string;
  description: string;
  usersCount: number;
  permissions: string[];
}
