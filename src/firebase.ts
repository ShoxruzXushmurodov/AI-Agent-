import {getApp, getApps, initializeApp} from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  type DocumentSnapshot,
  type Firestore,
  getDocFromServer,
  getDocs,
  getFirestore,
  initializeFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  startAfter,
  Timestamp,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

let firestoreInstance: Firestore;
try {
  firestoreInstance = initializeFirestore(
    app,
    {
      experimentalForceLongPolling: true,
    },
    firebaseConfig.firestoreDatabaseId,
  );
} catch {
  firestoreInstance = getFirestore(app, firebaseConfig.firestoreDatabaseId);
}

export const db = firestoreInstance;
export const auth = getAuth(app);

export const ADMIN_EMAIL = 'pirnazarovshoxruz567@gmail.com';

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account',
});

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
  path: string | null,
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
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

export function isAuthorizedAdmin(user: User | null): boolean {
  if (!user) return false;
  return (
    user.emailVerified === true &&
    user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()
  );
}

export async function signInAdminWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutAdmin(): Promise<void> {
  await signOut(auth);
}

export interface TestSubmissionInput {
  name: string;
  telegram: string;
  region: string;
  district: string;
  answers: string;
}

export async function submitTestResult(input: TestSubmissionInput): Promise<void> {
  const normalizedTelegram = input.telegram.trim().toLowerCase();
  const path = `results/${normalizedTelegram}`;

  const payload = {
    name: input.name.trim(),
    telegram: normalizedTelegram,
    region: input.region.trim(),
    district: input.district.trim(),
    answers: input.answers.trim().toUpperCase(),
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'results', normalizedTelegram), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export interface StoredTestResult {
  id: string;
  name: string;
  telegram: string;
  region: string;
  district: string;
  answers: string;
  createdAt: Date | null;
}

export interface ResultsPage {
  items: StoredTestResult[];
  lastDoc: DocumentSnapshot | null;
  hasMore: boolean;
}

const RESULTS_PAGE_SIZE = 200;

export async function fetchTestResultsPage(
  cursorDoc?: DocumentSnapshot | null,
): Promise<ResultsPage> {
  const path = 'results';
  try {
    const q = cursorDoc
      ? query(
          collection(db, path),
          orderBy('createdAt', 'desc'),
          startAfter(cursorDoc),
          limit(RESULTS_PAGE_SIZE),
        )
      : query(
          collection(db, path),
          orderBy('createdAt', 'desc'),
          limit(RESULTS_PAGE_SIZE),
        );

    const snapshot = await getDocs(q);
    const items: StoredTestResult[] = snapshot.docs.map((docSnap) => {
      const data = docSnap.data();
      let createdAt: Date | null = null;
      if (data.createdAt instanceof Timestamp) {
        createdAt = data.createdAt.toDate();
      } else if (data.createdAt && typeof data.createdAt.toDate === 'function') {
        createdAt = data.createdAt.toDate();
      }
      return {
        id: docSnap.id,
        name: typeof data.name === 'string' ? data.name : '',
        telegram: typeof data.telegram === 'string' ? data.telegram : docSnap.id,
        region: typeof data.region === 'string' ? data.region : '',
        district: typeof data.district === 'string' ? data.district : '',
        answers: typeof data.answers === 'string' ? data.answers : '',
        createdAt,
      };
    });

    const lastDoc =
      snapshot.docs.length > 0
        ? snapshot.docs[snapshot.docs.length - 1]
        : null;

    return {
      items,
      lastDoc,
      hasMore: snapshot.docs.length === RESULTS_PAGE_SIZE,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
