export type Language = 'en' | 'hi';

export type UserRole =
  | 'super_admin'
  | 'principal'
  | 'school_admin'
  | 'accountant'
  | 'teacher'
  | 'class_teacher'
  | 'office_staff'
  | 'health_staff'
  | 'librarian'
  | 'transport_manager'
  | 'guardian'
  | 'student';

export type Permission =
  | 'view_dashboard'
  | 'manage_settings'
  | 'manage_roles'
  | 'view_students'
  | 'manage_admissions'
  | 'promote_students'
  | 'mark_attendance'
  | 'correct_attendance'
  | 'manage_academics'
  | 'collect_fees'
  | 'reverse_fees'
  | 'manage_expenses'
  | 'enter_marks'
  | 'approve_results'
  | 'manage_notices'
  | 'manage_communications'
  | 'view_parent_portal'
  | 'manage_staff_hr'
  | 'manage_library'
  | 'manage_transport'
  | 'manage_inventory'
  | 'manage_visitors'
  | 'manage_foundation'
  | 'use_ai_assistant'
  | 'view_audit_logs'
  | 'view_health_records'
  | 'edit_health_records'
  | 'manage_privacy_compliance';

export type GuardianChannel = 'app' | 'whatsapp' | 'sms' | 'call' | 'print';
export type NotificationChannel = 'in_app' | 'push' | 'whatsapp' | 'sms' | 'email' | 'call' | 'print';
export type GuardianTier = 'digital' | 'whatsapp_basic' | 'non_digital';
export type WhatsAppMessageCategory =
  | 'utility'
  | 'service'
  | 'authentication'
  | 'marketing'
  | 'emergency'
  | 'portal_free'
  | 'sms_transactional'
  | 'email'
  | 'offline_manual';

export interface GuardianCommunicationConsent {
  whatsappOptIn: boolean;
  smsOptIn: boolean;
  emailOptIn: boolean;
  pushOptIn: boolean;
  optedOutCategories: ('homework' | 'notices' | 'fee_reminders' | 'marketing')[];
  consentUpdatedAt: string;
  whatsappServiceWindowExpiresAt?: string;
}
export type StudentStatus =
  | 'enquiry'
  | 'application'
  | 'admitted'
  | 'active'
  | 'promoted'
  | 'transferred'
  | 'withdrawn'
  | 'graduated';

export type AttendanceStatus = 'present' | 'absent' | 'leave' | 'late' | 'half_day';

export interface PromotionHistoryItem {
  fromSession: string;
  toSession: string;
  fromClass: string;
  toClass: string;
  promotedAt: string;
  approvedBy: string;
}

export interface AuthorizedPickupPerson {
  id: string;
  name: string;
  relationship: string;
  phone: string;
  idNote?: string;
}

export interface StudentHealthProfile {
  allergies?: string;
  medicalConditions?: string;
  regularMedications?: string;
  preferredDoctorOrClinic?: string;
  specialCareNotes?: string;
}

export interface HealthCheckupRecord {
  id: string;
  date: string;
  heightCm: number;
  weightKg: number;
  visionStatus: string;
  dentalStatus: string;
  remarks?: string;
}

export interface StudentObservationNote {
  id: string;
  date: string;
  category: 'ptm' | 'academic' | 'commendation' | 'behavior';
  title: string;
  note: string;
  authorName: string;
  parentAttended?: boolean;
}

export interface StudentAchievement {
  id: string;
  date: string;
  category: 'sports' | 'cultural' | 'academic' | 'leadership' | 'art';
  title: string;
  level: string;
  remarks?: string;
}

export interface IssuedCertificateRecord {
  id: string;
  serialNo: string;
  certKind: 'Bonafide Certificate' | 'Transfer Certificate' | 'Character Certificate';
  issuedAt: string;
  issuedBy: string;
}

export interface TransferCertificateDetails {
  tcNumber?: string;
  leavingDate?: string;
  leavingReason?: string;
  conduct?: string;
  feeClearanceStatus?: 'Cleared' | 'Pending Dues Waived' | 'Dues Outstanding';
  lastClassStudied?: string;
  promotionStatus?: string;
}

export interface Student {
  studentId: string;
  admissionNo: string;
  fullName: string;
  fullNameHi?: string;
  penId?: string;
  apaarId?: string;
  house?: string;
  medium?: 'Hindi & English' | 'Hindi' | 'English';
  dob: string;
  gender: 'Male' | 'Female' | 'Other' | 'Not Specified';
  bloodGroup?: string;
  address: string;
  previousSchool?: string;
  admissionDate: string;
  session: string;
  className: string;
  section: string;
  rollNumber: number;
  subjects: string[];
  status: StudentStatus;
  guardianId: string;
  guardianUid?: string;
  fatherName: string;
  fatherOccupation?: string;
  motherName: string;
  motherOccupation?: string;
  primaryGuardianName: string;
  relationship: string;
  primaryPhone: string;
  secondaryGuardianName?: string;
  secondaryPhone?: string;
  guardianEmail?: string;
  emergencyContact: string;
  whatsappAvailable: boolean;
  smsAvailable: boolean;
  internetAvailable: boolean;
  browserPushEnabled?: boolean;
  guardianTier: GuardianTier;
  preferredLanguage: Language;
  preferredChannel: GuardianChannel;
  communicationConsent?: GuardianCommunicationConsent;
  accessibilityNotes?: string;
  documents: {
    birthCertificate: boolean;
    previousRecords: boolean;
    transferCertificate: boolean;
    photographs: boolean;
  };
  concessionPercent: number;
  scholarshipTag?: string;
  transportRouteId?: string;
  pickupStop?: string;
  promotionHistory: PromotionHistoryItem[];
  authorizedPickups?: AuthorizedPickupPerson[];
  healthProfile?: StudentHealthProfile;
  healthCheckups?: HealthCheckupRecord[];
  observationNotes?: StudentObservationNote[];
  achievements?: StudentAchievement[];
  issuedCertificates?: IssuedCertificateRecord[];
  tcDetails?: TransferCertificateDetails;
}

export interface AdmissionApplication {
  id: string;
  applicationNo: string;
  stage: 'enquiry' | 'application' | 'verified' | 'approved' | 'waitlist' | 'enrolled';
  entryMode: 'online' | 'staff_assisted';
  studentName: string;
  dob: string;
  gender: 'Male' | 'Female' | 'Other' | 'Not Specified';
  applyingClass: string;
  sectionPreference: string;
  fatherName: string;
  motherName: string;
  primaryPhone: string;
  address: string;
  whatsappAvailable: boolean;
  preferredLanguage: Language;
  preferredChannel: GuardianChannel;
  documentsChecked: {
    birthCertificate: boolean;
    previousRecords: boolean;
    transferCertificate: boolean;
    photographs: boolean;
  };
  admissionFeePaid: boolean;
  createdAt: string;
  createdBy: string;
  enrolledStudentId?: string;
}

export interface AttendanceRecord {
  id: string; // deterministic: `${studentId}_${date}`
  studentId: string;
  guardianId: string;
  className: string;
  section: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  remarks?: string;
  markedBy: string;
  markedAt: string;
  synced: boolean;
  correctedBy?: string;
  correctedAt?: string;
}

export interface FeeStructure {
  id: string;
  session: string;
  className: string;
  admissionFee: number;
  tuitionAnnual: number;
  examFee: number;
  transportAnnual: number;
  installmentPlan: 'monthly' | 'quarterly' | 'annual';
  lateFeePerMonth: number;
}

export interface FeeTransaction {
  id: string;
  receiptNumber: string;
  studentId: string;
  guardianId: string;
  session?: string;
  entryType: 'payment' | 'reversal' | 'adjustment' | 'waiver';
  amount: number; // positive for payment/waiver credit, negative for reversal
  paymentMode: 'cash' | 'upi' | 'bank_transfer' | 'online' | 'adjustment';
  referenceNo?: string;
  feeHead: string;
  date: string;
  receivedBy: string;
  notes?: string;
  reversedReceiptNumber?: string;
}

export interface ExpenseEntry {
  id: string;
  voucherNo: string;
  date: string;
  category: string;
  vendor: string;
  description: string;
  amount: number;
  paymentMode: 'cash' | 'upi' | 'bank_transfer' | 'petty_cash';
  approvedBy: string;
}

export interface GradingRule {
  grade: string;
  minPercentage: number;
  remarkEn: string;
  remarkHi: string;
}

export interface SubjectMark {
  subject: string;
  maxMarks: number;
  passingMarks: number;
  obtainedMarks: number;
  internalMarks?: number;
}

export interface ExamResult {
  id: string;
  examId: string;
  examName: string;
  session: string;
  studentId: string;
  guardianId: string;
  className: string;
  section: string;
  marks: SubjectMark[];
  totalObtained: number;
  totalMax: number;
  percentage: number;
  grade: string;
  passed: boolean;
  attendancePercent: number;
  teacherRemark: string;
  status: 'draft' | 'submitted' | 'approved' | 'published';
  enteredBy: string;
  approvedBy?: string;
  publishedAt?: string;
}

export interface TimetableSlot {
  id: string;
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';
  period: number;
  timeLabel: string;
  className: string;
  section: string;
  subject: string;
  teacherName: string;
  room: string;
}

export interface HomeworkItem {
  id: string;
  date: string;
  dueDate: string;
  className: string;
  section: string;
  subject: string;
  title: string;
  description: string;
  classworkNote: string;
  teacherName: string;
  physicalDiarySent: boolean;
  submittedStudentIds: string[];
  acknowledgedGuardianIds: string[];
}

export interface SchoolNotice {
  id: string;
  titleEn: string;
  titleHi: string;
  bodyEn: string;
  bodyHi: string;
  audience: 'all' | 'guardians' | 'teachers' | 'class';
  targetClass?: string;
  priority: 'normal' | 'important' | 'emergency';
  publishedAt: string;
  expiresAt?: string;
  createdBy: string;
  acknowledgedBy: string[];
}

export interface NotificationJob {
  id: string;
  idempotencyKey: string;
  eventType:
    | 'student_absent'
    | 'student_late'
    | 'fee_received'
    | 'fee_reminder'
    | 'result_published'
    | 'notice_published'
    | 'homework_published'
    | 'homework_digest'
    | 'notice_digest'
    | 'emergency_alert'
    | 'self_service_reply'
    | 'manual_message';
  studentId?: string;
  studentName?: string;
  guardianId?: string;
  guardianName: string;
  guardianPhone: string;
  guardianEmail?: string;
  recipientTier?: 'primary' | 'secondary';
  priority?: 'routine' | 'important' | 'emergency';
  channel: NotificationChannel;
  language: Language;
  message: string;
  messageCategory?: WhatsAppMessageCategory;
  providerName?: string;
  metaChargeInr?: number;
  providerFeeInr?: number;
  totalCostInr?: number;
  billingMonth?: string;
  scheduledFor?: string;
  batchId?: string;
  securePortalUrl?: string;
  documentRef?: { type: 'fee_receipt' | 'report_card' | 'notice'; id: string };
  outstandingAmountSnapshot?: number;
  suppressionReason?: string;
  deliveryStatus:
    | 'queued'
    | 'scheduled'
    | 'sent'
    | 'delivered'
    | 'read'
    | 'failed'
    | 'retry_required'
    | 'suppressed'
    | 'manual_followup';
  providerMode: 'test_mode' | 'local' | 'live';
  createdAt: string;
  retryCount: number;
  notes?: string;
}

export interface CommunicationRateCardInr {
  whatsappUtilityMeta: number;
  whatsappUtilityProvider: number;
  whatsappMarketingMeta: number;
  whatsappMarketingProvider: number;
  whatsappAuthMeta: number;
  whatsappAuthProvider: number;
  whatsappServiceMeta: number;
  whatsappServiceProvider: number;
  smsUnit: number;
  emailUnit: number;
  pushUnit: number;
  inAppUnit: number;
  printUnit: number;
}

export interface CommunicationPolicyConfig {
  activeWhatsappProvider: 'meta_cloud_api' | 'bsp_interakt' | 'bsp_gupshup';
  attendanceExceptionOnly: boolean;
  sendPresentNotifications: boolean;
  homeworkDigestFrequency: 'daily' | 'weekly';
  digestSendTime: string;
  noticeDigestMode: 'consolidate_normal' | 'immediate_portal_only';
  feeReminderSchedule: 'monthly_5th' | 'biweekly' | 'quarterly';
  feeReminderCooldownDays: number;
  suppressRepeatedSameAmountFeeReminder: boolean;
  sendDocumentLinksInsteadOfAttachments: boolean;
  preferPortalAndPushOverWhatsapp: boolean;
  allowSecondaryGuardianForEmergencyOnly: boolean;
  enableSelfServiceWindow: boolean;
  monthlyBudgetLimitInr: number;
  budgetWarningThresholdPercent: number;
  autoDowngradeNonEmergencyAtCap: boolean;
  neverSuppressEmergency: boolean;
  enforceOfficialApiOnly: boolean;
  maxRetryAttempts: number;
  rateCardInr: CommunicationRateCardInr;
}

export interface NotificationBatch {
  id: string;
  batchType: 'homework_digest' | 'notice_digest' | 'fee_reminder' | 'emergency_broadcast';
  label: string;
  scheduledFor: string;
  createdAt: string;
  createdBy: string;
  totalRecipients: number;
  queuedCount: number;
  suppressedCount: number;
  estimatedCostInr: number;
  estimatedSavingsInr: number;
  status: 'scheduled' | 'dispatched' | 'completed';
}

export interface SelfServiceInteraction {
  id: string;
  timestamp: string;
  guardianId?: string;
  guardianPhone: string;
  guardianName: string;
  queryText: string;
  detectedIntent: 'fees' | 'attendance' | 'homework' | 'results' | 'notices' | 'opt_out' | 'opt_in' | 'help';
  replyText: string;
  windowStatus: 'active_24h_free';
  metaChargeInr: number;
  providerFeeInr: number;
  securePortalUrl?: string;
}

export interface LeaveRequest {
  id: string;
  applicantType: 'student' | 'staff';
  applicantId: string;
  applicantName: string;
  classOrDept: string;
  fromDate: string;
  toDate: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  submittedBy: string;
  reviewedBy?: string;
  createdAt: string;
}

export interface StaffMember {
  employeeId: string;
  fullName: string;
  designation: string;
  department: string;
  role: UserRole;
  joiningDate: string;
  qualification: string;
  phone: string;
  status: 'active' | 'on_leave' | 'resigned';
  assignedClasses: string[];
  monthlyBasicSalary: number;
  monthlyAllowances: number;
  monthlyDeductions: number;
  todayAttendance: 'present' | 'absent' | 'leave' | 'unmarked';
  payrollStatus: 'pending' | 'approved' | 'paid';
}

export interface VisitorEntry {
  id: string;
  visitorName: string;
  phone: string;
  purpose: string;
  personVisited: string;
  approvedBy: string;
  checkInTime: string;
  checkOutTime?: string;
  pickupAuthorizedForStudentId?: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: 'stationery' | 'books' | 'uniforms' | 'furniture' | 'computers' | 'sports' | 'consumables';
  quantity: number;
  reorderLevel: number;
  unit: string;
  supplier: string;
  department: string;
  lastUpdated: string;
}

export interface LibraryBook {
  id: string;
  isbn: string;
  title: string;
  category: string;
  totalCopies: number;
  availableCopies: number;
  issuedToStudentId?: string;
  dueDate?: string;
}

export interface TransportRoute {
  id: string;
  routeName: string;
  vehicleNo: string;
  driverName: string;
  driverPhone: string;
  stops: string[];
  monthlyFee: number;
  insuranceExpiry: string;
  fitnessExpiry: string;
}

export interface FoundationRecord {
  id: string;
  date: string;
  recordType: 'donation' | 'scholarship' | 'material_aid' | 'welfare_event';
  title: string;
  donorOrSource?: string;
  beneficiaryStudentId?: string;
  beneficiarySummary: string;
  amount: number;
  itemsDistributed?: string;
  recordedBy: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  module: string;
  entityId: string;
  summary: string;
}

export interface SchoolEvent {
  id: string;
  dateLabel: string;
  isoDate?: string;
  titleEn: string;
  titleHi: string;
  category: 'academic' | 'cultural' | 'sports' | 'holiday' | 'general';
  descriptionEn?: string;
  descriptionHi?: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  language: Language;
  subscribedAt: string;
}

export interface CampusFactsProfile {
  campusAreaSqm: string;
  classroomsCount: string;
  labsCount: string;
  labAreaSqm: string;
  libraryAreaSqm: string;
  facultyCount: string;
  studentStrengthLabel: string;
  foundedYear: string;
  cbseRecordYear: string;
  affiliationValidUntil: string;
  affiliationValidUntilHi: string;
  founderMemorialName: string;
  founderMemorialNameHi: string;
  showFeeDisclaimerNote: boolean;
}

export interface GovernanceLeaderProfile {
  id: 'chairman' | 'director' | 'manager' | 'principal';
  name: string;
  roleEn: string;
  roleHi: string;
  noteEn: string;
  noteHi: string;
}

export interface FactCheckClaimRecord {
  confirmed: boolean;
  confirmedBy?: string;
  confirmedAt?: string;
}

export interface GuardianClaimRequest {
  id: string;
  guardianUid: string;
  guardianEmail: string;
  guardianName: string;
  identifierKind: 'phone' | 'student_id';
  identifierNormalized: string;
  identifierMasked: string;
  dob: string;
  matchedStudentId?: string;
  status: 'pending' | 'approved' | 'rejected';
  notes?: string;
  createdAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
}

export interface SchoolConfig {
  schoolName: string;
  schoolNameHi: string;
  location: string;
  locationHi: string;
  foundationName: string;
  cbseAffiliationNo?: string;
  schoolCode?: string;
  website?: string;
  phone: string;
  secondaryPhone?: string;
  email: string;
  activeSession: string;
  classes: string[];
  sections: string[];
  classSubjects: Record<string, string[]>;
  attendanceCutoffTime: string;
  principalName: string;
  enableTransportModule: boolean;
  enableLibraryModule: boolean;
  enableFoundationModule: boolean;
  collectAadhaar: boolean; // strictly false by default (DPDP compliance)
  unverifiedFields: string[];
  campusProfile?: CampusFactsProfile;
  governanceLeaders?: GovernanceLeaderProfile[];
  factCheckClaims?: Record<string, FactCheckClaimRecord>;
  grievanceOfficer?: GrievanceOfficerConfig;
  smcMembers?: CommitteeMember[];
  ptaMembers?: CommitteeMember[];
  boardResultsClass10?: BoardResultYearRecord[];
  boardResultsClass12?: BoardResultYearRecord[];
  holidays: { date: string; nameEn: string; nameHi: string }[];
  events: SchoolEvent[];
  gradingRules: GradingRule[];
}

export type ConsentPurpose =
  | 'admissions_processing'
  | 'academic_records'
  | 'communications_whatsapp_sms'
  | 'photo_media_website'
  | 'health_room_care'
  | 'transport_tracking';

export type ParentVerificationMethod =
  | 'portal_google_verified'
  | 'verified_phone_otp'
  | 'in_person_id'
  | 'signed_paper_form'
  | 'digilocker_aadhaar_ekyc';

export interface PurposeConsentRecord {
  id: string;
  studentId: string;
  studentName: string;
  guardianId: string;
  guardianUid?: string;
  guardianName: string;
  purpose: ConsentPurpose;
  status: 'granted' | 'withdrawn';
  noticeVersion: string;
  verificationMethod: ParentVerificationMethod;
  verifiedBy: string;
  verifiedAt: string;
  updatedAt: string;
  notes?: string;
}

export type PrivacyRequestType = 'access' | 'correction' | 'erasure' | 'consent_withdrawal';
export type PrivacyRequestStatus = 'received' | 'verifying' | 'in_progress' | 'fulfilled' | 'rejected';

export interface PrivacyRequestRecord {
  id: string;
  requestType: PrivacyRequestType;
  studentId?: string;
  studentName?: string;
  guardianId?: string;
  guardianUid?: string;
  requesterName: string;
  requesterPhone: string;
  requesterEmail?: string;
  description: string;
  status: PrivacyRequestStatus;
  verificationMethod?: ParentVerificationMethod;
  submittedAt: string;
  dueDate: string;
  handledBy?: string;
  resolutionSummary?: string;
  updatedAt: string;
}

export interface GrievanceOfficerConfig {
  name: string;
  designation: string;
  email: string;
  phone: string;
  officeAddress: string;
  responseTimeline: string;
}

export interface CommitteeMember {
  role: string;
  name: string;
  affiliation: string;
}

export interface BoardResultYearRecord {
  year: string;
  registered: number;
  appeared: number;
  passed: number;
  passPercent: number;
  verified: boolean;
  sourceNote?: string;
}

export type ManualShareCategory =
  | 'homework'
  | 'classwork_digest'
  | 'holiday_notice'
  | 'exam_timetable'
  | 'general_circular'
  | 'event_photos'
  | 'admission_campaign'
  | 'attendance_followup'
  | 'fee_reminder'
  | 'payment_receipt';

export interface ManualShareLog {
  id: string;
  category: ManualShareCategory;
  title: string;
  targetClasses: string[]; // e.g., ['Class 5'] or ['All Classes']
  targetScope: 'class_group_or_manual' | 'individual_parent';
  recipientSummary: string;
  recipientCountEstimate: number;
  whatsappAvailableCount: number;
  missingOrInvalidCount: number;
  language: Language;
  messagePreview: string;
  sourceEntityId?: string;
  sharedByName: string;
  sharedByRole: UserRole;
  sharedAt: string; // ISO timestamp
  deliveryTrackingNote: string; // Explicitly notes delivery/read receipts are not tracked by manual WhatsApp sharing
  metaApiChargeInr: 0;
}

export interface SchoolState {
  config: SchoolConfig;
  students: Student[];
  admissions: AdmissionApplication[];
  guardianClaimRequests: GuardianClaimRequest[];
  attendance: AttendanceRecord[];
  feeStructures: FeeStructure[];
  feeTransactions: FeeTransaction[];
  expenses: ExpenseEntry[];
  examResults: ExamResult[];
  timetable: TimetableSlot[];
  homework: HomeworkItem[];
  notices: SchoolNotice[];
  notifications: NotificationJob[];
  communicationPolicy: CommunicationPolicyConfig;
  notificationBatches: NotificationBatch[];
  selfServiceLogs: SelfServiceInteraction[];
  manualShareLogs: ManualShareLog[];
  leaveRequests: LeaveRequest[];
  staff: StaffMember[];
  visitors: VisitorEntry[];
  inventory: InventoryItem[];
  libraryBooks: LibraryBook[];
  transportRoutes: TransportRoute[];
  foundationRecords: FoundationRecord[];
  consentRecords: PurposeConsentRecord[];
  privacyRequests: PrivacyRequestRecord[];
  auditLogs: AuditLogEntry[];
  rolePermissions: Record<UserRole, Permission[]>;
}
