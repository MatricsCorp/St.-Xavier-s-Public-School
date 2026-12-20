import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Download, Pencil, Save, ShieldCheck, X } from 'lucide-react';
import {
  buildClassWiseMissingApaarReport,
  CBSE_BOARD_CLASSES,
  generateCbseLocRegistrationCsv,
  isValidApaarId,
  type CbseBoardClass,
} from '../core/apaarLocEngine';
import type { Student } from '../types/school';
import type { SchoolStore } from '../state/useSchoolStore';

interface ApaarCompliancePanelProps {
  store: SchoolStore;
  students: Student[];
}

export const ApaarCompliancePanel: React.FC<ApaarCompliancePanelProps> = ({ store, students }) => {
  const hi = store.language === 'hi';
  const [selectedClass, setSelectedClass] = useState<'all' | CbseBoardClass>('all');
  const [showMissingOnly, setShowMissingOnly] = useState(true);
  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);
  const [draftApaar, setDraftApaar] = useState('');
  const [draftPen, setDraftPen] = useState('');

  const report = useMemo(() => buildClassWiseMissingApaarReport(students), [students]);

  const canEditIds = store.can('manage_admissions') || store.activeRole === 'super_admin' || store.activeRole === 'principal';

  const visibleStudents = useMemo(() => {
    const activeStatuses = new Set<Student['status']>(['admitted', 'active', 'promoted']);
    const allowed = new Set<string>(selectedClass === 'all' ? CBSE_BOARD_CLASSES : [selectedClass]);
    return students
      .filter((s) => activeStatuses.has(s.status) && allowed.has(s.className))
      .filter((s) => (!showMissingOnly ? true : !isValidApaarId(s.apaarId)))
      .sort((a, b) => {
        const cCmp =
          CBSE_BOARD_CLASSES.indexOf(a.className as CbseBoardClass) -
          CBSE_BOARD_CLASSES.indexOf(b.className as CbseBoardClass);
        if (cCmp !== 0) return cCmp;
        return a.section.localeCompare(b.section) || a.rollNumber - b.rollNumber;
      });
  }, [students, selectedClass, showMissingOnly]);

  const handleExportCsv = (missingOnly: boolean) => {
    const { csv, rowCount, missingApaarCount } = generateCbseLocRegistrationCsv(students, {
      session: store.state.config.activeSession,
      cbseAffiliationNo: store.state.config.cbseAffiliationNo,
      schoolCode: store.state.config.schoolCode,
      filterClasses: selectedClass === 'all' ? undefined : [selectedClass],
      includeOnlyMissingApaar: missingOnly,
    });
    if (rowCount === 0) {
      store.notify('info', hi ? 'निर्यात के लिए कोई छात्र रिकॉर्ड नहीं मिला।' : 'No matching Class 9–12 student rows to export.');
      return;
    }
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const suffix = missingOnly ? 'missing-apaar' : 'loc-registration';
    link.download = `cbse-${store.state.config.schoolCode || '15245'}-${suffix}-${store.state.config.activeSession}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    store.notify(
      'success',
      `Exported ${rowCount} CBSE Registration/LOC rows (${missingApaarCount} missing valid 12-digit APAAR ID).`
    );
  };

  const startEdit = (s: Student) => {
    setEditingStudentId(s.studentId);
    setDraftApaar(s.apaarId || '');
    setDraftPen(s.penId || '');
  };

  const saveEdit = (studentId: string) => {
    const digits = draftApaar.replace(/[\s-]/g, '');
    if (digits.length > 0 && !/^\d{12}$/.test(digits)) {
      store.notify('error', hi ? 'APAAR ID ठीक 12 अंकों की होनी चाहिए।' : 'APAAR ID must be exactly 12 digits.');
      return;
    }
    store.updateStudentProfileDetails(studentId, {
      apaarId: digits,
      penId: draftPen.trim(),
    });
    setEditingStudentId(null);
  };

  return (
    <div className="space-y-5">
      <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <div className="text-sm text-amber-950">
            <p className="font-bold">
              {hi
                ? 'CBSE 2026-27 पंजीकरण एवं LOC हेतु APAAR ID अनिवार्य'
                : 'APAAR ID Mandatory for CBSE Registration & LOC (from 2026-27)'}
            </p>
            <p className="text-xs text-amber-900 mt-0.5">
              {hi
                ? 'नीचे कक्षा 9 से 12 के उन छात्रों की कक्षावार सूची देखें जिनकी 12-अंकीय APAAR ID दर्ज नहीं है और CBSE प्रारूप में CSV डाउनलोड करें।'
                : 'Track Class 9–12 students missing a valid 12-digit APAAR ID and export CBSE Registration (Class 9/11) and LOC (Class 10/12) CSV files.'}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleExportCsv(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-semibold transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            {hi ? 'केवल लंबित सूची CSV' : 'Export Missing CSV'}
          </button>
          <button
            type="button"
            onClick={() => handleExportCsv(false)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0F2744] hover:bg-[#173a64] text-white text-xs font-semibold transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            {hi ? 'CBSE LOC / पंजीकरण CSV' : 'Export CBSE LOC CSV'}
          </button>
        </div>
      </div>

      {/* Class-wise Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <button
          type="button"
          onClick={() => setSelectedClass('all')}
          className={`text-left rounded-2xl border p-4 transition cursor-pointer ${
            selectedClass === 'all' ? 'border-[#0F2744] bg-[#0F2744]/5 ring-1 ring-[#0F2744]' : 'border-slate-200 bg-white hover:bg-slate-50'
          }`}
        >
          <div className="text-xs font-semibold text-slate-500">{hi ? 'सभी कक्षा 9–12' : 'All Class 9–12'}</div>
          <div className="text-2xl font-bold text-[#0F2744] mt-1">{report.completionPercent}%</div>
          <div className="text-xs text-slate-600 mt-0.5">
            {report.totalMissing} {hi ? 'लंबित' : 'missing'} / {report.totalEligible} {hi ? 'कुल' : 'total'}
          </div>
        </button>

        {report.groups.map((g) => (
          <button
            key={g.className}
            type="button"
            onClick={() => setSelectedClass(g.className)}
            className={`text-left rounded-2xl border p-4 transition cursor-pointer ${
              selectedClass === g.className ? 'border-[#0C6B58] bg-teal-50/60 ring-1 ring-[#0C6B58]' : 'border-slate-200 bg-white hover:bg-slate-50'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-600">{g.className}</span>
              <span className="text-[10px] font-bold uppercase text-slate-500">
                {g.className === 'Class 10' || g.className === 'Class 12' ? 'LOC' : 'REG'}
              </span>
            </div>
            <div className={`text-2xl font-bold mt-1 ${g.missingApaarStudents.length > 0 ? 'text-amber-700' : 'text-emerald-700'}`}>
              {g.missingApaarStudents.length}
            </div>
            <div className="text-xs text-slate-600 mt-0.5">
              {hi ? 'APAAR लंबित' : 'missing'} · {g.withApaarCount}/{g.totalEligible} {hi ? 'पूर्ण' : 'ready'}
            </div>
          </button>
        ))}
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-2xl px-4 py-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
          <ShieldCheck className="w-4 h-4 text-[#0C6B58]" />
          <span>
            {selectedClass === 'all' ? 'Class 9–12' : selectedClass} ·{' '}
            {showMissingOnly ? (hi ? 'केवल बिना APAAR ID' : 'Missing APAAR ID only') : hi ? 'सभी छात्र' : 'All students'} (
            {visibleStudents.length})
          </span>
        </div>
        <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={showMissingOnly}
            onChange={(e) => setShowMissingOnly(e.target.checked)}
            className="rounded border-slate-300 text-[#0F2744] focus:ring-[#0F2744]"
          />
          {hi ? 'केवल बिना APAAR ID वाले दिखाएँ' : 'Show only missing APAAR ID'}
        </label>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 font-semibold">{hi ? 'कक्षा' : 'Class'}</th>
                <th className="px-4 py-3 font-semibold">{hi ? 'प्रकार' : 'Type'}</th>
                <th className="px-4 py-3 font-semibold">{hi ? 'छात्र' : 'Student'}</th>
                <th className="px-4 py-3 font-semibold">{hi ? 'पिता / अभिभावक' : 'Parent / Guardian'}</th>
                <th className="px-4 py-3 font-semibold">PEN (UDISE+)</th>
                <th className="px-4 py-3 font-semibold">APAAR ID (12-Digit)</th>
                <th className="px-4 py-3 font-semibold">{hi ? 'स्थिति' : 'Status'}</th>
                {canEditIds && <th className="px-4 py-3 font-semibold text-right">{hi ? 'अपडेट' : 'Action'}</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibleStudents.length === 0 ? (
                <tr>
                  <td colSpan={canEditIds ? 8 : 7} className="px-4 py-8 text-center text-slate-500">
                    <CheckCircle2 className="w-6 h-6 text-emerald-600 mx-auto mb-1.5" />
                    {hi
                      ? 'चयनित फ़िल्टर में कोई भी लंबित APAAR ID नहीं है।'
                      : 'No Class 9–12 students are missing an APAAR ID in this filter.'}
                  </td>
                </tr>
              ) : (
                visibleStudents.map((s) => {
                  const valid = isValidApaarId(s.apaarId);
                  const isEditing = editingStudentId === s.studentId;
                  const type = s.className === 'Class 10' || s.className === 'Class 12' ? 'LOC' : 'Registration';
                  return (
                    <tr key={s.studentId} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-semibold text-slate-900 whitespace-nowrap">
                        {s.className}-{s.section}
                      </td>
                      <td className="px-4 py-3 text-slate-600">{type}</td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900">{s.fullName}</div>
                        <div className="text-[11px] text-slate-500 font-mono">{s.studentId} · Roll {s.rollNumber}</div>
                      </td>
                      <td className="px-4 py-3 text-slate-700">{s.fatherName || s.primaryGuardianName}</td>
                      <td className="px-4 py-3 font-mono text-slate-700">
                        {isEditing ? (
                          <input
                            type="text"
                            value={draftPen}
                            onChange={(e) => setDraftPen(e.target.value)}
                            placeholder="PEN"
                            className="w-32 px-2 py-1 border border-slate-300 rounded-lg text-xs"
                          />
                        ) : (
                          s.penId || <span className="text-slate-400">Missing</span>
                        )}
                      </td>
                      <td className="px-4 py-3 font-mono">
                        {isEditing ? (
                          <input
                            type="text"
                            value={draftApaar}
                            onChange={(e) => setDraftApaar(e.target.value)}
                            placeholder="12 digits"
                            maxLength={14}
                            className="w-36 px-2 py-1 border border-slate-300 rounded-lg text-xs"
                          />
                        ) : valid ? (
                          <span className="text-emerald-700 font-semibold">{s.apaarId}</span>
                        ) : (
                          <span className="text-amber-700 font-semibold">{s.apaarId || 'MISSING'}</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {valid ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Ready
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-amber-700 font-semibold">
                            <AlertTriangle className="w-3.5 h-3.5" /> Pending
                          </span>
                        )}
                      </td>
                      {canEditIds && (
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          {isEditing ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => saveEdit(s.studentId)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0C6B58] text-white font-semibold cursor-pointer"
                              >
                                <Save className="w-3 h-3" /> Save
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingStudentId(null)}
                                className="p-1 rounded-lg border border-slate-200 text-slate-600 cursor-pointer"
                                aria-label="Cancel"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => startEdit(s)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 font-semibold cursor-pointer"
                            >
                              <Pencil className="w-3 h-3" /> {hi ? 'संपादित करें' : 'Update'}
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
