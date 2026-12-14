'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { Button, Input, Select } from '@/components/ui/primitives';
import { PhoneInputWithCountryCode } from '@/components/ui/PhoneInputWithCountryCode';
import { formatCoupleName } from '@/lib/utils';
import {
  MEMBER_STATUS_LABELS,
  RELIGIOUS_VOCATION_LABELS,
} from '@/lib/profiles-seed';
import type {
  CommunityProfile,
  LoveCircle,
  MemberStatus,
  ProfileEntityType,
  ReligiousVocation,
  UserRole,
} from '@/types/communio';

interface ProfileFormDrawerProps {
  open: boolean;
  editingProfile: CommunityProfile | null;
  loveCircles: LoveCircle[];
  activeRole: UserRole;
  onClose: () => void;
  onSave: (
    payload: Omit<CommunityProfile, 'id' | 'updatedAt'>,
    editingId?: string
  ) => void;
}

export function ProfileFormDrawer(props: ProfileFormDrawerProps) {
  if (!props.open) return null;
  const drawerKey = `${props.editingProfile?.id ?? 'new'}:${props.activeRole}`;
  return <ProfileFormDrawerBody key={drawerKey} {...props} />;
}

function ProfileFormDrawerBody({
  editingProfile,
  loveCircles,
  activeRole,
  onClose,
  onSave,
}: ProfileFormDrawerProps) {
  const [entityType, setEntityType] = useState<ProfileEntityType>(
    () => editingProfile?.entityType ?? 'couple'
  );
  // Couple fields
  const [husbandFirstName, setHusbandFirstName] = useState(
    () => editingProfile?.husbandFirstName ?? ''
  );
  const [husbandLastName, setHusbandLastName] = useState(
    () => editingProfile?.husbandLastName ?? ''
  );
  const [husbandNickname, setHusbandNickname] = useState(
    () => editingProfile?.husbandNickname ?? ''
  );
  const [husbandPhone, setHusbandPhone] = useState(() => editingProfile?.husbandPhone ?? '');
  const [husbandEmail, setHusbandEmail] = useState(() => editingProfile?.husbandEmail ?? '');
  const [wifeFirstName, setWifeFirstName] = useState(
    () => editingProfile?.wifeFirstName ?? ''
  );
  const [wifeLastName, setWifeLastName] = useState(() => editingProfile?.wifeLastName ?? '');
  const [wifeNickname, setWifeNickname] = useState(() => editingProfile?.wifeNickname ?? '');
  const [wifePhone, setWifePhone] = useState(() => editingProfile?.wifePhone ?? '');
  const [wifeEmail, setWifeEmail] = useState(() => editingProfile?.wifeEmail ?? '');
  const [churchWeddingDate, setChurchWeddingDate] = useState(
    () => editingProfile?.churchWeddingDate ?? ''
  );
  // Clergy fields
  const [religiousTitle, setReligiousTitle] = useState(
    () => editingProfile?.religiousTitle ?? 'Rev. Fr.'
  );
  const [religiousVocation, setReligiousVocation] = useState<ReligiousVocation>(
    () => editingProfile?.religiousVocation ?? 'diocesan_priest'
  );
  const [religiousOrder, setReligiousOrder] = useState(
    () => editingProfile?.religiousOrder ?? 'Diocesan (DOP)'
  );
  const [clergyFullName, setClergyFullName] = useState(
    () => editingProfile?.clergyFullName ?? ''
  );
  const [clergyPhone, setClergyPhone] = useState(() => editingProfile?.clergyPhone ?? '');
  const [clergyEmail, setClergyEmail] = useState(() => editingProfile?.clergyEmail ?? '');
  const [ordinationDate, setOrdinationDate] = useState(
    () => editingProfile?.ordinationOrProfessionDate ?? ''
  );
  const [currentAssignment, setCurrentAssignment] = useState(
    () => editingProfile?.currentAssignment ?? ''
  );
  // Shared fields
  const [homeParish, setHomeParish] = useState(() => editingProfile?.homeParish ?? '');
  const [vicariate, setVicariate] = useState(() => editingProfile?.vicariate ?? '');
  const [homeAddress, setHomeAddress] = useState(() => editingProfile?.homeAddress ?? '');
  const [batchNumber, setBatchNumber] = useState(() =>
    editingProfile ? (editingProfile.batchNumber ? String(editingProfile.batchNumber) : '') : '149'
  );
  const [loveCircleId, setLoveCircleId] = useState(
    () => editingProfile?.loveCircleId ?? ''
  );
  const [sponsoringCouple, setSponsoringCouple] = useState(
    () => editingProfile?.sponsoringCouple ?? ''
  );
  const [memberStatus, setMemberStatus] = useState<MemberStatus>(
    () =>
      editingProfile?.memberStatus ??
      (activeRole === 'pillar_weekend' ? 'candidate' : 'encountered')
  );
  const [dietaryRestrictions, setDietaryRestrictions] = useState(() =>
    editingProfile ? editingProfile.dietaryRestrictions ?? '' : 'None'
  );
  const [medicalMobilityNotes, setMedicalMobilityNotes] = useState(() =>
    editingProfile ? editingProfile.medicalMobilityNotes ?? '' : 'None'
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const isCouple = entityType === 'couple';
    const displayName = isCouple
      ? `${formatCoupleName(
          husbandNickname || husbandFirstName || 'Husband',
          wifeNickname || wifeFirstName || 'Wife'
        )}${husbandLastName.trim() ? ` ${husbandLastName.trim()}` : ''}`
      : `${religiousTitle.trim()} ${clergyFullName.trim()}${
          religiousOrder && !religiousOrder.toLowerCase().includes('diocesan')
            ? `, ${religiousOrder.split(' ')[0]}`
            : ''
        }`.trim();

    onSave(
      {
        entityType,
        displayName,
        husbandFirstName: isCouple ? husbandFirstName.trim() : undefined,
        husbandLastName: isCouple ? husbandLastName.trim() : undefined,
        husbandNickname: isCouple ? (husbandNickname.trim() || husbandFirstName.trim()) : undefined,
        husbandPhone: isCouple ? husbandPhone.trim() : undefined,
        husbandEmail: isCouple ? husbandEmail.trim() : undefined,
        wifeFirstName: isCouple ? wifeFirstName.trim() : undefined,
        wifeLastName: isCouple ? (wifeLastName.trim() || husbandLastName.trim()) : undefined,
        wifeNickname: isCouple ? (wifeNickname.trim() || wifeFirstName.trim()) : undefined,
        wifePhone: isCouple ? wifePhone.trim() : undefined,
        wifeEmail: isCouple ? wifeEmail.trim() : undefined,
        churchWeddingDate: isCouple ? churchWeddingDate || undefined : undefined,
        religiousTitle: !isCouple ? religiousTitle.trim() : undefined,
        religiousVocation: !isCouple ? religiousVocation : undefined,
        religiousOrder: !isCouple ? religiousOrder.trim() : undefined,
        clergyFullName: !isCouple ? clergyFullName.trim() : undefined,
        clergyPhone: !isCouple ? clergyPhone.trim() : undefined,
        clergyEmail: !isCouple ? clergyEmail.trim() : undefined,
        ordinationOrProfessionDate: !isCouple ? ordinationDate || undefined : undefined,
        currentAssignment: !isCouple ? currentAssignment.trim() : undefined,
        homeParish: homeParish.trim() || 'Diocese of Parañaque',
        vicariate: vicariate.trim() || undefined,
        homeAddress: homeAddress.trim() || undefined,
        batchNumber: batchNumber ? Number(batchNumber) : undefined,
        loveCircleId: loveCircleId || undefined,
        sponsoringCouple: sponsoringCouple.trim() || undefined,
        memberStatus,
        dietaryRestrictions: dietaryRestrictions.trim() || 'None',
        medicalMobilityNotes: medicalMobilityNotes.trim() || 'None',
        isClaimed: editingProfile?.isClaimed ?? false,
        claimedByUserId: editingProfile?.claimedByUserId,
        claimedAt: editingProfile?.claimedAt,
        claimToken: editingProfile?.claimToken,
        claimTokenExpiresAt: editingProfile?.claimTokenExpiresAt,
        consentGiven: editingProfile?.consentGiven ?? true,
        directoryOptIn: editingProfile?.directoryOptIn ?? true,
        mediaOptIn: editingProfile?.mediaOptIn ?? true,
        createdByRole: editingProfile?.createdByRole ?? activeRole,
      },
      editingProfile?.id
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-end bg-slate-900/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="flex h-svh w-full max-w-2xl flex-col bg-white shadow-2xl safe-pb"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={`flex items-start justify-between gap-3 border-b border-gray-100 px-6 py-4 ${
            entityType === 'couple'
              ? 'border-t-[4px] border-t-[#CB333B]'
              : 'border-t-[4px] border-t-[#F0B323]'
          }`}
        >
          <div className="min-w-0">
            <h2 className="font-heading text-lg font-semibold text-[#53565A]">
              {editingProfile ? 'Edit Community Entry' : 'Register New Community Entry'}
            </h2>
            <p className="text-xs text-[#53565A]/75">
              Each married couple is stored as 1 unified conjugal entry; each priest or religious as 1 individual entry.
            </p>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose} aria-label="Close" className="h-9 w-9 shrink-0 p-0">
            <X className="h-4 w-4" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto space-y-5 px-6 py-5">
          {/* Entity Type Selector */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setEntityType('couple')}
              className={`cursor-pointer rounded-xl border px-4 py-2.5 text-xs font-semibold transition-colors ${
                entityType === 'couple'
                  ? 'border-[#CB333B] bg-[#CB333B]/10 text-[#CB333B]'
                  : 'border-gray-200 bg-[#FAFAF8] text-[#53565A]'
              }`}
            >
              Conjugal Entry (1 Couple)
            </button>
            <button
              type="button"
              onClick={() => setEntityType('clergy_religious')}
              className={`cursor-pointer rounded-xl border px-4 py-2.5 text-xs font-semibold transition-colors ${
                entityType === 'clergy_religious'
                  ? 'border-[#F0B323] bg-[#F0B323]/20 text-[#7A5800]'
                  : 'border-gray-200 bg-[#FAFAF8] text-[#53565A]'
              }`}
            >
              Clergy / Religious (1 Individual)
            </button>
          </div>

          {entityType === 'couple' ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* Husband */}
                <div className="space-y-2.5 rounded-xl border border-gray-100 bg-[#FAFAF8] p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#CB333B]">
                    Husband Details
                  </p>
                  <Input
                    required
                    placeholder="First Name *"
                    value={husbandFirstName}
                    onChange={(e) => setHusbandFirstName(e.target.value)}
                  />
                  <Input
                    required
                    placeholder="Last Name *"
                    value={husbandLastName}
                    onChange={(e) => setHusbandLastName(e.target.value)}
                  />
                  <Input
                    placeholder="Nickname (e.g., Jonathan)"
                    value={husbandNickname}
                    onChange={(e) => setHusbandNickname(e.target.value)}
                  />
                  <PhoneInputWithCountryCode
                    ariaLabel="Husband mobile number"
                    placeholder="Mobile number"
                    value={husbandPhone}
                    onChange={setHusbandPhone}
                  />
                  <Input
                    type="email"
                    placeholder="Email"
                    value={husbandEmail}
                    onChange={(e) => setHusbandEmail(e.target.value)}
                  />
                </div>

                {/* Wife */}
                <div className="space-y-2.5 rounded-xl border border-gray-100 bg-[#FAFAF8] p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#9A7000]">
                    Wife Details
                  </p>
                  <Input
                    required
                    placeholder="First Name *"
                    value={wifeFirstName}
                    onChange={(e) => setWifeFirstName(e.target.value)}
                  />
                  <Input
                    placeholder="Last Name"
                    value={wifeLastName}
                    onChange={(e) => setWifeLastName(e.target.value)}
                  />
                  <Input
                    placeholder="Nickname (e.g., Eden)"
                    value={wifeNickname}
                    onChange={(e) => setWifeNickname(e.target.value)}
                  />
                  <PhoneInputWithCountryCode
                    ariaLabel="Wife mobile number"
                    placeholder="Mobile number"
                    value={wifePhone}
                    onChange={setWifePhone}
                  />
                  <Input
                    type="email"
                    placeholder="Email"
                    value={wifeEmail}
                    onChange={(e) => setWifeEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#53565A]">Wedding Anniversary</label>
                  <Input
                    type="date"
                    value={churchWeddingDate}
                    onChange={(e) => setChurchWeddingDate(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#53565A]">Sponsoring Couple</label>
                  <Input
                    placeholder="e.g., Noy❤️Rona Tobias"
                    value={sponsoringCouple}
                    onChange={(e) => setSponsoringCouple(e.target.value)}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 rounded-xl border border-gray-100 bg-[#FAFAF8] p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#9A7000]">
                Clergy / Religious Details
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <Input
                  required
                  placeholder="Title (Rev. Fr., Msgr., Sr.)"
                  value={religiousTitle}
                  onChange={(e) => setReligiousTitle(e.target.value)}
                />
                <div className="sm:col-span-2">
                  <Input
                    required
                    placeholder="Full Name *"
                    value={clergyFullName}
                    onChange={(e) => setClergyFullName(e.target.value)}
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Select
                  value={religiousVocation}
                  onChange={(e) => setReligiousVocation(e.target.value as ReligiousVocation)}
                >
                  {(Object.keys(RELIGIOUS_VOCATION_LABELS) as ReligiousVocation[]).map((v) => (
                    <option key={v} value={v}>
                      {RELIGIOUS_VOCATION_LABELS[v]}
                    </option>
                  ))}
                </Select>
                <Input
                  placeholder="Order / Congregation (e.g., OSB, SDB, Diocesan)"
                  value={religiousOrder}
                  onChange={(e) => setReligiousOrder(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <PhoneInputWithCountryCode
                  ariaLabel="Clergy mobile number"
                  placeholder="Mobile number"
                  value={clergyPhone}
                  onChange={setClergyPhone}
                />
                <Input
                  type="email"
                  placeholder="Email"
                  value={clergyEmail}
                  onChange={(e) => setClergyEmail(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#53565A]">Ordination / Profession Date</label>
                  <Input
                    type="date"
                    value={ordinationDate}
                    onChange={(e) => setOrdinationDate(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#53565A]">Current Assignment</label>
                  <Input
                    placeholder="Parish, Convent, or Seminary"
                    value={currentAssignment}
                    onChange={(e) => setCurrentAssignment(e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Shared Parish, Batch & Care Details */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#53565A]">Home Parish *</label>
              <Input
                required
                placeholder="e.g., St. Andrew's Cathedral, Parañaque"
                value={homeParish}
                onChange={(e) => setHomeParish(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#53565A]">Vicariate</label>
              <Input
                placeholder="e.g., Vicariate of Sta. Rita de Cascia"
                value={vicariate}
                onChange={(e) => setVicariate(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#53565A]">Batch #</label>
              <Input
                type="number"
                placeholder="149"
                value={batchNumber}
                onChange={(e) => setBatchNumber(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#53565A]">Member Status</label>
              <Select
                value={memberStatus}
                onChange={(e) => setMemberStatus(e.target.value as MemberStatus)}
              >
                {(Object.keys(MEMBER_STATUS_LABELS) as MemberStatus[]).map((ms) => (
                  <option key={ms} value={ms}>
                    {MEMBER_STATUS_LABELS[ms]}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#53565A]">Love Circle</label>
              <Select
                value={loveCircleId}
                onChange={(e) => setLoveCircleId(e.target.value)}
              >
                <option value="">Unassigned</option>
                {loveCircles.map((lc) => (
                  <option key={lc.id} value={lc.id}>
                    {lc.name}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              placeholder="Dietary Restrictions"
              value={dietaryRestrictions}
              onChange={(e) => setDietaryRestrictions(e.target.value)}
            />
            <Input
              placeholder="Medical / Mobility Notes"
              value={medicalMobilityNotes}
              onChange={(e) => setMedicalMobilityNotes(e.target.value)}
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-gray-100 pt-4">
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              {editingProfile ? 'Save Profile Changes' : 'Save Entry'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
