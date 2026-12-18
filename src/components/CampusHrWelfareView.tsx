import { useState } from 'react';
import { BookMarked, Bus, Edit3, HeartHandshake, Package, Plus, Printer, ShieldCheck, UserPlus, Users } from 'lucide-react';
import { useTodayIST } from '../core/dateUtils';
import { formatINR } from '../core/schoolEngine';
import type { SchoolStore } from '../state/useSchoolStore';
import type { FoundationRecord, InventoryItem, UserRole } from '../types/school';
import type { PrintablePayload } from './PrintableDocumentModal';

interface Props {
  store: SchoolStore;
  onPrint: (doc: PrintablePayload) => void;
  activeTab?: string;
  onTabChange?: (tab: string) => void;
}

export function CampusHrWelfareView({ store, onPrint, activeTab, onTabChange }: Props) {
  const {
    state,
    language,
    can,
    addStaffMember,
    updateStaffAttendanceOrPayroll,
    addVisitorEntry,
    addInventoryItem,
    addLibraryBook,
    issueLibraryBook,
    returnLibraryBook,
    addTransportRoute,
    assignStudentTransportRoute,
    addFoundationRecord,
  } = store;
  const todayIST = useTodayIST();
  const [localTab, setLocalTab] = useState<'hr' | 'welfare' | 'campus'>('hr');
  const tab: 'hr' | 'welfare' | 'campus' =
    activeTab === 'hr' || activeTab === 'welfare' || activeTab === 'campus' ? activeTab : localTab;
  const setTab = (next: 'hr' | 'welfare' | 'campus') => {
    setLocalTab(next);
    onTabChange?.(next);
  };

  // Staff HR form & inline salary editor (C5)
  const [showAddStaff, setShowAddStaff] = useState(false);
  const [stName, setStName] = useState('');
  const [stRole, setStRole] = useState<UserRole>('teacher');
  const [stDesig, setStDesig] = useState('Assistant Teacher');
  const [stDept, setStDept] = useState('Academics');
  const [stQual, setStQual] = useState('B.Ed, B.A.');
  const [stPhone, setStPhone] = useState('');
  const [stBasic, setStBasic] = useState('14000');
  const [stAllow, setStAllow] = useState('2000');
  const [stDeduct, setStDeduct] = useState('0');
  const [stClasses, setStClasses] = useState('Class 3, Class 4');
  const [editingSalaryId, setEditingSalaryId] = useState<string | null>(null);
  const [editBasic, setEditBasic] = useState('');
  const [editAllow, setEditAllow] = useState('');
  const [editDeduct, setEditDeduct] = useState('');

  // Visitor form
  const [visName, setVisName] = useState('');
  const [visPhone, setVisPhone] = useState('');
  const [visPurpose, setVisPurpose] = useState('');
  const [visPerson, setVisPerson] = useState('Principal / Office');

  // Inventory form
  const [invName, setInvName] = useState('');
  const [invCategory, setInvCategory] = useState<InventoryItem['category']>('stationery');
  const [invQty, setInvQty] = useState('10');
  const [invSupplier, setInvSupplier] = useState('');

  // Library CRUD & Issue/Return state (C6)
  const [libTitle, setLibTitle] = useState('');
  const [libAuthor, setLibAuthor] = useState('');
  const [libIsbn, setLibIsbn] = useState('');
  const [libCategory, setLibCategory] = useState('Textbook / Reference');
  const [libCopies, setLibCopies] = useState('5');
  const [issueBookStudent, setIssueBookStudent] = useState<Record<string, string>>({});

  // Transport CRUD & Student Assignment state (C7)
  const [rtName, setRtName] = useState('');
  const [rtVehicle, setRtVehicle] = useState('');
  const [rtDriver, setRtDriver] = useState('');
  const [rtPhone, setRtPhone] = useState('');
  const [rtStops, setRtStops] = useState('');
  const [rtFee, setRtFee] = useState('500');
  const [rtInsurance, setRtInsurance] = useState('');
  const [assignStudentId, setAssignStudentId] = useState(state.students[0]?.studentId ?? '');
  const [assignRouteId, setAssignRouteId] = useState(state.transportRoutes[0]?.id ?? '');
  const [assignStop, setAssignStop] = useState('');

  // Foundation record form (Strict separation from School Tuition Accounts)
  const [fndType, setFndType] = useState<FoundationRecord['recordType']>('scholarship');
  const [fndTitle, setFndTitle] = useState('');
  const [fndBeneficiary, setFndBeneficiary] = useState('');
  const [fndAmount, setFndAmount] = useState('');

  const foundationIn = state.foundationRecords.filter((r) => r.recordType === 'donation').reduce((s, r) => s + r.amount, 0);
  const foundationOut = state.foundationRecords.filter((r) => r.recordType !== 'donation').reduce((s, r) => s + r.amount, 0);

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stName.trim() || !stPhone.trim()) return;
    addStaffMember({
      fullName: stName.trim(),
      role: stRole,
      designation: stDesig.trim() || 'Teacher',
      department: stDept.trim() || 'Academics',
      qualification: stQual.trim() || 'Graduate',
      phone: stPhone.trim(),
      joiningDate: todayIST,
      status: 'active',
      monthlyBasicSalary: Math.max(0, Math.round(Number(stBasic) || 0)),
      monthlyAllowances: Math.max(0, Math.round(Number(stAllow) || 0)),
      monthlyDeductions: Math.max(0, Math.round(Number(stDeduct) || 0)),
      assignedClasses: stClasses
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean),
    });
    setStName('');
    setStPhone('');
    setShowAddStaff(false);
  };

  const handleLogVisitor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!visName.trim() || !visPurpose.trim()) return;
    addVisitorEntry({ visitorName: visName.trim(), phone: visPhone.trim() || 'N/A', purpose: visPurpose.trim(), personVisited: visPerson });
    setVisName('');
    setVisPhone('');
    setVisPurpose('');
  };

  const handleAddInventory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!invName.trim()) return;
    addInventoryItem({
      name: invName.trim(),
      category: invCategory,
      quantity: Number(invQty) || 1,
      reorderLevel: 5,
      unit: 'units',
      supplier: invSupplier.trim() || 'Local Vendor',
      department: 'General Store',
    });
    setInvName('');
    setInvSupplier('');
  };

  const handleAddBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!libTitle.trim()) return;
    const copies = Math.max(1, Math.round(Number(libCopies) || 1));
    const formattedTitle = libAuthor.trim()
      ? `${libTitle.trim()} (${libAuthor.trim()})`
      : libTitle.trim();
    addLibraryBook({
      title: formattedTitle,
      isbn: libIsbn.trim() || `ISBN-${Date.now().toString().slice(-6)}`,
      category: libCategory.trim() || 'General',
      totalCopies: copies,
      availableCopies: copies,
    });
    setLibTitle('');
    setLibAuthor('');
    setLibIsbn('');
  };

  const handleAddRoute = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rtName.trim() || !rtVehicle.trim() || !rtDriver.trim()) return;
    addTransportRoute({
      routeName: rtName.trim(),
      vehicleNo: rtVehicle.trim(),
      driverName: rtDriver.trim(),
      driverPhone: rtPhone.trim() || 'N/A',
      stops: rtStops
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      monthlyFee: Math.max(0, Math.round(Number(rtFee) || 0)),
      insuranceExpiry: rtInsurance.trim() || todayIST,
      fitnessExpiry: rtInsurance.trim() || todayIST,
    });
    setRtName('');
    setRtVehicle('');
    setRtDriver('');
    setRtPhone('');
    setRtStops('');
  };

  const handleAddFoundation = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(fndAmount);
    if (!fndTitle.trim() || !Number.isFinite(numeric) || numeric < 0) return;
    addFoundationRecord({
      date: todayIST,
      recordType: fndType,
      title: fndTitle.trim(),
      beneficiarySummary: fndBeneficiary.trim() || 'Verified welfare beneficiary',
      amount: Math.round(numeric),
    });
    setFndTitle('');
    setFndBeneficiary('');
    setFndAmount('');
  };

  return (
    <div className="space-y-6">
      <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
        <button
          type="button"
          onClick={() => setTab('hr')}
          className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
            tab === 'hr' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Staff HR &amp; Payroll ({state.staff.length})
        </button>
        {state.config.enableFoundationModule && (
          <button
            type="button"
            onClick={() => setTab('welfare')}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
              tab === 'welfare' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {state.config.foundationName}
          </button>
        )}
        <button
          type="button"
          onClick={() => setTab('campus')}
          className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
            tab === 'campus' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Visitors, Inventory, Library &amp; Transport
        </button>
      </div>

      {tab === 'hr' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#1557C0]" />
                  {language === 'hi' ? 'स्टाफ़ निर्देशिका, उपस्थिति व वेतन' : 'Staff Directory, Attendance & Payroll'}
                </h3>
                <p className="text-xs text-slate-500">Salary approval and payout remain human-authorized operations.</p>
              </div>
              {can('manage_staff_hr') && (
                <button
                  type="button"
                  onClick={() => setShowAddStaff((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#1557C0] hover:bg-[#10459E] rounded-lg"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  {showAddStaff ? 'Cancel' : language === 'hi' ? 'नया स्टाफ़ जोड़ें' : 'Add Staff Member'}
                </button>
              )}
            </div>

            {showAddStaff && (
              <form onSubmit={handleAddStaff} className="p-5 bg-slate-50 border-b border-slate-200 grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                <input type="text" placeholder="Full Name *" value={stName} onChange={(e) => setStName(e.target.value)} className="px-3 py-2 border border-slate-200 rounded-lg bg-white" required />
                <select value={stRole} onChange={(e) => setStRole(e.target.value as UserRole)} aria-label="Staff role" className="px-3 py-2 border border-slate-200 rounded-lg bg-white">
                  <option value="teacher">Teacher</option>
                  <option value="class_teacher">Class Teacher</option>
                  <option value="office_staff">Office Staff</option>
                  <option value="accountant">Accountant</option>
                  <option value="librarian">Librarian</option>
                  <option value="transport_manager">Transport Manager</option>
                  <option value="principal">Principal</option>
                </select>
                <input type="text" placeholder="Designation" value={stDesig} onChange={(e) => setStDesig(e.target.value)} className="px-3 py-2 border border-slate-200 rounded-lg bg-white" />
                <input type="tel" placeholder="Mobile *" value={stPhone} onChange={(e) => setStPhone(e.target.value)} className="px-3 py-2 border border-slate-200 rounded-lg bg-white font-mono-tabular" required />
                <input type="text" placeholder="Qualification" value={stQual} onChange={(e) => setStQual(e.target.value)} className="px-3 py-2 border border-slate-200 rounded-lg bg-white" />
                <input type="text" placeholder="Classes (comma sep)" value={stClasses} onChange={(e) => setStClasses(e.target.value)} className="px-3 py-2 border border-slate-200 rounded-lg bg-white" />
                <input type="number" min={0} placeholder="Basic Salary (₹)" value={stBasic} onChange={(e) => setStBasic(e.target.value)} className="px-3 py-2 border border-slate-200 rounded-lg bg-white font-mono-tabular" />
                <div className="flex gap-2">
                  <input type="number" min={0} placeholder="Allowances" value={stAllow} onChange={(e) => setStAllow(e.target.value)} className="w-1/2 px-2 py-2 border border-slate-200 rounded-lg bg-white font-mono-tabular" />
                  <input type="number" min={0} placeholder="Deductions" value={stDeduct} onChange={(e) => setStDeduct(e.target.value)} className="w-1/2 px-2 py-2 border border-slate-200 rounded-lg bg-white font-mono-tabular" />
                </div>
                <div className="sm:col-span-4 flex justify-end gap-2">
                  <button type="submit" className="px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg">
                    Save Staff Record
                  </button>
                </div>
              </form>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Employee</th>
                    <th className="px-4 py-3">Role &amp; Classes</th>
                    <th className="px-4 py-3">Today Attendance</th>
                    <th className="px-4 py-3 text-right">Net Monthly Salary</th>
                    <th className="px-4 py-3 text-right">Payroll &amp; Slip</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {state.staff.map((st) => {
                    const netSalary = st.monthlyBasicSalary + st.monthlyAllowances - st.monthlyDeductions;
                    const isEditing = editingSalaryId === st.employeeId;
                    return (
                      <tr key={st.employeeId}>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-slate-900">{st.fullName}</p>
                          <p className="text-xs text-slate-500 font-mono-tabular">{st.employeeId} · {st.qualification} · {st.phone}</p>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-700">
                          <p className="font-medium">{st.designation}</p>
                          <p className="text-slate-500">{st.assignedClasses.join(', ') || st.department}</p>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5">
                            {(['present', 'absent', 'leave'] as const).map((status) => (
                              <button
                                key={status}
                                type="button"
                                disabled={!can('manage_staff_hr')}
                                onClick={() => updateStaffAttendanceOrPayroll(st.employeeId, { todayAttendance: status })}
                                className={`px-2 py-1 text-xs rounded border capitalize ${
                                  st.todayAttendance === status
                                    ? 'bg-[#1557C0] text-white border-[#1557C0]'
                                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                                }`}
                              >
                                {status}
                              </button>
                            ))}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right font-mono-tabular font-semibold">
                          {isEditing ? (
                            <div className="inline-flex flex-col gap-1 items-end text-xs">
                              <div className="flex gap-1">
                                <input type="number" min={0} value={editBasic} onChange={(e) => setEditBasic(e.target.value)} className="w-20 px-1.5 py-1 border rounded text-right" aria-label="Basic salary" />
                                <input type="number" min={0} value={editAllow} onChange={(e) => setEditAllow(e.target.value)} className="w-16 px-1.5 py-1 border rounded text-right" aria-label="Allowances" />
                                <input type="number" min={0} value={editDeduct} onChange={(e) => setEditDeduct(e.target.value)} className="w-16 px-1.5 py-1 border rounded text-right" aria-label="Deductions" />
                              </div>
                              <div className="flex gap-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    updateStaffAttendanceOrPayroll(st.employeeId, {
                                      monthlyBasicSalary: Math.max(0, Math.round(Number(editBasic) || 0)),
                                      monthlyAllowances: Math.max(0, Math.round(Number(editAllow) || 0)),
                                      monthlyDeductions: Math.max(0, Math.round(Number(editDeduct) || 0)),
                                    });
                                    setEditingSalaryId(null);
                                  }}
                                  className="px-2 py-0.5 bg-emerald-700 text-white rounded"
                                >
                                  Save
                                </button>
                                <button type="button" onClick={() => setEditingSalaryId(null)} className="px-2 py-0.5 bg-slate-100 rounded">Cancel</button>
                              </div>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-1.5">
                              <span>{formatINR(netSalary)}</span>
                              {can('manage_staff_hr') && (
                                <button
                                  type="button"
                                  aria-label={`Edit salary for ${st.fullName}`}
                                  onClick={() => {
                                    setEditingSalaryId(st.employeeId);
                                    setEditBasic(String(st.monthlyBasicSalary));
                                    setEditAllow(String(st.monthlyAllowances));
                                    setEditDeduct(String(st.monthlyDeductions));
                                  }}
                                  className="p-1 text-slate-400 hover:text-[#1557C0]"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-2">
                            {st.payrollStatus !== 'paid' && can('manage_staff_hr') && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateStaffAttendanceOrPayroll(st.employeeId, {
                                    payrollStatus: st.payrollStatus === 'pending' ? 'approved' : 'paid',
                                  })
                                }
                                className="px-2.5 py-1.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-md"
                              >
                                {st.payrollStatus === 'pending' ? 'Approve' : 'Mark Paid'}
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => onPrint({ type: 'salary_slip', staff: st })}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md"
                            >
                              <Printer className="w-3.5 h-3.5" /> Slip
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'welfare' && (
        <div className="space-y-6">
          <div className="bg-sky-50/60 border border-sky-200 rounded-xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <HeartHandshake className="w-5 h-5 text-[#1557C0]" /> {state.config.foundationName} — Isolated Society &amp; Aid Ledger
              </h3>
              <p className="text-xs text-slate-600">
                Strict financial and access separation from {state.config.schoolName} Tuition &amp; Operating Accounts. Only designated beneficiaries are recorded.
              </p>
            </div>
            <div className="flex gap-6 text-right font-mono-tabular">
              <div><p className="text-[11px] text-slate-500">Donations In</p><p className="text-sm font-bold text-emerald-700">{formatINR(foundationIn)}</p></div>
              <div><p className="text-[11px] text-slate-500">Aid Disbursed</p><p className="text-sm font-bold text-slate-800">{formatINR(foundationOut)}</p></div>
              <div><p className="text-[11px] text-slate-500">Welfare Balance</p><p className="text-sm font-bold text-[#1557C0]">{formatINR(foundationIn - foundationOut)}</p></div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            <form onSubmit={handleAddFoundation} className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              <h4 className="text-sm font-semibold text-slate-900 border-b border-slate-200 pb-2">Record Foundation Entry</h4>
              <select aria-label="Foundation entry type" value={fndType} onChange={(e) => setFndType(e.target.value as FoundationRecord['recordType'])} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white">
                <option value="scholarship">Student Scholarship / Sponsorship</option>
                <option value="material_aid">Books / Uniforms / Material Aid</option>
                <option value="donation">Donor Contribution Received</option>
                <option value="welfare_event">Rural Welfare Activity</option>
              </select>
              <input type="text" aria-label="Welfare entry title" value={fndTitle} onChange={(e) => setFndTitle(e.target.value)} placeholder="Title (e.g. Winter Sweater Distribution)" className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" required />
              <input type="text" aria-label="Beneficiary summary" value={fndBeneficiary} onChange={(e) => setFndBeneficiary(e.target.value)} placeholder="Beneficiary / Donor Summary (minimal PII)" className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
              <input type="number" min={0} aria-label="Welfare amount" value={fndAmount} onChange={(e) => setFndAmount(e.target.value)} placeholder="Amount in INR *" className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg font-mono-tabular" required />
              <button type="submit" disabled={!can('manage_foundation')} className="w-full py-2.5 text-sm font-semibold text-white bg-[#1557C0] rounded-lg hover:bg-[#10459E] disabled:opacity-50">
                Save to Isolated Foundation Ledger
              </button>
            </form>

            <div className="lg:col-span-3 bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
              <div className="px-5 py-4"><h4 className="text-sm font-semibold text-slate-900">Welfare Utilization &amp; Sponsorship Log</h4></div>
              {state.foundationRecords.map((rec) => (
                <div key={rec.id} className="p-4 flex items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <p className="text-xs text-slate-500 font-mono-tabular">{rec.id} · {rec.date} · {rec.recordType.replace('_', ' ').toUpperCase()}</p>
                    <p className="text-sm font-semibold text-slate-900">{rec.title}</p>
                    <p className="text-xs text-slate-600">{rec.beneficiarySummary}{rec.itemsDistributed ? ` · ${rec.itemsDistributed}` : ''}</p>
                  </div>
                  <span className={`text-sm font-bold font-mono-tabular whitespace-nowrap ${rec.recordType === 'donation' ? 'text-emerald-700' : 'text-slate-900'}`}>
                    {rec.recordType === 'donation' ? '+' : '-'}{formatINR(rec.amount)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'campus' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Visitors & Child Pickup Security */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#1557C0]" /> Visitor &amp; Campus Security Log
            </h3>
            <form onSubmit={handleLogVisitor} className="grid grid-cols-2 gap-2">
              <input type="text" aria-label="Visitor name" value={visName} onChange={(e) => setVisName(e.target.value)} placeholder="Visitor Name *" className="px-3 py-2 text-xs border border-slate-200 rounded-lg" required />
              <input type="tel" aria-label="Visitor phone" value={visPhone} onChange={(e) => setVisPhone(e.target.value)} placeholder="Phone" className="px-3 py-2 text-xs border border-slate-200 rounded-lg font-mono-tabular" />
              <input type="text" aria-label="Visit purpose" value={visPurpose} onChange={(e) => setVisPurpose(e.target.value)} placeholder="Purpose *" className="px-3 py-2 text-xs border border-slate-200 rounded-lg" required />
              <input type="text" aria-label="Person visited" value={visPerson} onChange={(e) => setVisPerson(e.target.value)} placeholder="Person Visited" className="px-3 py-2 text-xs border border-slate-200 rounded-lg" />
              <button type="submit" disabled={!can('manage_visitors')} className="col-span-2 py-2 text-xs font-semibold text-white bg-[#1557C0] rounded-lg hover:bg-[#10459E] disabled:opacity-50">
                Log Campus Visitor Entry
              </button>
            </form>
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg text-xs">
              {state.visitors.map((v) => (
                <div key={v.id} className="p-3 flex justify-between">
                  <div>
                    <p className="font-semibold text-slate-900">{v.visitorName} ({v.phone})</p>
                    <p className="text-slate-600">{v.purpose} · Meeting {v.personVisited}</p>
                  </div>
                  <span className="font-mono-tabular text-slate-500">{v.checkInTime}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Inventory & Assets */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
              <Package className="w-4 h-4 text-[#1557C0]" /> Inventory &amp; Asset Register
            </h3>
            <form onSubmit={handleAddInventory} className="grid grid-cols-2 gap-2">
              <input type="text" aria-label="Inventory item name" value={invName} onChange={(e) => setInvName(e.target.value)} placeholder="Item Name *" className="px-3 py-2 text-xs border border-slate-200 rounded-lg" required />
              <select aria-label="Inventory category" value={invCategory} onChange={(e) => setInvCategory(e.target.value as InventoryItem['category'])} className="px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white">
                <option value="stationery">Stationery</option>
                <option value="books">Books / Diaries</option>
                <option value="uniforms">Uniforms</option>
                <option value="furniture">Furniture</option>
                <option value="computers">Computers</option>
              </select>
              <input type="number" min={0} aria-label="Quantity" value={invQty} onChange={(e) => setInvQty(e.target.value)} placeholder="Qty" className="px-3 py-2 text-xs border border-slate-200 rounded-lg font-mono-tabular" />
              <input type="text" aria-label="Supplier" value={invSupplier} onChange={(e) => setInvSupplier(e.target.value)} placeholder="Supplier" className="px-3 py-2 text-xs border border-slate-200 rounded-lg" />
              <button type="submit" disabled={!can('manage_inventory')} className="col-span-2 py-2 text-xs font-semibold text-white bg-[#1557C0] rounded-lg hover:bg-[#10459E] disabled:opacity-50">
                Add Stock / Asset
              </button>
            </form>
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg text-xs">
              {state.inventory.map((it) => (
                <div key={it.id} className="p-3 flex justify-between items-center">
                  <div>
                    <p className="font-semibold text-slate-900">{it.name}</p>
                    <p className="text-slate-500 capitalize">{it.category} · {it.supplier}</p>
                  </div>
                  <div className="text-right font-mono-tabular">
                    <p className={it.quantity <= it.reorderLevel ? 'font-bold text-red-700' : 'font-semibold text-slate-900'}>
                      {it.quantity} {it.unit}
                    </p>
                    {it.quantity <= it.reorderLevel && <p className="text-[11px] text-red-700">Reorder Alert</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Library CRUD + Issue / Return Module (C6) */}
          {state.config.enableLibraryModule && (
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
                <BookMarked className="w-4 h-4 text-[#1557C0]" /> Library Book Catalogue &amp; Circulation
              </h3>
              <form onSubmit={handleAddBook} className="grid grid-cols-2 gap-2">
                <input type="text" placeholder="Book Title *" value={libTitle} onChange={(e) => setLibTitle(e.target.value)} className="px-3 py-2 text-xs border border-slate-200 rounded-lg" required />
                <input type="text" placeholder="Author" value={libAuthor} onChange={(e) => setLibAuthor(e.target.value)} className="px-3 py-2 text-xs border border-slate-200 rounded-lg" />
                <input type="text" placeholder="ISBN / Code" value={libIsbn} onChange={(e) => setLibIsbn(e.target.value)} className="px-3 py-2 text-xs border border-slate-200 rounded-lg font-mono-tabular" />
                <div className="flex gap-2">
                  <input type="text" placeholder="Category" value={libCategory} onChange={(e) => setLibCategory(e.target.value)} className="flex-1 px-3 py-2 text-xs border border-slate-200 rounded-lg" />
                  <input type="number" min={1} placeholder="Copies" value={libCopies} onChange={(e) => setLibCopies(e.target.value)} className="w-16 px-2 py-2 text-xs border border-slate-200 rounded-lg font-mono-tabular" />
                </div>
                <button type="submit" disabled={!can('manage_library')} className="col-span-2 py-2 text-xs font-semibold text-white bg-[#1557C0] rounded-lg hover:bg-[#10459E] disabled:opacity-50 inline-flex items-center justify-center gap-1.5">
                  <Plus className="w-3.5 h-3.5" /> Add Book to Catalog
                </button>
              </form>
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg text-xs">
                {state.libraryBooks.map((b) => {
                  const targetStudent = issueBookStudent[b.id] ?? state.students[0]?.studentId ?? '';
                  return (
                    <div key={b.id} className="p-3 space-y-2">
                      <div className="flex justify-between gap-2">
                        <div>
                          <p className="font-semibold text-slate-900">{b.title}</p>
                          <p className="text-slate-500 font-mono-tabular">ISBN {b.isbn} · {b.category}</p>
                        </div>
                        <div className="text-right font-mono-tabular">
                          <p className="font-semibold">{b.availableCopies}/{b.totalCopies} avail</p>
                          {b.issuedToStudentId && <p className="text-amber-700">Issued: {b.issuedToStudentId}</p>}
                        </div>
                      </div>
                      {can('manage_library') && (
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          {b.availableCopies > 0 && state.students.length > 0 && (
                            <>
                              <select
                                aria-label={`Select student to issue ${b.title}`}
                                value={targetStudent}
                                onChange={(e) => setIssueBookStudent((prev) => ({ ...prev, [b.id]: e.target.value }))}
                                className="flex-1 px-2 py-1 border border-slate-200 rounded bg-white text-[11px]"
                              >
                                {state.students.map((s) => (
                                  <option key={s.studentId} value={s.studentId}>
                                    {s.fullName} ({s.studentId})
                                  </option>
                                ))}
                              </select>
                              <button
                                type="button"
                                onClick={() => {
                                  const due = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
                                  issueLibraryBook(b.id, targetStudent, due);
                                }}
                                className="px-2.5 py-1 bg-[#1557C0] text-white rounded font-semibold"
                              >
                                Issue (7d)
                              </button>
                            </>
                          )}
                          {b.availableCopies < b.totalCopies && (
                            <button
                              type="button"
                              onClick={() => returnLibraryBook(b.id)}
                              className="px-2.5 py-1 bg-emerald-700 text-white rounded font-semibold"
                            >
                              Mark Returned
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Transport Routes CRUD + Student Assignment Module (C7) */}
          {state.config.enableTransportModule && (
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
                <Bus className="w-4 h-4 text-[#1557C0]" /> School Transport Routes &amp; Student Allocation
              </h3>
              <form onSubmit={handleAddRoute} className="grid grid-cols-2 gap-2 text-xs">
                <input type="text" placeholder="Route Name *" value={rtName} onChange={(e) => setRtName(e.target.value)} className="px-3 py-2 border border-slate-200 rounded-lg" required />
                <input type="text" placeholder="Vehicle No *" value={rtVehicle} onChange={(e) => setRtVehicle(e.target.value)} className="px-3 py-2 border border-slate-200 rounded-lg font-mono-tabular" required />
                <input type="text" placeholder="Driver Name *" value={rtDriver} onChange={(e) => setRtDriver(e.target.value)} className="px-3 py-2 border border-slate-200 rounded-lg" required />
                <input type="tel" placeholder="Driver Phone" value={rtPhone} onChange={(e) => setRtPhone(e.target.value)} className="px-3 py-2 border border-slate-200 rounded-lg font-mono-tabular" />
                <input type="text" placeholder="Stops (comma separated)" value={rtStops} onChange={(e) => setRtStops(e.target.value)} className="col-span-2 px-3 py-2 border border-slate-200 rounded-lg" />
                <input type="number" min={0} placeholder="Monthly Fee (₹)" value={rtFee} onChange={(e) => setRtFee(e.target.value)} className="px-3 py-2 border border-slate-200 rounded-lg font-mono-tabular" />
                <input type="date" aria-label="Insurance expiry" value={rtInsurance} onChange={(e) => setRtInsurance(e.target.value)} className="px-3 py-2 border border-slate-200 rounded-lg font-mono-tabular" />
                <button type="submit" disabled={!can('manage_transport')} className="col-span-2 py-2 font-semibold text-white bg-[#1557C0] rounded-lg hover:bg-[#10459E] disabled:opacity-50 inline-flex items-center justify-center gap-1.5">
                  <Plus className="w-3.5 h-3.5" /> Add Transport Route
                </button>
              </form>

              {state.students.length > 0 && state.transportRoutes.length > 0 && can('manage_transport') && (
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2 text-xs">
                  <p className="font-semibold text-slate-800">Assign Student to Route</p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <select aria-label="Select student for route" value={assignStudentId} onChange={(e) => setAssignStudentId(e.target.value)} className="px-2 py-1.5 border border-slate-200 rounded bg-white">
                      {state.students.map((s) => (
                        <option key={s.studentId} value={s.studentId}>{s.fullName} ({s.className})</option>
                      ))}
                    </select>
                    <select aria-label="Select transport route" value={assignRouteId} onChange={(e) => setAssignRouteId(e.target.value)} className="px-2 py-1.5 border border-slate-200 rounded bg-white">
                      {state.transportRoutes.map((r) => (
                        <option key={r.id} value={r.id}>{r.routeName}</option>
                      ))}
                    </select>
                    <input type="text" placeholder="Pickup Stop" value={assignStop} onChange={(e) => setAssignStop(e.target.value)} className="px-2 py-1.5 border border-slate-200 rounded bg-white" />
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => assignStudentTransportRoute(assignStudentId, assignRouteId, assignStop)}
                      className="px-3 py-1.5 bg-emerald-700 text-white font-semibold rounded-md hover:bg-emerald-800"
                    >
                      Assign Transport
                    </button>
                  </div>
                </div>
              )}

              <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg text-xs">
                {state.transportRoutes.map((rt) => {
                  const assignedCount = state.students.filter((s) => s.transportRouteId === rt.id).length;
                  return (
                    <div key={rt.id} className="p-3 space-y-1">
                      <div className="flex justify-between">
                        <p className="font-semibold text-slate-900">{rt.routeName} ({assignedCount} students)</p>
                        <span className="font-mono-tabular font-semibold">{formatINR(rt.monthlyFee)}/mo</span>
                      </div>
                      <p className="text-slate-600">Vehicle: {rt.vehicleNo} · Driver: {rt.driverName} ({rt.driverPhone})</p>
                      <p className="text-slate-500">Stops: {rt.stops.join(' → ')} · Insurance till {rt.insuranceExpiry}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
