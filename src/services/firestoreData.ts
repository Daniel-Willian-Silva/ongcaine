import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  isSafeMediaUrl,
  isValidDocId,
  sanitizeMultilineText,
  sanitizeText,
} from '../shared/validation';
import { db, handleFirestoreError, OperationType } from './firebase';

export type ProjectCategory =
  | 'esporte_inclusivo'
  | 'neurodiversidade'
  | 'comunitario'
  | 'saude'
  | 'educacao';

export interface ProjectItem {
  id: string;
  title: string;
  description: string;
  objective: string;
  category: ProjectCategory;
  schedule?: string;
  image?: string;
  status: 'published' | 'draft';
  createdBy: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface PublicationItem {
  id: string;
  title: string;
  content: string;
  category: 'comunicado' | 'evento' | 'relatorio' | 'campanha';
  image?: string;
  published: boolean;
  createdBy: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export type PixPaymentMethod = 'asaas_pix' | 'stripe_pix' | 'static_pix';

export interface TransparencyLedgerItem {
  id: string;
  amountCents: number;
  paymentMethod: PixPaymentMethod;
  confirmedAt: Date;
  createdAt: Date;
}

export interface DonationAdminItem {
  id: string;
  donorName?: string;
  cpfMasked: string;
  cpfHash: string;
  amountCents: number;
  paymentMethod: PixPaymentMethod;
  paymentStatus: 'pending' | 'succeeded' | 'failed' | 'expired';
  transactionId: string;
  createdAt?: Date;
  confirmedAt?: Date;
}

export interface ContactMessageItem {
  id: string;
  name: string;
  phone: string;
  email?: string;
  category: 'alimentos' | 'voluntariado' | 'duvidas';
  message: string;
  consent: boolean;
  status: 'new' | 'in_progress' | 'resolved';
  createdAt?: Date;
  updatedAt?: Date;
}

export interface InstitutionalSettings {
  id: string;
  destinationNotes?: string;
  pixProviderLabel?: string;
  updatedAt?: Date;
}

export interface TeamUserAccount {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'editor' | 'member';
  active: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface AdminMemberItem {
  uid: string;
  email: string;
  role: 'admin';
  active: boolean;
  createdAt?: Date;
}

function toDateValue(value: unknown): Date | undefined {
  if (value instanceof Timestamp) return value.toDate();
  if (value instanceof Date) return value;
  return undefined;
}

function generateId(prefix: string): string {
  const random =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '')
      : `${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}_${random}`.slice(0, 64);
}

// Lista apenas projetos com status publicado para exibição nas páginas públicas
export async function fetchPublishedProjects(): Promise<ProjectItem[]> {
  const path = 'projects';
  try {
    const q = query(collection(db, path), where('status', '==', 'published'));
    const snapshot = await getDocs(q);
    return snapshot.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          title: String(data.title || ''),
          description: String(data.description || ''),
          objective: String(data.objective || ''),
          category: (data.category as ProjectCategory) || 'comunitario',
          schedule: data.schedule ? String(data.schedule) : undefined,
          image: data.image && isSafeMediaUrl(String(data.image)) ? String(data.image) : undefined,
          status: (data.status as 'published' | 'draft') || 'published',
          createdBy: String(data.createdBy || ''),
          createdAt: toDateValue(data.createdAt),
          updatedAt: toDateValue(data.updatedAt),
        };
      })
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllProjectsAdmin(): Promise<ProjectItem[]> {
  const path = 'projects';
  try {
    const snapshot = await getDocs(collection(db, path));
    return snapshot.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          title: String(data.title || ''),
          description: String(data.description || ''),
          objective: String(data.objective || ''),
          category: (data.category as ProjectCategory) || 'comunitario',
          schedule: data.schedule ? String(data.schedule) : undefined,
          image: data.image ? String(data.image) : undefined,
          status: (data.status as 'published' | 'draft') || 'draft',
          createdBy: String(data.createdBy || ''),
          createdAt: toDateValue(data.createdAt),
          updatedAt: toDateValue(data.updatedAt),
        };
      })
      .sort((a, b) => (b.updatedAt?.getTime() || 0) - (a.updatedAt?.getTime() || 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// Cria ou atualiza um projeto no painel administrativo após higienizar os campos
export async function saveProjectAdmin(
  input: {
    id?: string;
    title: string;
    description: string;
    objective: string;
    category: ProjectCategory;
    schedule?: string;
    image?: string;
    status: 'published' | 'draft';
  },
  uid: string,
): Promise<string> {
  const docId = input.id && isValidDocId(input.id) ? input.id : generateId('proj');
  const path = `projects/${docId}`;
  const cleanTitle = sanitizeText(input.title, 140);
  const cleanDescription = sanitizeMultilineText(input.description, 2000);
  const cleanObjective = sanitizeText(input.objective, 600);
  const cleanSchedule = input.schedule ? sanitizeText(input.schedule, 200) : '';
  const cleanImage = input.image && isSafeMediaUrl(input.image) ? sanitizeText(input.image, 500) : '';

  try {
    const ref = doc(db, 'projects', docId);
    if (input.id) {
      await updateDoc(ref, {
        title: cleanTitle,
        description: cleanDescription,
        objective: cleanObjective,
        category: input.category,
        ...(cleanSchedule ? { schedule: cleanSchedule } : {}),
        ...(cleanImage ? { image: cleanImage } : {}),
        status: input.status,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        id: docId,
        title: cleanTitle,
        description: cleanDescription,
        objective: cleanObjective,
        category: input.category,
        ...(cleanSchedule ? { schedule: cleanSchedule } : {}),
        ...(cleanImage ? { image: cleanImage } : {}),
        status: input.status,
        createdBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return docId;
  } catch (error) {
    handleFirestoreError(error, input.id ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteProjectAdmin(projectId: string): Promise<void> {
  if (!isValidDocId(projectId)) throw new Error('Invalid project ID');
  const path = `projects/${projectId}`;
  try {
    await deleteDoc(doc(db, 'projects', projectId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Carrega comunicados, eventos e relatórios públicos já publicados
export async function fetchPublishedPublications(): Promise<PublicationItem[]> {
  const path = 'publications';
  try {
    const q = query(collection(db, path), where('published', '==', true));
    const snapshot = await getDocs(q);
    return snapshot.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          title: String(data.title || ''),
          content: String(data.content || ''),
          category: (data.category as PublicationItem['category']) || 'comunicado',
          image: data.image && isSafeMediaUrl(String(data.image)) ? String(data.image) : undefined,
          published: Boolean(data.published),
          createdBy: String(data.createdBy || ''),
          createdAt: toDateValue(data.createdAt),
          updatedAt: toDateValue(data.updatedAt),
        };
      })
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllPublicationsAdmin(): Promise<PublicationItem[]> {
  const path = 'publications';
  try {
    const snapshot = await getDocs(collection(db, path));
    return snapshot.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          title: String(data.title || ''),
          content: String(data.content || ''),
          category: (data.category as PublicationItem['category']) || 'comunicado',
          image: data.image ? String(data.image) : undefined,
          published: Boolean(data.published),
          createdBy: String(data.createdBy || ''),
          createdAt: toDateValue(data.createdAt),
          updatedAt: toDateValue(data.updatedAt),
        };
      })
      .sort((a, b) => (b.updatedAt?.getTime() || 0) - (a.updatedAt?.getTime() || 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function savePublicationAdmin(
  input: {
    id?: string;
    title: string;
    content: string;
    category: PublicationItem['category'];
    image?: string;
    published: boolean;
  },
  uid: string,
): Promise<string> {
  const docId = input.id && isValidDocId(input.id) ? input.id : generateId('pub');
  const path = `publications/${docId}`;
  const cleanTitle = sanitizeText(input.title, 160);
  const cleanContent = sanitizeMultilineText(input.content, 5000);
  const cleanImage = input.image && isSafeMediaUrl(input.image) ? sanitizeText(input.image, 500) : '';

  try {
    const ref = doc(db, 'publications', docId);
    if (input.id) {
      await updateDoc(ref, {
        title: cleanTitle,
        content: cleanContent,
        category: input.category,
        ...(cleanImage ? { image: cleanImage } : {}),
        published: Boolean(input.published),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        id: docId,
        title: cleanTitle,
        content: cleanContent,
        category: input.category,
        ...(cleanImage ? { image: cleanImage } : {}),
        published: Boolean(input.published),
        createdBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return docId;
  } catch (error) {
    handleFirestoreError(error, input.id ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deletePublicationAdmin(pubId: string): Promise<void> {
  if (!isValidDocId(pubId)) throw new Error('Invalid publication ID');
  const path = `publications/${pubId}`;
  try {
    await deleteDoc(doc(db, 'publications', pubId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Registra intenção de doação Pix pendente (com CPF mascarado e hash; nunca confirmada pelo cliente)
export async function createPendingDonationRecord(input: {
  donationId: string;
  donorName?: string;
  cpfMasked: string;
  cpfHash: string;
  amountCents: number;
  paymentMethod: PixPaymentMethod;
  transactionId: string;
  brCode?: string;
}): Promise<void> {
  if (!isValidDocId(input.donationId)) throw new Error('Invalid donation ID');
  const path = `donations/${input.donationId}`;
  try {
    await setDoc(doc(db, 'donations', input.donationId), {
      id: input.donationId,
      ...(input.donorName ? { donorName: sanitizeText(input.donorName, 120) } : {}),
      cpfMasked: sanitizeText(input.cpfMasked, 20),
      cpfHash: sanitizeText(input.cpfHash, 128),
      amountCents: Math.round(input.amountCents),
      paymentMethod: input.paymentMethod,
      paymentStatus: 'pending',
      transactionId: sanitizeText(input.transactionId, 160),
      ...(input.brCode ? { brCode: input.brCode.slice(0, 512) } : {}),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchAllDonationsAdmin(): Promise<DonationAdminItem[]> {
  const path = 'donations';
  try {
    const snapshot = await getDocs(collection(db, path));
    return snapshot.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          donorName: data.donorName ? String(data.donorName) : undefined,
          cpfMasked: String(data.cpfMasked || '***.***.***-**'),
          cpfHash: String(data.cpfHash || ''),
          amountCents: Number(data.amountCents || 0),
          paymentMethod: (data.paymentMethod as PixPaymentMethod) || 'static_pix',
          paymentStatus: (data.paymentStatus as DonationAdminItem['paymentStatus']) || 'pending',
          transactionId: String(data.transactionId || ''),
          createdAt: toDateValue(data.createdAt),
          confirmedAt: toDateValue(data.confirmedAt),
        };
      })
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// Confirma atomicamente a doação Pix no painel admin e grava entrada anonimizada na transparência
export async function confirmDonationAdmin(donation: DonationAdminItem): Promise<void> {
  if (!isValidDocId(donation.id)) throw new Error('Invalid donation ID');
  const path = `donations/${donation.id}`;
  try {
    const batch = writeBatch(db);
    const donationRef = doc(db, 'donations', donation.id);
    const ledgerRef = doc(db, 'transparency_ledger', donation.id);

    batch.update(donationRef, {
      paymentStatus: 'succeeded',
      confirmedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.set(ledgerRef, {
      id: donation.id,
      amountCents: Math.round(donation.amountCents),
      paymentMethod: donation.paymentMethod,
      confirmedAt: serverTimestamp(),
      createdAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// Lê doações confirmadas anonimizadas no livro público de transparência financeira
export async function fetchTransparencyLedger(): Promise<{
  entries: TransparencyLedgerItem[];
  totalAmountCents: number;
  confirmedCount: number;
}> {
  const path = 'transparency_ledger';
  try {
    const q = query(
      collection(db, path),
      where('amountCents', '>=', 100),
      orderBy('amountCents'),
    );
    const snapshot = await getDocs(q);
    const entries: TransparencyLedgerItem[] = snapshot.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          amountCents: Number(data.amountCents || 0),
          paymentMethod: (data.paymentMethod as PixPaymentMethod) || 'static_pix',
          confirmedAt: toDateValue(data.confirmedAt) || new Date(),
          createdAt: toDateValue(data.createdAt) || new Date(),
        };
      })
      .sort((a, b) => b.confirmedAt.getTime() - a.confirmedAt.getTime());

    const totalAmountCents = entries.reduce((sum, item) => sum + item.amountCents, 0);
    return {
      entries,
      totalAmountCents,
      confirmedCount: entries.length,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// Persiste mensagem de contato no Firestore com consentimento explícito LGPD registrado
export async function createContactMessageRecord(input: {
  id: string;
  name: string;
  phone: string;
  email?: string;
  category: 'alimentos' | 'voluntariado' | 'duvidas';
  message: string;
}): Promise<void> {
  if (!isValidDocId(input.id)) throw new Error('Invalid message ID');
  const path = `contact_messages/${input.id}`;
  try {
    await setDoc(doc(db, 'contact_messages', input.id), {
      id: input.id,
      name: sanitizeText(input.name, 120),
      phone: sanitizeText(input.phone, 30),
      ...(input.email ? { email: sanitizeText(input.email, 160) } : {}),
      category: input.category,
      message: sanitizeMultilineText(input.message, 2000),
      consent: true,
      status: 'new',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchAllContactMessagesAdmin(): Promise<ContactMessageItem[]> {
  const path = 'contact_messages';
  try {
    const snapshot = await getDocs(collection(db, path));
    return snapshot.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          name: String(data.name || ''),
          phone: String(data.phone || ''),
          email: data.email ? String(data.email) : undefined,
          category: (data.category as ContactMessageItem['category']) || 'duvidas',
          message: String(data.message || ''),
          consent: Boolean(data.consent),
          status: (data.status as ContactMessageItem['status']) || 'new',
          createdAt: toDateValue(data.createdAt),
          updatedAt: toDateValue(data.updatedAt),
        };
      })
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateContactMessageStatusAdmin(
  messageId: string,
  status: ContactMessageItem['status'],
): Promise<void> {
  if (!isValidDocId(messageId)) throw new Error('Invalid message ID');
  const path = `contact_messages/${messageId}`;
  try {
    await updateDoc(doc(db, 'contact_messages', messageId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteContactMessageAdmin(messageId: string): Promise<void> {
  if (!isValidDocId(messageId)) throw new Error('Invalid message ID');
  const path = `contact_messages/${messageId}`;
  try {
    await deleteDoc(doc(db, 'contact_messages', messageId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Obtém orientações públicas sobre a destinação das doações configuradas pela ONG
export async function fetchInstitutionalSettings(): Promise<InstitutionalSettings | null> {
  const path = 'system_state/org_config';
  try {
    const snapshot = await getDoc(doc(db, 'system_state', 'org_config'));
    if (!snapshot.exists()) return null;
    const data = snapshot.data();
    return {
      id: snapshot.id,
      destinationNotes: data.destinationNotes ? String(data.destinationNotes) : undefined,
      pixProviderLabel: data.pixProviderLabel ? String(data.pixProviderLabel) : undefined,
      updatedAt: toDateValue(data.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveInstitutionalSettingsAdmin(destinationNotes: string): Promise<void> {
  const path = 'system_state/org_config';
  try {
    const ref = doc(db, 'system_state', 'org_config');
    const existing = await getDoc(ref);
    const payload = {
      id: 'org_config',
      destinationNotes: sanitizeMultilineText(destinationNotes, 1000),
      updatedAt: serverTimestamp(),
    };
    if (existing.exists()) {
      await updateDoc(ref, payload);
    } else {
      await setDoc(ref, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// Registra ou atualiza o perfil do membro autenticado na coleção `users`
export async function upsertUserProfile(input: {
  uid: string;
  email: string;
  name?: string | null;
}): Promise<void> {
  if (!isValidDocId(input.uid)) return;
  const path = `users/${input.uid}`;
  const cleanName = sanitizeText(input.name || input.email.split('@')[0] || 'Equipe CAINE', 120);
  const cleanEmail = sanitizeText(input.email.toLowerCase(), 160);
  if (cleanName.length < 2 || cleanEmail.length < 5) return;

  try {
    const ref = doc(db, 'users', input.uid);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        id: input.uid,
        name: cleanName,
        email: cleanEmail,
        role: 'member',
        active: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const currentName = String(snap.data().name || '');
      if (currentName !== cleanName) {
        await updateDoc(ref, {
          name: cleanName,
          updatedAt: serverTimestamp(),
        });
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// Lista membros cadastrados e administradores ativos para gestão da equipe
export async function fetchTeamMembersAdmin(): Promise<{
  users: TeamUserAccount[];
  admins: AdminMemberItem[];
}> {
  try {
    const [usersSnap, adminsSnap] = await Promise.all([
      getDocs(collection(db, 'users')),
      getDocs(collection(db, 'admins')),
    ]);

    const users: TeamUserAccount[] = usersSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: String(data.name || ''),
        email: String(data.email || ''),
        role: (data.role as TeamUserAccount['role']) || 'member',
        active: Boolean(data.active),
        createdAt: toDateValue(data.createdAt),
        updatedAt: toDateValue(data.updatedAt),
      };
    });

    const admins: AdminMemberItem[] = adminsSnap.docs.map((d) => {
      const data = d.data();
      return {
        uid: String(data.uid || d.id),
        email: String(data.email || ''),
        role: 'admin',
        active: Boolean(data.active),
        createdAt: toDateValue(data.createdAt),
      };
    });

    return { users, admins };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admins');
  }
}

// Concede ou revoga acesso administrativo no documento `admins/{uid}`
export async function setAdminMemberStatusAdmin(input: {
  uid: string;
  email: string;
  active: boolean;
}): Promise<void> {
  if (!isValidDocId(input.uid)) throw new Error('Invalid user UID');
  const cleanEmail = sanitizeText(input.email.toLowerCase(), 160);
  if (cleanEmail.length < 5) throw new Error('Invalid email');
  const path = `admins/${input.uid}`;

  try {
    const ref = doc(db, 'admins', input.uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        email: cleanEmail,
        active: Boolean(input.active),
      });
    } else {
      await setDoc(ref, {
        uid: input.uid,
        email: cleanEmail,
        role: 'admin',
        active: Boolean(input.active),
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
