import { useEffect, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  RotateCcw,
  Save,
  ShieldCheck,
  Users,
} from 'lucide-react';
import {
  confirmAllClaims,
  getEffectiveCampusFacts,
  getEffectiveLeaders,
  sanitizeCampusProfile,
  sanitizeGovernanceLeaders,
  summarizeFactCheckStatus,
  toggleClaimConfirmation,
} from '../core/factCheckEngine';
import type { SchoolStore } from '../state/useSchoolStore';
import type { CampusFactsProfile, FactCheckClaimRecord, GovernanceLeaderProfile } from '../types/school';

interface Props {
  store: SchoolStore;
}

export function ManagementFactCheckEditor({ store }: Props) {
  const { state, actorName, can, updateSchoolConfig } = store;
  const editable = can('manage_settings');

  const [campusDraft, setCampusDraft] = useState<CampusFactsProfile>(() =>
    getEffectiveCampusFacts(state.config)
  );
  const [leadersDraft, setLeadersDraft] = useState<GovernanceLeaderProfile[]>(() =>
    getEffectiveLeaders(state.config)
  );
  const [cbseAffiliationNo, setCbseAffiliationNo] = useState(state.config.cbseAffiliationNo || '3330048');
  const [schoolCode, setSchoolCode] = useState(state.config.schoolCode || '15245');
  const [email, setEmail] = useState(state.config.email || 'info@stxavierskorba.com');
  const [primaryPhone, setPrimaryPhone] = useState(state.config.phone || '+91 86020 00199');
  const [secondaryPhone, setSecondaryPhone] = useState(state.config.secondaryPhone || '+91 90390 69415');
  const [claimsDraft, setClaimsDraft] = useState<Record<string, FactCheckClaimRecord>>(
    () => state.config.factCheckClaims ?? {}
  );

  useEffect(() => {
    setCampusDraft(getEffectiveCampusFacts(state.config));
    setLeadersDraft(getEffectiveLeaders(state.config));
    setCbseAffiliationNo(state.config.cbseAffiliationNo || '3330048');
    setSchoolCode(state.config.schoolCode || '15245');
    setEmail(state.config.email || 'info@stxavierskorba.com');
    setPrimaryPhone(state.config.phone || '+91 86020 00199');
    setSecondaryPhone(state.config.secondaryPhone || '+91 90390 69415');
    setClaimsDraft(state.config.factCheckClaims ?? {});
  }, [state.config]);

  const summary = summarizeFactCheckStatus({ factCheckClaims: claimsDraft });

  const updateCampusField = <K extends keyof CampusFactsProfile>(key: K, value: CampusFactsProfile[K]) => {
    setCampusDraft((prev) => ({ ...prev, [key]: value }));
  };

  const updateLeaderField = (
    id: GovernanceLeaderProfile['id'],
    field: keyof Omit<GovernanceLeaderProfile, 'id'>,
    value: string
  ) => {
    setLeadersDraft((prev) =>
      prev.map((leader) => (leader.id === id ? { ...leader, [field]: value } : leader))
    );
  };

  const handleToggleClaim = (claimId: string, nextConfirmed: boolean) => {
    if (!editable) return;
    const nextClaims = toggleClaimConfirmation(claimsDraft, claimId, nextConfirmed, actorName);
    setClaimsDraft(nextClaims);
    updateSchoolConfig({ factCheckClaims: nextClaims });
  };

  const handleConfirmAll = () => {
    if (!editable) return;
    const nextClaims = confirmAllClaims(claimsDraft, actorName);
    setClaimsDraft(nextClaims);
    const cleanProfile = sanitizeCampusProfile(campusDraft);
    const cleanLeaders = sanitizeGovernanceLeaders(leadersDraft);
    const principalLeader = cleanLeaders.find((l) => l.id === 'principal');
    updateSchoolConfig({
      campusProfile: cleanProfile,
      governanceLeaders: cleanLeaders,
      factCheckClaims: nextClaims,
      cbseAffiliationNo: cbseAffiliationNo.trim() || '3330048',
      schoolCode: schoolCode.trim() || '15245',
      email: email.trim() || 'info@stxavierskorba.com',
      phone: primaryPhone.trim() || '+91 86020 00199',
      secondaryPhone: secondaryPhone.trim(),
      ...(principalLeader ? { principalName: principalLeader.name } : {}),
      unverifiedFields: [],
    });
  };

  const handleSavePublicFacts = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editable) return;
    const cleanProfile = sanitizeCampusProfile(campusDraft);
    const cleanLeaders = sanitizeGovernanceLeaders(leadersDraft);
    const principalLeader = cleanLeaders.find((l) => l.id === 'principal');
    updateSchoolConfig({
      campusProfile: cleanProfile,
      governanceLeaders: cleanLeaders,
      factCheckClaims: claimsDraft,
      cbseAffiliationNo: cbseAffiliationNo.trim() || '3330048',
      schoolCode: schoolCode.trim() || '15245',
      email: email.trim() || 'info@stxavierskorba.com',
      phone: primaryPhone.trim() || '+91 86020 00199',
      secondaryPhone: secondaryPhone.trim(),
      ...(principalLeader ? { principalName: principalLeader.name } : {}),
    });
  };

  return (
    <section
      aria-label="Management Fact-Check & Public Website Truth Editor"
      className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-6"
    >
      {/* Header & Progress Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="w-5 h-5 text-[#1557C0]" />
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              Management Fact-Check &amp; Website Truth Editor
            </h3>
            <span
              className={`px-2.5 py-0.5 text-xs font-semibold rounded-full ${
                summary.isFullyVerified
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-amber-100 text-amber-800'
              }`}
            >
              {summary.confirmedCount}/{summary.total} confirmed ({summary.percent}%)
            </span>
          </div>
          <p className="text-xs text-slate-600 max-w-3xl">
            Edit campus metrics, leadership titles, CBSE affiliation details, and contact numbers once here — changes update all 3 website themes (01 Campus Canvas, 02 Campus in Motion, 03 Silver Jubilee Night) live.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            disabled={!editable}
            onClick={handleConfirmAll}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg disabled:opacity-50"
          >
            <ShieldCheck className="w-4 h-4" />
            Confirm All {summary.total} Claims
          </button>
        </div>
      </div>

      {/* Progress meter */}
      <div className="space-y-1.5">
        <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${
              summary.isFullyVerified ? 'bg-emerald-600' : 'bg-[#1557C0]'
            }`}
            style={{ width: `${summary.percent}%` }}
          />
        </div>
        <p className="text-[11px] text-slate-500">
          {summary.isFullyVerified
            ? 'All public website claims are confirmed for management presentation.'
            : `${summary.pendingCount} claim(s) still awaiting management sign-off in the checklist below.`}
        </p>
      </div>

      <form onSubmit={handleSavePublicFacts} className="space-y-6">
        {/* 1. Infrastructure & CBSE Facts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
            <h4 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[#1557C0]" /> Campus Infrastructure &amp; Community Facts
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label htmlFor="fc-campus-area" className="block font-medium text-slate-700 mb-1">
                  Campus Area (sq.m.)
                </label>
                <input
                  id="fc-campus-area"
                  type="text"
                  disabled={!editable}
                  value={campusDraft.campusAreaSqm}
                  onChange={(e) => updateCampusField('campusAreaSqm', e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg font-mono-tabular"
                />
              </div>
              <div>
                <label htmlFor="fc-classrooms" className="block font-medium text-slate-700 mb-1">
                  Classrooms
                </label>
                <input
                  id="fc-classrooms"
                  type="text"
                  disabled={!editable}
                  value={campusDraft.classroomsCount}
                  onChange={(e) => updateCampusField('classroomsCount', e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg font-mono-tabular"
                />
              </div>
              <div>
                <label htmlFor="fc-labs" className="block font-medium text-slate-700 mb-1">
                  Laboratories
                </label>
                <input
                  id="fc-labs"
                  type="text"
                  disabled={!editable}
                  value={campusDraft.labsCount}
                  onChange={(e) => updateCampusField('labsCount', e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg font-mono-tabular"
                />
              </div>
              <div>
                <label htmlFor="fc-lab-area" className="block font-medium text-slate-700 mb-1">
                  Lab Wing (sq.m.)
                </label>
                <input
                  id="fc-lab-area"
                  type="text"
                  disabled={!editable}
                  value={campusDraft.labAreaSqm}
                  onChange={(e) => updateCampusField('labAreaSqm', e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg font-mono-tabular"
                />
              </div>
              <div>
                <label htmlFor="fc-lib-area" className="block font-medium text-slate-700 mb-1">
                  Library (sq.m.)
                </label>
                <input
                  id="fc-lib-area"
                  type="text"
                  disabled={!editable}
                  value={campusDraft.libraryAreaSqm}
                  onChange={(e) => updateCampusField('libraryAreaSqm', e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg font-mono-tabular"
                />
              </div>
              <div>
                <label htmlFor="fc-faculty" className="block font-medium text-slate-700 mb-1">
                  Faculty Count
                </label>
                <input
                  id="fc-faculty"
                  type="text"
                  disabled={!editable}
                  value={campusDraft.facultyCount}
                  onChange={(e) => updateCampusField('facultyCount', e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg font-mono-tabular"
                />
              </div>
              <div>
                <label htmlFor="fc-students-label" className="block font-medium text-slate-700 mb-1">
                  Student Strength
                </label>
                <input
                  id="fc-students-label"
                  type="text"
                  disabled={!editable}
                  value={campusDraft.studentStrengthLabel}
                  onChange={(e) => updateCampusField('studentStrengthLabel', e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg font-mono-tabular"
                />
              </div>
              <div>
                <label htmlFor="fc-founded" className="block font-medium text-slate-700 mb-1">
                  Founded Year
                </label>
                <input
                  id="fc-founded"
                  type="text"
                  disabled={!editable}
                  value={campusDraft.foundedYear}
                  onChange={(e) => updateCampusField('foundedYear', e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg font-mono-tabular"
                />
              </div>
              <div>
                <label htmlFor="fc-cbse-year" className="block font-medium text-slate-700 mb-1">
                  Trust Reg. Year
                </label>
                <input
                  id="fc-cbse-year"
                  type="text"
                  disabled={!editable}
                  value={campusDraft.cbseRecordYear}
                  onChange={(e) => updateCampusField('cbseRecordYear', e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg font-mono-tabular"
                />
              </div>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
            <h4 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#1557C0]" /> CBSE Codes, Validity &amp; Public Contacts
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label htmlFor="fc-aff-no" className="block font-medium text-slate-700 mb-1">
                  CBSE Affiliation No.
                </label>
                <input
                  id="fc-aff-no"
                  type="text"
                  disabled={!editable}
                  value={cbseAffiliationNo}
                  onChange={(e) => setCbseAffiliationNo(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg font-mono-tabular"
                />
              </div>
              <div>
                <label htmlFor="fc-school-code" className="block font-medium text-slate-700 mb-1">
                  CBSE School Code
                </label>
                <input
                  id="fc-school-code"
                  type="text"
                  disabled={!editable}
                  value={schoolCode}
                  onChange={(e) => setSchoolCode(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg font-mono-tabular"
                />
              </div>
              <div>
                <label htmlFor="fc-valid-en" className="block font-medium text-slate-700 mb-1">
                  Valid Until (English)
                </label>
                <input
                  id="fc-valid-en"
                  type="text"
                  disabled={!editable}
                  value={campusDraft.affiliationValidUntil}
                  onChange={(e) => updateCampusField('affiliationValidUntil', e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label htmlFor="fc-valid-hi" className="block font-medium text-slate-700 mb-1">
                  वैधता तिथि (हिन्दी)
                </label>
                <input
                  id="fc-valid-hi"
                  type="text"
                  disabled={!editable}
                  value={campusDraft.affiliationValidUntilHi}
                  onChange={(e) => updateCampusField('affiliationValidUntilHi', e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label htmlFor="fc-phone-1" className="block font-medium text-slate-700 mb-1">
                  Primary Office Phone
                </label>
                <input
                  id="fc-phone-1"
                  type="text"
                  disabled={!editable}
                  value={primaryPhone}
                  onChange={(e) => setPrimaryPhone(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg font-mono-tabular"
                />
              </div>
              <div>
                <label htmlFor="fc-phone-2" className="block font-medium text-slate-700 mb-1">
                  Secondary Office Phone
                </label>
                <input
                  id="fc-phone-2"
                  type="text"
                  disabled={!editable}
                  value={secondaryPhone}
                  onChange={(e) => setSecondaryPhone(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg font-mono-tabular"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="fc-email" className="block font-medium text-slate-700 mb-1">
                  Public Contact Email
                </label>
                <input
                  id="fc-email"
                  type="email"
                  disabled={!editable}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg"
                />
              </div>
            </div>

            <label className="flex items-start gap-2 pt-1 text-xs text-slate-700">
              <input
                type="checkbox"
                disabled={!editable}
                checked={campusDraft.showFeeDisclaimerNote}
                onChange={(e) => updateCampusField('showFeeDisclaimerNote', e.target.checked)}
                className="mt-0.5"
              />
              <span>
                Display provisional fee schedule disclaimer note on public websites until final fee table sign-off
              </span>
            </label>
          </div>
        </div>

        {/* 2. Governance & Founder Memorial */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-4">
          <h4 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
            <Users className="w-4 h-4 text-[#1557C0]" /> Governance Leadership &amp; Founder Memorial
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div>
              <label htmlFor="fc-memorial-en" className="block font-medium text-slate-700 mb-1">
                Founder Memorial Tribute (English)
              </label>
              <input
                id="fc-memorial-en"
                type="text"
                disabled={!editable}
                value={campusDraft.founderMemorialName}
                onChange={(e) => updateCampusField('founderMemorialName', e.target.value)}
                className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label htmlFor="fc-memorial-hi" className="block font-medium text-slate-700 mb-1">
                संस्थापक स्मृति नाम (हिन्दी)
              </label>
              <input
                id="fc-memorial-hi"
                type="text"
                disabled={!editable}
                value={campusDraft.founderMemorialNameHi}
                onChange={(e) => updateCampusField('founderMemorialNameHi', e.target.value)}
                className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            {leadersDraft.map((leader) => (
              <div key={leader.id} className="bg-white border border-slate-200 rounded-lg p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-800 capitalize">{leader.id}</span>
                  <span className="text-[11px] text-slate-500">{leader.roleHi}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] text-slate-500 mb-0.5">Name</label>
                    <input
                      type="text"
                      disabled={!editable}
                      value={leader.name}
                      onChange={(e) => updateLeaderField(leader.id, 'name', e.target.value)}
                      className="w-full px-2.5 py-1.5 border border-slate-200 rounded-md font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-500 mb-0.5">Designation (EN)</label>
                    <input
                      type="text"
                      disabled={!editable}
                      value={leader.roleEn}
                      onChange={(e) => updateLeaderField(leader.id, 'roleEn', e.target.value)}
                      className="w-full px-2.5 py-1.5 border border-slate-200 rounded-md"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="submit"
            disabled={!editable}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1557C0] hover:bg-[#10459E] rounded-lg disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            Save &amp; Sync Public Facts to All 3 Themes
          </button>
          <span className="text-xs text-slate-500">
            Changes sync immediately to themes 01, 02 &amp; 03 during this preview and save to Firestore for leadership.
          </span>
        </div>
      </form>

      {/* 3. Per-Claim Sign-off Checklist */}
      <div className="space-y-3 pt-2 border-t border-slate-200">
        <h4 className="text-sm font-semibold text-slate-900">Per-Claim Verification Sign-Off</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {summary.claims.map((claim) => (
            <div
              key={claim.id}
              className={`p-3.5 rounded-lg border flex items-start justify-between gap-3 ${
                claim.confirmed
                  ? 'bg-emerald-50/70 border-emerald-200'
                  : 'bg-amber-50/50 border-amber-200'
              }`}
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-xs font-semibold text-slate-900">{claim.titleEn}</p>
                  {claim.confirmed ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold bg-emerald-100 text-emerald-800 rounded">
                      <CheckCircle2 className="w-3 h-3" /> Confirmed
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold bg-amber-100 text-amber-800 rounded">
                      <Clock className="w-3 h-3" /> Pending Review
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-600">{claim.helperEn}</p>
                {claim.confirmed && claim.confirmedBy && (
                  <p className="text-[10px] text-emerald-800">
                    Verified by {claim.confirmedBy}
                  </p>
                )}
              </div>

              {editable && (
                <button
                  type="button"
                  onClick={() => handleToggleClaim(claim.id, !claim.confirmed)}
                  className={`shrink-0 px-2.5 py-1.5 text-[11px] font-semibold rounded-md border transition-colors ${
                    claim.confirmed
                      ? 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100 inline-flex items-center gap-1'
                      : 'bg-emerald-700 text-white border-emerald-700 hover:bg-emerald-800'
                  }`}
                >
                  {claim.confirmed ? (
                    <>
                      <RotateCcw className="w-3 h-3" /> Reset
                    </>
                  ) : (
                    'Confirm'
                  )}
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
