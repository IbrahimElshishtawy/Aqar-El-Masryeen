// Comprehensive Domain Types for Amar El Masryeen Real Estate & Accounting System
// All monetary values are stored in piasters (integer cents: 1 EGP = 100 piasters) to avoid floating-point errors.

export type StaffRole = 'partner_1' | 'partner_2' | 'admin';

export interface UserProfile {
  uid: string;
  email: string;
  fullName: string;
  phone?: string;
  role: StaffRole;
  partnerId?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PartnerProfile {
  id: string; // e.g., 'partner_1', 'partner_2'
  uid?: string;
  name: string;
  email: string;
  phone: string;
  defaultSharePercent: number; // e.g., 50, 60, 40 (sum <= 100)
  initialContributionPiasters: number;
  joinedAt: string;
  isActive: boolean;
  notes?: string;
}

export interface PartnerBalance {
  partnerId: string;
  partnerName: string;
  totalContributionsPiasters: number; // مساهمات الشريك وما أضافه للشركة
  totalPaidForCompanyPiasters: number; // ما دفعه الشريك نيابة عن الشركة
  totalExpensesBornePiasters: number; // المصروفات التي تحملها الشريك
  totalReceivedPiasters: number; // المبالغ التي استلمها
  totalWithdrawalsPiasters: number; // السحوبات
  totalProfitSharePiasters: number; // نصيبه من الأرباح
  totalLossSharePiasters: number; // نصيبه من الخسائر
  totalReceivablesPiasters: number; // المستحقات له
  totalDebtsPiasters: number; // المديونيات عليه
  currentBalancePiasters: number; // الرصيد النهائي (+ له لدى الشركة / - عليه للشركة)
  updatedAt: string;
}

export type ProfitSplitMethod = 'partnership_ratio' | 'property_ownership' | 'custom_deal';

export interface PartnershipAgreement {
  id: string;
  scope: 'company_default' | 'property' | 'deal';
  propertyId?: string;
  dealId?: string;
  method: ProfitSplitMethod;
  partner1Id: string;
  partner1Percent: number;
  partner2Id: string;
  partner2Percent: number;
  expenseSplitMethod: ProfitSplitMethod;
  notes?: string;
  createdBy: string;
  createdAt: string;
}

// ===== PROPERTIES & UNITS =====

export type RealEstateType =
  | 'apartment'
  | 'villa'
  | 'duplex'
  | 'penthouse'
  | 'shop'
  | 'office'
  | 'land'
  | 'building'
  | 'investment_unit';

export const RealEstateTypeLabels: Record<RealEstateType, string> = {
  apartment: 'شقة سكنية',
  villa: 'فيلا',
  duplex: 'دوبلكس',
  penthouse: 'بنتهاوس',
  shop: 'محل تجاري',
  office: 'مكتب إداري',
  land: 'أرض',
  building: 'عمارة كاملة',
  investment_unit: 'وحدة استثمارية',
};

export type OperationType = 'sale' | 'rent';

export const OperationTypeLabels: Record<OperationType, string> = {
  sale: 'للبيع',
  rent: 'للإيجار',
};

export type FinishingStatus = 'unfinished' | 'semi_finished' | 'finished' | 'super_lux' | 'ultra_super_lux' | 'furnished';

export const FinishingStatusLabels: Record<FinishingStatus, string> = {
  unfinished: 'على الطوب الأحمر',
  semi_finished: 'نصف تشطيب',
  finished: 'تشطيب كامل',
  super_lux: 'سوبر لوكس',
  ultra_super_lux: 'ألترا سوبر لوكس',
  furnished: 'مفروش بالكامل',
};

export type PropertyAvailabilityStatus = 'available' | 'reserved' | 'sold' | 'rented';

export const PropertyAvailabilityLabels: Record<PropertyAvailabilityStatus, string> = {
  available: 'متاح',
  reserved: 'محجوز',
  sold: 'تم البيع',
  rented: 'تم التأجير',
};

export type PropertyOwnershipType = 'company_owned' | 'joint_partners' | 'third_party_marketing';

export const PropertyOwnershipLabels: Record<PropertyOwnershipType, string> = {
  company_owned: 'مملوك للشركة',
  joint_partners: 'مشترك بين الشريكين',
  third_party_marketing: 'تسويق عقاري للغير (وساطة)',
};

/** Public marketing listing stored in `publicProperties` — contains NO sensitive financial data */
export interface PublicProperty {
  id: string;
  code: string;
  title: string;
  description: string;
  propertyType: RealEstateType;
  operationType: OperationType;
  governorate: string;
  areaName: string;
  address: string;
  pricePiasters: number;
  currency: 'EGP';
  areaSqm: number;
  rooms: number;
  bathrooms: number;
  floor: number;
  finishing: FinishingStatus;
  images: string[];
  videoUrl?: string;
  mapLat?: number;
  mapLng?: number;
  mapEmbedUrl?: string;
  contactPhone: string;
  contactWhatsapp: string;
  status: PropertyAvailabilityStatus;
  isFeatured: boolean;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

/** Internal full property record stored in `properties` — accessible ONLY to authorized staff */
export interface InternalProperty extends PublicProperty {
  ownershipType: PropertyOwnershipType;
  ownerId?: string;
  ownerName?: string;
  partner1OwnershipPercent: number;
  partner2OwnershipPercent: number;
  purchasePricePiasters: number;
  targetSalePricePiasters: number;
  monthlyRentPiasters: number;
  companyCommissionPercent: number;
  companyCommissionPiasters: number;
  totalExpensesPiasters: number;
  internalNotes?: string;
  createdBy: string;
  createdByName: string;
}

export interface PropertyUnit {
  id: string;
  propertyId: string;
  propertyTitle: string;
  unitNumber: string;
  unitType: RealEstateType;
  operationType: OperationType;
  floor: number;
  areaSqm: number;
  rooms: number;
  bathrooms: number;
  finishing: FinishingStatus;
  pricePiasters: number;
  status: PropertyAvailabilityStatus;
  clientId?: string;
  clientName?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// ===== CLIENTS & OWNERS =====

export interface ClientRecord {
  id: string;
  name: string;
  phone: string;
  whatsapp?: string;
  email?: string;
  nationalId?: string;
  address?: string;
  clientType: 'buyer' | 'tenant' | 'investor';
  notes?: string;
  createdBy: string;
  createdAt: string;
}

export interface OwnerRecord {
  id: string;
  name: string;
  phone: string;
  whatsapp?: string;
  email?: string;
  nationalId?: string;
  address?: string;
  notes?: string;
  createdBy: string;
  createdAt: string;
}

// ===== DEALS =====

export type DealType = 'sale' | 'rent' | 'brokerage_sale' | 'brokerage_rent';

export const DealTypeLabels: Record<DealType, string> = {
  sale: 'بيع مباشر',
  rent: 'تأجير مباشر',
  brokerage_sale: 'وساطة بيع للغير',
  brokerage_rent: 'وساطة تأجير للغير',
};

export type DealStatus = 'draft' | 'active' | 'completed' | 'cancelled';

export const DealStatusLabels: Record<DealStatus, string> = {
  draft: 'مسودة',
  active: 'جارية',
  completed: 'مكتملة',
  cancelled: 'ملغاة بتسوية',
};

export interface DealRecord {
  id: string;
  dealNumber: string;
  propertyId: string;
  propertyTitle: string;
  unitId?: string;
  unitNumber?: string;
  dealType: DealType;
  clientId?: string;
  clientName: string;
  clientPhone: string;
  ownerId?: string;
  ownerName?: string;
  dealValuePiasters: number;
  downPaymentPiasters: number;
  commissionPercent: number;
  commissionAmountPiasters: number;
  collectedAmountPiasters: number;
  remainingAmountPiasters: number;
  relatedExpensesPiasters: number;
  netProfitPiasters: number;
  profitSplitMethod: ProfitSplitMethod;
  partner1SharePercent: number;
  partner2SharePercent: number;
  partner1ProfitPiasters: number;
  partner2ProfitPiasters: number;
  hasInstallmentPlan: boolean;
  status: DealStatus;
  contractDate: string;
  notes?: string;
  createdBy: string;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
}

// ===== INSTALLMENTS =====

export type InstallmentState =
  | 'not_due'
  | 'due'
  | 'partially_paid'
  | 'paid'
  | 'overdue'
  | 'cancelled';

export const InstallmentStateLabels: Record<InstallmentState, string> = {
  not_due: 'لم يستحق',
  due: 'مستحق',
  partially_paid: 'مدفوع جزئيًا',
  paid: 'مدفوع بالكامل',
  overdue: 'متأخر',
  cancelled: 'ملغي بتسوية موثقة',
};

export interface InstallmentRecord {
  id: string;
  dealId: string;
  dealNumber: string;
  propertyId: string;
  propertyTitle: string;
  unitId?: string;
  unitNumber?: string;
  clientName: string;
  clientPhone: string;
  sequence: number;
  totalCount: number;
  amountPiasters: number;
  paidAmountPiasters: number;
  remainingAmountPiasters: number;
  lateFeePiasters: number;
  dueDate: string; // YYYY-MM-DD
  paidAt?: string;
  status: InstallmentState;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface InstallmentPaymentRecord {
  id: string;
  installmentId: string;
  dealId: string;
  propertyId: string;
  transactionId: string;
  amountPiasters: number;
  lateFeePiasters: number;
  paymentMethod: PaymentMethodType;
  accountId: string;
  payerName: string;
  receiverName: string;
  receiptUrl?: string;
  paidAt: string;
  notes?: string;
  createdBy: string;
  createdByName: string;
}

// ===== FINANCIAL ACCOUNTING & LEDGER =====

export type FinancialTransactionType =
  | 'revenue'
  | 'expense'
  | 'client_collection'
  | 'supplier_payment'
  | 'partner_contribution'
  | 'partner_withdrawal'
  | 'account_transfer'
  | 'partner_settlement'
  | 'real_estate_commission'
  | 'property_purchase_payment'
  | 'property_sale_payment'
  | 'rent_collection'
  | 'refund'
  | 'receivable_booking'
  | 'debt_booking'
  | 'reversal';

export const FinancialTransactionTypeLabels: Record<FinancialTransactionType, string> = {
  revenue: 'إيراد',
  expense: 'مصروف',
  client_collection: 'تحصيل من عميل',
  supplier_payment: 'دفع لمورد',
  partner_contribution: 'مساهمة شريك',
  partner_withdrawal: 'سحب شريك',
  account_transfer: 'تحويل بين حسابات',
  partner_settlement: 'تسوية بين الشريكين',
  real_estate_commission: 'عمولة عقارية',
  property_purchase_payment: 'دفعة شراء عقار',
  property_sale_payment: 'دفعة بيع عقار',
  rent_collection: 'تحصيل إيجار',
  refund: 'رد مبلغ',
  receivable_booking: 'تسجيل مستحقات',
  debt_booking: 'تسجيل مديونية',
  reversal: 'قيد عكسي / تسوية تصحيحية',
};

export type PaymentMethodType = 'cash' | 'bank_transfer' | 'e_wallet' | 'cheque' | 'other';

export const PaymentMethodLabels: Record<PaymentMethodType, string> = {
  cash: 'نقدي',
  bank_transfer: 'تحويل بنكي',
  e_wallet: 'محفظة إلكترونية',
  cheque: 'شيك',
  other: 'طريقة أخرى',
};

export type AccountType = 'cash_box' | 'bank_account' | 'e_wallet' | 'partner_custody';

export const AccountTypeLabels: Record<AccountType, string> = {
  cash_box: 'خزينة نقدية',
  bank_account: 'حساب بنكي',
  e_wallet: 'محفظة إلكترونية',
  partner_custody: 'عهدة شريك',
};

export interface FinancialAccount {
  id: string;
  name: string;
  type: AccountType;
  currency: 'EGP';
  balancePiasters: number;
  bankName?: string;
  accountNumber?: string;
  holderPartnerId?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface FinancialTransaction {
  id: string;
  txNumber: string; // e.g., TX-2026-00001
  idempotencyKey: string;
  type: FinancialTransactionType;
  direction: 'in' | 'out' | 'transfer' | 'accrual';
  amountPiasters: number;
  currency: 'EGP';
  occurredDate: string; // YYYY-MM-DD
  occurredTime: string; // HH:mm
  occurredAt: string; // ISO
  accountId: string;
  accountName: string;
  toAccountId?: string; // for account_transfer
  toAccountName?: string;
  propertyId?: string;
  propertyTitle?: string;
  unitId?: string;
  dealId?: string;
  dealNumber?: string;
  installmentId?: string;
  partnerId?: string;
  partnerName?: string;
  toPartnerId?: string; // for partner_settlement
  payerName: string;
  receiverName: string;
  paymentMethod: PaymentMethodType;
  description: string;
  receiptUrl?: string;
  status: 'approved' | 'reversed';
  reversedByTxId?: string;
  reversesTxId?: string;
  partnerBalanceAfterPiasters?: number;
  accountBalanceAfterPiasters?: number;
  createdBy: string;
  createdByName: string;
  createdAt: string;
}

export interface DocumentRecord {
  id: string;
  title: string;
  category: 'contract' | 'receipt' | 'deed' | 'id_copy' | 'other';
  entityType: 'property' | 'deal' | 'transaction' | 'partner';
  entityId: string;
  fileUrl: string;
  fileName: string;
  contentType: string;
  sizeBytes: number;
  uploadedBy: string;
  uploadedByName: string;
  uploadedAt: string;
}

// ===== WEBSITE CMS & CONTACT REQUESTS =====

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export interface TestimonialItem {
  id: string;
  clientName: string;
  clientRole: string;
  quote: string;
  rating: number;
}

export interface WebsiteContent {
  companyName: string;
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImageUrl: string;
  aboutTitle: string;
  aboutDescription: string;
  aboutMission: string;
  aboutVision: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  workingHours: string;
  facebookUrl: string;
  instagramUrl: string;
  youtubeUrl: string;
  linkedinUrl: string;
  stats: {
    propertiesSold: number;
    happyClients: number;
    yearsExperience: number;
    activeListings: number;
  };
  services: ServiceItem[];
  testimonials: TestimonialItem[];
  updatedAt?: string;
  updatedBy?: string;
}

export interface ContactRequest {
  id: string;
  type: 'contact' | 'marketing_request' | 'property_inquiry';
  name: string;
  phone: string;
  whatsapp?: string;
  email?: string;
  subject?: string;
  message: string;
  propertyId?: string;
  propertyTitle?: string;
  // For marketing requests
  offeredPropertyType?: RealEstateType;
  offeredOperationType?: OperationType;
  offeredLocation?: string;
  offeredAreaSqm?: number;
  offeredPricePiasters?: number;
  status: 'new' | 'in_progress' | 'contacted' | 'closed';
  internalNotes?: string;
  handledBy?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface AuditLogRecord {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  actorUid: string;
  actorName: string;
  actorRole: string;
  summary: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

// ===== MONEY FORMAT HELPERS =====

export function piastersToEgp(piasters: number): number {
  return Math.round(piasters) / 100;
}

export function egpToPiasters(egp: number): number {
  if (!Number.isFinite(egp)) return 0;
  return Math.round(egp * 100);
}

export function formatPiasters(piasters: number, showDecimals = false): string {
  const egp = piastersToEgp(piasters || 0);
  return `${egp.toLocaleString('ar-EG', {
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  })} ج.م`;
}
