import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { clearSchoolBrowserStorage } from '../core/sessionStorageHygiene';
import { buildMandatoryDisclosureData, type MandatoryPublicDisclosureData } from '../core/disclosureEngine';
import {
  canTransitionPrivacyRequestStatus,
  computePrivacyRequestDueDate,
  CONSENT_NOTICE_VERSION,
  isHealthRecordAuthorized,
  scopeStudentsForRole,
  validatePrivacyRequestInput,
  validatePurposeConsentInput,
} from '../core/privacyComplianceEngine';
import {
  getCurrentHHMMIST,
  getNowISTIso,
  getTodayIST,
} from '../core/dateUtils';
import { MANUAL_SHARE_DELIVERY_DISCLAIMER } from '../core/manualShareEngine';
import {
  maskPhoneNumber,
  matchStudentsForOnboarding,
  parseOnboardingIdentifier,
} from '../core/parentOnboardingEngine';
import {
  buildConsolidatedDigestBatch,
  buildConsolidatedFeeReminderBatch,
  calculateMonthlySpend,
  computeUnitCost,
  createOptimizedNotifications,
  DEFAULT_COMMUNICATION_POLICY,
  getBillingMonth,
  getEffectiveConsent,
  resolveParentSelfServiceQuery,
  roundMoney,
  shouldTriggerAttendanceAlert,
} from '../core/notificationEngine';
import {
  calculateAttendancePercentage,
  createImmutableReversal,
  evaluateExamMarks,
  findGuardianByPhone,
  generatePermanentStudentId,
  generateReceiptNumber,
  generateUniqueDocCode,
  getSubjectsForClass,
  hasPermission,
  makeAttendanceId,
  normalizeIndianPhone,
  parseStudentsCsv,
  promoteStudentPreservingIdentity,
  upsertAttendancePreventingDuplicates,
} from '../core/schoolEngine';
import { canEditStudentProfileSection } from '../core/studentProfileEngine';
import { createEmptySchoolState, createInitialSchoolState } from '../data/seedData';
import {
  auth,
  bootstrapOrLoadUserAccount,
  getAuthIdToken,
  listUserAccountsFromFirestore,
  loadAuditLogsFromFirestore,
  loadPublicDisclosureFromFirestore,
  loadSchoolWorkspaceFromFirestore,
  publishPublicDisclosureToFirestore,
  saveNewsletterSubscriberToFirestore,
  signInWithGooglePopup,
  signOutFirebase,
  submitPublicEnquiryToFirestore,
  syncAuditLogToFirestore,
  syncConsentRecordToFirestore,
  syncEntityToFirestore,
  syncHealthRecordToFirestore,
  syncPrivacyRequestToFirestore,
  testConnection,
  updateUserAccountRoleInFirestore,
  type FirebaseUserAccountRecord,
} from '../firebase';
import type {
  AdmissionApplication,
  AttendanceStatus,
  AuditLogEntry,
  AuthorizedPickupPerson,
  CommunicationPolicyConfig,
  ConsentPurpose,
  ExpenseEntry,
  FeeStructure,
  FeeTransaction,
  FoundationRecord,
  GuardianChannel,
  GuardianClaimRequest,
  GuardianCommunicationConsent,
  HealthCheckupRecord,
  HomeworkItem,
  InventoryItem,
  IssuedCertificateRecord,
  Language,
  LeaveRequest,
  LibraryBook,
  ManualShareCategory,
  ManualShareLog,
  ParentVerificationMethod,
  Permission,
  PrivacyRequestRecord,
  PrivacyRequestStatus,
  PrivacyRequestType,
  PurposeConsentRecord,
  SchoolConfig,
  SchoolNotice,
  SchoolState,
  StaffMember,
  Student,
  StudentAchievement,
  StudentObservationNote,
  SubjectMark,
  TimetableSlot,
  TransferCertificateDetails,
  TransportRoute,
  UserRole,
  VisitorEntry,
} from '../types/school';

export interface OfflineSyncEntry {
  id: string;
  collection: string;
  docId: string;
  op: 'create' | 'update';
  payload: Record<string, unknown>;
  summary: string;
  createdAt: string;
}

export interface AiMonthlyUsage {
  month: string;
  used: number;
  limit: number;
  remaining: number;
}

export function useSchoolStore() {
  // Whole-school records are kept strictly in memory + Firestore (never cached in browser storage)
  const [state, setState] = useState<SchoolState>(() => createInitialSchoolState());
  const [publicDisclosureSnapshot, setPublicDisclosureSnapshot] = useState<MandatoryPublicDisclosureData | null>(null);
  const [language, setLanguage] = useState<Language>('en');
  const [activeRole, setActiveRoleState] = useState<UserRole>('guardian');
  const [activeGuardianId, setActiveGuardianId] = useState<string>('GRD-001');
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [userAccount, setUserAccount] = useState<FirebaseUserAccountRecord | null>(null);
  const [userAccountsList, setUserAccountsList] = useState<FirebaseUserAccountRecord[]>([]);
  const [authReady, setAuthReady] = useState(false);
  const [authLoadingAccount, setAuthLoadingAccount] = useState(false);
  const [workspaceSyncing, setWorkspaceSyncing] = useState(false);
  const [aiUsage, setAiUsage] = useState<AiMonthlyUsage | null>(null);
  const [isOnline, setIsOnline] = useState<boolean>(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [simulatedOffline, setSimulatedOffline] = useState(false);
  const [offlineQueue, setOfflineQueue] = useState<OfflineSyncEntry[]>([]);
  const [toast, setToast] = useState<{ kind: 'success' | 'error' | 'info'; message: string } | null>(null);
  const autoBatchGuardRef = useRef<{ lastDigestDate?: string; lastFeeReminderDate?: string }>({});

  const effectivelyOnline = isOnline && !simulatedOffline;

  // Immediately purge any legacy whole-school browser cache on mount (shared office computer safety)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      clearSchoolBrowserStorage(window.localStorage);
      clearSchoolBrowserStorage(window.sessionStorage);
    }
    void loadPublicDisclosureFromFirestore().then((snap) => {
      if (snap) setPublicDisclosureSnapshot(snap);
    });
  }, []);

  const notify = useCallback((kind: 'success' | 'error' | 'info', message: string) => {
    setToast({ kind, message });
    window.setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 4500);
  }, []);

  const refreshAiUsage = useCallback(async () => {
    if (!auth.currentUser?.emailVerified) return;
    try {
      const token = await getAuthIdToken();
      if (!token) return;
      const res = await fetch('/api/ai/usage', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = (await res.json()) as AiMonthlyUsage;
        setAiUsage(data);
      }
    } catch {
      // Ignore offline/unavailable usage fetch
    }
  }, []);

  const wasSignedInRef = useRef(false);

  const clearSignedInSessionData = useCallback(() => {
    if (typeof window !== 'undefined') {
      clearSchoolBrowserStorage(window.localStorage);
    }
    setUserAccount(null);
    setUserAccountsList([]);
    setAiUsage(null);
    setOfflineQueue([]);
    setActiveRoleState('guardian');
    setActiveGuardianId('GRD-001');
    setState(createInitialSchoolState());
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setFirebaseUser(u);
      if (u) {
        void testConnection();
      }
      if (!u) {
        if (wasSignedInRef.current) {
          clearSignedInSessionData();
        } else if (typeof window !== 'undefined') {
          clearSchoolBrowserStorage(window.localStorage);
          setOfflineQueue([]);
          setState(createInitialSchoolState());
        }
        wasSignedInRef.current = false;
        setUserAccount(null);
        setUserAccountsList([]);
        setActiveRoleState('guardian');
        setAuthLoadingAccount(false);
        setAuthReady(true);
        return;
      }

      wasSignedInRef.current = true;

      setAuthLoadingAccount(true);
      try {
        const account = await bootstrapOrLoadUserAccount(u);
        setUserAccount(account);
        setActiveRoleState(account.active ? account.role : 'guardian');
        if (account.preferredLanguage) {
          setLanguage(account.preferredLanguage);
        }

        if (account.active) {
          setWorkspaceSyncing(true);
          try {
            const remote = await loadSchoolWorkspaceFromFirestore(
              account.role,
              u.uid,
              account.assignedClasses ?? []
            );
            if (remote) {
              setState((prev) => {
                const nextStudents = remote.students ?? prev.students;
                const nextConfig = remote.config
                  ? {
                      ...prev.config,
                      ...remote.config,
                      classSubjects: {
                        ...prev.config.classSubjects,
                        ...(remote.config.classSubjects ?? {}),
                      },
                      events: Array.isArray(remote.config.events) ? remote.config.events : prev.config.events,
                    }
                  : prev.config;
                return {
                  ...prev,
                  ...remote,
                  config: nextConfig,
                  students: nextStudents,
                };
              });
            }
            if (account.role === 'super_admin') {
              const allUsers = await listUserAccountsFromFirestore();
              setUserAccountsList(allUsers);
            }
          } catch {
            // Retain local state gracefully if remote read partially fails
          } finally {
            setWorkspaceSyncing(false);
          }

          if (account.role === 'guardian' && account.linkedStudentIds?.length) {
            setState((prev) => {
              const matched = prev.students.find((s) => account.linkedStudentIds?.includes(s.studentId));
              if (matched) {
                setActiveGuardianId(matched.guardianId);
              }
              return prev;
            });
          }

          void refreshAiUsage();
        }
      } catch (err) {
        setUserAccount(null);
        setActiveRoleState('guardian');
        notify('error', err instanceof Error ? err.message : 'Unable to verify school account.');
      } finally {
        setAuthLoadingAccount(false);
        setAuthReady(true);
      }
    });
    return unsub;
  }, [notify, refreshAiUsage, clearSignedInSessionData]);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Whole-school records are intentionally NOT persisted to localStorage or sessionStorage.

  // Only verified Super Admin can switch role previews cleanly; everyone else is locked to their Firestore role
  const setActiveRole = useCallback(
    (nextRole: UserRole) => {
      if (userAccount?.role !== 'super_admin') {
        notify('error', 'Role switching is restricted to verified Super Administrators.');
        return;
      }
      setActiveRoleState(nextRole);
    },
    [userAccount?.role, notify]
  );

  const can = useCallback(
    (permission: Permission) => {
      if (firebaseUser && userAccount && !userAccount.active) return false;
      return hasPermission(activeRole, permission, state.rolePermissions);
    },
    [activeRole, state.rolePermissions, firebaseUser, userAccount]
  );

  const actorName = userAccount?.displayName || firebaseUser?.displayName || `${activeRole.replace('_', ' ')} (Korba Office)`;

  const appendAudit = useCallback(
    (action: string, module: string, entityId: string, summary: string): AuditLogEntry => {
      const entry: AuditLogEntry = {
        id: `AUD-${Date.now()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`,
        timestamp: getNowISTIso(),
        actorName,
        actorRole: activeRole,
        action,
        module,
        entityId,
        summary,
      };
      if (effectivelyOnline && firebaseUser?.emailVerified && userAccount?.active !== false) {
        void syncAuditLogToFirestore({
          id: entry.id,
          actorRole: entry.actorRole,
          action: entry.action,
          module: entry.module,
          entityId: entry.entityId,
          summary: entry.summary,
        }).catch(() => {
          // Rule denial for non-staff Google accounts is safely ignored in local preview
        });
      }
      return entry;
    },
    [actorName, activeRole, effectivelyOnline, firebaseUser, userAccount?.active]
  );

  const enqueueOffline = useCallback(
    (
      collection: string,
      docId: string,
      op: 'create' | 'update',
      payload: Record<string, unknown>,
      summary: string
    ) => {
      setOfflineQueue((prev) => [
        {
          id: `SYNC-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          collection,
          docId,
          op,
          payload,
          summary,
          createdAt: getNowISTIso(),
        },
        ...prev,
      ]);
    },
    []
  );

  const persistEntity = useCallback(
    (
      collectionName: string,
      docId: string,
      payload: Record<string, unknown>,
      op: 'create' | 'update',
      summary: string
    ) => {
      if (effectivelyOnline && firebaseUser?.emailVerified && userAccount?.active !== false) {
        void syncEntityToFirestore(collectionName, docId, payload, op).catch(() => {
          enqueueOffline(collectionName, docId, op, payload, summary);
        });
      } else if (!effectivelyOnline) {
        enqueueOffline(collectionName, docId, op, payload, summary);
      }
    },
    [effectivelyOnline, firebaseUser?.emailVerified, userAccount?.active, enqueueOffline]
  );

  const syncOfflineQueueNow = useCallback(async () => {
    if (!effectivelyOnline) {
      notify(
        'error',
        language === 'hi'
          ? 'इंटरनेट उपलब्ध नहीं है। ड्राफ्ट सुरक्षित रूप से स्थानीय रूप में सहेजे गए हैं।'
          : 'Network offline. Drafts remain safely saved locally.'
      );
      return;
    }
    if (!firebaseUser?.emailVerified) {
      notify(
        'info',
        language === 'hi'
          ? 'कृपया ऑफ़लाइन डेटा क्लाउड में सिंक करने के लिए Google से साइन इन करें।'
          : 'Please sign in with Google first to upload queued offline drafts to Firestore.'
      );
      return;
    }

    const items = [...offlineQueue];
    let syncedCount = 0;
    const remaining: OfflineSyncEntry[] = [];

    for (const item of items) {
      try {
        await syncEntityToFirestore(item.collection, item.docId, item.payload, item.op);
        syncedCount += 1;
      } catch {
        remaining.push(item);
      }
    }

    setState((prev) => ({
      ...prev,
      attendance: prev.attendance.map((a) => ({ ...a, synced: true })),
    }));
    setOfflineQueue(remaining);

    if (remaining.length === 0) {
      notify(
        'success',
        language === 'hi'
          ? `${syncedCount} ऑफ़लाइन प्रविष्टियाँ सफलतापूर्वक क्लाउड में सिंक हुईं।`
          : `Synced ${syncedCount} offline draft entries to Firestore successfully.`
      );
    } else {
      notify(
        'info',
        `Synced ${syncedCount} items; ${remaining.length} item(s) still awaiting permission/network.`
      );
    }
  }, [effectivelyOnline, firebaseUser?.emailVerified, offlineQueue, language, notify]);

  // --- Data Hygiene & Bulk Import (B5) ---

  const clearSampleDataStartClean = useCallback(() => {
    if (!can('manage_settings')) {
      notify('error', 'Only Super Admin or Principal can reset to a clean production workspace.');
      return;
    }
    const empty = createEmptySchoolState(state.config);
    const audit = appendAudit(
      'WORKSPACE_CLEAN_RESET',
      'Settings',
      'workspace',
      'Cleared built-in sample records to start with clean school data.'
    );
    empty.auditLogs = [audit];
    setState(empty);
    persistEntity('config', 'main', empty.config as unknown as Record<string, unknown>, 'create', 'Clean workspace config');
    notify(
      'success',
      language === 'hi'
        ? 'नमूना डेटा हटाया गया। अब आप वास्तविक विद्यार्थियों की जानकारी जोड़ या आयात कर सकते हैं।'
        : 'Sample data cleared. Workspace is now clean and ready for real school records.'
    );
  }, [can, state.config, appendAudit, persistEntity, notify, language]);

  const loadSamplePreviewData = useCallback(() => {
    if (!can('manage_settings')) return;
    const sample = createInitialSchoolState();
    setState(sample);
    notify('info', 'Sample preview dataset restored.');
  }, [can, notify]);

  const importStudentsFromCsv = useCallback(
    (csvText: string): { importedCount: number; errors: string[] } => {
      if (!can('manage_admissions')) {
        notify('error', 'Permission denied for importing students.');
        return { importedCount: 0, errors: ['Permission denied'] };
      }
      const { imported, errors } = parseStudentsCsv(csvText, state.config.activeSession, state.students, state.config);
      if (imported.length === 0) {
        notify('error', errors[0] || 'No valid student rows found in CSV.');
        return { importedCount: 0, errors };
      }
      const audit = appendAudit(
        'STUDENTS_CSV_IMPORTED',
        'Students',
        `BULK-${Date.now()}`,
        `Imported ${imported.length} student record(s) from CSV/Excel (${errors.length} row(s) skipped).`
      );
      setState((prev) => ({
        ...prev,
        students: [...imported, ...prev.students],
        auditLogs: [audit, ...prev.auditLogs],
      }));
      for (const s of imported) {
        persistEntity('students', s.studentId, s as unknown as Record<string, unknown>, 'create', `Imported ${s.fullName}`);
      }
      notify(
        'success',
        `Imported ${imported.length} student(s)${errors.length ? ` (${errors.length} row error(s) listed)` : ''}.`
      );
      return { importedCount: imported.length, errors };
    },
    [can, state.config, state.students, appendAudit, persistEntity, notify]
  );

  // --- Core Domain Actions ---

  const submitAdmissionApplication = useCallback(
    (payload: Omit<AdmissionApplication, 'id' | 'applicationNo' | 'stage' | 'createdAt' | 'createdBy'>) => {
      if (!can('manage_admissions')) {
        notify('error', 'Permission denied for admissions.');
        return;
      }
      if (!payload.dob || !/^\d{4}-\d{2}-\d{2}$/.test(payload.dob)) {
        notify('error', 'Compulsory Date of Birth (YYYY-MM-DD) is required.');
        return;
      }
      const appNo = generateUniqueDocCode(
        'APP',
        state.admissions.map((a) => a.applicationNo)
      );
      const newApp: AdmissionApplication = {
        ...payload,
        id: appNo,
        applicationNo: appNo,
        stage: 'application',
        createdAt: getTodayIST(),
        createdBy: actorName,
      };
      const audit = appendAudit(
        'ADMISSION_APPLIED',
        'Admissions',
        appNo,
        `Created ${payload.entryMode} application for ${payload.studentName} (${payload.applyingClass}).`
      );
      setState((prev) => ({
        ...prev,
        admissions: [newApp, ...prev.admissions],
        auditLogs: [audit, ...prev.auditLogs],
      }));
      persistEntity('admissions', appNo, newApp as unknown as Record<string, unknown>, 'create', `Admission ${appNo}`);
      notify('success', `Application ${appNo} created for ${payload.studentName}.`);
    },
    [can, state.admissions, actorName, appendAudit, persistEntity, notify]
  );

  const submitPublicAdmissionEnquiry = useCallback(
    (payload: {
      studentName: string;
      dob: string;
      applyingClass: string;
      fatherName: string;
      motherName?: string;
      primaryPhone: string;
      address: string;
      whatsappAvailable: boolean;
      preferredLanguage: Language;
      consentPurposes?: ConsentPurpose[];
      consentNoticeVersion?: string;
      consentUpdatesOptIn?: boolean;
    }): AdmissionApplication => {
      const appNo = generateUniqueDocCode(
        'ENQ',
        state.admissions.map((a) => a.applicationNo)
      );
      const cleanPhone = normalizeIndianPhone(payload.primaryPhone);
      const todayIST = getTodayIST();
      const newApp: AdmissionApplication = {
        id: appNo,
        applicationNo: appNo,
        stage: 'enquiry',
        entryMode: 'online',
        studentName: payload.studentName.trim(),
        dob: payload.dob,
        gender: 'Not Specified',
        applyingClass: payload.applyingClass,
        sectionPreference: 'A',
        fatherName: payload.fatherName.trim(),
        motherName: (payload.motherName ?? '').trim(),
        primaryPhone: cleanPhone,
        address: payload.address.trim() || 'I.T.I. Rampur, Korba, Chhattisgarh',
        whatsappAvailable: payload.whatsappAvailable,
        preferredLanguage: payload.preferredLanguage,
        preferredChannel: payload.whatsappAvailable ? 'whatsapp' : 'sms',
        documentsChecked: {
          birthCertificate: false,
          previousRecords: false,
          transferCertificate: false,
          photographs: false,
        },
        admissionFeePaid: false,
        createdAt: todayIST,
        createdBy: 'Public Website Enquiry',
      };

      const officeAlertNotice: SchoolNotice = {
        id: `NTC-${appNo}`,
        titleEn: `New Website Admission Enquiry: ${newApp.studentName} (${newApp.applyingClass})`,
        titleHi: `नई वेबसाइट प्रवेश पूछताछ: ${newApp.studentName} (${newApp.applyingClass})`,
        bodyEn: `Ref ${appNo} | Father/Guardian: ${newApp.fatherName} | Phone: ${cleanPhone} | Received on ${todayIST}.`,
        bodyHi: `संदर्भ ${appNo} | अभिभावक: ${newApp.fatherName} | फ़ोन: ${cleanPhone} | दिनांक ${todayIST}।`,
        audience: 'teachers',
        priority: 'important',
        publishedAt: todayIST,
        createdBy: 'Website Enquiry Desk',
        acknowledgedBy: [],
      };

      if (effectivelyOnline) {
        void submitPublicEnquiryToFirestore({
          id: newApp.id,
          applicationNo: newApp.applicationNo,
          studentName: newApp.studentName,
          dob: newApp.dob,
          applyingClass: newApp.applyingClass,
          fatherName: newApp.fatherName,
          motherName: newApp.motherName,
          primaryPhone: cleanPhone,
          address: newApp.address,
          whatsappAvailable: newApp.whatsappAvailable,
          preferredLanguage: newApp.preferredLanguage,
          consentPurposes: payload.consentPurposes ?? ['admissions_processing'],
          consentNoticeVersion: payload.consentNoticeVersion ?? CONSENT_NOTICE_VERSION,
          consentUpdatesOptIn: Boolean(payload.consentUpdatesOptIn),
        }).catch(() => {
          enqueueOffline('admissions', newApp.id, 'create', newApp as unknown as Record<string, unknown>, `Public enquiry ${appNo}`);
        });
      }

      const audit = appendAudit(
        'PUBLIC_ENQUIRY_SUBMITTED',
        'Admissions',
        appNo,
        `Public website admission enquiry ${appNo} submitted for ${newApp.studentName} (${newApp.applyingClass}).`
      );
      setState((prev) => ({
        ...prev,
        admissions: [newApp, ...prev.admissions],
        notices: [officeAlertNotice, ...prev.notices],
        auditLogs: [audit, ...prev.auditLogs],
      }));
      notify('success', `Admission enquiry ${appNo} saved and office alerted for ${newApp.studentName}.`);
      return newApp;
    },
    [state.admissions, effectivelyOnline, enqueueOffline, appendAudit, notify]
  );

  const approveAndEnrollAdmission = useCallback(
    (applicationId: string) => {
      if (!can('manage_admissions')) {
        notify('error', 'Permission denied for admission approval.');
        return;
      }
      const app = state.admissions.find((a) => a.id === applicationId);
      if (!app || app.stage === 'enrolled') return;

      const permanentId = generatePermanentStudentId(
        state.config.activeSession,
        state.students.map((s) => s.studentId)
      );
      const admissionNo = generateUniqueDocCode(
        'ADM',
        state.students.map((s) => s.admissionNo)
      );
      const classRoll =
        state.students.filter((s) => s.className === app.applyingClass && s.section === (app.sectionPreference || 'A')).length + 1;

      // B10: Link siblings automatically by normalized 10-digit parent mobile
      const existingSiblingGuardian = findGuardianByPhone(state.students, app.primaryPhone);
      const guardianId =
        existingSiblingGuardian?.guardianId ??
        generateUniqueDocCode(
          'GRD',
          state.students.map((s) => s.guardianId)
        );

      const newStudent: Student = {
        studentId: permanentId,
        admissionNo,
        fullName: app.studentName,
        dob: app.dob,
        gender: app.gender,
        address: app.address,
        admissionDate: getTodayIST(),
        session: state.config.activeSession,
        className: app.applyingClass,
        section: app.sectionPreference || 'A',
        rollNumber: classRoll,
        subjects: getSubjectsForClass(app.applyingClass, state.config), // B11
        status: 'active',
        guardianId,
        guardianUid: existingSiblingGuardian?.guardianUid,
        fatherName: app.fatherName,
        motherName: app.motherName,
        primaryGuardianName: app.fatherName || app.motherName,
        relationship: 'Parent/Guardian',
        primaryPhone: normalizeIndianPhone(app.primaryPhone),
        emergencyContact: normalizeIndianPhone(app.primaryPhone),
        whatsappAvailable: app.whatsappAvailable,
        smsAvailable: true,
        internetAvailable: app.preferredChannel === 'app',
        guardianTier: app.preferredChannel === 'app' ? 'digital' : app.whatsappAvailable ? 'whatsapp_basic' : 'non_digital',
        preferredLanguage: app.preferredLanguage,
        preferredChannel: app.preferredChannel,
        documents: { ...app.documentsChecked },
        concessionPercent: existingSiblingGuardian ? 10 : 0,
        scholarshipTag: existingSiblingGuardian ? `Sibling Linked (${existingSiblingGuardian.matchedStudentName})` : undefined,
        promotionHistory: [],
      };

      const updatedApp: AdmissionApplication = {
        ...app,
        stage: 'enrolled',
        enrolledStudentId: permanentId,
      };

      const audit = appendAudit(
        'STUDENT_ENROLLED',
        'Admissions',
        permanentId,
        `Approved ${app.applicationNo}, assigned ${permanentId} (${app.applyingClass}-${newStudent.section})${existingSiblingGuardian ? ` & linked sibling to guardian ${guardianId}` : ''}.`
      );
      setState((prev) => ({
        ...prev,
        students: [newStudent, ...prev.students],
        admissions: prev.admissions.map((a) => (a.id === applicationId ? updatedApp : a)),
        auditLogs: [audit, ...prev.auditLogs],
      }));
      persistEntity('students', permanentId, newStudent as unknown as Record<string, unknown>, 'create', `Enroll ${newStudent.fullName}`);
      persistEntity('admissions', applicationId, updatedApp as unknown as Record<string, unknown>, 'create', `Update admission ${applicationId}`);
      notify(
        'success',
        `Enrolled ${app.studentName} (${permanentId})${existingSiblingGuardian ? ` — linked to sibling guardian ${guardianId}.` : '.'}`
      );
    },
    [can, state.admissions, state.config, state.students, appendAudit, persistEntity, notify]
  );

  const promoteStudentById = useCallback(
    (studentId: string, nextSession: string, nextClass: string, nextSection: string) => {
      if (!can('promote_students')) {
        notify('error', 'Only authorized administrators or Principal can promote students.');
        return;
      }
      const student = state.students.find((s) => s.studentId === studentId);
      if (!student) return;
      const promotedBase = promoteStudentPreservingIdentity(student, nextSession, nextClass, nextSection, actorName);
      const promoted: Student = {
        ...promotedBase,
        subjects: getSubjectsForClass(nextClass, state.config),
      };
      const audit = appendAudit(
        'STUDENT_PROMOTED',
        'Students',
        studentId,
        `Promoted ${student.fullName} (${studentId}) from ${student.className} to ${nextClass}-${nextSection} (${nextSession}).`
      );
      setState((prev) => ({
        ...prev,
        students: prev.students.map((s) => (s.studentId === studentId ? promoted : s)),
        auditLogs: [audit, ...prev.auditLogs],
      }));
      persistEntity('students', studentId, promoted as unknown as Record<string, unknown>, 'update', `Promote ${student.fullName}`);
      notify('success', `${student.fullName} promoted to ${nextClass}-${nextSection} preserving ID ${studentId}.`);
    },
    [can, state.students, state.config, actorName, appendAudit, persistEntity, notify]
  );

  const updateStudentProfileDetails = useCallback(
    (
      studentId: string,
      patch: Partial<
        Pick<
          Student,
          | 'fullNameHi'
          | 'penId'
          | 'apaarId'
          | 'house'
          | 'medium'
          | 'bloodGroup'
          | 'address'
          | 'fatherOccupation'
          | 'motherOccupation'
          | 'emergencyContact'
          | 'accessibilityNotes'
          | 'pickupStop'
          | 'documents'
          | 'healthProfile'
          | 'tcDetails'
          | 'status'
        >
      >
    ) => {
      const section = patch.healthProfile ? 'health' : patch.documents ? 'documents' : 'core';
      if (!canEditStudentProfileSection(activeRole, section)) {
        notify('error', 'Your current role does not have permission to edit this student profile section.');
        return;
      }
      if (patch.healthProfile && !isHealthRecordAuthorized(activeRole)) {
        notify('error', 'Health records can only be updated by Principal, Super Admin, or Health Room staff.');
        return;
      }
      const student = state.students.find((s) => s.studentId === studentId);
      if (!student) return;

      const updated: Student = {
        ...student,
        ...patch,
        documents: patch.documents ? { ...student.documents, ...patch.documents } : student.documents,
        healthProfile: patch.healthProfile ? { ...(student.healthProfile ?? {}), ...patch.healthProfile } : student.healthProfile,
        tcDetails: patch.tcDetails ? { ...(student.tcDetails ?? {}), ...patch.tcDetails } : student.tcDetails,
      };

      const audit = appendAudit(
        'STUDENT_PROFILE_UPDATED',
        'Students',
        studentId,
        `Updated ${section} profile fields for ${student.fullName} (${studentId}).`
      );
      setState((prev) => ({
        ...prev,
        students: prev.students.map((s) => (s.studentId === studentId ? updated : s)),
        auditLogs: [audit, ...prev.auditLogs],
      }));
      if (patch.healthProfile || (patch.bloodGroup !== undefined && isHealthRecordAuthorized(activeRole))) {
        if (effectivelyOnline && firebaseUser?.emailVerified) {
          void syncHealthRecordToFirestore(studentId, {
            bloodGroup: updated.bloodGroup,
            healthProfile: updated.healthProfile,
            healthCheckups: updated.healthCheckups,
          }).catch(() => {
            // Non-blocking in offline preview
          });
        }
      }
      const { healthProfile: _hp, healthCheckups: _hc, ...studentDocPayload } = updated;
      persistEntity('students', studentId, studentDocPayload as unknown as Record<string, unknown>, 'update', `Update ${student.fullName}`);
      notify('success', `Saved profile updates for ${student.fullName}.`);
    },
    [activeRole, state.students, appendAudit, persistEntity, notify, effectivelyOnline, firebaseUser?.emailVerified]
  );

  const updateStudentTransferCertificateDetails = useCallback(
    (studentId: string, tcDetails: TransferCertificateDetails) => {
      if (!can('manage_admissions') && !can('promote_students')) {
        notify('error', 'Permission denied to update Transfer Certificate details.');
        return;
      }
      const student = state.students.find((s) => s.studentId === studentId);
      if (!student) return;
      const mergedTc: TransferCertificateDetails = {
        ...student.tcDetails,
        ...tcDetails,
      };
      const updated: Student = {
        ...student,
        tcDetails: mergedTc,
      };
      const audit = appendAudit(
        'TC_DETAILS_UPDATED',
        'Documents',
        studentId,
        `Updated Transfer Certificate details for ${student.fullName} (Leaving Date: ${mergedTc.leavingDate || 'N/A'}).`
      );
      setState((prev) => ({
        ...prev,
        students: prev.students.map((s) => (s.studentId === studentId ? updated : s)),
        auditLogs: [audit, ...prev.auditLogs],
      }));
      persistEntity('students', studentId, updated as unknown as Record<string, unknown>, 'update', `TC details ${studentId}`);
      notify('success', `Saved Transfer Certificate details for ${student.fullName}.`);
    },
    [can, state.students, appendAudit, persistEntity, notify]
  );

  const addStudentAuthorizedPickup = useCallback(
    (studentId: string, payload: Omit<AuthorizedPickupPerson, 'id'>) => {
      if (!canEditStudentProfileSection(activeRole, 'pickups')) {
        notify('error', 'Permission denied to update authorized pickup list.');
        return;
      }
      const student = state.students.find((s) => s.studentId === studentId);
      if (!student) return;
      const newPickup: AuthorizedPickupPerson = {
        ...payload,
        id: `PKP-${Date.now().toString().slice(-5)}`,
        name: payload.name.trim(),
        relationship: payload.relationship.trim(),
        phone: payload.phone.trim(),
        idNote: payload.idNote?.trim() || undefined,
      };
      const updated = { ...student, authorizedPickups: [...(student.authorizedPickups ?? []), newPickup] };
      const audit = appendAudit(
        'AUTHORIZED_PICKUP_ADDED',
        'Students',
        studentId,
        `Added authorized pickup ${newPickup.name} (${newPickup.relationship}) for ${student.fullName}.`
      );
      setState((prev) => ({
        ...prev,
        students: prev.students.map((s) => (s.studentId === studentId ? updated : s)),
        auditLogs: [audit, ...prev.auditLogs],
      }));
      persistEntity('students', studentId, updated as unknown as Record<string, unknown>, 'update', `Pickup ${student.fullName}`);
      notify('success', `Added ${newPickup.name} to authorized pickup list.`);
    },
    [activeRole, state.students, appendAudit, persistEntity, notify]
  );

  const removeStudentAuthorizedPickup = useCallback(
    (studentId: string, pickupId: string) => {
      if (!canEditStudentProfileSection(activeRole, 'pickups')) {
        notify('error', 'Permission denied to modify authorized pickup list.');
        return;
      }
      const student = state.students.find((s) => s.studentId === studentId);
      if (!student) return;
      const updated = {
        ...student,
        authorizedPickups: (student.authorizedPickups ?? []).filter((p) => p.id !== pickupId),
      };
      const audit = appendAudit(
        'AUTHORIZED_PICKUP_REMOVED',
        'Students',
        studentId,
        `Removed pickup entry ${pickupId} from ${student.fullName}.`
      );
      setState((prev) => ({
        ...prev,
        students: prev.students.map((s) => (s.studentId === studentId ? updated : s)),
        auditLogs: [audit, ...prev.auditLogs],
      }));
      persistEntity('students', studentId, updated as unknown as Record<string, unknown>, 'update', `Remove pickup ${studentId}`);
      notify('info', 'Removed authorized pickup contact.');
    },
    [activeRole, state.students, appendAudit, persistEntity, notify]
  );

  const addStudentHealthCheckup = useCallback(
    (studentId: string, payload: Omit<HealthCheckupRecord, 'id'>) => {
      if (!canEditStudentProfileSection(activeRole, 'health') || !isHealthRecordAuthorized(activeRole)) {
        notify('error', 'Health checkups are restricted to Principal, Super Admin, and Health Room staff.');
        return;
      }
      const student = state.students.find((s) => s.studentId === studentId);
      if (!student) return;
      const entry: HealthCheckupRecord = {
        ...payload,
        id: `HCK-${Date.now().toString().slice(-5)}`,
      };
      const nextCheckups = [entry, ...(student.healthCheckups ?? [])];
      const updated = { ...student, healthCheckups: nextCheckups };
      const audit = appendAudit(
        'HEALTH_CHECKUP_LOGGED',
        'Health Room',
        studentId,
        `Recorded health checkup (${entry.heightCm}cm, ${entry.weightKg}kg) for ${student.fullName}.`
      );
      setState((prev) => ({
        ...prev,
        students: prev.students.map((s) => (s.studentId === studentId ? updated : s)),
        auditLogs: [audit, ...prev.auditLogs],
      }));
      if (effectivelyOnline && firebaseUser?.emailVerified) {
        void syncHealthRecordToFirestore(studentId, {
          bloodGroup: updated.bloodGroup,
          healthProfile: updated.healthProfile,
          healthCheckups: nextCheckups,
        }).catch(() => {
          // Non-blocking fallback
        });
      }
      notify('success', `Health checkup recorded for ${student.fullName}.`);
    },
    [activeRole, state.students, appendAudit, notify, effectivelyOnline, firebaseUser?.emailVerified]
  );

  const addStudentObservationNote = useCallback(
    (
      studentId: string,
      payload: Omit<StudentObservationNote, 'id' | 'authorName' | 'date'> & { date?: string }
    ) => {
      if (!canEditStudentProfileSection(activeRole, 'notes')) {
        notify('error', 'Permission denied to add PTM or teacher observation notes.');
        return;
      }
      const student = state.students.find((s) => s.studentId === studentId);
      if (!student) return;
      const entry: StudentObservationNote = {
        id: `OBS-${Date.now().toString().slice(-5)}`,
        date: payload.date || getTodayIST(),
        category: payload.category,
        title: payload.title.trim(),
        note: payload.note.trim(),
        authorName: actorName,
        parentAttended: payload.parentAttended,
      };
      const updated = { ...student, observationNotes: [entry, ...(student.observationNotes ?? [])] };
      const audit = appendAudit(
        'STUDENT_NOTE_LOGGED',
        'Students',
        studentId,
        `Added ${entry.category} note "${entry.title}" for ${student.fullName}.`
      );
      setState((prev) => ({
        ...prev,
        students: prev.students.map((s) => (s.studentId === studentId ? updated : s)),
        auditLogs: [audit, ...prev.auditLogs],
      }));
      persistEntity('students', studentId, updated as unknown as Record<string, unknown>, 'update', `Note ${studentId}`);
      notify('success', `Saved note "${entry.title}" for ${student.fullName}.`);
    },
    [activeRole, state.students, actorName, appendAudit, persistEntity, notify]
  );

  const addStudentAchievement = useCallback(
    (studentId: string, payload: Omit<StudentAchievement, 'id'>) => {
      if (!canEditStudentProfileSection(activeRole, 'achievements')) {
        notify('error', 'Permission denied to record student achievements.');
        return;
      }
      const student = state.students.find((s) => s.studentId === studentId);
      if (!student) return;
      const entry: StudentAchievement = {
        ...payload,
        id: `ACH-${Date.now().toString().slice(-5)}`,
        title: payload.title.trim(),
        level: payload.level.trim(),
        remarks: payload.remarks?.trim() || undefined,
      };
      const updated = { ...student, achievements: [entry, ...(student.achievements ?? [])] };
      const audit = appendAudit(
        'STUDENT_ACHIEVEMENT_ADDED',
        'Students',
        studentId,
        `Recorded ${entry.category} achievement "${entry.title}" for ${student.fullName}.`
      );
      setState((prev) => ({
        ...prev,
        students: prev.students.map((s) => (s.studentId === studentId ? updated : s)),
        auditLogs: [audit, ...prev.auditLogs],
      }));
      persistEntity('students', studentId, updated as unknown as Record<string, unknown>, 'update', `Achievement ${studentId}`);
      notify('success', `Added achievement "${entry.title}" for ${student.fullName}.`);
    },
    [activeRole, state.students, appendAudit, persistEntity, notify]
  );

  const recordIssuedCertificate = useCallback(
    (studentId: string, certKind: IssuedCertificateRecord['certKind']) => {
      const student = state.students.find((s) => s.studentId === studentId);
      if (!student) return;
      const prefix =
        certKind === 'Bonafide Certificate' ? 'BON' : certKind === 'Transfer Certificate' ? 'TC' : 'CHR';
      const existingCerts = student.issuedCertificates ?? [];
      const seq = String(existingCerts.length + 1).padStart(3, '0');
      const entropy = Math.random().toString(36).slice(2, 5).toUpperCase();
      const entry: IssuedCertificateRecord = {
        id: `CRT-${Date.now().toString().slice(-5)}-${entropy}`,
        serialNo: `SXPS/${prefix}/${state.config.activeSession.split('-')[0]}/${seq}-${entropy}`,
        certKind,
        issuedAt: getTodayIST(),
        issuedBy: actorName,
      };
      const updated = { ...student, issuedCertificates: [entry, ...existingCerts] };
      const audit = appendAudit(
        'CERTIFICATE_ISSUED',
        'Documents',
        studentId,
        `Logged ${certKind} (${entry.serialNo}) for ${student.fullName}.`
      );
      setState((prev) => ({
        ...prev,
        students: prev.students.map((s) => (s.studentId === studentId ? updated : s)),
        auditLogs: [audit, ...prev.auditLogs],
      }));
      persistEntity('students', studentId, updated as unknown as Record<string, unknown>, 'update', `Certificate ${entry.serialNo}`);
    },
    [state.students, state.config.activeSession, actorName, appendAudit, persistEntity]
  );

  const saveClassAttendance = useCallback(
    (date: string, entries: { studentId: string; status: AttendanceStatus; remarks?: string }[]) => {
      if (!can('mark_attendance')) {
        notify('error', 'Permission denied for marking attendance.');
        return;
      }
      const allowCorrection = can('correct_attendance');
      let updatedAttendance = [...state.attendance];
      let createdCount = 0;
      let correctedCount = 0;
      let blockedCount = 0;
      const newJobs = [...state.notifications];
      let queuedAlerts = 0;
      const changedRecords: { rec: SchoolState['attendance'][number]; op: 'create' | 'update' }[] = [];

      for (const item of entries) {
        const student = state.students.find((s) => s.studentId === item.studentId);
        if (!student) continue;

        const recordPayload = {
          id: makeAttendanceId(student.studentId, date),
          studentId: student.studentId,
          guardianId: student.guardianId,
          className: student.className,
          section: student.section,
          date,
          status: item.status,
          remarks: item.remarks,
          markedBy: actorName,
          markedAt: getNowISTIso(),
          synced: effectivelyOnline,
        };

        const res = upsertAttendancePreventingDuplicates(updatedAttendance, recordPayload, allowCorrection);
        updatedAttendance = res.records;
        if (res.status === 'created') {
          createdCount += 1;
          changedRecords.push({ rec: recordPayload, op: 'create' });
        } else if (res.status === 'corrected') {
          correctedCount += 1;
          changedRecords.push({ rec: recordPayload, op: 'update' });
        } else {
          blockedCount += 1;
        }

        if (shouldTriggerAttendanceAlert(item.status, state.communicationPolicy) && res.status !== 'duplicate_blocked') {
          const monthSpend = calculateMonthlySpend(newJobs, getBillingMonth()).totalSpendInr;
          const isLate = item.status === 'late';
          const statusLabelEn = isLate ? 'Late' : item.status === 'half_day' ? 'Half-Day' : 'Absent';
          const statusLabelHi = isLate
            ? 'देरी से उपस्थित (Late)'
            : item.status === 'half_day'
              ? 'अर्ध-दिवस (Half-Day)'
              : 'अनुपस्थित (Absent)';
          const auto = createOptimizedNotifications(newJobs, {
            eventType: isLate ? 'student_late' : 'student_absent',
            student,
            priority: 'important',
            policy: state.communicationPolicy,
            currentMonthSpendInr: monthSpend,
            idempotencyKey: `att_${item.status}_${student.studentId}_${date}`,
            messageHi: `नमस्ते ${student.primaryGuardianName} जी, आपका बच्चा ${student.fullName} (${student.className}-${student.section}) दिनांक ${date} को विद्यालय में ${statusLabelHi} दर्ज हुआ है। कृपया कारण सूचित करें। — ${state.config.schoolNameHi}`,
            messageEn: `Dear ${student.primaryGuardianName}, ${student.fullName} (${student.className}-${student.section}) is marked ${statusLabelEn} on ${date}. Please inform the school office. — ${state.config.schoolName}`,
          });
          if (auto.jobs.length > 0) {
            newJobs.unshift(...auto.jobs);
            queuedAlerts += auto.jobs.filter((j) => j.deliveryStatus !== 'suppressed').length;
            for (const j of auto.jobs) {
              persistEntity('notifications', j.id, j as unknown as Record<string, unknown>, 'create', `Alert ${j.id}`);
            }
          }
        }
      }

      const audit = appendAudit(
        'ATTENDANCE_RECORDED',
        'Attendance',
        date,
        `Marked attendance for ${date}: ${createdCount} new, ${correctedCount} corrected, ${blockedCount} duplicates blocked, ${queuedAlerts} exception alert(s) queued (routine present skipped).`
      );

      setState((prev) => ({
        ...prev,
        attendance: updatedAttendance,
        notifications: newJobs,
        auditLogs: [audit, ...prev.auditLogs],
      }));

      for (const ch of changedRecords) {
        persistEntity(
          'attendance',
          ch.rec.id,
          ch.rec as unknown as Record<string, unknown>,
          ch.op,
          `Attendance ${ch.rec.studentId} (${date})`
        );
      }

      notify(
        blockedCount > 0 && createdCount === 0 && correctedCount === 0 ? 'info' : 'success',
        `Saved attendance (${createdCount} new, ${correctedCount} updated${blockedCount ? `, ${blockedCount} duplicate locked` : ''}). ${queuedAlerts} exception alert(s) queued; routine present alerts skipped.`
      );
    },
    [
      can,
      state.attendance,
      state.notifications,
      state.students,
      state.communicationPolicy,
      state.config.schoolName,
      state.config.schoolNameHi,
      actorName,
      effectivelyOnline,
      appendAudit,
      persistEntity,
      notify,
    ]
  );

  // --- Fee Structures Editor (B6) & Collections (B7) ---

  const upsertFeeStructure = useCallback(
    (structure: FeeStructure) => {
      if (!can('collect_fees') && !can('manage_settings')) {
        notify('error', 'Only Accountant / Principal / Super Admin can update Fee Structures.');
        return;
      }
      const existing = state.feeStructures.some((f) => f.id === structure.id || (f.className === structure.className && f.session === structure.session));
      const cleanId =
        structure.id ||
        `FS-${structure.className.replace(/\s+/g, '').toUpperCase()}-${structure.session.split('-')[0]}`;
      const record: FeeStructure = { ...structure, id: cleanId };

      const audit = appendAudit(
        'FEE_STRUCTURE_SAVED',
        'Fees',
        cleanId,
        `Saved fee structure for ${record.className} (${record.session}): Tuition ₹${record.tuitionAnnual}, Exam ₹${record.examFee}.`
      );
      setState((prev) => ({
        ...prev,
        feeStructures: existing
          ? prev.feeStructures.map((f) =>
              f.id === record.id || (f.className === record.className && f.session === record.session) ? record : f
            )
          : [...prev.feeStructures, record],
        auditLogs: [audit, ...prev.auditLogs],
      }));
      persistEntity(
        'fee_structures',
        record.id,
        record as unknown as Record<string, unknown>,
        'create',
        `Fee slab ${record.className}`
      );
      notify('success', `Saved fee slab for ${record.className} (${record.session}).`);
    },
    [can, state.feeStructures, appendAudit, persistEntity, notify]
  );

  const collectFeePayment = useCallback(
    (payload: {
      studentId: string;
      amount: number;
      paymentMode: FeeTransaction['paymentMode'];
      referenceNo?: string;
      feeHead: string;
      notes?: string;
    }): FeeTransaction | null => {
      if (!can('collect_fees')) {
        notify('error', 'Only Accountant / Principal / Super Admin can collect fees.');
        return null;
      }
      if (!Number.isFinite(payload.amount) || payload.amount <= 0) {
        notify('error', 'Fee amount must be greater than ₹0.');
        return null;
      }
      const student = state.students.find((s) => s.studentId === payload.studentId);
      if (!student) {
        notify('error', 'Student not found.');
        return null;
      }
      const receiptNumber = generateReceiptNumber(
        state.config.activeSession,
        state.feeTransactions.map((t) => t.receiptNumber),
        'RCP'
      );
      const tx: FeeTransaction = {
        id: receiptNumber,
        receiptNumber,
        studentId: student.studentId,
        guardianId: student.guardianId,
        session: state.config.activeSession,
        entryType: 'payment',
        amount: Math.round(payload.amount),
        paymentMode: payload.paymentMode,
        referenceNo: payload.referenceNo?.trim() || undefined,
        feeHead: payload.feeHead.trim() || 'Tuition Fee',
        date: getTodayIST(),
        receivedBy: actorName,
        notes: payload.notes?.trim() || undefined,
      };

      const monthSpend = calculateMonthlySpend(state.notifications, getBillingMonth()).totalSpendInr;
      const auto = createOptimizedNotifications(state.notifications, {
        eventType: 'fee_received',
        student,
        priority: 'important',
        policy: state.communicationPolicy,
        currentMonthSpendInr: monthSpend,
        documentRef: { type: 'fee_receipt', id: receiptNumber },
        idempotencyKey: `fee_${receiptNumber}`,
        messageHi: `रसीद ${receiptNumber}: ${student.fullName} की ₹${tx.amount} फ़ीस (${tx.feeHead}, ${tx.paymentMode.toUpperCase()}) प्राप्त हुई। डिजिटल रसीद पोर्टल में उपलब्ध है।`,
        messageEn: `Receipt ${receiptNumber}: Received ₹${tx.amount} for ${student.fullName} (${tx.feeHead}, ${tx.paymentMode.toUpperCase()}). Digital receipt ready in Parent Portal.`,
      });

      const audit = appendAudit(
        'FEE_COLLECTED',
        'Fees',
        receiptNumber,
        `Collected ₹${tx.amount} (${tx.paymentMode}) for ${student.fullName} (${student.studentId}).`
      );

      setState((prev) => ({
        ...prev,
        feeTransactions: [tx, ...prev.feeTransactions],
        notifications: auto.jobs.length > 0 ? [...auto.jobs, ...prev.notifications] : prev.notifications,
        auditLogs: [audit, ...prev.auditLogs],
      }));

      persistEntity('fee_transactions', tx.id, tx as unknown as Record<string, unknown>, 'create', `Receipt ${receiptNumber}`);
      for (const j of auto.jobs) {
        persistEntity('notifications', j.id, j as unknown as Record<string, unknown>, 'create', `Fee alert ${j.id}`);
      }
      notify('success', `Receipt ${receiptNumber} recorded (₹${tx.amount}). Short notification with secure portal receipt link queued.`);
      return tx;
    },
    [can, state.students, state.config.activeSession, state.feeTransactions, state.notifications, state.communicationPolicy, actorName, appendAudit, persistEntity, notify]
  );

  const reverseFeeTransaction = useCallback(
    (receiptNumber: string, reason: string) => {
      if (!can('reverse_fees')) {
        notify('error', 'Permission denied for fee reversals.');
        return;
      }
      const original = state.feeTransactions.find((t) => t.receiptNumber === receiptNumber);
      if (!original || original.entryType !== 'payment') {
        notify('error', 'Only confirmed payment receipts can be reversed.');
        return;
      }
      if (state.feeTransactions.some((t) => t.reversedReceiptNumber === receiptNumber)) {
        notify('info', `Receipt ${receiptNumber} has already been reversed.`);
        return;
      }
      const rev = createImmutableReversal(
        original,
        reason,
        actorName,
        state.config.activeSession,
        state.feeTransactions.map((t) => t.receiptNumber)
      );
      const audit = appendAudit(
        'FEE_REVERSED',
        'Fees',
        rev.receiptNumber,
        `Recorded immutable reversal ${rev.receiptNumber} for ${receiptNumber}: ${reason}`
      );
      setState((prev) => ({
        ...prev,
        feeTransactions: [rev, ...prev.feeTransactions],
        auditLogs: [audit, ...prev.auditLogs],
      }));
      persistEntity('fee_transactions', rev.id, rev as unknown as Record<string, unknown>, 'create', `Reversal ${rev.receiptNumber}`);
      notify('success', `Immutable reversal ${rev.receiptNumber} recorded. Original receipt ${receiptNumber} preserved in ledger.`);
    },
    [can, state.feeTransactions, state.config.activeSession, actorName, appendAudit, persistEntity, notify]
  );

  const addExpenseEntry = useCallback(
    (payload: Omit<ExpenseEntry, 'id' | 'voucherNo' | 'approvedBy'>) => {
      if (!can('manage_expenses')) {
        notify('error', 'Permission denied for recording expenses.');
        return;
      }
      const voucherNo = generateUniqueDocCode(
        'PV',
        state.expenses.map((e) => e.voucherNo)
      );
      const entry: ExpenseEntry = {
        ...payload,
        id: voucherNo,
        voucherNo,
        approvedBy: actorName,
      };
      const audit = appendAudit(
        'EXPENSE_RECORDED',
        'Accounting',
        voucherNo,
        `Recorded expense ₹${payload.amount} (${payload.category} — ${payload.vendor}).`
      );
      setState((prev) => ({
        ...prev,
        expenses: [entry, ...prev.expenses],
        auditLogs: [audit, ...prev.auditLogs],
      }));
      persistEntity('expenses', entry.id, entry as unknown as Record<string, unknown>, 'create', `Voucher ${voucherNo}`);
      notify('success', `Expense voucher ${voucherNo} saved.`);
    },
    [can, state.expenses, actorName, appendAudit, persistEntity, notify]
  );

  const saveExamResult = useCallback(
    (payload: { studentId: string; examName: string; marks: SubjectMark[]; teacherRemark: string }) => {
      if (!can('enter_marks')) {
        notify('error', 'Permission denied for entering marks.');
        return;
      }
      const student = state.students.find((s) => s.studentId === payload.studentId);
      if (!student) return;

      const calc = evaluateExamMarks(payload.marks, state.config.gradingRules);
      const realAttendance = calculateAttendancePercentage(state.attendance, student.studentId);
      const id = `EX-${Date.now()}-${student.studentId}`;
      const newResult = {
        id,
        examId: `TERM-${state.config.activeSession}`,
        examName: payload.examName,
        session: state.config.activeSession,
        studentId: student.studentId,
        guardianId: student.guardianId,
        className: student.className,
        section: student.section,
        marks: payload.marks,
        ...calc,
        attendancePercent: realAttendance.percentage, // B13 real calculated attendance
        teacherRemark: payload.teacherRemark,
        status: 'submitted' as const,
        enteredBy: actorName,
      };
      const audit = appendAudit(
        'EXAM_MARKS_ENTERED',
        'Examinations',
        id,
        `Entered marks for ${student.fullName}: ${calc.percentage}% (Grade ${calc.grade}), Attendance ${realAttendance.percentage}%, awaiting Principal approval.`
      );
      setState((prev) => ({
        ...prev,
        examResults: [newResult, ...prev.examResults],
        auditLogs: [audit, ...prev.auditLogs],
      }));
      persistEntity('exam_results', id, newResult as unknown as Record<string, unknown>, 'create', `Marks ${student.fullName}`);
      notify(
        'success',
        `Marks submitted for ${student.fullName} (${calc.percentage}%, Grade ${calc.grade}). Principal approval required before publishing.`
      );
    },
    [can, state.students, state.config.gradingRules, state.config.activeSession, state.attendance, actorName, appendAudit, persistEntity, notify]
  );

  const approveAndPublishExamResult = useCallback(
    (resultId: string) => {
      if (!can('approve_results')) {
        notify('error', 'Only Principal or Super Administrator can approve and publish exam results.');
        return;
      }
      const result = state.examResults.find((r) => r.id === resultId);
      if (!result) return;
      const student = state.students.find((s) => s.studentId === result.studentId);
      const newJobs = [...state.notifications];

      if (student) {
        const monthSpend = calculateMonthlySpend(newJobs, getBillingMonth()).totalSpendInr;
        const auto = createOptimizedNotifications(newJobs, {
          eventType: 'result_published',
          student,
          priority: 'important',
          policy: state.communicationPolicy,
          currentMonthSpendInr: monthSpend,
          documentRef: { type: 'report_card', id: resultId },
          idempotencyKey: `result_${resultId}`,
          messageHi: `${result.examName} परिणाम घोषित: ${student.fullName} ने ${result.percentage}% (ग्रेड ${result.grade}) प्राप्त किए। डिजिटल रिपोर्ट कार्ड पोर्टल एवं कार्यालय में उपलब्ध है।`,
          messageEn: `${result.examName} Published: ${student.fullName} scored ${result.percentage}% (Grade ${result.grade}). View digital report card in Parent Portal or school office.`,
        });
        if (auto.jobs.length > 0) {
          newJobs.unshift(...auto.jobs);
          for (const j of auto.jobs) {
            persistEntity('notifications', j.id, j as unknown as Record<string, unknown>, 'create', `Result alert ${j.id}`);
          }
        }
      }

      const publishedResult = {
        ...result,
        status: 'published' as const,
        approvedBy: actorName,
        publishedAt: getTodayIST(),
      };
      const audit = appendAudit(
        'RESULT_APPROVED_PUBLISHED',
        'Examinations',
        resultId,
        `Principal approved and published result ${resultId} for ${result.studentId}.`
      );
      setState((prev) => ({
        ...prev,
        examResults: prev.examResults.map((r) => (r.id === resultId ? publishedResult : r)),
        notifications: newJobs,
        auditLogs: [audit, ...prev.auditLogs],
      }));
      persistEntity('exam_results', resultId, publishedResult as unknown as Record<string, unknown>, 'update', `Publish result ${resultId}`);
      notify('success', `Result published for ${student?.fullName ?? result.studentId}. Secure report card link queued.`);
    },
    [can, state.examResults, state.students, state.notifications, state.communicationPolicy, actorName, appendAudit, persistEntity, notify]
  );

  const addHomework = useCallback(
    (item: Omit<HomeworkItem, 'id' | 'submittedStudentIds' | 'acknowledgedGuardianIds'>) => {
      if (!can('manage_academics')) {
        notify('error', 'Permission denied for publishing homework.');
        return;
      }
      const id = `HW-${Date.now()}`;
      const newHw: HomeworkItem = { ...item, id, submittedStudentIds: [], acknowledgedGuardianIds: [] };
      const audit = appendAudit(
        'HOMEWORK_ADDED',
        'Academics',
        id,
        `Assigned ${item.subject} homework for ${item.className}-${item.section}: ${item.title}`
      );
      setState((prev) => ({
        ...prev,
        homework: [newHw, ...prev.homework],
        auditLogs: [audit, ...prev.auditLogs],
      }));
      persistEntity('homework', id, newHw as unknown as Record<string, unknown>, 'create', `Homework ${item.subject}`);
      notify('success', `Homework published for ${item.className}-${item.section}.`);
    },
    [can, appendAudit, persistEntity, notify]
  );

  const addTimetableSlot = useCallback(
    (slot: Omit<TimetableSlot, 'id'>) => {
      if (!can('manage_academics')) return;
      const id = `TT-${Date.now()}`;
      const newSlot: TimetableSlot = { ...slot, id };
      setState((prev) => ({ ...prev, timetable: [...prev.timetable, newSlot] }));
      persistEntity('timetable', id, newSlot as unknown as Record<string, unknown>, 'create', `Timetable ${slot.subject}`);
      notify('success', `Added ${slot.subject} slot for ${slot.className}-${slot.section}.`);
    },
    [can, persistEntity, notify]
  );

  const publishNotice = useCallback(
    (notice: Omit<SchoolNotice, 'id' | 'publishedAt' | 'createdBy' | 'acknowledgedBy'>) => {
      if (!can('manage_notices')) {
        notify('error', 'Permission denied for publishing notices.');
        return;
      }
      const id = `NTC-${Date.now()}`;
      const created: SchoolNotice = {
        ...notice,
        id,
        publishedAt: getTodayIST(),
        createdBy: actorName,
        acknowledgedBy: [],
      };
      const newJobs = [...state.notifications];
      const seenGuardians = new Set<string>();
      let count = 0;
      const mappedPriority: 'routine' | 'important' | 'emergency' =
        notice.priority === 'emergency' ? 'emergency' : notice.priority === 'important' ? 'important' : 'routine';

      for (const s of state.students) {
        if (notice.audience === 'class' && notice.targetClass && s.className !== notice.targetClass) continue;
        if (notice.audience === 'teachers') continue;
        if (seenGuardians.has(s.guardianId)) continue;
        seenGuardians.add(s.guardianId);

        const monthSpend = calculateMonthlySpend(newJobs, getBillingMonth()).totalSpendInr;
        const auto = createOptimizedNotifications(newJobs, {
          eventType: mappedPriority === 'emergency' ? 'emergency_alert' : 'notice_published',
          student: s,
          priority: mappedPriority,
          policy: state.communicationPolicy,
          currentMonthSpendInr: monthSpend,
          documentRef: { type: 'notice', id },
          idempotencyKey: `notice_${id}_${s.guardianId}`,
          messageHi: `${mappedPriority === 'emergency' ? 'आपातकालीन सूचना' : 'सूचना'}: ${notice.titleHi || notice.titleEn} — ${notice.bodyHi || notice.bodyEn}`,
          messageEn: `${mappedPriority === 'emergency' ? 'EMERGENCY ALERT' : 'Notice'}: ${notice.titleEn} — ${notice.bodyEn}`,
        });
        if (auto.jobs.length > 0) {
          newJobs.unshift(...auto.jobs);
          count += auto.jobs.filter((j) => j.deliveryStatus !== 'suppressed').length;
          for (const j of auto.jobs) {
            persistEntity('notifications', j.id, j as unknown as Record<string, unknown>, 'create', `Notice alert ${j.id}`);
          }
        }
      }
      const audit = appendAudit(
        'NOTICE_PUBLISHED',
        'Notices',
        id,
        `Published ${notice.priority} notice "${notice.titleEn}" (${notice.audience}); routed ${count} cost-optimised guardian notification(s).`
      );
      setState((prev) => ({
        ...prev,
        notices: [created, ...prev.notices],
        notifications: newJobs,
        auditLogs: [audit, ...prev.auditLogs],
      }));
      persistEntity('notices', id, created as unknown as Record<string, unknown>, 'create', `Notice ${notice.titleEn}`);
      notify(
        'success',
        mappedPriority === 'routine'
          ? `Notice published to Parent Portal & Free Push/Print (${count} guardians; WhatsApp cost avoided).`
          : `Notice published and ${count} priority guardian notification(s) routed.`
      );
    },
    [can, actorName, state.notifications, state.students, state.communicationPolicy, appendAudit, persistEntity, notify]
  );

  const updateNotificationStatus = useCallback(
    (
      jobId: string,
      deliveryStatus: SchoolState['notifications'][number]['deliveryStatus'],
      notes?: string,
      costUpdate?: { metaChargeInr?: number; providerFeeInr?: number; providerMode?: 'test_mode' | 'local' | 'live' }
    ) => {
      setState((prev) => {
        const nextJobs = prev.notifications.map((n) => {
          if (n.id !== jobId) return n;
          const meta = costUpdate?.metaChargeInr ?? n.metaChargeInr ?? 0;
          const prov = costUpdate?.providerFeeInr ?? n.providerFeeInr ?? 0;
          const updated = {
            ...n,
            deliveryStatus,
            providerMode: costUpdate?.providerMode ?? n.providerMode,
            metaChargeInr: meta,
            providerFeeInr: prov,
            totalCostInr: roundMoney(meta + prov),
            retryCount: deliveryStatus === 'sent' || deliveryStatus === 'delivered' ? n.retryCount + 1 : n.retryCount,
            notes: notes ?? n.notes,
          };
          persistEntity('notifications', jobId, updated as unknown as Record<string, unknown>, 'update', `Job ${jobId} -> ${deliveryStatus}`);
          return updated;
        });
        return { ...prev, notifications: nextJobs };
      });
      notify('info', `Notification ${jobId} marked as ${deliveryStatus.replace('_', ' ')}.`);
    },
    [persistEntity, notify]
  );

  // C1 & C3: Authenticated live provider dispatch calling real Meta WhatsApp Cloud API endpoint
  const dispatchNotificationLive = useCallback(
    async (jobId: string) => {
      const job = state.notifications.find((n) => n.id === jobId);
      if (!job) return;
      const token = await getAuthIdToken();
      if (!token) {
        notify('error', 'Please sign in with Google to call the live messaging server.');
        return;
      }
      try {
        const res = await fetch('/api/integrations/dispatch', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            jobId: job.id,
            channel: job.channel,
            recipientPhone: job.guardianPhone,
            message: job.message,
            language: job.language,
          }),
        });
        const data = (await res.json()) as {
          dispatched?: boolean;
          providerMode?: 'test_mode' | 'live' | 'local';
          deliveryStatus?: SchoolState['notifications'][number]['deliveryStatus'];
          externalMessageId?: string;
          reason?: string;
          error?: string;
        };
        if (!res.ok) {
          updateNotificationStatus(jobId, 'failed', data.error || 'Dispatch error from server');
          return;
        }
        const status = data.deliveryStatus ?? (data.dispatched ? 'sent' : 'queued');
        const noteText = data.externalMessageId
          ? `Live WhatsApp API ID: ${data.externalMessageId}`
          : data.reason || 'Test/Local gateway recorded';
        updateNotificationStatus(jobId, status, noteText, {
          providerMode: data.providerMode ?? 'test_mode',
        });
      } catch (err) {
        updateNotificationStatus(jobId, 'retry_required', err instanceof Error ? err.message : 'Network error during dispatch');
      }
    },
    [state.notifications, notify, updateNotificationStatus]
  );

  // B16 & C3: Sign a verifiable parent portal document or onboarding link
  const signPortalDocumentUrl = useCallback(
    async (
      docType: 'fee_receipt' | 'report_card' | 'notice' | 'portal' | 'onboarding',
      docId: string,
      guardianId: string
    ): Promise<string> => {
      const baseUnsigned = `/?portal_doc=${encodeURIComponent(docType)}&ref=${encodeURIComponent(docId)}&g=${encodeURIComponent(guardianId)}`;
      try {
        const token = await getAuthIdToken();
        if (!token) return baseUnsigned;
        const res = await fetch('/api/portal-links/sign', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ docType, docId, guardianId }),
        });
        if (!res.ok) return baseUnsigned;
        const data = (await res.json()) as { urlPath?: string; url?: string };
        return data.urlPath || data.url || baseUnsigned;
      } catch {
        return baseUnsigned;
      }
    },
    []
  );

  const updateCommunicationPolicy = useCallback(
    (patch: Partial<CommunicationPolicyConfig>) => {
      if (!can('manage_communications') && !can('manage_settings')) {
        notify('error', 'Permission denied for updating communication policy.');
        return;
      }
      const audit = appendAudit(
        'COMM_POLICY_UPDATED',
        'Communications',
        'policy/communication',
        `Updated WhatsApp cost-optimisation policy fields: ${Object.keys(patch).join(', ')}`
      );
      setState((prev) => ({
        ...prev,
        communicationPolicy: {
          ...prev.communicationPolicy,
          ...patch,
          neverSuppressEmergency: true,
          enforceOfficialApiOnly: true,
          rateCardInr: {
            ...prev.communicationPolicy.rateCardInr,
            ...(patch.rateCardInr ?? {}),
          },
        },
        auditLogs: [audit, ...prev.auditLogs],
      }));
      notify('success', 'Communication & cost optimisation policy updated.');
    },
    [can, appendAudit, notify]
  );

  const runDigestBatchNow = useCallback(
    (silent = false) => {
      if (!can('manage_communications')) {
        if (!silent) notify('error', 'Permission denied for running notification digests.');
        return;
      }
      const { batch, jobs } = buildConsolidatedDigestBatch(state, actorName);
      if (jobs.length === 0) {
        if (!silent) {
          notify('success', 'Today’s digest has already been consolidated for all families (duplicate prevented).');
        }
        return;
      }
      const audit = appendAudit(
        'DIGEST_BATCH_CREATED',
        'Communications',
        batch.id,
        `Consolidated ${batch.label}: ${batch.queuedCount} queued, ${batch.suppressedCount} suppressed, est. spend ₹${batch.estimatedCostInr.toFixed(2)}.`
      );
      setState((prev) => ({
        ...prev,
        notificationBatches: [batch, ...prev.notificationBatches],
        notifications: [...jobs, ...prev.notifications],
        auditLogs: [audit, ...prev.auditLogs],
      }));
      for (const j of jobs) {
        persistEntity('notifications', j.id, j as unknown as Record<string, unknown>, 'create', `Digest ${j.id}`);
      }
      if (!silent) {
        notify(
          'success',
          `Digest batch created for ${batch.queuedCount} family account(s) (est. cost ₹${batch.estimatedCostInr.toFixed(2)}, saved ₹${batch.estimatedSavingsInr.toFixed(2)}).`
        );
      }
    },
    [can, state, actorName, appendAudit, persistEntity, notify]
  );

  const runFeeReminderBatchNow = useCallback(
    (silent = false) => {
      if (!can('manage_communications') && !can('collect_fees')) {
        if (!silent) notify('error', 'Permission denied for running consolidated fee reminders.');
        return;
      }
      const { batch, jobs, skippedSameAmountCount } = buildConsolidatedFeeReminderBatch(state, actorName);
      if (jobs.length === 0) {
        if (!silent) {
          notify(
            'info',
            `All ${skippedSameAmountCount} families with dues already received a reminder for the exact same balance within cooldown — duplicate avoided.`
          );
        }
        return;
      }
      const audit = appendAudit(
        'FEE_REMINDER_BATCH_CREATED',
        'Communications',
        batch.id,
        `Consolidated fee reminder batch: ${batch.queuedCount} queued, ${skippedSameAmountCount} skipped (identical outstanding balance already reminded).`
      );
      setState((prev) => ({
        ...prev,
        notificationBatches: [batch, ...prev.notificationBatches],
        notifications: [...jobs, ...prev.notifications],
        auditLogs: [audit, ...prev.auditLogs],
      }));
      for (const j of jobs) {
        persistEntity('notifications', j.id, j as unknown as Record<string, unknown>, 'create', `Fee reminder ${j.id}`);
      }
      if (!silent) {
        notify(
          'success',
          `Queued ${batch.queuedCount} consolidated fee reminder(s)${skippedSameAmountCount ? ` (${skippedSameAmountCount} repeat same-amount skipped)` : ''}.`
        );
      }
    },
    [can, state, actorName, appendAudit, persistEntity, notify]
  );

  // C8: Automatic daily digest & recurring fee reminder scheduler (runs once per IST day/cycle when staff desk is active)
  useEffect(() => {
    if (!authReady || !firebaseUser?.emailVerified || !userAccount?.active) return;
    if (!hasPermission(activeRole, 'manage_communications', state.rolePermissions)) return;

    const checkSchedule = () => {
      const todayIST = getTodayIST();
      const nowHHMM = getCurrentHHMMIST();
      const dayOfMonth = Number.parseInt(todayIST.slice(8, 10), 10);
      const monthNum = Number.parseInt(todayIST.slice(5, 7), 10);
      const guard = autoBatchGuardRef.current;

      if (
        state.students.length > 0 &&
        nowHHMM >= (state.communicationPolicy.digestSendTime || '17:00') &&
        guard.lastDigestDate !== todayIST
      ) {
        guard.lastDigestDate = todayIST;
        runDigestBatchNow(true);
      }

      const sched = state.communicationPolicy.feeReminderSchedule;
      const shouldRunFeeReminderToday =
        (sched === 'monthly_5th' && dayOfMonth === 5) ||
        (sched === 'biweekly' && (dayOfMonth === 5 || dayOfMonth === 20)) ||
        (sched === 'quarterly' && dayOfMonth === 5 && [4, 7, 10, 1].includes(monthNum));

      if (state.students.length > 0 && shouldRunFeeReminderToday && guard.lastFeeReminderDate !== todayIST) {
        guard.lastFeeReminderDate = todayIST;
        runFeeReminderBatchNow(true);
      }
    };

    checkSchedule();
    const timer = window.setInterval(checkSchedule, 60_000);
    return () => window.clearInterval(timer);
  }, [
    authReady,
    firebaseUser?.emailVerified,
    userAccount?.active,
    activeRole,
    state.rolePermissions,
    state.students.length,
    state.communicationPolicy.digestSendTime,
    state.communicationPolicy.feeReminderSchedule,
    runDigestBatchNow,
    runFeeReminderBatchNow,
  ]);

  const updateGuardianPreferences = useCallback(
    (
      guardianId: string,
      patch: {
        preferredLanguage?: Language;
        preferredChannel?: GuardianChannel;
        secondaryGuardianName?: string;
        secondaryPhone?: string;
        guardianEmail?: string;
        browserPushEnabled?: boolean;
        consentPatch?: Partial<GuardianCommunicationConsent>;
      }
    ) => {
      const today = getTodayIST();
      const audit = appendAudit(
        'GUARDIAN_CONSENT_UPDATED',
        'Communications',
        guardianId,
        `Updated guardian communication preferences/consent for ${guardianId}.`
      );
      setState((prev) => {
        const updatedStudents = prev.students.map((s) => {
          if (s.guardianId !== guardianId) return s;
          const prevConsent = getEffectiveConsent(s);
          const nextConsent: GuardianCommunicationConsent = {
            ...prevConsent,
            ...(patch.consentPatch ?? {}),
            consentUpdatedAt: today,
          };
          const updated: Student = {
            ...s,
            preferredLanguage: patch.preferredLanguage ?? s.preferredLanguage,
            preferredChannel: patch.preferredChannel ?? s.preferredChannel,
            secondaryGuardianName:
              patch.secondaryGuardianName !== undefined ? patch.secondaryGuardianName : s.secondaryGuardianName,
            secondaryPhone: patch.secondaryPhone !== undefined ? patch.secondaryPhone : s.secondaryPhone,
            guardianEmail: patch.guardianEmail !== undefined ? patch.guardianEmail : s.guardianEmail,
            browserPushEnabled: patch.browserPushEnabled !== undefined ? patch.browserPushEnabled : s.browserPushEnabled,
            communicationConsent: nextConsent,
          };
          persistEntity('students', updated.studentId, updated as unknown as Record<string, unknown>, 'update', `Guardian prefs ${guardianId}`);
          return updated;
        });
        return {
          ...prev,
          students: updatedStudents,
          auditLogs: [audit, ...prev.auditLogs],
        };
      });
      notify('success', 'Guardian communication preferences & consent saved.');
    },
    [appendAudit, persistEntity, notify]
  );

  const submitSelfServiceQuery = useCallback(
    async (guardianPhone: string, queryText: string) => {
      const resolved = resolveParentSelfServiceQuery(guardianPhone, queryText, state);
      try {
        await fetch('/api/whatsapp/self-service', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ guardianPhone, queryText }),
        });
      } catch {
        // Offline local resolution still recorded accurately
      }

      const audit = appendAudit(
        'SELF_SERVICE_QUERY',
        'Communications',
        resolved.interaction.id,
        `Parent-initiated WhatsApp query (${resolved.interaction.detectedIntent}) from ******${guardianPhone.replace(/\D/g, '').slice(-4)} answered in 24h free service window (₹0.00).`
      );

      setState((prev) => ({
        ...prev,
        selfServiceLogs: [resolved.interaction, ...prev.selfServiceLogs],
        students: prev.students.map((s) => {
          if (!resolved.matchedGuardianId || s.guardianId !== resolved.matchedGuardianId) return s;
          const consent = getEffectiveConsent(s);
          const nextConsent: GuardianCommunicationConsent = {
            ...consent,
            whatsappServiceWindowExpiresAt: resolved.windowExpiresAt,
            whatsappOptIn:
              resolved.consentAction === 'opt_out_whatsapp'
                ? false
                : resolved.consentAction === 'opt_in_whatsapp'
                  ? true
                  : consent.whatsappOptIn,
            consentUpdatedAt: getTodayIST(),
          };
          const updated = { ...s, communicationConsent: nextConsent };
          persistEntity('students', updated.studentId, updated as unknown as Record<string, unknown>, 'update', `24h service window ${updated.studentId}`);
          return updated;
        }),
        auditLogs: [audit, ...prev.auditLogs],
      }));

      notify(
        'success',
        resolved.consentAction === 'opt_out_whatsapp'
          ? 'STOP keyword honoured: guardian opted out of routine WhatsApp messages.'
          : 'Answered via free 24-hour WhatsApp Service Window (₹0.00 Meta fee).'
      );
      return resolved.interaction;
    },
    [state, appendAudit, persistEntity, notify]
  );

  const retryOrFallbackNotification = useCallback(
    (jobId: string, mode: 'retry' | 'fallback_sms' | 'fallback_call' | 'fallback_print') => {
      const existingJob = state.notifications.find((n) => n.id === jobId);
      if (!existingJob) return;
      if (mode === 'retry' && existingJob.retryCount >= state.communicationPolicy.maxRetryAttempts) {
        notify(
          'error',
          `Max retries (${state.communicationPolicy.maxRetryAttempts}) reached. Escalate to SMS, Call, or Print fallback.`
        );
        return;
      }

      const nextChannel =
        mode === 'fallback_sms'
          ? 'sms'
          : mode === 'fallback_call'
            ? 'call'
            : mode === 'fallback_print'
              ? 'print'
              : existingJob.channel;
      const nextCategory =
        nextChannel === 'sms'
          ? 'sms_transactional'
          : nextChannel === 'call' || nextChannel === 'print'
            ? 'offline_manual'
            : existingJob.messageCategory || 'utility';
      const cost = computeUnitCost(nextChannel, nextCategory, state.communicationPolicy);

      const updatedJob = {
        ...existingJob,
        channel: nextChannel,
        messageCategory: nextCategory,
        providerName: cost.providerName,
        metaChargeInr: cost.metaChargeInr,
        providerFeeInr: cost.providerFeeInr,
        totalCostInr: cost.totalCostInr,
        retryCount: existingJob.retryCount + 1,
        deliveryStatus: (nextChannel === 'call' ? 'manual_followup' : 'queued') as SchoolState['notifications'][number]['deliveryStatus'],
        notes:
          mode === 'retry'
            ? `Retry #${existingJob.retryCount + 1} queued.`
            : `Failover switched from ${existingJob.channel.toUpperCase()} to ${nextChannel.toUpperCase()} for guaranteed delivery.`,
      };

      setState((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) => (n.id === jobId ? updatedJob : n)),
      }));
      persistEntity('notifications', jobId, updatedJob as unknown as Record<string, unknown>, 'update', `Fallback ${jobId}`);
      notify('info', mode === 'retry' ? `Queued retry for ${jobId}.` : `Switched ${jobId} to ${nextChannel.toUpperCase()} fallback.`);
    },
    [state.notifications, state.communicationPolicy, persistEntity, notify]
  );

  const recordManualShareLog = useCallback(
    (payload: {
      category: ManualShareCategory;
      title: string;
      targetClasses: string[];
      targetScope: 'class_group_or_manual' | 'individual_parent';
      recipientSummary: string;
      recipientCountEstimate: number;
      whatsappAvailableCount: number;
      missingOrInvalidCount: number;
      language: Language;
      messagePreview: string;
      sourceEntityId?: string;
    }): ManualShareLog => {
      const id = `MSH-${Date.now()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
      const entry: ManualShareLog = {
        ...payload,
        id,
        sharedByName: actorName,
        sharedByRole: activeRole,
        sharedAt: getNowISTIso(),
        deliveryTrackingNote: MANUAL_SHARE_DELIVERY_DISCLAIMER,
        metaApiChargeInr: 0,
      };
      const audit = appendAudit(
        'MANUAL_WHATSAPP_SHARED',
        'Communications',
        id,
        `Marked "${payload.title}" as manually shared on WhatsApp (${payload.targetClasses.join(', ')}, ₹0 API fee; delivery/read not tracked).`
      );
      setState((prev) => ({
        ...prev,
        manualShareLogs: [entry, ...prev.manualShareLogs],
        auditLogs: [audit, ...prev.auditLogs],
      }));
      notify('success', `Marked as manually shared by ${actorName} (₹0 API cost). Logged date, time & staff record.`);
      return entry;
    },
    [actorName, activeRole, appendAudit, notify]
  );

  const submitLeaveRequest = useCallback(
    (payload: Omit<LeaveRequest, 'id' | 'status' | 'createdAt'>) => {
      const id = `LV-${Date.now()}`;
      const entry: LeaveRequest = {
        ...payload,
        id,
        status: 'pending',
        createdAt: getTodayIST(),
      };
      const audit = appendAudit(
        'LEAVE_SUBMITTED',
        'Attendance',
        id,
        `Leave request submitted for ${payload.applicantName} (${payload.fromDate} to ${payload.toDate}).`
      );
      setState((prev) => ({
        ...prev,
        leaveRequests: [entry, ...prev.leaveRequests],
        auditLogs: [audit, ...prev.auditLogs],
      }));
      persistEntity('leave_requests', id, entry as unknown as Record<string, unknown>, 'create', `Leave ${payload.applicantName}`);
      notify('success', `Leave application submitted for ${payload.applicantName}.`);
    },
    [appendAudit, persistEntity, notify]
  );

  const reviewLeaveRequest = useCallback(
    (leaveId: string, decision: 'approved' | 'rejected') => {
      if (!can('mark_attendance') && !can('manage_staff_hr')) {
        notify('error', 'Permission denied to review leave requests.');
        return;
      }
      const audit = appendAudit('LEAVE_REVIEWED', 'Attendance', leaveId, `Leave request ${leaveId} ${decision} by ${actorName}.`);
      setState((prev) => ({
        ...prev,
        leaveRequests: prev.leaveRequests.map((l) => {
          if (l.id !== leaveId) return l;
          const updated = { ...l, status: decision, reviewedBy: actorName };
          persistEntity('leave_requests', leaveId, updated as unknown as Record<string, unknown>, 'update', `Leave ${decision}`);
          return updated;
        }),
        auditLogs: [audit, ...prev.auditLogs],
      }));
      notify('success', `Leave request ${decision}.`);
    },
    [can, actorName, appendAudit, persistEntity, notify]
  );

  // --- Staff HR CRUD (C5) ---

  const addStaffMember = useCallback(
    (payload: Omit<StaffMember, 'employeeId' | 'todayAttendance' | 'payrollStatus'>) => {
      if (!can('manage_staff_hr')) {
        notify('error', 'Permission denied for adding staff records.');
        return;
      }
      const employeeId = generateUniqueDocCode(
        'EMP',
        state.staff.map((s) => s.employeeId)
      );
      const entry: StaffMember = {
        ...payload,
        employeeId,
        todayAttendance: 'present',
        payrollStatus: 'pending',
      };
      const audit = appendAudit('STAFF_CREATED', 'HR', employeeId, `Added staff ${entry.fullName} (${entry.designation}).`);
      setState((prev) => ({
        ...prev,
        staff: [entry, ...prev.staff],
        auditLogs: [audit, ...prev.auditLogs],
      }));
      persistEntity('staff', employeeId, entry as unknown as Record<string, unknown>, 'create', `Staff ${entry.fullName}`);
      notify('success', `Added staff member ${entry.fullName} (${employeeId}).`);
    },
    [can, state.staff, appendAudit, persistEntity, notify]
  );

  const updateStaffAttendanceOrPayroll = useCallback(
    (employeeId: string, patch: Partial<StaffMember>) => {
      if (!can('manage_staff_hr')) {
        notify('error', 'Permission denied for Staff HR updates.');
        return;
      }
      const audit = appendAudit('STAFF_UPDATED', 'HR', employeeId, `Updated staff ${employeeId}: ${Object.keys(patch).join(', ')}`);
      setState((prev) => ({
        ...prev,
        staff: prev.staff.map((st) => {
          if (st.employeeId !== employeeId) return st;
          const updated = { ...st, ...patch };
          persistEntity('staff', employeeId, updated as unknown as Record<string, unknown>, 'update', `Update staff ${employeeId}`);
          return updated;
        }),
        auditLogs: [audit, ...prev.auditLogs],
      }));
      notify('success', `Updated staff record ${employeeId}.`);
    },
    [can, appendAudit, persistEntity, notify]
  );

  const addVisitorEntry = useCallback(
    (entry: Omit<VisitorEntry, 'id' | 'approvedBy' | 'checkInTime'>) => {
      if (!can('manage_visitors')) return;
      const id = `VIS-${Date.now()}`;
      const nowTime = getCurrentHHMMIST();
      const fullEntry: VisitorEntry = { ...entry, id, approvedBy: actorName, checkInTime: nowTime };
      const audit = appendAudit(
        'VISITOR_LOGGED',
        'Security',
        id,
        `Visitor ${entry.visitorName} checked in to meet ${entry.personVisited}.`
      );
      setState((prev) => ({
        ...prev,
        visitors: [fullEntry, ...prev.visitors],
        auditLogs: [audit, ...prev.auditLogs],
      }));
      persistEntity('visitors', id, fullEntry as unknown as Record<string, unknown>, 'create', `Visitor ${entry.visitorName}`);
      notify('success', `Visitor ${entry.visitorName} logged.`);
    },
    [can, actorName, appendAudit, persistEntity, notify]
  );

  const addInventoryItem = useCallback(
    (item: Omit<InventoryItem, 'id' | 'lastUpdated'>) => {
      if (!can('manage_inventory')) return;
      const id = `INV-${Date.now()}`;
      const entry: InventoryItem = { ...item, id, lastUpdated: getTodayIST() };
      setState((prev) => ({
        ...prev,
        inventory: [entry, ...prev.inventory],
      }));
      persistEntity('inventory', id, entry as unknown as Record<string, unknown>, 'create', `Inventory ${item.name}`);
      notify('success', `Inventory item ${item.name} added.`);
    },
    [can, persistEntity, notify]
  );

  // --- Library CRUD (C6) ---

  const addLibraryBook = useCallback(
    (book: Omit<LibraryBook, 'id'>) => {
      if (!can('manage_library')) {
        notify('error', 'Permission denied for managing Library catalog.');
        return;
      }
      const id = generateUniqueDocCode(
        'LIB',
        state.libraryBooks.map((b) => b.id)
      );
      const entry: LibraryBook = { ...book, id };
      const audit = appendAudit('LIBRARY_BOOK_ADDED', 'Library', id, `Added book "${book.title}" (${book.totalCopies} copies).`);
      setState((prev) => ({
        ...prev,
        libraryBooks: [entry, ...prev.libraryBooks],
        auditLogs: [audit, ...prev.auditLogs],
      }));
      persistEntity('library_books', id, entry as unknown as Record<string, unknown>, 'create', `Book ${book.title}`);
      notify('success', `Book "${book.title}" added to catalog.`);
    },
    [can, state.libraryBooks, appendAudit, persistEntity, notify]
  );

  const issueLibraryBook = useCallback(
    (bookId: string, studentId: string, dueDate: string) => {
      if (!can('manage_library')) {
        notify('error', 'Permission denied for issuing library books.');
        return;
      }
      const book = state.libraryBooks.find((b) => b.id === bookId);
      if (!book || book.availableCopies <= 0) {
        notify('error', 'No copies currently available for issue.');
        return;
      }
      const updated: LibraryBook = {
        ...book,
        availableCopies: Math.max(0, book.availableCopies - 1),
        issuedToStudentId: studentId,
        dueDate,
      };
      const audit = appendAudit('LIBRARY_BOOK_ISSUED', 'Library', bookId, `Issued "${book.title}" to ${studentId} (Due: ${dueDate}).`);
      setState((prev) => ({
        ...prev,
        libraryBooks: prev.libraryBooks.map((b) => (b.id === bookId ? updated : b)),
        auditLogs: [audit, ...prev.auditLogs],
      }));
      persistEntity('library_books', bookId, updated as unknown as Record<string, unknown>, 'update', `Issue ${book.title}`);
      notify('success', `Issued "${book.title}" to ${studentId}.`);
    },
    [can, state.libraryBooks, appendAudit, persistEntity, notify]
  );

  const returnLibraryBook = useCallback(
    (bookId: string) => {
      if (!can('manage_library')) {
        notify('error', 'Permission denied for returning library books.');
        return;
      }
      const book = state.libraryBooks.find((b) => b.id === bookId);
      if (!book) return;
      const updated: LibraryBook = {
        ...book,
        availableCopies: Math.min(book.totalCopies, book.availableCopies + 1),
        issuedToStudentId: undefined,
        dueDate: undefined,
      };
      const audit = appendAudit('LIBRARY_BOOK_RETURNED', 'Library', bookId, `Returned copy of "${book.title}".`);
      setState((prev) => ({
        ...prev,
        libraryBooks: prev.libraryBooks.map((b) => (b.id === bookId ? updated : b)),
        auditLogs: [audit, ...prev.auditLogs],
      }));
      persistEntity('library_books', bookId, updated as unknown as Record<string, unknown>, 'update', `Return ${book.title}`);
      notify('success', `Marked "${book.title}" returned.`);
    },
    [can, state.libraryBooks, appendAudit, persistEntity, notify]
  );

  // --- Transport CRUD (C7) ---

  const addTransportRoute = useCallback(
    (route: Omit<TransportRoute, 'id'>) => {
      if (!can('manage_transport')) {
        notify('error', 'Permission denied for adding Transport routes.');
        return;
      }
      const id = generateUniqueDocCode(
        'RT',
        state.transportRoutes.map((r) => r.id)
      );
      const entry: TransportRoute = { ...route, id };
      const audit = appendAudit('TRANSPORT_ROUTE_ADDED', 'Transport', id, `Added route ${route.routeName} (${route.vehicleNo}).`);
      setState((prev) => ({
        ...prev,
        transportRoutes: [...prev.transportRoutes, entry],
        auditLogs: [audit, ...prev.auditLogs],
      }));
      persistEntity('transport_routes', id, entry as unknown as Record<string, unknown>, 'create', `Route ${route.routeName}`);
      notify('success', `Transport route ${route.routeName} added.`);
    },
    [can, state.transportRoutes, appendAudit, persistEntity, notify]
  );

  const assignStudentTransportRoute = useCallback(
    (studentId: string, routeId: string | undefined, pickupStop?: string) => {
      if (!can('manage_transport') && !can('manage_admissions')) {
        notify('error', 'Permission denied to assign transport routes.');
        return;
      }
      const student = state.students.find((s) => s.studentId === studentId);
      if (!student) return;
      const updated: Student = {
        ...student,
        transportRouteId: routeId || undefined,
        pickupStop: routeId ? pickupStop?.trim() || student.pickupStop : undefined,
      };
      const audit = appendAudit(
        'STUDENT_TRANSPORT_UPDATED',
        'Transport',
        studentId,
        routeId ? `Assigned ${student.fullName} to route ${routeId} (${pickupStop || 'Stop TBD'}).` : `Removed transport route from ${student.fullName}.`
      );
      setState((prev) => ({
        ...prev,
        students: prev.students.map((s) => (s.studentId === studentId ? updated : s)),
        auditLogs: [audit, ...prev.auditLogs],
      }));
      persistEntity('students', studentId, updated as unknown as Record<string, unknown>, 'update', `Transport ${studentId}`);
      notify('success', routeId ? `Assigned ${student.fullName} to route ${routeId}.` : `Transport unassigned for ${student.fullName}.`);
    },
    [can, state.students, appendAudit, persistEntity, notify]
  );

  const addFoundationRecord = useCallback(
    (record: Omit<FoundationRecord, 'id' | 'recordedBy'>) => {
      if (!can('manage_foundation')) {
        notify('error', 'Only authorized Finance/Leadership roles can record Korba Development Educational Society fund entries.');
        return;
      }
      const id = generateUniqueDocCode(
        'FND',
        state.foundationRecords.map((f) => f.id)
      );
      const entry: FoundationRecord = { ...record, id, recordedBy: actorName };
      const audit = appendAudit(
        'FOUNDATION_ENTRY',
        'Welfare Foundation',
        id,
        `Recorded ${record.recordType}: ${record.title} (₹${record.amount}) in isolated Foundation Ledger.`
      );
      setState((prev) => ({
        ...prev,
        foundationRecords: [entry, ...prev.foundationRecords],
        auditLogs: [audit, ...prev.auditLogs],
      }));
      persistEntity('foundation_records', id, entry as unknown as Record<string, unknown>, 'create', `Foundation ${record.title}`);
      notify('success', `Foundation record ${id} saved in isolated Welfare Ledger.`);
    },
    [can, state.foundationRecords, actorName, appendAudit, persistEntity, notify]
  );

  const updateSchoolConfig = useCallback(
    (patch: Partial<SchoolConfig>) => {
      if (!can('manage_settings')) {
        notify('error', 'Only Super Admin or Principal can update School Settings.');
        return;
      }
      const nextConfig: SchoolConfig = {
        ...state.config,
        ...patch,
        classSubjects: patch.classSubjects ? { ...state.config.classSubjects, ...patch.classSubjects } : state.config.classSubjects,
        events: patch.events ?? state.config.events,
        holidays: patch.holidays ?? state.config.holidays,
        gradingRules: patch.gradingRules ?? state.config.gradingRules,
      };
      const audit = appendAudit(
        'SETTINGS_UPDATED',
        'Settings',
        'config/main',
        `Updated school configuration fields: ${Object.keys(patch).join(', ')}`
      );
      setState((prev) => ({
        ...prev,
        config: nextConfig,
        auditLogs: [audit, ...prev.auditLogs],
      }));
      persistEntity('config', 'main', nextConfig as unknown as Record<string, unknown>, 'create', 'Update school config');
      notify('success', 'School configuration updated and saved.');
    },
    [can, state.config, appendAudit, persistEntity, notify]
  );

  const toggleRolePermission = useCallback(
    (role: UserRole, permission: Permission) => {
      if (!can('manage_roles')) {
        notify('error', 'Only Super Administrator can change role permissions.');
        return;
      }
      if (role === 'super_admin' && permission === 'manage_roles') return;
      setState((prev) => {
        const current = prev.rolePermissions[role] ?? [];
        const updated = current.includes(permission) ? current.filter((p) => p !== permission) : [...current, permission];
        return {
          ...prev,
          rolePermissions: { ...prev.rolePermissions, [role]: updated },
          auditLogs: [
            appendAudit('PERMISSION_TOGGLED', 'RBAC', role, `Toggled ${permission} for role ${role}.`),
            ...prev.auditLogs,
          ],
        };
      });
    },
    [can, appendAudit, notify]
  );

  const linkGuardianByPhoneOrStudentId = useCallback(
    async (
      identifier: string,
      dob: string
    ): Promise<{
      ok: boolean;
      mode: 'linked_immediately' | 'submitted_request' | 'error';
      message: string;
      matchedStudent?: Student;
      claim?: GuardianClaimRequest;
    }> => {
      const parsed = parseOnboardingIdentifier(identifier);
      if (parsed.kind === 'invalid') {
        const msg = language === 'hi' ? parsed.errorHi || 'अमान्य मोबाइल नंबर या विद्यार्थी ID।' : parsed.errorEn || 'Invalid mobile number or Student ID.';
        notify('error', msg);
        return { ok: false, mode: 'error', message: msg };
      }

      const cleanDob = dob.trim();
      if (!/^\d{4}-\d{2}-\d{2}$/.test(cleanDob)) {
        const msg = language === 'hi' ? 'कृपया विद्यार्थी की सही जन्मतिथि चुनें।' : 'Please enter the student’s exact Date of Birth.';
        notify('error', msg);
        return { ok: false, mode: 'error', message: msg };
      }

      const match = matchStudentsForOnboarding(state.students, identifier, cleanDob);
      if (match.matched && match.guardianId && match.primaryStudent) {
        const targetUid = firebaseUser?.uid;
        setActiveGuardianId(match.guardianId);
        const siblingIds = new Set(match.siblingStudents.map((s) => s.studentId));
        setState((prev) => ({
          ...prev,
          students: prev.students.map((s) =>
            siblingIds.has(s.studentId) && targetUid ? { ...s, guardianUid: targetUid } : s
          ),
          auditLogs: [
            appendAudit(
              'GUARDIAN_LINKED_VIA_ONBOARDING',
              'ParentPortal',
              match.primaryStudent!.studentId,
              `Linked guardian view to family ${match.guardianId} via ${match.matchMethod === 'phone' ? 'registered mobile' : 'Student ID'} (${match.primaryStudent!.studentId}).`
            ),
            ...prev.auditLogs,
          ],
        }));
        if (targetUid && activeRole !== 'guardian') {
          for (const sib of match.siblingStudents) {
            persistEntity('students', sib.studentId, { guardianUid: targetUid }, 'update', `Link guardian ${match.guardianId}`);
          }
        }
        const msg =
          language === 'hi'
            ? `${match.primaryStudent.fullName} (${match.primaryStudent.className}) के अभिभावक पोर्टल से सफलतापूर्वक जुड़ गया।`
            : `Linked to ${match.primaryStudent.fullName} (${match.primaryStudent.className}) and ${match.siblingStudents.length} family record(s).`;
        notify('success', msg);
        return {
          ok: true,
          mode: 'linked_immediately',
          message: msg,
          matchedStudent: match.primaryStudent,
        };
      }

      if (state.students.length > 0 && activeRole !== 'guardian') {
        const msg =
          language === 'hi'
            ? match.reasonHi || 'इस विवरण से कोई छात्र रिकॉर्ड मेल नहीं खाया।'
            : match.reasonEn || 'No student matched that mobile number / Student ID and DOB.';
        notify('error', msg);
        return { ok: false, mode: 'error', message: msg };
      }

      if (!firebaseUser) {
        const msg =
          language === 'hi'
            ? 'लिंकिंग अनुरोध भेजने के लिए कृपया पहले Google से साइन इन करें।'
            : 'Please sign in with Google first so the school office can attach your child to your account.';
        notify('error', msg);
        return { ok: false, mode: 'error', message: msg };
      }

      const claimId = `CLM-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
      const newClaim: GuardianClaimRequest = {
        id: claimId,
        guardianUid: firebaseUser.uid,
        guardianEmail: firebaseUser.email || userAccount?.email || 'guardian@users.stxavierskorba.local',
        guardianName: firebaseUser.displayName || userAccount?.displayName || 'Parent / Guardian',
        identifierKind: parsed.kind,
        identifierNormalized: parsed.normalized,
        identifierMasked: parsed.kind === 'phone' ? maskPhoneNumber(parsed.normalized) : parsed.normalized,
        dob: cleanDob,
        status: 'pending',
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        guardianClaimRequests: [newClaim, ...prev.guardianClaimRequests],
      }));
      persistEntity(
        'guardian_claim_requests',
        claimId,
        newClaim as unknown as Record<string, unknown>,
        'create',
        `Guardian link request ${newClaim.identifierMasked}`
      );
      const msg =
        language === 'hi'
          ? 'सत्यापन अनुरोध विद्यालय कार्यालय को भेज दिया गया है। स्वीकृति मिलते ही बच्चे की प्रोफ़ाइल स्वतः खुल जाएगी।'
          : 'Verification request submitted to the school office. As soon as staff confirms your record, your child’s profile opens automatically.';
      notify('info', msg);
      return {
        ok: true,
        mode: 'submitted_request',
        message: msg,
        claim: newClaim,
      };
    },
    [language, state.students, firebaseUser, activeRole, userAccount, appendAudit, persistEntity, notify]
  );

  const reviewGuardianClaimRequest = useCallback(
    async (claimId: string, decision: 'approved' | 'rejected', explicitStudentId?: string) => {
      if (!can('manage_admissions')) {
        notify('error', 'Only admissions or office staff can review parent linking requests.');
        return;
      }
      const claim = state.guardianClaimRequests.find((c) => c.id === claimId);
      if (!claim) return;

      const reviewedAt = new Date().toISOString();
      let linkedStudentIdsToAttach: string[] = [];

      if (decision === 'approved') {
        const directTarget = explicitStudentId
          ? state.students.find((s) => s.studentId === explicitStudentId)
          : matchStudentsForOnboarding(state.students, claim.identifierNormalized, claim.dob).primaryStudent;

        if (!directTarget) {
          notify('error', 'No matching student found in directory to approve this request.');
          return;
        }
        const siblings = state.students.filter(
          (s) => s.guardianId === directTarget.guardianId || s.studentId === directTarget.studentId
        );
        linkedStudentIdsToAttach = siblings.map((s) => s.studentId);

        setState((prev) => ({
          ...prev,
          students: prev.students.map((s) =>
            linkedStudentIdsToAttach.includes(s.studentId)
              ? { ...s, guardianUid: claim.guardianUid }
              : s
          ),
          guardianClaimRequests: prev.guardianClaimRequests.map((c) =>
            c.id === claimId
              ? {
                  ...c,
                  status: 'approved',
                  matchedStudentId: directTarget.studentId,
                  reviewedBy: actorName,
                  reviewedAt,
                }
              : c
          ),
          auditLogs: [
            appendAudit(
              'GUARDIAN_CLAIM_APPROVED',
              'Admissions',
              claimId,
              `Approved parent linking for ${claim.guardianEmail} -> ${linkedStudentIdsToAttach.join(', ')}.`
            ),
            ...prev.auditLogs,
          ],
        }));

        for (const sid of linkedStudentIdsToAttach) {
          persistEntity('students', sid, { guardianUid: claim.guardianUid }, 'update', `Approve parent link ${sid}`);
        }
        persistEntity(
          'guardian_claim_requests',
          claimId,
          {
            status: 'approved',
            matchedStudentId: directTarget.studentId,
            reviewedBy: actorName,
          },
          'update',
          `Approve parent claim ${claimId}`
        );
        if (userAccount?.role === 'super_admin' && claim.guardianUid) {
          try {
            await updateUserAccountRoleInFirestore(claim.guardianUid, {
              linkedStudentIds: linkedStudentIdsToAttach,
            });
          } catch {
            // Non-blocking if super_admin doc update skipped
          }
        }
        notify('success', `Approved and linked ${linkedStudentIdsToAttach.join(', ')} to ${claim.guardianName}.`);
        return;
      }

      setState((prev) => ({
        ...prev,
        guardianClaimRequests: prev.guardianClaimRequests.map((c) =>
          c.id === claimId ? { ...c, status: 'rejected', reviewedBy: actorName, reviewedAt } : c
        ),
        auditLogs: [
          appendAudit('GUARDIAN_CLAIM_REJECTED', 'Admissions', claimId, `Rejected parent linking request from ${claim.guardianEmail}.`),
          ...prev.auditLogs,
        ],
      }));
      persistEntity(
        'guardian_claim_requests',
        claimId,
        { status: 'rejected', reviewedBy: actorName },
        'update',
        `Reject parent claim ${claimId}`
      );
      notify('info', `Request ${claimId} marked as rejected.`);
    },
    [can, state.guardianClaimRequests, state.students, actorName, appendAudit, persistEntity, userAccount?.role, notify]
  );

  const updateUserRoleAccount = useCallback(
    async (
      targetUid: string,
      patch: Partial<Pick<FirebaseUserAccountRecord, 'role' | 'active' | 'assignedClasses' | 'linkedStudentIds'>>
    ) => {
      if (userAccount?.role !== 'super_admin') {
        notify('error', 'Only Super Administrator can manage user accounts.');
        return;
      }
      try {
        await updateUserAccountRoleInFirestore(targetUid, patch);
        setUserAccountsList((prev) => prev.map((u) => (u.uid === targetUid ? { ...u, ...patch } : u)));
        const audit = appendAudit('USER_ACCOUNT_UPDATED', 'RBAC', targetUid, `Updated user ${targetUid}: ${JSON.stringify(patch)}`);
        setState((prev) => ({ ...prev, auditLogs: [audit, ...prev.auditLogs] }));
        notify('success', 'User access & role updated in Firestore.');
      } catch (err) {
        notify('error', err instanceof Error ? err.message : 'Failed to update user account.');
      }
    },
    [userAccount?.role, appendAudit, notify]
  );

  const subscribeToNewsletter = useCallback(
    async (email: string, lang: Language): Promise<boolean> => {
      const clean = email.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
        notify('error', lang === 'hi' ? 'कृपया सही ईमेल पता दर्ज करें।' : 'Please enter a valid email address.');
        return false;
      }
      const id = `SUB-${Date.now()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
      try {
        await saveNewsletterSubscriberToFirestore(id, clean, lang);
        notify(
          'success',
          lang === 'hi'
            ? `${clean} न्यूज़लेटर और विद्यालय सूचनाओं के लिए पंजीकृत हो गया।`
            : `${clean} subscribed for school circulars and admission updates.`
        );
        return true;
      } catch {
        notify(
          'error',
          lang === 'hi'
            ? 'सब्सक्रिप्शन अभी सेव नहीं हो सका। कृपया पुनः प्रयास करें।'
            : 'Unable to save subscription right now. Please try again shortly.'
        );
        return false;
      }
    },
    [notify]
  );

  const handleGoogleSignIn = useCallback(async () => {
    try {
      await signInWithGooglePopup();
      notify('success', 'Signed in with Google.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Google sign-in cancelled.');
    }
  }, [notify]);

  const handleSignOut = useCallback(async () => {
    wasSignedInRef.current = false;
    setFirebaseUser(null);
    clearSignedInSessionData();
    await signOutFirebase();
    notify('info', 'Signed out. Cached school records cleared from this browser.');
  }, [clearSignedInSessionData, notify]);

  // --- Purpose-Specific Consent, DPDP Parent Requests, Public Disclosure & Server Audit Log ---

  const scopedStudents = useMemo(
    () =>
      scopeStudentsForRole(state.students, activeRole, {
        assignedClasses: userAccount?.assignedClasses,
        guardianId: activeGuardianId,
        guardianUid: firebaseUser?.uid,
        linkedStudentIds: userAccount?.linkedStudentIds,
      }),
    [state.students, activeRole, userAccount?.assignedClasses, userAccount?.linkedStudentIds, activeGuardianId, firebaseUser?.uid]
  );

  const upsertPurposeConsent = useCallback(
    (input: {
      studentId: string;
      purpose: ConsentPurpose;
      status: 'granted' | 'withdrawn';
      verificationMethod: ParentVerificationMethod;
      guardianName?: string;
      notes?: string;
    }) => {
      const isGuardianSelf = activeRole === 'guardian';
      if (!isGuardianSelf && !can('manage_privacy_compliance') && !can('manage_admissions')) {
        notify('error', 'Your role cannot update parental consent records.');
        return null;
      }
      const student = state.students.find((s) => s.studentId === input.studentId);
      const guardianName = (input.guardianName || student?.primaryGuardianName || actorName).trim();
      const verifiedBy = isGuardianSelf ? firebaseUser?.uid || actorName : actorName;
      const verificationMethod: ParentVerificationMethod = isGuardianSelf
        ? 'portal_google_verified'
        : input.verificationMethod;

      const check = validatePurposeConsentInput({
        studentId: input.studentId,
        guardianName,
        purpose: input.purpose,
        verificationMethod,
        verifiedBy,
      });
      if (!check.ok) {
        notify('error', check.error || 'Invalid consent input.');
        return null;
      }

      const nowIso = getNowISTIso();
      const record: PurposeConsentRecord = {
        id: `CNS-${Date.now()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`,
        studentId: input.studentId,
        studentName: student?.fullName || input.studentId,
        guardianId: student?.guardianId || activeGuardianId,
        guardianUid: isGuardianSelf ? firebaseUser?.uid : student?.guardianUid,
        guardianName,
        purpose: input.purpose,
        status: input.status,
        noticeVersion: CONSENT_NOTICE_VERSION,
        verificationMethod,
        verifiedBy,
        verifiedAt: nowIso,
        notes: input.notes?.trim() || undefined,
        updatedAt: nowIso,
      };

      const audit = appendAudit(
        input.status === 'granted' ? 'CONSENT_GRANTED' : 'CONSENT_WITHDRAWN',
        'Privacy & Consent',
        record.id,
        `${input.status === 'granted' ? 'Recorded' : 'Withdrew'} ${input.purpose} consent for ${record.studentName} (verified via ${verificationMethod}).`
      );
      setState((prev) => ({
        ...prev,
        consentRecords: [record, ...prev.consentRecords],
        auditLogs: [audit, ...prev.auditLogs],
      }));
      if (effectivelyOnline && firebaseUser?.emailVerified) {
        void syncConsentRecordToFirestore(record, 'create').catch(() => {
          // Rule-checked sync; stays recorded in state for preview
        });
      }
      notify('success', `Consent ${input.status} recorded for ${input.purpose.replace(/_/g, ' ')}.`);
      return record;
    },
    [activeRole, activeGuardianId, can, state.students, actorName, firebaseUser, appendAudit, effectivelyOnline, notify]
  );

  const submitPrivacyRequest = useCallback(
    (input: {
      requestType: PrivacyRequestType;
      studentId?: string;
      requesterName: string;
      requesterPhone: string;
      requesterEmail?: string;
      description: string;
      verificationMethod?: ParentVerificationMethod;
    }) => {
      const check = validatePrivacyRequestInput(input);
      if (!check.ok) {
        notify('error', check.error || 'Please complete all required request fields.');
        return null;
      }
      const student = input.studentId ? state.students.find((s) => s.studentId === input.studentId) : undefined;
      const submittedAt = getNowISTIso();
      const dueDate = computePrivacyRequestDueDate(submittedAt, 30);
      const record: PrivacyRequestRecord = {
        id: `PRV-${Date.now()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`,
        requestType: input.requestType,
        studentId: student?.studentId || input.studentId,
        studentName: student?.fullName,
        guardianId: student?.guardianId || activeGuardianId,
        guardianUid: firebaseUser?.uid || student?.guardianUid,
        requesterName: input.requesterName.trim(),
        requesterPhone: normalizeIndianPhone(input.requesterPhone),
        requesterEmail: input.requesterEmail?.trim() || undefined,
        description: input.description.trim(),
        status: 'received',
        verificationMethod: input.verificationMethod,
        submittedAt,
        updatedAt: submittedAt,
        dueDate,
      };

      const audit = appendAudit(
        'PRIVACY_REQUEST_SUBMITTED',
        'Privacy & DPDP',
        record.id,
        `Received ${record.requestType} request from ${record.requesterName} (due ${record.dueDate}).`
      );
      setState((prev) => ({
        ...prev,
        privacyRequests: [record, ...prev.privacyRequests],
        auditLogs: [audit, ...prev.auditLogs],
      }));
      if (effectivelyOnline && firebaseUser?.emailVerified) {
        void syncPrivacyRequestToFirestore(record, 'create').catch(() => {
          // Non-blocking fallback
        });
      }
      notify('success', `Privacy request ${record.id} registered. Response due by ${dueDate}.`);
      return record;
    },
    [state.students, activeGuardianId, firebaseUser, appendAudit, effectivelyOnline, notify]
  );

  const updatePrivacyRequestStatus = useCallback(
    (
      requestId: string,
      patch: {
        status: PrivacyRequestStatus;
        verificationMethod?: ParentVerificationMethod;
        resolutionSummary?: string;
      }
    ) => {
      if (!can('manage_privacy_compliance') && !can('manage_admissions')) {
        notify('error', 'Only authorized school officers can update DPDP requests.');
        return;
      }
      const existing = state.privacyRequests.find((r) => r.id === requestId);
      if (!existing) return;
      if (!canTransitionPrivacyRequestStatus(existing.status, patch.status)) {
        notify('error', `Cannot move request from ${existing.status} to ${patch.status}.`);
        return;
      }
      const updated: PrivacyRequestRecord = {
        ...existing,
        status: patch.status,
        verificationMethod: patch.verificationMethod ?? existing.verificationMethod,
        resolutionSummary: patch.resolutionSummary?.trim() || existing.resolutionSummary,
        handledBy: actorName,
        updatedAt: getNowISTIso(),
      };
      const audit = appendAudit(
        'PRIVACY_REQUEST_UPDATED',
        'Privacy & DPDP',
        requestId,
        `Updated request ${requestId} status to ${patch.status}.`
      );
      setState((prev) => ({
        ...prev,
        privacyRequests: prev.privacyRequests.map((r) => (r.id === requestId ? updated : r)),
        auditLogs: [audit, ...prev.auditLogs],
      }));
      if (effectivelyOnline && firebaseUser?.emailVerified) {
        void syncPrivacyRequestToFirestore(updated, 'update').catch(() => {
          // Non-blocking fallback
        });
      }
      notify('success', `Request ${requestId} updated to ${patch.status.replace('_', ' ')}.`);
    },
    [can, state.privacyRequests, actorName, appendAudit, effectivelyOnline, firebaseUser, notify]
  );

  const publishMandatoryDisclosure = useCallback(async () => {
    if (!can('manage_privacy_compliance') && !can('manage_settings')) {
      notify('error', 'Only Principal or Super Admin can publish Mandatory Public Disclosure.');
      return null;
    }
    const snapshot = buildMandatoryDisclosureData({
      config: state.config,
      students: state.students,
      staff: state.staff,
      feeStructures: state.feeStructures,
      examResults: state.examResults,
      generatedAtIso: getNowISTIso(),
    });
    setPublicDisclosureSnapshot(snapshot);
    const audit = appendAudit(
      'DISCLOSURE_PUBLISHED',
      'Mandatory Disclosure',
      'main',
      `Published CBSE Mandatory Public Disclosure snapshot (${snapshot.totalEnrolledStudents} students, ${snapshot.teacherSummary.teachingStaffCount} teaching staff).`
    );
    setState((prev) => ({ ...prev, auditLogs: [audit, ...prev.auditLogs] }));
    if (effectivelyOnline && firebaseUser?.emailVerified) {
      try {
        await publishPublicDisclosureToFirestore(snapshot);
        notify('success', 'Mandatory Public Disclosure published live to the school website.');
      } catch (err) {
        notify('error', err instanceof Error ? err.message : 'Unable to publish snapshot to Firestore.');
      }
    } else {
      notify('info', 'Disclosure snapshot generated for preview. Sign in online as leadership to publish live.');
    }
    return snapshot;
  }, [can, state.config, state.students, state.staff, state.feeStructures, state.examResults, appendAudit, effectivelyOnline, firebaseUser, notify]);

  const refreshServerAuditLogs = useCallback(async () => {
    if (!can('view_audit_logs')) return;
    if (!firebaseUser?.emailVerified) {
      notify('info', 'Sign in with a verified leadership account to load server-persisted change logs.');
      return;
    }
    const logs = await loadAuditLogsFromFirestore(150);
    if (logs.length > 0) {
      setState((prev) => ({ ...prev, auditLogs: logs }));
      notify('success', `Loaded ${logs.length} server-persisted audit entries from Firestore.`);
    } else {
      notify('info', 'No server audit log entries found yet.');
    }
  }, [can, firebaseUser?.emailVerified, notify]);

  return {
    state,
    scopedStudents,
    publicDisclosureSnapshot,
    language,
    setLanguage,
    activeRole,
    setActiveRole,
    activeGuardianId,
    setActiveGuardianId,
    firebaseUser,
    userAccount,
    userAccountsList,
    authReady,
    authLoadingAccount,
    workspaceSyncing,
    aiUsage,
    refreshAiUsage,
    effectivelyOnline,
    simulatedOffline,
    setSimulatedOffline,
    offlineQueue,
    syncOfflineQueueNow,
    toast,
    setToast,
    notify,
    can,
    actorName,
    handleGoogleSignIn,
    handleSignOut,
    clearSampleDataStartClean,
    loadSamplePreviewData,
    importStudentsFromCsv,
    submitAdmissionApplication,
    submitPublicAdmissionEnquiry,
    subscribeToNewsletter,
    approveAndEnrollAdmission,
    promoteStudentById,
    updateStudentProfileDetails,
    updateStudentTransferCertificateDetails,
    addStudentAuthorizedPickup,
    removeStudentAuthorizedPickup,
    addStudentHealthCheckup,
    addStudentObservationNote,
    addStudentAchievement,
    recordIssuedCertificate,
    saveClassAttendance,
    upsertFeeStructure,
    collectFeePayment,
    reverseFeeTransaction,
    addExpenseEntry,
    saveExamResult,
    approveAndPublishExamResult,
    addHomework,
    addTimetableSlot,
    publishNotice,
    updateNotificationStatus,
    dispatchNotificationLive,
    signPortalDocumentUrl,
    updateCommunicationPolicy,
    runDigestBatchNow,
    runFeeReminderBatchNow,
    updateGuardianPreferences,
    submitSelfServiceQuery,
    retryOrFallbackNotification,
    recordManualShareLog,
    submitLeaveRequest,
    reviewLeaveRequest,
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
    updateSchoolConfig,
    toggleRolePermission,
    updateUserRoleAccount,
    linkGuardianByPhoneOrStudentId,
    reviewGuardianClaimRequest,
    upsertPurposeConsent,
    submitPrivacyRequest,
    updatePrivacyRequestStatus,
    publishMandatoryDisclosure,
    refreshServerAuditLogs,
  };
}

export type SchoolStore = ReturnType<typeof useSchoolStore>;
