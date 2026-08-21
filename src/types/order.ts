import { Product } from './product';
import { Address } from './user';

export type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'returned';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';

// Universal Global & Local Payment Methods
export type PaymentMethod = 
  | 'credit_card'     // بطاقة فيزا / ماستركارد دولية (Visa, Mastercard, AMEX)
  | 'paypal'          // بايبال (PayPal)
  | 'apple_pay'       // أبل باي (Apple Pay)
  | 'intl_wire'       // تحويل مصرفي دولي (SWIFT / IBAN)
  | 'sadad'           // سداد (المدار)
  | 'mobicash'        // موبي كاش (مصرف الوحدة)
  | 'tadawul'         // تداول للخدمات المالية
  | 'edfa3ly'         // إدفع لي (مصرف التجارة والتنمية)
  | 'local_card'      // البطاقة المصرفية المحلية (نمو)
  | 'cod'             // الدفع نقداً عند الاستلام
  | 'bank_transfer'   // التحويل المصرفي المباشر
  | 'org_credit';     // رصيد ائتمان المؤسسات والمصحات (30/60 يوم)

export interface CartItem {
  id: string;
  productId: string;
  variantId?: string;
  product: Product;
  quantity: number;
  selectedAttributes?: Record<string, string>;
  price: number;
}

export interface Coupon {
  id: string;
  code: string;
  description: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minSpend?: number;
  maxDiscount?: number;
  targetCity?: string; // Optional target Libyan city
  validUntil: string;
  isActive: boolean;
}

export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  productSku: string;
  productImage: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  batchNumber?: string;
  expiryDate?: string;
}

export interface ShippingMethod {
  id: string;
  name: string;
  description: string;
  price: number;
  estimatedDays: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  organizationId?: string;
  organizationName?: string;
  items: OrderItem[];
  shippingAddress: Address;
  shippingMethod: ShippingMethod;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentReference?: string; // رقم عملية سداد / موبي كاش / إشعار البنك
  status: OrderStatus;
  subtotal: number;
  discount: number;
  couponCode?: string;
  shippingFee: number;
  tax: number;
  total: number;
  loyaltyPointsEarned: number;
  trackingNumber?: string;
  courierCompany?: string; // e.g. 'سديد للتوصيل السريع' | 'بريد ليبيا' | 'المدار إكسبرس' | 'أرامكس ليبيا'
  estimatedDelivery?: string;
  notes?: string;
  invoiceUrl?: string;
  prescriptionUrl?: string;
  prescriptionStatus?: 'pending' | 'verified' | 'rejected';
  rfqId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  orderId: string;
  orderNumber: string;
  customerName: string;
  customerPhone?: string;
  customerCity?: string;
  taxNumber?: string;
  commercialRegister?: string;
  issueDate: string;
  dueDate: string;
  subtotal: number;
  shippingFee?: number;
  discountAmount?: number;
  taxAmount: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  status: 'paid' | 'unpaid' | 'overdue';
  items: OrderItem[];
  notes?: string;
}

export interface LoyaltyReward {
  id: string;
  title: string;
  description: string;
  pointsRequired: number;
  couponCode: string;
  discountValue: number;
}

export interface LoyaltyTransaction {
  id: string;
  type: 'earn' | 'redeem';
  points: number;
  description: string;
  date: string;
  orderId?: string;
}

export interface RFQQuotation {
  id: string;
  rfqNumber: string;
  organizationName: string;
  contactPerson: string;
  email: string;
  phone: string;
  city: string;
  status: 'pending' | 'priced' | 'accepted' | 'rejected';
  items: {
    productId?: string;
    productName: string;
    quantity: number;
    targetPrice?: number;
    quotedPrice?: number;
    notes?: string;
  }[];
  totalQuoted?: number;
  notes?: string;
  adminResponse?: string;
  createdAt: string;
  validUntil?: string;
}
