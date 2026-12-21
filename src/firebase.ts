import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  initializeFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Firestore,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { normalizeTimestampsDeep, toIsoString } from './core/dateUtils';
import type { MandatoryPublicDisclosureData } from './core/disclosureEngine';
import { isHealthRecordAuthorized } from './core/privacyComplianceEngine';
import type {
  AuditLogEntry,
  HealthCheckupRecord,
  Language,
  PrivacyRequestRecord,
  PurposeConsentRecord,
  SchoolState,
  StudentHealthProfile,
  UserRole,
} from './types/school';

const app = initializeApp(firebaseConfig);

function createFirestoreInstance(): Firestore {
  try {
    return initializeFirestore(
      app,
      {
        experimentalAutoDetectLongPolling: true,
        ignoreUndefinedProperties: true,
      },
      firebaseConfig.firestoreDatabaseId
    );
  } catch {
    return getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }
}

export const db = createFirestoreInstance();
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export const BOOTSTRAPPED_SUPER_ADMIN_EMAIL = 'upendra.matrix@gmail.com';

export interface FirebaseUserAccountRecord {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  assignedClasses?: string[];
  linkedStudentIds?: string[];
  preferredLanguage?: Language;
  active: boolean;
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

let connectionTestPromise: Promise<boolean> | null = null;

export async function testConnection(): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return false;
  }
  if (connectionTestPromise) {
    return connectionTestPromise;
  }

  connectionTestPromise = (async () => {
    try {
      await getDocFromServer(doc(db, 'test', 'connection'));
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      if (message.includes('the client is offline')) {
        console.error('Please check your Firebase configuration.');
        return false;
      }
      // Permission denied when signed out is expected because default-deny requires auth
      return true;
    }
  })();

  return connectionTestPromise;
}

export async function signInWithGooglePopup() {
  return signInWithPopup(auth, googleProvider);
}

export async function signOutFirebase() {
  return signOut(auth);
}

export async function getAuthIdToken(): Promise<string | null> {
  if (!auth.currentUser) return null;
  try {
    return await auth.currentUser.getIdToken();
  } catch {
    return null;
  }
}

export async function bootstrapOrLoadUserAccount(user: User): Promise<FirebaseUserAccountRecord> {
  const path = `users/${user.uid}`;
  const isBootstrapped = user.email?.toLowerCase() === BOOTSTRAPPED_SUPER_ADMIN_EMAIL;
  try {
    const ref = doc(db, 'users', user.uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data() as Partial<FirebaseUserAccountRecord>;
      const resolvedRole: UserRole = isBootstrapped ? 'super_admin' : data.role || 'guardian';
      return {
        uid: user.uid,
        email: data.email || user.email || '',
        displayName: data.displayName || user.displayName || user.email || 'School User',
        role: resolvedRole,
        assignedClasses: data.assignedClasses ?? [],
        linkedStudentIds: data.linkedStudentIds ?? [],
        preferredLanguage: data.preferredLanguage ?? 'en',
        active: isBootstrapped ? true : data.active !== false,
      };
    }

    const defaultRole: UserRole = isBootstrapped ? 'super_admin' : 'guardian';
    const newRecord = {
      uid: user.uid,
      email: user.email || `${user.uid}@users.stxavierskorba.local`,
      displayName: user.displayName || user.email || 'Guardian',
      role: defaultRole,
      assignedClasses: [],
      linkedStudentIds: [],
      preferredLanguage: 'en' as Language,
      active: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, newRecord);
    return {
      uid: newRecord.uid,
      email: newRecord.email,
      displayName: newRecord.displayName,
      role: newRecord.role,
      assignedClasses: [],
      linkedStudentIds: [],
      preferredLanguage: 'en',
      active: true,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function listUserAccountsFromFirestore(): Promise<FirebaseUserAccountRecord[]> {
  if (!auth.currentUser?.emailVerified) return [];
  try {
    const snap = await getDocs(collection(db, 'users'));
    return snap.docs.map((d) => normalizeTimestampsDeep(d.data()) as FirebaseUserAccountRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }
}

export async function updateUserAccountRoleInFirestore(
  targetUid: string,
  patch: Partial<Pick<FirebaseUserAccountRecord, 'role' | 'active' | 'assignedClasses' | 'linkedStudentIds'>>
) {
  if (!auth.currentUser?.emailVerified) return;
  const path = `users/${targetUid}`;
  try {
    await updateDoc(doc(db, 'users', targetUid), {
      ...patch,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function submitPublicEnquiryToFirestore(payload: {
  id: string;
  applicationNo: string;
  studentName: string;
  dob: string;
  applyingClass: string;
  fatherName: string;
  motherName?: string;
  primaryPhone: string;
  address: string;
  whatsappAvailable: boolean;
  preferredLanguage: Language;
  consentPurposes?: string[];
  consentNoticeVersion?: string;
  consentUpdatesOptIn?: boolean;
}) {
  const path = `public_enquiries/${payload.id}`;
  try {
    const cleanDoc: Record<string, unknown> = {
      id: payload.id,
      applicationNo: payload.applicationNo,
      studentName: payload.studentName,
      dob: payload.dob,
      applyingClass: payload.applyingClass,
      fatherName: payload.fatherName,
      primaryPhone: payload.primaryPhone,
      address: payload.address,
      whatsappAvailable: payload.whatsappAvailable,
      preferredLanguage: payload.preferredLanguage,
      consentAccepted: true,
      consentPurposes: payload.consentPurposes ?? ['admissions_processing'],
      consentNoticeVersion: payload.consentNoticeVersion ?? 'DPDP-2026-v1',
      consentUpdatesOptIn: Boolean(payload.consentUpdatesOptIn),
      stage: 'enquiry',
      createdAt: serverTimestamp(),
    };
    if (payload.motherName && payload.motherName.trim().length > 0) {
      cleanDoc.motherName = payload.motherName.trim();
    }
    await setDoc(doc(db, 'public_enquiries', payload.id), cleanDoc);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function saveNewsletterSubscriberToFirestore(id: string, email: string, language: Language) {
  const path = `newsletter_subscribers/${id}`;
  try {
    await setDoc(doc(db, 'newsletter_subscribers', id), {
      id,
      email: email.trim().toLowerCase(),
      language,
      subscribedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function syncEntityToFirestore(
  collectionName: string,
  docId: string,
  rawData: Record<string, unknown>,
  op: 'create' | 'update' = 'create'
) {
  if (!auth.currentUser?.emailVerified) return;
  const uid = auth.currentUser.uid;
  const path = `${collectionName}/${docId}`;

  const sanitized: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(rawData)) {
    if (v !== undefined) sanitized[k] = v;
  }

  // Align actor UID fields with Firestore Security Rules and strip split health fields from students
  if (collectionName === 'config') {
    sanitized.updatedBy = uid;
    sanitized.updatedAt = serverTimestamp();
  } else if (collectionName === 'students') {
    delete sanitized.healthProfile;
    delete sanitized.healthCheckups;
    if (op === 'create') {
      sanitized.createdBy = uid;
      sanitized.createdAt = serverTimestamp();
    } else {
      sanitized.updatedAt = serverTimestamp();
    }
  } else if (collectionName === 'attendance') {
    if (op === 'create') {
      sanitized.markedBy = uid;
      sanitized.createdAt = serverTimestamp();
    } else {
      sanitized.updatedAt = serverTimestamp();
    }
  } else if (collectionName === 'fee_transactions') {
    sanitized.receivedBy = uid;
    sanitized.createdAt = serverTimestamp();
  } else if (collectionName === 'expenses') {
    sanitized.approvedBy = uid;
    sanitized.createdAt = serverTimestamp();
  } else if (collectionName === 'exam_results') {
    if (op === 'create') {
      sanitized.enteredBy = uid;
      sanitized.createdAt = serverTimestamp();
    } else {
      sanitized.updatedAt = serverTimestamp();
      if (sanitized.status === 'published' || sanitized.status === 'approved') {
        sanitized.approvedBy = uid;
      }
    }
  } else if (collectionName === 'notices') {
    if (op === 'create') {
      sanitized.createdBy = uid;
      sanitized.createdAt = serverTimestamp();
    } else {
      sanitized.updatedAt = serverTimestamp();
    }
  } else if (collectionName === 'notifications') {
    if (op === 'create') {
      sanitized.createdBy = uid;
      sanitized.createdAt = serverTimestamp();
    } else {
      sanitized.updatedAt = serverTimestamp();
    }
  } else if (collectionName === 'foundation_records') {
    sanitized.recordedBy = uid;
    sanitized.createdAt = serverTimestamp();
  } else if (collectionName === 'guardian_claim_requests') {
    if (op === 'create') {
      sanitized.guardianUid = uid;
      sanitized.createdAt = serverTimestamp();
    } else {
      sanitized.reviewedBy = uid;
      sanitized.reviewedAt = serverTimestamp();
    }
  } else {
    if (op === 'create') sanitized.createdAt = serverTimestamp();
    else sanitized.updatedAt = serverTimestamp();
  }

  try {
    if (op === 'create') {
      await setDoc(doc(db, collectionName, docId), sanitized, { merge: true });
    } else {
      await updateDoc(doc(db, collectionName, docId), sanitized);
    }
  } catch (error) {
    handleFirestoreError(error, op === 'create' ? OperationType.WRITE : OperationType.UPDATE, path);
  }
}

export async function syncHealthRecordToFirestore(
  studentId: string,
  payload: {
    bloodGroup?: string;
    healthProfile?: StudentHealthProfile;
    healthCheckups?: HealthCheckupRecord[];
  }
) {
  if (!auth.currentUser?.emailVerified) return;
  const path = `student_health_records/${studentId}`;
  try {
    const clean: Record<string, unknown> = {
      studentId,
      updatedBy: auth.currentUser.uid,
      updatedAt: serverTimestamp(),
    };
    if (payload.bloodGroup !== undefined) clean.bloodGroup = payload.bloodGroup;
    if (payload.healthProfile !== undefined) clean.healthProfile = payload.healthProfile;
    if (payload.healthCheckups !== undefined) clean.healthCheckups = payload.healthCheckups.slice(0, 50);
    await setDoc(doc(db, 'student_health_records', studentId), clean, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function syncConsentRecordToFirestore(
  record: PurposeConsentRecord,
  op: 'create' | 'update' = 'create'
) {
  if (!auth.currentUser?.emailVerified) return;
  const path = `consent_records/${record.id}`;
  const clean: Record<string, unknown> = {
    id: record.id,
    studentId: record.studentId,
    studentName: record.studentName,
    guardianId: record.guardianId,
    guardianUid: record.guardianUid,
    guardianName: record.guardianName,
    purpose: record.purpose,
    status: record.status,
    noticeVersion: record.noticeVersion,
    verificationMethod: record.verificationMethod,
    verifiedBy: record.verifiedBy,
    verifiedAt: record.verifiedAt,
    notes: record.notes,
    updatedAt: serverTimestamp(),
  };
  if (op === 'create') {
    clean.createdAt = serverTimestamp();
  }
  try {
    if (op === 'create') {
      await setDoc(doc(db, 'consent_records', record.id), clean, { merge: true });
    } else {
      await updateDoc(doc(db, 'consent_records', record.id), clean);
    }
  } catch (error) {
    handleFirestoreError(error, op === 'create' ? OperationType.WRITE : OperationType.UPDATE, path);
  }
}

export async function syncPrivacyRequestToFirestore(
  record: PrivacyRequestRecord,
  op: 'create' | 'update' = 'create'
) {
  if (!auth.currentUser?.emailVerified) return;
  const path = `privacy_requests/${record.id}`;
  try {
    if (op === 'create') {
      await setDoc(doc(db, 'privacy_requests', record.id), {
        id: record.id,
        requestType: record.requestType,
        studentId: record.studentId,
        studentName: record.studentName,
        guardianId: record.guardianId,
        guardianUid: record.guardianUid ?? auth.currentUser.uid,
        requesterName: record.requesterName,
        requesterPhone: record.requesterPhone,
        requesterEmail: record.requesterEmail,
        description: record.description,
        status: 'received',
        verificationMethod: record.verificationMethod,
        submittedAt: record.submittedAt,
        dueDate: record.dueDate,
        handledBy: record.handledBy,
        resolutionSummary: record.resolutionSummary,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'privacy_requests', record.id), {
        status: record.status,
        verificationMethod: record.verificationMethod,
        handledBy: record.handledBy,
        resolutionSummary: record.resolutionSummary,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, op === 'create' ? OperationType.WRITE : OperationType.UPDATE, path);
  }
}

export async function loadPublicDisclosureFromFirestore(): Promise<MandatoryPublicDisclosureData | null> {
  try {
    const snap = await getDoc(doc(db, 'public_disclosure', 'main'));
    if (!snap.exists()) return null;
    const raw = normalizeTimestampsDeep(snap.data() as Record<string, unknown>);
    return raw as unknown as MandatoryPublicDisclosureData;
  } catch {
    return null;
  }
}

export async function publishPublicDisclosureToFirestore(data: MandatoryPublicDisclosureData) {
  if (!auth.currentUser?.emailVerified) {
    throw new Error('Verified leadership sign-in is required to publish Mandatory Public Disclosure.');
  }
  const path = 'public_disclosure/main';
  try {
    await setDoc(doc(db, 'public_disclosure', 'main'), {
      ...data,
      updatedBy: auth.currentUser.uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

function formatFirestoreTimestamp(val: unknown): string {
  return toIsoString(val) || new Date().toISOString();
}

export async function loadAuditLogsFromFirestore(maxRows = 150): Promise<AuditLogEntry[]> {
  if (!auth.currentUser?.emailVerified) return [];
  try {
    const snap = await getDocs(
      query(collection(db, 'audit_logs'), orderBy('createdAt', 'desc'), limit(maxRows))
    );
    return snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      return {
        id: d.id,
        timestamp: formatFirestoreTimestamp(data.createdAt),
        actorName: String(data.actorUid ?? 'staff'),
        actorRole: (data.actorRole as UserRole) ?? 'office_staff',
        action: String(data.action ?? ''),
        module: String(data.module ?? ''),
        entityId: String(data.entityId ?? ''),
        summary: String(data.summary ?? ''),
      };
    });
  } catch {
    return [];
  }
}

function parseAssignedClassPair(label: string): { className: string; section?: string } {
  const trimmed = label.trim();
  const match = /^(.+)-([A-Za-z0-9]+)$/.exec(trimmed);
  if (match) {
    return { className: match[1].trim(), section: match[2].trim() };
  }
  return { className: trimmed };
}

export async function loadSchoolWorkspaceFromFirestore(
  role: UserRole,
  uid: string,
  assignedClasses: string[] = []
): Promise<Partial<SchoolState> | null> {
  if (!auth.currentUser?.emailVerified) return null;

  const isStaff = role !== 'guardian' && role !== 'student';
  const isLeader = role === 'super_admin' || role === 'principal' || role === 'school_admin';
  const isAdmissionsOrLeader = isLeader || role === 'office_staff';
  const isTeacherRole = role === 'teacher' || role === 'class_teacher';
  const canReadHealth = isHealthRecordAuthorized(role);
  const result: Partial<SchoolState> = {};

  async function safeList<T>(colName: string, q?: ReturnType<typeof query>): Promise<T[] | null> {
    try {
      const snap = await getDocs(q ?? query(collection(db, colName), limit(250)));
      return snap.docs.map((d) => {
        const normalized = normalizeTimestampsDeep(d.data() as Record<string, unknown>);
        return { ...normalized, id: d.id } as T;
      });
    } catch {
      return null;
    }
  }

  async function loadScopedStudents(): Promise<SchoolState['students'] | null> {
    if (!isTeacherRole) {
      return safeList<SchoolState['students'][number]>('students', query(collection(db, 'students'), limit(300)));
    }
    if (!assignedClasses.length) return [];
    const chunks = await Promise.all(
      assignedClasses.slice(0, 10).map((label) => {
        const pair = parseAssignedClassPair(label);
        const q = pair.section
          ? query(
              collection(db, 'students'),
              where('className', '==', pair.className),
              where('section', '==', pair.section),
              limit(120)
            )
          : query(collection(db, 'students'), where('className', '==', pair.className), limit(120));
        return safeList<SchoolState['students'][number]>('students', q);
      })
    );
    const seen = new Set<string>();
    const merged: SchoolState['students'] = [];
    for (const chunk of chunks) {
      if (!chunk) continue;
      for (const s of chunk) {
        if (seen.has(s.studentId)) continue;
        seen.add(s.studentId);
        merged.push(s);
      }
    }
    return merged;
  }

  if (isStaff) {
    try {
      const cfgSnap = await getDoc(doc(db, 'config', 'main'));
      if (cfgSnap.exists()) {
        result.config = normalizeTimestampsDeep(cfgSnap.data()) as SchoolState['config'];
      }
    } catch {
      // ignore if config/main does not exist yet
    }

    const [
      students,
      healthRecords,
      admissions,
      guardianClaimRequests,
      publicEnquiries,
      consentRecords,
      privacyRequests,
      attendance,
      feeStructures,
      feeTransactions,
      expenses,
      examResults,
      homework,
      timetable,
      notices,
      notifications,
      leaveRequests,
      staff,
      visitors,
      inventory,
      libraryBooks,
      transportRoutes,
      foundationRecords,
      auditLogs,
    ] = await Promise.all([
      loadScopedStudents(),
      canReadHealth
        ? safeList<{
            id: string;
            studentId: string;
            bloodGroup?: string;
            healthProfile?: StudentHealthProfile;
            healthCheckups?: HealthCheckupRecord[];
          }>('student_health_records', query(collection(db, 'student_health_records'), limit(300)))
        : Promise.resolve(null),
      isAdmissionsOrLeader
        ? safeList<SchoolState['admissions'][number]>('admissions')
        : Promise.resolve(null),
      isAdmissionsOrLeader
        ? safeList<SchoolState['guardianClaimRequests'][number]>('guardian_claim_requests')
        : Promise.resolve(null),
      isAdmissionsOrLeader
        ? safeList<SchoolState['admissions'][number]>('public_enquiries')
        : Promise.resolve(null),
      isAdmissionsOrLeader
        ? safeList<PurposeConsentRecord>('consent_records', query(collection(db, 'consent_records'), limit(300)))
        : Promise.resolve(null),
      isAdmissionsOrLeader
        ? safeList<PrivacyRequestRecord>('privacy_requests', query(collection(db, 'privacy_requests'), limit(200)))
        : Promise.resolve(null),
      safeList<SchoolState['attendance'][number]>('attendance', query(collection(db, 'attendance'), limit(400))),
      safeList<SchoolState['feeStructures'][number]>('fee_structures'),
      role === 'super_admin' || role === 'principal' || role === 'accountant'
        ? safeList<SchoolState['feeTransactions'][number]>('fee_transactions', query(collection(db, 'fee_transactions'), limit(300)))
        : Promise.resolve(null),
      role === 'super_admin' || role === 'principal' || role === 'accountant'
        ? safeList<SchoolState['expenses'][number]>('expenses', query(collection(db, 'expenses'), limit(200)))
        : Promise.resolve(null),
      safeList<SchoolState['examResults'][number]>('exam_results', query(collection(db, 'exam_results'), limit(300))),
      safeList<SchoolState['homework'][number]>('homework'),
      safeList<SchoolState['timetable'][number]>('timetable'),
      safeList<SchoolState['notices'][number]>('notices'),
      safeList<SchoolState['notifications'][number]>(
        'notifications',
        query(collection(db, 'notifications'), orderBy('createdAt', 'desc'), limit(200))
      ),
      safeList<SchoolState['leaveRequests'][number]>('leave_requests'),
      isLeader ? safeList<SchoolState['staff'][number]>('staff') : Promise.resolve(null),
      isAdmissionsOrLeader ? safeList<SchoolState['visitors'][number]>('visitors') : Promise.resolve(null),
      safeList<SchoolState['inventory'][number]>('inventory'),
      safeList<SchoolState['libraryBooks'][number]>('library_books'),
      safeList<SchoolState['transportRoutes'][number]>('transport_routes'),
      role === 'super_admin' || role === 'principal' || role === 'accountant'
        ? safeList<SchoolState['foundationRecords'][number]>('foundation_records')
        : Promise.resolve(null),
      isLeader ? loadAuditLogsFromFirestore(150) : Promise.resolve(null),
    ]);

    if (students && students.length > 0) {
      if (canReadHealth && healthRecords && healthRecords.length > 0) {
        const healthMap = new Map(healthRecords.map((h) => [h.studentId || h.id, h]));
        result.students = students.map((s) => {
          const h = healthMap.get(s.studentId);
          return h
            ? {
                ...s,
                bloodGroup: h.bloodGroup ?? s.bloodGroup,
                healthProfile: h.healthProfile ?? s.healthProfile,
                healthCheckups: h.healthCheckups ?? s.healthCheckups,
              }
            : s;
        });
      } else {
        result.students = students.map((s) =>
          canReadHealth ? s : { ...s, healthProfile: undefined, healthCheckups: [] }
        );
      }
    }
    const mergedAdmissions = [...(publicEnquiries ?? []), ...(admissions ?? [])];
    if (mergedAdmissions.length > 0) {
      const seen = new Set<string>();
      result.admissions = mergedAdmissions.filter((a) => {
        if (seen.has(a.id)) return false;
        seen.add(a.id);
        return true;
      });
    }
    if (guardianClaimRequests && guardianClaimRequests.length > 0) {
      result.guardianClaimRequests = guardianClaimRequests;
    }
    if (consentRecords && consentRecords.length > 0) {
      result.consentRecords = consentRecords;
    }
    if (privacyRequests && privacyRequests.length > 0) {
      result.privacyRequests = privacyRequests;
    }
    if (attendance && attendance.length > 0) result.attendance = attendance;
    if (feeStructures && feeStructures.length > 0) result.feeStructures = feeStructures;
    if (feeTransactions && feeTransactions.length > 0) result.feeTransactions = feeTransactions;
    if (expenses && expenses.length > 0) result.expenses = expenses;
    if (examResults && examResults.length > 0) result.examResults = examResults;
    if (homework && homework.length > 0) result.homework = homework;
    if (timetable && timetable.length > 0) result.timetable = timetable;
    if (notices && notices.length > 0) result.notices = notices;
    if (notifications && notifications.length > 0) result.notifications = notifications;
    if (leaveRequests && leaveRequests.length > 0) result.leaveRequests = leaveRequests;
    if (staff && staff.length > 0) result.staff = staff;
    if (visitors && visitors.length > 0) result.visitors = visitors;
    if (inventory && inventory.length > 0) result.inventory = inventory;
    if (libraryBooks && libraryBooks.length > 0) result.libraryBooks = libraryBooks;
    if (transportRoutes && transportRoutes.length > 0) result.transportRoutes = transportRoutes;
    if (foundationRecords && foundationRecords.length > 0) result.foundationRecords = foundationRecords;
    if (auditLogs && auditLogs.length > 0) result.auditLogs = auditLogs;
  } else {
    const [
      students,
      guardianClaimRequests,
      consentRecords,
      privacyRequests,
      attendance,
      feeTransactions,
      examResults,
      homework,
      notices,
    ] = await Promise.all([
      safeList<SchoolState['students'][number]>(
        'students',
        query(collection(db, 'students'), where('guardianUid', '==', uid), limit(20))
      ),
      safeList<SchoolState['guardianClaimRequests'][number]>(
        'guardian_claim_requests',
        query(collection(db, 'guardian_claim_requests'), where('guardianUid', '==', uid), limit(20))
      ),
      safeList<PurposeConsentRecord>(
        'consent_records',
        query(collection(db, 'consent_records'), where('guardianUid', '==', uid), limit(60))
      ),
      safeList<PrivacyRequestRecord>(
        'privacy_requests',
        query(collection(db, 'privacy_requests'), where('guardianUid', '==', uid), limit(40))
      ),
      safeList<SchoolState['attendance'][number]>(
        'attendance',
        query(collection(db, 'attendance'), where('guardianUid', '==', uid), limit(180))
      ),
      safeList<SchoolState['feeTransactions'][number]>(
        'fee_transactions',
        query(collection(db, 'fee_transactions'), where('guardianUid', '==', uid), limit(100))
      ),
      safeList<SchoolState['examResults'][number]>(
        'exam_results',
        query(
          collection(db, 'exam_results'),
          where('guardianUid', '==', uid),
          where('status', '==', 'published'),
          limit(60)
        )
      ),
      safeList<SchoolState['homework'][number]>('homework', query(collection(db, 'homework'), limit(60))),
      safeList<SchoolState['notices'][number]>(
        'notices',
        query(collection(db, 'notices'), where('audience', 'in', ['all', 'guardians', 'class']), limit(60))
      ),
    ]);

    if (students && students.length > 0) result.students = students;
    if (guardianClaimRequests && guardianClaimRequests.length > 0) {
      result.guardianClaimRequests = guardianClaimRequests;
    }
    if (consentRecords && consentRecords.length > 0) result.consentRecords = consentRecords;
    if (privacyRequests && privacyRequests.length > 0) result.privacyRequests = privacyRequests;
    if (attendance && attendance.length > 0) result.attendance = attendance;
    if (feeTransactions && feeTransactions.length > 0) result.feeTransactions = feeTransactions;
    if (examResults && examResults.length > 0) result.examResults = examResults;
    if (homework && homework.length > 0) result.homework = homework;
    if (notices && notices.length > 0) result.notices = notices;
  }

  return Object.keys(result).length > 0 ? result : null;
}

export async function syncAuditLogToFirestore(entry: {
  id: string;
  actorRole: string;
  action: string;
  module: string;
  entityId: string;
  summary: string;
}) {
  if (!auth.currentUser || !auth.currentUser.emailVerified) return;
  const path = `audit_logs/${entry.id}`;
  try {
    await setDoc(doc(db, 'audit_logs', entry.id), {
      actorUid: auth.currentUser.uid,
      actorRole: entry.actorRole.slice(0, 40),
      action: entry.action.slice(0, 100),
      module: entry.module.slice(0, 60),
      entityId: entry.entityId.slice(0, 80),
      summary: entry.summary.slice(0, 400),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
