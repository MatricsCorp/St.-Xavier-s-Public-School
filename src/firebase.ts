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
import type { Language, SchoolState, UserRole } from './types/school';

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
    return snap.docs.map((d) => d.data() as FirebaseUserAccountRecord);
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

  // Align actor UID fields with Firestore Security Rules
  if (collectionName === 'config') {
    sanitized.updatedBy = uid;
    sanitized.updatedAt = serverTimestamp();
  } else if (collectionName === 'students') {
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

export async function loadSchoolWorkspaceFromFirestore(
  role: UserRole,
  uid: string
): Promise<Partial<SchoolState> | null> {
  if (!auth.currentUser?.emailVerified) return null;

  const isStaff = role !== 'guardian' && role !== 'student';
  const result: Partial<SchoolState> = {};

  async function safeList<T>(colName: string, q?: ReturnType<typeof query>): Promise<T[] | null> {
    try {
      const snap = await getDocs(q ?? collection(db, colName));
      return snap.docs.map((d) => ({ ...(d.data() as Record<string, unknown>), id: d.id } as T));
    } catch {
      return null;
    }
  }

  if (isStaff) {
    try {
      const cfgSnap = await getDoc(doc(db, 'config', 'main'));
      if (cfgSnap.exists()) {
        result.config = cfgSnap.data() as SchoolState['config'];
      }
    } catch {
      // ignore if config/main does not exist yet
    }

    const [
      students,
      admissions,
      guardianClaimRequests,
      publicEnquiries,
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
    ] = await Promise.all([
      safeList<SchoolState['students'][number]>('students'),
      safeList<SchoolState['admissions'][number]>('admissions'),
      safeList<SchoolState['guardianClaimRequests'][number]>('guardian_claim_requests'),
      safeList<SchoolState['admissions'][number]>('public_enquiries'),
      safeList<SchoolState['attendance'][number]>('attendance'),
      safeList<SchoolState['feeStructures'][number]>('fee_structures'),
      safeList<SchoolState['feeTransactions'][number]>('fee_transactions'),
      safeList<SchoolState['expenses'][number]>('expenses'),
      safeList<SchoolState['examResults'][number]>('exam_results'),
      safeList<SchoolState['homework'][number]>('homework'),
      safeList<SchoolState['timetable'][number]>('timetable'),
      safeList<SchoolState['notices'][number]>('notices'),
      safeList<SchoolState['notifications'][number]>('notifications', query(collection(db, 'notifications'), orderBy('createdAt', 'desc'), limit(200))),
      safeList<SchoolState['leaveRequests'][number]>('leave_requests'),
      safeList<SchoolState['staff'][number]>('staff'),
      safeList<SchoolState['visitors'][number]>('visitors'),
      safeList<SchoolState['inventory'][number]>('inventory'),
      safeList<SchoolState['libraryBooks'][number]>('library_books'),
      safeList<SchoolState['transportRoutes'][number]>('transport_routes'),
      safeList<SchoolState['foundationRecords'][number]>('foundation_records'),
    ]);

    if (students && students.length > 0) result.students = students;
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
  } else {
    const [students, guardianClaimRequests, attendance, feeTransactions, examResults, homework, notices] = await Promise.all([
      safeList<SchoolState['students'][number]>('students', query(collection(db, 'students'), where('guardianUid', '==', uid))),
      safeList<SchoolState['guardianClaimRequests'][number]>('guardian_claim_requests', query(collection(db, 'guardian_claim_requests'), where('guardianUid', '==', uid))),
      safeList<SchoolState['attendance'][number]>('attendance', query(collection(db, 'attendance'), where('guardianUid', '==', uid))),
      safeList<SchoolState['feeTransactions'][number]>('fee_transactions', query(collection(db, 'fee_transactions'), where('guardianUid', '==', uid))),
      safeList<SchoolState['examResults'][number]>(
        'exam_results',
        query(collection(db, 'exam_results'), where('guardianUid', '==', uid), where('status', '==', 'published'))
      ),
      safeList<SchoolState['homework'][number]>('homework'),
      safeList<SchoolState['notices'][number]>('notices', query(collection(db, 'notices'), where('audience', 'in', ['all', 'guardians', 'class']))),
    ]);

    if (students && students.length > 0) result.students = students;
    if (guardianClaimRequests && guardianClaimRequests.length > 0) {
      result.guardianClaimRequests = guardianClaimRequests;
    }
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
