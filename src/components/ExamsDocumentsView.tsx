import { useMemo, useState } from 'react';
import { CheckCircle2, ClipboardCheck, Printer } from 'lucide-react';
import { calculateAttendancePercentage, getSubjectsForClass } from '../core/schoolEngine';
import type { SchoolStore } from '../state/useSchoolStore';
import type { PrintablePayload } from './PrintableDocumentModal';

interface Props {
  store: SchoolStore;
  onPrint: (doc: PrintablePayload) => void;
}

export function ExamsDocumentsView({ store, onPrint }: Props) {
  const { state, language, can, saveExamResult, approveAndPublishExamResult } = store;

  const [selectedStudentId, setSelectedStudentId] = useState(state.students[0]?.studentId ?? '');
  const [examName, setExamName] = useState(`Term Assessment — ${state.config.activeSession}`);
  const [subjectMarks, setSubjectMarks] = useState<Record<string, string>>({});
  const [remark, setRemark] = useState('');
  const [formError, setFormError] = useState('');

  const selectedStudent = state.students.find((s) => s.studentId === selectedStudentId);
  const subjectsForStudent = useMemo(
    () =>
      selectedStudent
        ? getSubjectsForClass(selectedStudent.className, state.config)
        : getSubjectsForClass('Class 1', state.config),
    [selectedStudent, state.config]
  );

  const realAttendance = useMemo(
    () => (selectedStudent ? calculateAttendancePercentage(state.attendance, selectedStudent.studentId) : null),
    [state.attendance, selectedStudent]
  );

  const handleEnterMarks = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId) return;

    const missing = subjectsForStudent.filter((sub) => (subjectMarks[sub] ?? '').trim() === '');
    if (missing.length > 0) {
      setFormError(
        language === 'hi'
          ? `कृपया सभी विषयों के अंक दर्ज करें: ${missing.join(', ')}`
          : `Please enter marks for all subjects: ${missing.join(', ')}`
      );
      return;
    }

    setFormError('');
    saveExamResult({
      studentId: selectedStudentId,
      examName: examName.trim() || `Term Assessment — ${state.config.activeSession}`,
      marks: subjectsForStudent.map((subject) => ({
        subject,
        maxMarks: 100,
        passingMarks: 33,
        obtainedMarks: Math.min(100, Math.max(0, Number(subjectMarks[subject]) || 0)),
      })),
      teacherRemark: remark.trim() || 'Good progress.',
    });
    setSubjectMarks({});
    setRemark('');
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Marks Entry Form */}
        <form onSubmit={handleEnterMarks} className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
            <ClipboardCheck className="w-4 h-4 text-[#1557C0]" />
            <h3 className="text-base font-semibold text-slate-900">
              {language === 'hi' ? 'विषयवार अंक दर्ज करें' : 'Enter Subject Marks'}
            </h3>
          </div>
          <p className="text-xs text-slate-500">
            {language === 'hi'
              ? 'प्रतिशत, ग्रेड और उपस्थिति (%) स्वतः गणना होते हैं। परिणाम प्रकाशन के लिए प्रधानाचार्य की स्वीकृति आवश्यक है।'
              : "Percentages, grades, and attendance % calculate automatically. Publication requires Principal approval."}
          </p>

          {formError && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{formError}</p>
          )}

          <div>
            <label htmlFor="exam-student" className="block text-xs font-medium text-slate-700 mb-1">
              {language === 'hi' ? 'छात्र चुनें' : 'Student'}
            </label>
            <select
              id="exam-student"
              value={selectedStudentId}
              onChange={(e) => {
                setSelectedStudentId(e.target.value);
                setSubjectMarks({});
                setFormError('');
              }}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
            >
              {state.students.length === 0 ? (
                <option value="">{language === 'hi' ? 'कोई छात्र नहीं' : 'No students available'}</option>
              ) : (
                state.students.map((s) => (
                  <option key={s.studentId} value={s.studentId}>
                    {s.fullName} ({s.className}-{s.section})
                  </option>
                ))
              )}
            </select>
          </div>

          {realAttendance && (
            <div className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs flex items-center justify-between">
              <span className="text-slate-600">
                {language === 'hi' ? 'स्वतः गणना की गई उपस्थिति:' : 'Calculated Attendance (Auto-filled):'}
              </span>
              <span className="font-mono-tabular font-bold text-[#0E2356]">
                {realAttendance.percentage}% ({realAttendance.presentDays}/{realAttendance.totalDays})
              </span>
            </div>
          )}

          <div>
            <label htmlFor="exam-name" className="block text-xs font-medium text-slate-700 mb-1">
              {language === 'hi' ? 'परीक्षा का नाम' : 'Examination Name'}
            </label>
            <input
              id="exam-name"
              type="text"
              value={examName}
              onChange={(e) => setExamName(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            {subjectsForStudent.map((sub) => (
              <div key={sub}>
                <label htmlFor={`mk-${sub}`} className="block text-xs font-medium text-slate-700 mb-1 truncate" title={sub}>
                  {sub} (/100) *
                </label>
                <input
                  id={`mk-${sub}`}
                  type="number"
                  min={0}
                  max={100}
                  placeholder="0–100"
                  value={subjectMarks[sub] ?? ''}
                  onChange={(e) => setSubjectMarks((prev) => ({ ...prev, [sub]: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg font-mono-tabular"
                  required
                />
              </div>
            ))}
          </div>

          <div>
            <label htmlFor="exam-remark" className="block text-xs font-medium text-slate-700 mb-1">
              {language === 'hi' ? 'शिक्षक की टिप्पणी' : 'Teacher Remark'}
            </label>
            <input
              id="exam-remark"
              type="text"
              value={remark}
              onChange={(e) => setRemark(e.target.value)}
              placeholder={language === 'hi' ? 'जैसे: नियमित अध्ययन और अच्छा प्रयास' : 'e.g. Good progress and attentive'}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>

          <button
            type="submit"
            disabled={!can('enter_marks') || !selectedStudentId}
            className="w-full py-2.5 text-sm font-semibold text-white bg-[#1557C0] rounded-lg hover:bg-[#10459E] disabled:opacity-50 transition-colors"
          >
            {language === 'hi' ? 'अंक स्वीकृति हेतु भेजें' : 'Submit Marks for Principal Approval'}
          </button>

          <div className="pt-3 border-t border-slate-200 text-xs text-slate-500">
            <p className="font-semibold text-slate-700 mb-1">
              {language === 'hi' ? 'सक्रिय ग्रेडिंग पैमाना' : 'Active School Grading Scale (Configurable)'}
            </p>
            <p>{state.config.gradingRules.map((g) => `${g.grade} ≥${g.minPercentage}%`).join(' · ')}</p>
          </div>
        </form>

        {/* Results Register & Principal Approval Queue */}
        <div className="lg:col-span-3 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h3 className="text-base font-semibold text-slate-900">
              {language === 'hi' ? 'परीक्षा परिणाम व द्विभाषी रिपोर्ट कार्ड' : 'Examination Results & Bilingual Report Cards'}
            </h3>
            <p className="text-xs text-slate-500">
              {language === 'hi'
                ? 'प्रधानाचार्य की स्वीकृति के बाद ही अभिभावक परिणाम देख सकते हैं।'
                : 'Guardians can only view results once Principal approves & publishes them.'}
            </p>
          </div>

          <div className="divide-y divide-slate-100">
            {state.examResults.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                {language === 'hi' ? 'अभी कोई परीक्षा परिणाम दर्ज नहीं है।' : 'No examination marks recorded yet.'}
              </div>
            ) : (
              state.examResults.map((res) => {
                const student = state.students.find((s) => s.studentId === res.studentId);
                return (
                  <div key={res.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-slate-900">
                        {student?.fullName ?? res.studentId} · {res.className}-{res.section}
                      </p>
                      <p className="text-xs text-slate-600">
                        {res.examName} · Total <span className="font-mono-tabular font-semibold">{res.totalObtained}/{res.totalMax}</span> ({res.percentage}%) · Grade <strong>{res.grade}</strong> · Att: {res.attendancePercent}%
                      </p>
                      <p className="text-xs text-slate-500">
                        Status: <strong className={res.status === 'published' ? 'text-emerald-700' : 'text-amber-700'}>{res.status.toUpperCase()}</strong>
                        {res.approvedBy ? ` · Approved by ${res.approvedBy}` : ' · Pending Principal Approval'}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {res.status !== 'published' && can('approve_results') && (
                        <button
                          type="button"
                          onClick={() => approveAndPublishExamResult(res.id)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Approve &amp; Publish
                        </button>
                      )}
                      {student && (
                        <button
                          type="button"
                          onClick={() => onPrint({ type: 'report_card', result: res, student })}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg"
                        >
                          <Printer className="w-3.5 h-3.5" /> Bilingual Report Card
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
