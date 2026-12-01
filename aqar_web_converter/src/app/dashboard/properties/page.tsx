'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Building2,
  Plus,
  Edit3,
  Trash2,
  Eye,
  Upload,
  X,
  Star,
  Globe,
  Loader2,
  Layers,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useAuth } from '@/hooks/useAuth';
import {
  InternalProperty,
  PropertyUnit,
  RealEstateType,
  RealEstateTypeLabels,
  OperationType,
  OperationTypeLabels,
  FinishingStatus,
  FinishingStatusLabels,
  PropertyAvailabilityStatus,
  PropertyAvailabilityLabels,
  PropertyOwnershipType,
  PropertyOwnershipLabels,
  formatPiasters,
  egpToPiasters,
  piastersToEgp,
} from '@/types/domain';
import {
  subscribeCollection,
  savePropertyRecord,
  deletePropertyRecord,
  saveUnitRecord,
  uploadPublicPropertyMedia,
} from '@/services/firestore-service';

export default function DashboardPropertiesPage() {
  const { profile, isAdmin } = useAuth();
  const [properties, setProperties] = useState<InternalProperty[]>([]);
  const [units, setUnits] = useState<PropertyUnit[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<InternalProperty | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingMedia, setUploadingMedia] = useState(false);

  // Unit Modal
  const [unitModalProp, setUnitModalProp] = useState<InternalProperty | null>(null);
  const [unitNumber, setUnitNumber] = useState('');
  const [unitArea, setUnitArea] = useState('120');
  const [unitFloor, setUnitFloor] = useState('1');
  const [unitPriceEgp, setUnitPriceEgp] = useState('');

  // Form State
  const [title, setTitle] = useState('');
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [propertyType, setPropertyType] = useState<RealEstateType>('apartment');
  const [operationType, setOperationType] = useState<OperationType>('sale');
  const [governorate, setGovernorate] = useState('القاهرة');
  const [areaName, setAreaName] = useState('');
  const [address, setAddress] = useState('');
  const [priceEgp, setPriceEgp] = useState('');
  const [purchasePriceEgp, setPurchasePriceEgp] = useState('0');
  const [commissionPercent, setCommissionPercent] = useState('2.5');
  const [areaSqm, setAreaSqm] = useState('150');
  const [rooms, setRooms] = useState('3');
  const [bathrooms, setBathrooms] = useState('2');
  const [floor, setFloor] = useState('2');
  const [finishing, setFinishing] = useState<FinishingStatus>('super_lux');
  const [status, setStatus] = useState<PropertyAvailabilityStatus>('available');
  const [ownershipType, setOwnershipType] = useState<PropertyOwnershipType>('joint_partners');
  const [ownerName, setOwnerName] = useState('');
  const [partner1Percent, setPartner1Percent] = useState('50');
  const [partner2Percent, setPartner2Percent] = useState('50');
  const [images, setImages] = useState<string[]>([]);
  const [videoUrl, setVideoUrl] = useState('');
  const [mapEmbedUrl, setMapEmbedUrl] = useState('');
  const [contactPhone, setContactPhone] = useState('01000000000');
  const [contactWhatsapp, setContactWhatsapp] = useState('201000000000');
  const [isFeatured, setIsFeatured] = useState(false);
  const [isPublished, setIsPublished] = useState(true);
  const [internalNotes, setInternalNotes] = useState('');

  useEffect(() => {
    const u1 = subscribeCollection<InternalProperty>('properties', setProperties, 'createdAt', 'desc');
    const u2 = subscribeCollection<PropertyUnit>('units', setUnits, 'createdAt', 'desc');
    return () => {
      u1();
      u2();
    };
  }, []);

  const openNewModal = () => {
    setEditing(null);
    setTitle('');
    setCode(`AM-${Date.now().toString().slice(-4)}`);
    setDescription('');
    setPropertyType('apartment');
    setOperationType('sale');
    setGovernorate('القاهرة');
    setAreaName('');
    setAddress('');
    setPriceEgp('');
    setPurchasePriceEgp('0');
    setCommissionPercent('2.5');
    setAreaSqm('150');
    setRooms('3');
    setBathrooms('2');
    setFloor('2');
    setFinishing('super_lux');
    setStatus('available');
    setOwnershipType('joint_partners');
    setOwnerName('');
    setPartner1Percent('50');
    setPartner2Percent('50');
    setImages([]);
    setVideoUrl('');
    setMapEmbedUrl('');
    setIsFeatured(false);
    setIsPublished(true);
    setInternalNotes('');
    setShowModal(true);
  };

  const openEditModal = (prop: InternalProperty) => {
    setEditing(prop);
    setTitle(prop.title);
    setCode(prop.code);
    setDescription(prop.description);
    setPropertyType(prop.propertyType);
    setOperationType(prop.operationType);
    setGovernorate(prop.governorate);
    setAreaName(prop.areaName);
    setAddress(prop.address);
    setPriceEgp(String(piastersToEgp(prop.pricePiasters)));
    setPurchasePriceEgp(String(piastersToEgp(prop.purchasePricePiasters || 0)));
    setCommissionPercent(String(prop.companyCommissionPercent || 0));
    setAreaSqm(String(prop.areaSqm));
    setRooms(String(prop.rooms));
    setBathrooms(String(prop.bathrooms));
    setFloor(String(prop.floor));
    setFinishing(prop.finishing);
    setStatus(prop.status);
    setOwnershipType(prop.ownershipType);
    setOwnerName(prop.ownerName || '');
    setPartner1Percent(String(prop.partner1OwnershipPercent ?? 50));
    setPartner2Percent(String(prop.partner2OwnershipPercent ?? 50));
    setImages(prop.images || []);
    setVideoUrl(prop.videoUrl || '');
    setMapEmbedUrl(prop.mapEmbedUrl || '');
    setContactPhone(prop.contactPhone || '01000000000');
    setContactWhatsapp(prop.contactWhatsapp || '201000000000');
    setIsFeatured(Boolean(prop.isFeatured));
    setIsPublished(Boolean(prop.isPublished));
    setInternalNotes(prop.internalNotes || '');
    setShowModal(true);
  };

  const handleMediaUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length) return;
    setUploadingMedia(true);
    try {
      const targetId = editing?.id || code || `prop-${Date.now()}`;
      for (const file of Array.from(files)) {
        const url = await uploadPublicPropertyMedia(targetId, file);
        if (file.type.startsWith('video/')) {
          setVideoUrl(url);
        } else {
          setImages((prev) => [...prev, url]);
        }
      }
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'فشل رفع الملف');
    } finally {
      setUploadingMedia(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    try {
      const pPiasters = egpToPiasters(Number(priceEgp || 0));
      const commPct = Number(commissionPercent || 0);
      await savePropertyRecord(
        {
          code,
          title,
          description,
          propertyType,
          operationType,
          governorate,
          areaName,
          address,
          pricePiasters: pPiasters,
          currency: 'EGP',
          areaSqm: Number(areaSqm || 0),
          rooms: Number(rooms || 0),
          bathrooms: Number(bathrooms || 0),
          floor: Number(floor || 0),
          finishing,
          images,
          videoUrl,
          mapEmbedUrl,
          contactPhone,
          contactWhatsapp,
          status,
          isFeatured,
          isPublished,
          ownershipType,
          ownerName,
          partner1OwnershipPercent: Number(partner1Percent || 0),
          partner2OwnershipPercent: Number(partner2Percent || 0),
          purchasePricePiasters: egpToPiasters(Number(purchasePriceEgp || 0)),
          targetSalePricePiasters: operationType === 'sale' ? pPiasters : 0,
          monthlyRentPiasters: operationType === 'rent' ? pPiasters : 0,
          companyCommissionPercent: commPct,
          companyCommissionPiasters: Math.round((pPiasters * commPct) / 100),
          totalExpensesPiasters: editing?.totalExpensesPiasters || 0,
          internalNotes,
          createdBy: editing?.createdBy || profile.uid,
          createdByName: editing?.createdByName || profile.fullName,
        },
        editing?.id
      );
      setShowModal(false);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'تعذر حفظ العقار');
    } finally {
      setSaving(false);
    }
  };

  const handleAddUnit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!unitModalProp) return;
    await saveUnitRecord({
      propertyId: unitModalProp.id,
      propertyTitle: unitModalProp.title,
      unitNumber,
      unitType: unitModalProp.propertyType,
      operationType: unitModalProp.operationType,
      floor: Number(unitFloor || 0),
      areaSqm: Number(unitArea || 0),
      rooms: unitModalProp.rooms,
      bathrooms: unitModalProp.bathrooms,
      finishing: unitModalProp.finishing,
      pricePiasters: egpToPiasters(Number(unitPriceEgp || 0)),
      status: 'available',
    });
    setUnitModalProp(null);
    setUnitNumber('');
    setUnitPriceEgp('');
  };

  return (
    <AppShell
      title="إدارة العقارات والوحدات"
      subtitle="إضافة وتعديل العقارات والوحدات، تحديد نسب الملكية، ورفع الصور والفيديوهات"
      actions={
        <button
          onClick={openNewModal}
          className="px-4 py-2 rounded-xl bg-[#0F1D3A] hover:bg-[#192D56] text-white text-xs font-black inline-flex items-center gap-1.5 transition"
        >
          <Plus className="w-4 h-4 text-[#C5A059]" />
          <span>إضافة عقار جديد</span>
        </button>
      }
    >
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-right">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <th className="py-3.5 px-4">العقار</th>
                <th className="py-3.5 px-3">النوع / العملية</th>
                <th className="py-3.5 px-3">الملكية والنسب</th>
                <th className="py-3.5 px-3">السعر</th>
                <th className="py-3.5 px-3">الوحدات</th>
                <th className="py-3.5 px-3">الحالة والنشر</th>
                <th className="py-3.5 px-4">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {properties.map((prop) => {
                const propUnits = units.filter((u) => u.propertyId === prop.id);
                return (
                  <tr key={prop.id} className="border-b border-slate-100 hover:bg-slate-50/70">
                    <td className="py-3.5 px-4">
                      <div className="font-black text-[#0F1D3A] flex items-center gap-1.5">
                        {prop.isFeatured && <Star className="w-3.5 h-3.5 text-[#C5A059] fill-current" />}
                        <span>{prop.title}</span>
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {prop.code} • {prop.governorate} - {prop.areaName}
                      </div>
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="font-bold">{RealEstateTypeLabels[prop.propertyType]}</div>
                      <div className="text-[11px] text-slate-500">{OperationTypeLabels[prop.operationType]}</div>
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="font-bold">{PropertyOwnershipLabels[prop.ownershipType]}</div>
                      <div className="text-[11px] text-slate-500">
                        ش1: {prop.partner1OwnershipPercent}% | ش2: {prop.partner2OwnershipPercent}%
                      </div>
                    </td>
                    <td className="py-3.5 px-3 font-black text-[#0F1D3A]">
                      {formatPiasters(prop.pricePiasters)}
                    </td>
                    <td className="py-3.5 px-3">
                      <button
                        onClick={() => setUnitModalProp(prop)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 font-bold text-[#0F1D3A]"
                      >
                        <Layers className="w-3.5 h-3.5 text-[#C5A059]" />
                        <span>{propUnits.length} وحدة (+)</span>
                      </button>
                    </td>
                    <td className="py-3.5 px-3">
                      <span className="inline-block px-2.5 py-0.5 rounded-full bg-slate-100 font-bold text-[#0F1D3A] ml-1">
                        {PropertyAvailabilityLabels[prop.status]}
                      </span>
                      {prop.isPublished && (
                        <span className="inline-flex items-center gap-1 text-[10px] text-emerald-700 font-bold">
                          <Globe className="w-3 h-3" /> منشور
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5">
                        <Link
                          href={`/listings/detail?id=${prop.id}`}
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
                          title="معاينة في الموقع"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </Link>
                        <button
                          onClick={() => openEditModal(prop)}
                          className="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800"
                          title="تعديل"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        {isAdmin && (
                          <button
                            onClick={() => {
                              if (confirm('تأكيد حذف العقار نهائيًا؟')) deletePropertyRecord(prop.id);
                            }}
                            className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700"
                            title="حذف (للمدير فقط)"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {properties.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <Building2 className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                    لا توجد عقارات مسجلة بعد. اضغط على &ldquo;إضافة عقار جديد&rdquo; للبدء.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Property Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 mb-5">
              <h2 className="text-lg font-black text-[#0F1D3A]">
                {editing ? 'تعديل بيانات العقار' : 'إضافة عقار جديد'}
              </h2>
              <button onClick={() => setShowModal(false)} className="p-2 rounded-xl bg-slate-100">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block font-bold mb-1">اسم العقار *</label>
                  <input required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5" />
                </div>
                <div>
                  <label className="block font-bold mb-1">الكود *</label>
                  <input required value={code} onChange={(e) => setCode(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5" />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block font-bold mb-1">نوع العقار</label>
                  <select value={propertyType} onChange={(e) => setPropertyType(e.target.value as RealEstateType)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5 font-bold">
                    {Object.entries(RealEstateTypeLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block font-bold mb-1">نوع العملية</label>
                  <select value={operationType} onChange={(e) => setOperationType(e.target.value as OperationType)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5 font-bold">
                    <option value="sale">للبيع</option>
                    <option value="rent">للإيجار</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold mb-1">حالة العقار</label>
                  <select value={status} onChange={(e) => setStatus(e.target.value as PropertyAvailabilityStatus)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5 font-bold">
                    {Object.entries(PropertyAvailabilityLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block font-bold mb-1">التشطيب</label>
                  <select value={finishing} onChange={(e) => setFinishing(e.target.value as FinishingStatus)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5 font-bold">
                    {Object.entries(FinishingStatusLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold mb-1">المحافظة *</label>
                  <input required value={governorate} onChange={(e) => setGovernorate(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5" />
                </div>
                <div>
                  <label className="block font-bold mb-1">المنطقة *</label>
                  <input required value={areaName} onChange={(e) => setAreaName(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5" />
                </div>
                <div>
                  <label className="block font-bold mb-1">العنوان التفصيلي</label>
                  <input value={address} onChange={(e) => setAddress(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5" />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block font-bold mb-1">السعر المعروض (ج.م) *</label>
                  <input type="number" required min="0" value={priceEgp} onChange={(e) => setPriceEgp(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5" />
                </div>
                <div>
                  <label className="block font-bold mb-1">سعر الشراء (داخلي)</label>
                  <input type="number" min="0" value={purchasePriceEgp} onChange={(e) => setPurchasePriceEgp(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5" />
                </div>
                <div>
                  <label className="block font-bold mb-1">عمولة الشركة (%)</label>
                  <input type="number" step="0.1" min="0" value={commissionPercent} onChange={(e) => setCommissionPercent(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5" />
                </div>
                <div>
                  <label className="block font-bold mb-1">المساحة (م²)</label>
                  <input type="number" min="0" value={areaSqm} onChange={(e) => setAreaSqm(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold mb-1">الغرف</label>
                  <input type="number" min="0" value={rooms} onChange={(e) => setRooms(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5" />
                </div>
                <div>
                  <label className="block font-bold mb-1">الحمامات</label>
                  <input type="number" min="0" value={bathrooms} onChange={(e) => setBathrooms(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5" />
                </div>
                <div>
                  <label className="block font-bold mb-1">الدور</label>
                  <input type="number" value={floor} onChange={(e) => setFloor(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5" />
                </div>
              </div>

              {/* Ownership & Partner Split */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block font-bold mb-1">نوع الملكية</label>
                  <select value={ownershipType} onChange={(e) => setOwnershipType(e.target.value as PropertyOwnershipType)} className="w-full border border-slate-200 rounded-xl px-3 py-2 bg-white font-bold">
                    {Object.entries(PropertyOwnershipLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block font-bold mb-1">اسم المالك</label>
                  <input value={ownerName} onChange={(e) => setOwnerName(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2 bg-white" />
                </div>
                <div>
                  <label className="block font-bold mb-1">نسبة الشريك الأول (%)</label>
                  <input type="number" min="0" max="100" value={partner1Percent} onChange={(e) => { setPartner1Percent(e.target.value); setPartner2Percent(String(100 - Number(e.target.value || 0))); }} className="w-full border border-slate-200 rounded-xl px-3 py-2 bg-white" />
                </div>
                <div>
                  <label className="block font-bold mb-1">نسبة الشريك الثاني (%)</label>
                  <input type="number" min="0" max="100" value={partner2Percent} onChange={(e) => setPartner2Percent(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2 bg-white" />
                </div>
              </div>

              <div>
                <label className="block font-bold mb-1">الوصف التسويقي *</label>
                <textarea required rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5" />
              </div>

              {/* Media Upload */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <label className="block font-bold">صور وفيديو العقار (Firebase Storage)</label>
                <div className="flex items-center gap-3">
                  <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0F1D3A] text-white font-bold">
                    <Upload className="w-4 h-4 text-[#C5A059]" />
                    <span>{uploadingMedia ? 'جاري الرفع...' : 'رفع صور أو فيديو'}</span>
                    <input type="file" multiple accept="image/*,video/*" onChange={handleMediaUpload} className="hidden" />
                  </label>
                  <span className="text-[11px] text-slate-500">تم رفع {images.length} صورة {videoUrl ? '+ فيديو' : ''}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">رابط خريطة Google Maps Embed (اختياري)</label>
                  <input value={mapEmbedUrl} onChange={(e) => setMapEmbedUrl(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5" />
                </div>
                <div>
                  <label className="block font-bold mb-1">ملاحظات داخلية (لا تظهر للعملاء)</label>
                  <input value={internalNotes} onChange={(e) => setInternalNotes(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5" />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-2">
                <label className="inline-flex items-center gap-2 font-bold cursor-pointer">
                  <input type="checkbox" checked={isPublished} onChange={(e) => setIsPublished(e.target.checked)} />
                  <span>عرض العقار في الموقع الخارجي</span>
                </label>
                <label className="inline-flex items-center gap-2 font-bold cursor-pointer">
                  <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} />
                  <span>تمييز العقار ضمن العقارات المميزة</span>
                </label>
              </div>

              <div className="pt-4 border-t border-slate-200 flex justify-end gap-2">
                <button type="button" onClick={() => setShowModal(false)} className="px-5 py-2.5 rounded-xl bg-slate-100 font-bold">
                  إلغاء
                </button>
                <button type="submit" disabled={saving} className="px-6 py-2.5 rounded-xl bg-[#C5A059] text-[#081020] font-black inline-flex items-center gap-2">
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>حفظ العقار</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Unit Modal */}
      {unitModalProp && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="text-base font-black text-[#0F1D3A] mb-4">
              إضافة وحدة داخل: {unitModalProp.title}
            </h3>
            <form onSubmit={handleAddUnit} className="space-y-3 text-xs">
              <input required placeholder="رقم / اسم الوحدة (مثال: A-101)" value={unitNumber} onChange={(e) => setUnitNumber(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5" />
              <div className="grid grid-cols-2 gap-3">
                <input type="number" required placeholder="المساحة (م²)" value={unitArea} onChange={(e) => setUnitArea(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5" />
                <input type="number" required placeholder="الدور" value={unitFloor} onChange={(e) => setUnitFloor(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5" />
              </div>
              <input type="number" required placeholder="سعر الوحدة (ج.م)" value={unitPriceEgp} onChange={(e) => setUnitPriceEgp(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5" />
              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setUnitModalProp(null)} className="px-4 py-2 rounded-xl bg-slate-100 font-bold">إلغاء</button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-[#0F1D3A] text-white font-black">حفظ الوحدة</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
