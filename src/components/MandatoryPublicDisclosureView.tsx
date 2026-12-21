import React from 'react';
import {
  Award,
  Building2,
  CalendarDays,
  FileCheck2,
  GraduationCap,
  IndianRupee,
  Mail,
  MapPin,
  Phone,
  Printer,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { formatShortDate } from '../core/dateUtils';
import type { MandatoryPublicDisclosureData } from '../core/disclosureEngine';
import type { Language } from '../types/school';

interface MandatoryPublicDisclosureViewProps {
  data: MandatoryPublicDisclosureData;
  language: Language;
  mode?: 'overlay' | 'embedded';
  onClose?: () => void;
}

export const MandatoryPublicDisclosureView: React.FC<MandatoryPublicDisclosureViewProps> = ({
  data,
  language,
  mode = 'overlay',
  onClose,
}) => {
  const hi = language === 'hi';
  const generatedLabel = formatShortDate(data.generatedAt);

  const content = (
    <div className={mode === 'overlay' ? 'bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-6xl w-full mx-auto overflow-hidden' : 'space-y-6'}>
      {/* Header Banner */}
      <div className="bg-[#0F2744] text-white px-6 sm:px-8 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-amber-300">
            <FileCheck2 className="w-4 h-4" />
            <span>{hi ? 'CBSE अनिवार्य सार्वजनिक प्रकटीकरण' : 'CBSE Mandatory Public Disclosure'}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
            {hi ? data.schoolNameHi || data.schoolName : data.schoolName}
          </h2>
          <p className="text-xs sm:text-sm text-slate-200 flex flex-wrap gap-x-4 gap-y-1">
            <span>{hi ? 'संबद्धता क्रमांक:' : 'Affiliation No:'} <strong>{data.cbseAffiliationNo}</strong></span>
            <span>{hi ? 'विद्यालय कोड:' : 'School Code:'} <strong>{data.schoolCode}</strong></span>
            <span>{hi ? 'सत्र:' : 'Session:'} <strong>{data.activeSession}</strong></span>
            {generatedLabel && (
              <span className="text-emerald-300">
                {hi ? 'स्कूल OS से अद्यतन:' : 'Synced from School OS:'} {generatedLabel}
              </span>
            )}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            {hi ? 'प्रिंट करें' : 'Print'}
          </button>
          {mode === 'overlay' && onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Mandatory Public Disclosure"
              className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 text-white transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      <div className={mode === 'overlay' ? 'p-6 sm:p-8 space-y-8 max-h-[80vh] overflow-y-auto' : 'space-y-6'}>
        {/* Top Row: General Info + Prominent Grievance Officer */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 space-y-3">
            <div className="flex items-center gap-2 text-[#0F2744] font-bold text-sm uppercase tracking-wide">
              <Building2 className="w-4 h-4 text-[#0C6B58]" />
              <span>{hi ? 'A. सामान्य जानकारी' : 'A. General Information'}</span>
            </div>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-xs text-slate-500">{hi ? 'न्यास / सोसाइटी' : 'Society / Trust'}</dt>
                <dd className="font-semibold text-slate-900">{data.foundationName}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">{hi ? 'प्रधानाचार्य' : 'Principal'}</dt>
                <dd className="font-semibold text-slate-900">{data.principalName}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">{hi ? 'कार्यालय फ़ोन' : 'School Phone'}</dt>
                <dd className="font-semibold text-slate-900">{data.phone}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">{hi ? 'ईमेल' : 'Official Email'}</dt>
                <dd className="font-semibold text-slate-900 break-all">{data.email}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs text-slate-500">{hi ? 'पता' : 'Campus Address'}</dt>
                <dd className="font-medium text-slate-800">{hi ? data.locationHi || data.location : data.location}</dd>
              </div>
            </dl>
          </section>

          <section
            id="grievance-officer-disclosure"
            className="rounded-2xl border border-amber-300 bg-amber-50/70 p-5 space-y-3"
          >
            <div className="flex items-center gap-2 text-[#0F2744] font-bold text-sm uppercase tracking-wide">
              <ShieldCheck className="w-4 h-4 text-amber-700" />
              <span>{hi ? 'शिकायत एवं DPDP निवारण अधिकारी' : 'Grievance & DPDP Redressal Officer'}</span>
            </div>
            <div className="space-y-1.5 text-sm text-slate-800">
              <p className="font-bold text-slate-900 text-base">{data.grievanceOfficer.name}</p>
              <p className="text-xs font-semibold text-amber-900">{data.grievanceOfficer.designation}</p>
              <p className="flex items-center gap-2 pt-1">
                <Mail className="w-4 h-4 text-amber-700 shrink-0" />
                <a href={`mailto:${data.grievanceOfficer.email}`} className="underline hover:text-[#0F2744] break-all">
                  {data.grievanceOfficer.email}
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-amber-700 shrink-0" />
                <a href={`tel:${data.grievanceOfficer.phone}`} className="hover:text-[#0F2744]">
                  {data.grievanceOfficer.phone}
                </a>
              </p>
              <p className="flex items-start gap-2 text-xs text-slate-700">
                <MapPin className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <span>{data.grievanceOfficer.officeAddress}</span>
              </p>
              <p className="text-xs text-slate-600 pt-1 border-t border-amber-200/80">
                {data.grievanceOfficer.responseTimeline}
              </p>
            </div>
          </section>
        </div>

        {/* Live Student Photo Consent Notice */}
        <div className="rounded-2xl border border-teal-200 bg-teal-50/70 px-5 py-4 text-sm text-teal-950 flex gap-3 items-start">
          <ShieldCheck className="w-5 h-5 text-[#0C6B58] shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-xs uppercase tracking-wider text-[#0C6B58] mb-1">
              {hi ? 'छात्र फ़ोटो एवं गोपनीयता सूचना' : 'Student Photograph & Parental Consent Notice'}
            </p>
            <p className="text-xs sm:text-sm leading-relaxed">
              {hi ? data.photoConsentNoticeHi : data.photoConsentNoticeEn}
            </p>
          </div>
        </div>

        {/* B. Live Enrolment & Teacher Summary from School OS */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="rounded-2xl border border-slate-200 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#0F2744] font-bold text-sm uppercase tracking-wide">
                <GraduationCap className="w-4 h-4 text-[#0C6B58]" />
                <span>{hi ? 'B. कक्षावार नामांकन (लाइव)' : 'B. Class-wise Enrolment (Live)'}</span>
              </div>
              <span className="text-xs font-bold text-[#0F2744] bg-slate-100 px-2.5 py-1 rounded-full">
                {hi ? 'कुल' : 'Total'}: {data.totalEnrolledStudents}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {data.enrolmentByClass.map((row) => (
                <div key={row.className} className="rounded-xl bg-slate-50 border border-slate-100 px-3 py-2 flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700">{row.className}</span>
                  <span className="font-bold text-[#0F2744] tabular-nums">{row.count}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#0F2744] font-bold text-sm uppercase tracking-wide">
                <Users className="w-4 h-4 text-[#0C6B58]" />
                <span>{hi ? 'C. शिक्षक विवरण (लाइव)' : 'C. Teaching Staff Summary (Live)'}</span>
              </div>
              <span className="text-xs font-bold text-[#0F2744] bg-slate-100 px-2.5 py-1 rounded-full">
                {data.teacherSummary.teachingStaffCount} {hi ? 'शिक्षक' : 'Teachers'}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
              <div className="rounded-xl bg-slate-50 border border-slate-100 p-2.5">
                <div className="text-lg font-bold text-[#0F2744]">{data.teacherSummary.pgtCount}</div>
                <div className="text-[11px] text-slate-500">PGT / Sr.</div>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-100 p-2.5">
                <div className="text-lg font-bold text-[#0F2744]">{data.teacherSummary.tgtCount}</div>
                <div className="text-[11px] text-slate-500">TGT</div>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-100 p-2.5">
                <div className="text-lg font-bold text-[#0F2744]">{data.teacherSummary.prtAndFoundationalCount}</div>
                <div className="text-[11px] text-slate-500">PRT / Found.</div>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-100 p-2.5">
                <div className="text-lg font-bold text-[#0F2744]">{data.teacherSummary.nonTeachingAndHealthCount}</div>
                <div className="text-[11px] text-slate-500">{hi ? 'अन्य / स्वास्थ्य' : 'Admin / Health'}</div>
              </div>
            </div>
            {data.teacherSummary.teachers.length > 0 && (
              <div className="max-h-40 overflow-y-auto border border-slate-100 rounded-xl divide-y divide-slate-100 text-xs">
                {data.teacherSummary.teachers.map((t, i) => (
                  <div key={`${t.name}-${i}`} className="px-3 py-2 flex justify-between gap-2">
                    <span className="font-semibold text-slate-800">{t.name}</span>
                    <span className="text-slate-500 text-right">{t.designation} · {t.qualification}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* D. 3-Year Board Results (Class 10 & Class 12) */}
        <section className="space-y-3">
          <div className="flex items-center gap-2 text-[#0F2744] font-bold text-sm uppercase tracking-wide">
            <Award className="w-4 h-4 text-[#0C6B58]" />
            <span>{hi ? 'D. बोर्ड परीक्षा परिणाम (पिछले 3 वर्ष)' : 'D. CBSE Board Results (Last 3 Years)'}</span>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[
              { title: hi ? 'कक्षा 10 परिणाम' : 'Class 10 Board Results', rows: data.boardResultsClass10 },
              { title: hi ? 'कक्षा 12 परिणाम' : 'Class 12 Board Results', rows: data.boardResultsClass12 },
            ].map((block) => (
              <div key={block.title} className="rounded-2xl border border-slate-200 overflow-hidden">
                <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 font-bold text-xs text-[#0F2744] uppercase tracking-wider">
                  {block.title}
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50/60 text-slate-500 border-b border-slate-100">
                      <tr>
                        <th className="px-3 py-2 font-semibold">{hi ? 'वर्ष' : 'Year'}</th>
                        <th className="px-3 py-2 font-semibold text-right">{hi ? 'पंजीकृत' : 'Reg.'}</th>
                        <th className="px-3 py-2 font-semibold text-right">{hi ? 'उपस्थित' : 'Appeared'}</th>
                        <th className="px-3 py-2 font-semibold text-right">{hi ? 'उत्तीर्ण' : 'Passed'}</th>
                        <th className="px-3 py-2 font-semibold text-right">{hi ? 'उत्तीर्ण %' : 'Pass %'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {block.rows.map((r) => (
                        <tr key={r.year}>
                          <td className="px-3 py-2 font-semibold text-slate-800">{r.year}</td>
                          <td className="px-3 py-2 text-right tabular-nums">{r.verified ? r.registered : '—'}</td>
                          <td className="px-3 py-2 text-right tabular-nums">{r.verified ? r.appeared : '—'}</td>
                          <td className="px-3 py-2 text-right tabular-nums">{r.verified ? r.passed : '—'}</td>
                          <td className="px-3 py-2 text-right font-bold text-[#0C6B58] tabular-nums">
                            {r.verified ? `${r.passPercent.toFixed(1)}%` : hi ? 'सत्यापन लंबित' : 'To confirm'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-slate-500">
            {hi
              ? 'नोट: जिन वर्षों में "सत्यापन लंबित" दिख रहा है, प्रधानाचार्य स्कूल OS → गोपनीयता एवं प्रकटीकरण पैनल से आधिकारिक CBSE अंक अपडेट कर सकते हैं।'
              : 'Note: Years marked "To confirm" should be updated by the Principal from official CBSE gazettes in School OS → Privacy & Compliance → Public Disclosure.'}
          </p>
        </section>

        {/* E. Fee Structure */}
        <section className="rounded-2xl border border-slate-200 overflow-hidden">
          <div className="bg-slate-50 px-5 py-3 border-b border-slate-200 flex items-center gap-2 text-[#0F2744] font-bold text-sm uppercase tracking-wide">
            <IndianRupee className="w-4 h-4 text-[#0C6B58]" />
            <span>{hi ? `E. शुल्क संरचना (सत्र ${data.activeSession})` : `E. Fee Structure (${data.activeSession})`}</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50/70 text-slate-500 border-b border-slate-100">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">{hi ? 'कक्षा' : 'Class'}</th>
                  <th className="px-4 py-2.5 font-semibold text-right">{hi ? 'प्रवेश शुल्क' : 'Admission Fee'}</th>
                  <th className="px-4 py-2.5 font-semibold text-right">{hi ? 'वार्षिक शिक्षण शुल्क' : 'Annual Tuition'}</th>
                  <th className="px-4 py-2.5 font-semibold text-right">{hi ? 'परीक्षा शुल्क' : 'Exam Fee'}</th>
                  <th className="px-4 py-2.5 font-semibold text-right">{hi ? 'परिवहन (वार्षिक)' : 'Transport (Annual)'}</th>
                  <th className="px-4 py-2.5 font-semibold">{hi ? 'किश्त योजना' : 'Installment Plan'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.feeSummary.length > 0 ? (
                  data.feeSummary.map((f) => (
                    <tr key={f.className}>
                      <td className="px-4 py-2.5 font-semibold text-slate-900">{f.className}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">₹{f.admissionFee.toLocaleString('en-IN')}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums font-semibold">₹{f.tuitionAnnual.toLocaleString('en-IN')}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">₹{f.examFee.toLocaleString('en-IN')}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">₹{f.transportAnnual.toLocaleString('en-IN')}</td>
                      <td className="px-4 py-2.5 text-slate-600">{f.installmentPlan}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-4 py-4 text-center text-slate-500">
                      {hi ? 'शुल्क संरचना कार्यालय द्वारा अद्यतन की जानी है।' : 'Fee schedule pending publication from School OS.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* F. Academic Calendar */}
        <section className="rounded-2xl border border-slate-200 overflow-hidden">
          <div className="bg-slate-50 px-5 py-3 border-b border-slate-200 flex items-center gap-2 text-[#0F2744] font-bold text-sm uppercase tracking-wide">
            <CalendarDays className="w-4 h-4 text-[#0C6B58]" />
            <span>{hi ? 'F. शैक्षणिक कैलेंडर एवं प्रमुख तिथियाँ' : 'F. Academic Calendar & Key Dates'}</span>
          </div>
          <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
            {data.academicCalendar.map((item, idx) => (
              <div key={`${item.date}-${idx}`} className="rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2.5 flex items-start gap-3">
                <span className="font-mono font-bold text-[#0F2744] shrink-0">{item.date}</span>
                <div className="min-w-0">
                  <p className="font-semibold text-slate-800 truncate">{hi ? item.titleHi || item.titleEn : item.titleEn}</p>
                  <p className="text-[10px] uppercase tracking-wider text-slate-500">
                    {item.kind === 'holiday' ? (hi ? 'अवकाश' : 'Holiday') : hi ? 'कार्यक्रम' : 'Event'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* G. SMC & PTA Committees */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[
            { title: hi ? 'G. विद्यालय प्रबंधन समिति (SMC)' : 'G. School Management Committee (SMC)', members: data.smcMembers },
            { title: hi ? 'H. अभिभावक-शिक्षक संघ (PTA)' : 'H. Parent-Teacher Association (PTA)', members: data.ptaMembers },
          ].map((committee) => (
            <section key={committee.title} className="rounded-2xl border border-slate-200 overflow-hidden">
              <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 font-bold text-xs text-[#0F2744] uppercase tracking-wider">
                {committee.title}
              </div>
              <div className="divide-y divide-slate-100 text-xs">
                {committee.members.map((m, i) => (
                  <div key={`${m.role}-${i}`} className="px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <div>
                      <p className="font-semibold text-slate-900">{m.name}</p>
                      <p className="text-slate-500">{m.affiliation}</p>
                    </div>
                    <span className="text-[11px] font-semibold text-[#0C6B58]">{m.role}</span>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );

  if (mode === 'embedded') {
    return content;
  }

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950/65 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto flex items-start justify-center">
      {content}
    </div>
  );
};
