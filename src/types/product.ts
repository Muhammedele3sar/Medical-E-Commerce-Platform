export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  image?: string;
  itemCount?: number;
  parentId?: string;
  children?: Category[];
}

export interface ProductAttribute {
  id: string;
  name: string;
  value: string;
}

export interface ProductVariant {
  id: string;
  sku: string;
  name: string;
  price: number;
  oldPrice?: number;
  stock: number;
  attributes: Record<string, string>;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  subtitle?: string;
  slug: string;
  description: string;
  specifications: Record<string, string>;
  price: number; // In Libyan Dinars (د.ل)
  costPrice?: number;
  oldPrice?: number;
  discountPercentage?: number;
  stock: number;
  minOrderQuantity: number;
  maxOrderQuantity?: number;
  categoryId: string;
  categoryName: string;
  images: string[];
  thumbnail: string;
  isFeatured?: boolean;
  isNew?: boolean;
  isB2BOnly?: boolean;
  requiresPrescription?: boolean;
  medicalCertifications?: string[];
  rating: number;
  reviewCount: number;
  variants?: ProductVariant[];
  attributes?: ProductAttribute[];
  // Libyan Medical Compliance & Inventory Fields
  batchNumber?: string;
  expiryDate?: string;
  warehouseLocation?: string; // 'مستودع طرابلس الرئيسي' | 'مستودع بنغازي' | 'مستودع مصراتة'
  libyanRegistrationNo?: string; // رقم التسجيل بوزارة الصحة الليبية
  manufacturerCountry?: string;
  createdAt: string;
}
