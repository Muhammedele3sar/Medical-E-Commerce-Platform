export type UserRole = 'customer' | 'b2b_user' | 'org_admin' | 'admin' | 'super_admin';

export interface UserPermission {
  id: string;
  name: string;
  slug: string;
  group: string;
  description?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  avatar?: string;
  isVerified: boolean;
  organizationId?: string;
  organizationName?: string;
  organizationRole?: 'admin' | 'purchaser' | 'approver' | 'member';
  permissions: string[];
  loyaltyPoints?: number;
  status?: 'active' | 'suspended' | 'pending';
  createdAt: string;
}

export interface Address {
  id: string;
  userId?: string;
  title: string;
  recipientName: string;
  phone: string;
  city: string;
  area: string;
  street: string;
  building: string;
  floor?: string;
  apartment?: string;
  notes?: string;
  isDefault: boolean;
}

export interface Organization {
  id: string;
  name: string;
  taxNumber: string;
  commercialRegister: string;
  medicalLicenseNo: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  status: 'pending' | 'verified' | 'suspended';
  creditLimit: number;
  usedCredit: number;
  memberCount: number;
  createdAt: string;
}

export interface OrganizationMember {
  id: string;
  userId: string;
  name: string;
  email: string;
  phone: string;
  role: 'admin' | 'purchaser' | 'approver' | 'member';
  status: 'active' | 'pending' | 'inactive';
  joinedAt: string;
}
