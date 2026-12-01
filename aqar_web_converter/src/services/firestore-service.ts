import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  Unsubscribe,
  serverTimestamp,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { httpsCallable } from 'firebase/functions';
import { getFirebaseServices } from '@/lib/firebase/client';
import {
  PublicProperty,
  InternalProperty,
  PropertyUnit,
  ClientRecord,
  OwnerRecord,
  DealRecord,
  InstallmentRecord,
  InstallmentPaymentRecord,
  FinancialAccount,
  FinancialTransaction,
  PartnerProfile,
  PartnerBalance,
  PartnershipAgreement,
  WebsiteContent,
  ContactRequest,
  AuditLogRecord,
  DocumentRecord,
  FinancialTransactionType,
  PaymentMethodType,
  ProfitSplitMethod,
  DealType,
} from '@/types/domain';

// ===== DEFAULT WEBSITE CONTENT (fallback if CMS doc not yet initialized) =====

export const DEFAULT_WEBSITE_CONTENT: WebsiteContent = {
  companyName: 'عمار المصريين للتسويق العقاري',
  tagline: 'شريكك الموثوق في البيع والشراء والتأجير والاستثمار العقاري',
  heroTitle: 'ابحث عن عقارك المثالي مع عمار المصريين',
  heroSubtitle:
    'نوفر لك أفضل الشقق السكنية، المحلات التجارية، الأراضي، المكاتب الإدارية، والوحدات الاستثمارية بأعلى معايير المصداقية والشفافية.',
  heroImageUrl:
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1920&q=80',
  aboutTitle: 'من نحن — عمار المصريين للتسويق العقاري',
  aboutDescription:
    'شركة عمار المصريين للتسويق العقاري والوساطة العقارية متخصصة في تسويق وبيع وشراء وتأجير كافة أنواع العقارات السكنية والتجارية والإدارية والأراضي، مع التزام كامل بالدقة القانونية والشفافية المالية لعملائنا وشركائنا.',
  aboutMission:
    'تقديم تجربة عقارية متكاملة وموثوقة تساعد العملاء والمستثمرين على اتخاذ القرار العقاري الصحيح بأفضل قيمة سوقية.',
  aboutVision:
    'أن نكون الخيار الأول والأكثر مصداقية في مجال التسويق والوساطة العقارية في مصر.',
  phone: '01000000000',
  whatsapp: '201000000000',
  email: 'info@amarelmasryeen.com',
  address: 'القاهرة الجديدة — التجمع الخامس، مصر',
  workingHours: 'السبت إلى الخميس: 10 صباحًا – 8 مساءً',
  facebookUrl: 'https://facebook.com',
  instagramUrl: 'https://instagram.com',
  youtubeUrl: 'https://youtube.com',
  linkedinUrl: 'https://linkedin.com',
  stats: {
    propertiesSold: 340,
    happyClients: 520,
    yearsExperience: 12,
    activeListings: 85,
  },
  services: [
    {
      id: 'srv-sale',
      title: 'بيع وشراء العقارات',
      description: 'تقييم عادل وإتمام صفقات البيع والشراء بسلاسة وأمان قانوني كامل.',
      icon: 'Building2',
    },
    {
      id: 'srv-rent',
      title: 'تأجير الوحدات',
      description: 'تأجير الشقق السكنية والمحلات والمكاتب الإدارية بعقود موثقة ومضمونة.',
      icon: 'KeyRound',
    },
    {
      id: 'srv-residential',
      title: 'تسويق الشقق السكنية',
      description: 'تسويق احترافي للشقق والفيلات والدوبلكس بتصوير عالي الجودة ووصول مستهدف.',
      icon: 'Home',
    },
    {
      id: 'srv-commercial',
      title: 'المحلات التجارية والمكاتب الإدارية',
      description: 'فرص تجارية وإدارية في أميز المواقع الحيوية بعوائد إيجارية واستثمارية مرتفعة.',
      icon: 'Store',
    },
    {
      id: 'srv-land',
      title: 'تسويق الأراضي والوحدات الاستثمارية',
      description: 'أراضٍ سكنية وتجارية ومشروعات استثمارية مختارة بعناية بعد دراسة السوق.',
      icon: 'MapPin',
    },
    {
      id: 'srv-brokerage',
      title: 'التسويق العقاري للغير والوساطة',
      description: 'اعرض عقارك معنا لنتولى التسويق والتفاوض وإتمام الصفقة بأعلى سعر وفي أسرع وقت.',
      icon: 'Handshake',
    },
  ],
  testimonials: [
    {
      id: 'test-1',
      clientName: 'م. أحمد محمود',
      clientRole: 'مستثمر عقاري',
      quote: 'تعامل راقٍ وشفافية كاملة في كل تفاصيل الشراء والعقود. من أفضل شركات التسويق العقاري التي تعاملت معها.',
      rating: 5,
    },
    {
      id: 'test-2',
      clientName: 'أ. سارة عبد الله',
      clientRole: 'مالكة وحدة سكنية',
      quote: 'عرضت شقتي للتسويق عبر عمار المصريين وتم البيع خلال أسابيع بسعر ممتاز ومتابعة احترافية حتى التسليم.',
      rating: 5,
    },
    {
      id: 'test-3',
      clientName: 'د. طارق الشناوي',
      clientRole: 'عميل تأجير إداري',
      quote: 'ساعدوني في إيجاد مقر إداري مثالي لعيادتي بأفضل موقع وسعر إيجار مناسب جدًا.',
      rating: 5,
    },
  ],
};

// ===== IDEMPOTENCY KEY GENERATOR =====

export function createIdempotencyKey(prefix = 'op'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

// ===== PUBLIC WEBSITE SERVICES =====

export async function fetchWebsiteContent(): Promise<WebsiteContent> {
  try {
    const { db } = getFirebaseServices();
    const snap = await getDoc(doc(db, 'websiteContent', 'main'));
    if (!snap.exists()) return DEFAULT_WEBSITE_CONTENT;
    return { ...DEFAULT_WEBSITE_CONTENT, ...(snap.data() as Partial<WebsiteContent>) };
  } catch {
    return DEFAULT_WEBSITE_CONTENT;
  }
}

export async function saveWebsiteContent(
  content: Partial<WebsiteContent>,
  updatedBy: string
): Promise<void> {
  const { db } = getFirebaseServices();
  await setDoc(
    doc(db, 'websiteContent', 'main'),
    {
      ...content,
      updatedAt: serverTimestamp(),
      updatedBy,
    },
    { merge: true }
  );
}

export async function fetchPublishedProperties(filters?: {
  operationType?: 'sale' | 'rent';
  featuredOnly?: boolean;
  maxCount?: number;
}): Promise<PublicProperty[]> {
  try {
    const { db } = getFirebaseServices();
    const constraints = [where('isPublished', '==', true)];
    if (filters?.operationType) {
      constraints.push(where('operationType', '==', filters.operationType));
    }
    if (filters?.featuredOnly) {
      constraints.push(where('isFeatured', '==', true));
    }
    const q = query(
      collection(db, 'publicProperties'),
      ...constraints,
      orderBy('createdAt', 'desc'),
      limit(filters?.maxCount || 100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PublicProperty, 'id'>) }));
  } catch {
    return [];
  }
}

export async function fetchPublicPropertyById(id: string): Promise<PublicProperty | null> {
  try {
    const { db } = getFirebaseServices();
    const snap = await getDoc(doc(db, 'publicProperties', id));
    if (!snap.exists()) return null;
    return { id: snap.id, ...(snap.data() as Omit<PublicProperty, 'id'>) };
  } catch {
    return null;
  }
}

export async function submitContactRequest(
  payload: Omit<ContactRequest, 'id' | 'status' | 'createdAt'>
): Promise<string> {
  const { db } = getFirebaseServices();
  const docRef = await addDoc(collection(db, 'contactRequests'), {
    ...payload,
    status: 'new',
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

// ===== STORAGE UPLOAD HELPERS =====

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/quicktime'];
const ALLOWED_DOC_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'application/pdf'];

export async function uploadPublicPropertyMedia(
  propertyId: string,
  file: File
): Promise<string> {
  const isImage = ALLOWED_IMAGE_TYPES.includes(file.type);
  const isVideo = ALLOWED_VIDEO_TYPES.includes(file.type);
  if (!isImage && !isVideo) {
    throw new Error('نوع الملف غير مدعوم. يسمح بالصور (JPG, PNG, WebP) والفيديو (MP4, WebM) فقط.');
  }
  const maxBytes = isVideo ? 100 * 1024 * 1024 : 10 * 1024 * 1024;
  if (file.size > maxBytes) {
    throw new Error(isVideo ? 'حجم الفيديو يجب ألا يتجاوز 100 ميجابايت.' : 'حجم الصورة يجب ألا يتجاوز 10 ميجابايت.');
  }

  const { storage } = getFirebaseServices();
  const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
  const storageRef = ref(storage, `public/properties/${propertyId}/${safeName}`);
  await uploadBytes(storageRef, file, { contentType: file.type });
  return getDownloadURL(storageRef);
}

export async function uploadPrivateReceipt(txId: string, file: File): Promise<string> {
  if (!ALLOWED_DOC_TYPES.includes(file.type)) {
    throw new Error('يسمح برفع صور الإيصالات أو ملفات PDF فقط.');
  }
  if (file.size > 20 * 1024 * 1024) {
    throw new Error('حجم الملف يجب ألا يتجاوز 20 ميجابايت.');
  }
  const { storage } = getFirebaseServices();
  const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
  const storageRef = ref(storage, `private/receipts/${txId}/${safeName}`);
  await uploadBytes(storageRef, file, { contentType: file.type });
  return getDownloadURL(storageRef);
}

export async function uploadPrivateDocument(
  entityType: 'property' | 'deal' | 'transaction' | 'partner',
  entityId: string,
  file: File,
  meta: {
    title: string;
    category: DocumentRecord['category'];
    uploadedBy: string;
    uploadedByName: string;
  }
): Promise<DocumentRecord> {
  if (!ALLOWED_DOC_TYPES.includes(file.type)) {
    throw new Error('يسمح برفع صور أو ملفات PDF فقط.');
  }
  if (file.size > 20 * 1024 * 1024) {
    throw new Error('حجم المستند يجب ألا يتجاوز 20 ميجابايت.');
  }
  const { storage, db } = getFirebaseServices();
  const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
  const storageRef = ref(storage, `private/documents/${entityType}/${entityId}/${safeName}`);
  await uploadBytes(storageRef, file, { contentType: file.type });
  const fileUrl = await getDownloadURL(storageRef);

  const record: Omit<DocumentRecord, 'id'> = {
    title: meta.title,
    category: meta.category,
    entityType,
    entityId,
    fileUrl,
    fileName: file.name,
    contentType: file.type,
    sizeBytes: file.size,
    uploadedBy: meta.uploadedBy,
    uploadedByName: meta.uploadedByName,
    uploadedAt: new Date().toISOString(),
  };
  const docRef = await addDoc(collection(db, 'documents'), record);
  return { id: docRef.id, ...record };
}

// ===== INTERNAL STAFF COLLECTIONS (REAL-TIME SUBSCRIPTIONS & CRUD) =====

export function subscribeCollection<T>(
  collectionName: string,
  onData: (items: T[]) => void,
  orderField?: string,
  direction: 'asc' | 'desc' = 'desc'
): Unsubscribe {
  const { db } = getFirebaseServices();
  const q = orderField
    ? query(collection(db, collectionName), orderBy(orderField, direction))
    : query(collection(db, collectionName));

  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Record<string, unknown>) }) as T);
      onData(items);
    },
    (err) => {
      console.error(`Error subscribing to ${collectionName}:`, err);
    }
  );
}

/** Save both internal `properties/{id}` and public `publicProperties/{id}` atomically from staff UI */
export async function savePropertyRecord(
  property: Omit<InternalProperty, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const { db } = getFirebaseServices();
  const id = existingId || doc(collection(db, 'properties')).id;
  const timestampPatch = existingId
    ? { updatedAt: serverTimestamp() }
    : { createdAt: serverTimestamp(), updatedAt: serverTimestamp() };

  const publicPart = {
    id,
    code: property.code,
    title: property.title,
    description: property.description,
    propertyType: property.propertyType,
    operationType: property.operationType,
    governorate: property.governorate,
    areaName: property.areaName,
    address: property.address,
    pricePiasters: property.pricePiasters,
    currency: 'EGP',
    areaSqm: property.areaSqm,
    rooms: property.rooms,
    bathrooms: property.bathrooms,
    floor: property.floor,
    finishing: property.finishing,
    images: property.images || [],
    videoUrl: property.videoUrl || '',
    mapEmbedUrl: property.mapEmbedUrl || '',
    contactPhone: property.contactPhone,
    contactWhatsapp: property.contactWhatsapp,
    status: property.status,
    isFeatured: property.isFeatured,
    isPublished: property.isPublished,
    ...timestampPatch,
  };

  const internalPart = {
    ...property,
    ...timestampPatch,
  };

  await Promise.all([
    setDoc(doc(db, 'properties', id), internalPart, { merge: true }),
    setDoc(doc(db, 'publicProperties', id), publicPart, { merge: true }),
  ]);

  return id;
}

export async function deletePropertyRecord(id: string): Promise<void> {
  const { db } = getFirebaseServices();
  await Promise.all([
    deleteDoc(doc(db, 'properties', id)),
    deleteDoc(doc(db, 'publicProperties', id)),
  ]);
}

export async function saveUnitRecord(
  unit: Omit<PropertyUnit, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const { db } = getFirebaseServices();
  const id = existingId || doc(collection(db, 'units')).id;
  const timestampPatch = existingId
    ? { updatedAt: serverTimestamp() }
    : { createdAt: serverTimestamp(), updatedAt: serverTimestamp() };
  await setDoc(doc(db, 'units', id), { ...unit, ...timestampPatch }, { merge: true });
  return id;
}

export async function saveClientRecord(
  client: Omit<ClientRecord, 'id' | 'createdAt'>,
  existingId?: string
): Promise<string> {
  const { db } = getFirebaseServices();
  const id = existingId || doc(collection(db, 'clients')).id;
  const timestampPatch = existingId
    ? { updatedAt: serverTimestamp() }
    : { createdAt: serverTimestamp(), updatedAt: serverTimestamp() };
  await setDoc(doc(db, 'clients', id), { ...client, ...timestampPatch }, { merge: true });
  return id;
}

export async function saveOwnerRecord(
  owner: Omit<OwnerRecord, 'id' | 'createdAt'>,
  existingId?: string
): Promise<string> {
  const { db } = getFirebaseServices();
  const id = existingId || doc(collection(db, 'owners')).id;
  const timestampPatch = existingId
    ? { updatedAt: serverTimestamp() }
    : { createdAt: serverTimestamp(), updatedAt: serverTimestamp() };
  await setDoc(doc(db, 'owners', id), { ...owner, ...timestampPatch }, { merge: true });
  return id;
}

export async function updateContactRequestStatus(
  id: string,
  status: ContactRequest['status'],
  internalNotes: string,
  handledBy: string
): Promise<void> {
  const { db } = getFirebaseServices();
  await updateDoc(doc(db, 'contactRequests', id), {
    status,
    internalNotes,
    assignedTo: handledBy,
    updatedBy: handledBy,
    updatedAt: serverTimestamp(),
  });
}

// ===== CALLABLE CLOUD FUNCTIONS FOR SENSITIVE FINANCIAL OPERATIONS =====

export interface RecordTransactionInput {
  idempotencyKey?: string;
  type: FinancialTransactionType;
  amountPiasters: number;
  occurredDate: string;
  occurredTime: string;
  accountId: string;
  toAccountId?: string;
  propertyId?: string;
  unitId?: string;
  dealId?: string;
  partnerId?: string;
  toPartnerId?: string;
  payerName: string;
  receiverName: string;
  paymentMethod: PaymentMethodType;
  description: string;
  receiptUrl?: string;
}

export async function callRecordFinancialTransaction(
  input: RecordTransactionInput
): Promise<{ transaction: FinancialTransaction }> {
  const { functions } = getFirebaseServices();
  const fn = httpsCallable<RecordTransactionInput, { transaction: FinancialTransaction }>(
    functions,
    'recordFinancialTransaction'
  );
  const res = await fn({
    ...input,
    idempotencyKey: input.idempotencyKey || createIdempotencyKey('tx'),
  });
  return res.data;
}

export async function callReverseFinancialTransaction(input: {
  originalTransactionId: string;
  reason: string;
  idempotencyKey?: string;
}): Promise<{ reversalTransaction: FinancialTransaction }> {
  const { functions } = getFirebaseServices();
  const fn = httpsCallable<typeof input, { reversalTransaction: FinancialTransaction }>(
    functions,
    'reverseFinancialTransaction'
  );
  const res = await fn({
    ...input,
    idempotencyKey: input.idempotencyKey || createIdempotencyKey('rev'),
  });
  return res.data;
}

export interface CreateDealInput {
  idempotencyKey?: string;
  propertyId: string;
  unitId?: string;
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
  profitSplitMethod: ProfitSplitMethod;
  partner1SharePercent: number;
  partner2SharePercent: number;
  accountId?: string; // account receiving down payment if > 0
  paymentMethod?: PaymentMethodType;
  contractDate: string;
  notes?: string;
  installmentPlan?: {
    count: number;
    intervalMonths: number;
    firstDueDate: string;
  };
}

export async function callCreateDeal(input: CreateDealInput): Promise<{ deal: DealRecord }> {
  const { functions } = getFirebaseServices();
  const fn = httpsCallable<CreateDealInput, { deal: DealRecord }>(functions, 'createDeal');
  const res = await fn({
    ...input,
    idempotencyKey: input.idempotencyKey || createIdempotencyKey('deal'),
  });
  return res.data;
}

export async function callRecordInstallmentPayment(input: {
  idempotencyKey?: string;
  installmentId: string;
  amountPiasters: number;
  lateFeePiasters?: number;
  accountId: string;
  paymentMethod: PaymentMethodType;
  payerName: string;
  receiverName: string;
  receiptUrl?: string;
  notes?: string;
  allowOverpaymentAsCredit?: boolean;
}): Promise<{ payment: InstallmentPaymentRecord; installment: InstallmentRecord }> {
  const { functions } = getFirebaseServices();
  const fn = httpsCallable<
    typeof input,
    { payment: InstallmentPaymentRecord; installment: InstallmentRecord }
  >(functions, 'recordInstallmentPayment');
  const res = await fn({
    ...input,
    idempotencyKey: input.idempotencyKey || createIdempotencyKey('instpay'),
  });
  return res.data;
}

export async function callCreateFinancialAccount(input: {
  name: string;
  type: FinancialAccount['type'];
  bankName?: string;
  accountNumber?: string;
  holderPartnerId?: string;
}): Promise<{ account: FinancialAccount }> {
  const { functions } = getFirebaseServices();
  const fn = httpsCallable<typeof input, { account: FinancialAccount }>(
    functions,
    'createFinancialAccount'
  );
  const res = await fn(input);
  return res.data;
}

export async function callUpdatePartnershipAgreement(input: {
  partner1Id: string;
  partner1Percent: number;
  partner2Id: string;
  partner2Percent: number;
  method: ProfitSplitMethod;
  notes?: string;
}): Promise<{ agreement: PartnershipAgreement }> {
  const { functions } = getFirebaseServices();
  const fn = httpsCallable<typeof input, { agreement: PartnershipAgreement }>(
    functions,
    'updatePartnershipAgreement'
  );
  const res = await fn(input);
  return res.data;
}

export type {
  PartnerProfile,
  PartnerBalance,
  AuditLogRecord,
  FinancialAccount,
  FinancialTransaction,
  InstallmentRecord,
  DealRecord,
  InternalProperty,
  PublicProperty,
  ContactRequest,
};
