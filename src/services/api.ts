export interface OrgInfoResponse {
  name: string;
  fullName: string;
  location: string;
  foundedAt: string;
  founder: string;
  channels: {
    whatsapp: string;
    instagram: string;
    facebook: string;
    linktree: string;
  };
  pixConfigured: boolean;
  paymentProvider: 'asaas' | 'stripe' | 'static_pix' | 'unconfigured';
}

export interface PixChargeResponse {
  donationId: string;
  transactionId: string;
  paymentMethod: 'asaas_pix' | 'stripe_pix' | 'static_pix';
  paymentStatus: 'pending' | 'succeeded' | 'failed' | 'expired';
  amountCents: number;
  brCode: string;
  pixKey?: string;
  qrCodeDataUrl: string;
  expiresAt: string;
  cpfMasked: string;
  cpfHash: string;
  donorName?: string;
}

export interface ContactApiResponse {
  id: string;
  name: string;
  phone: string;
  email?: string;
  category: 'alimentos' | 'voluntariado' | 'duvidas';
  message: string;
  consent: true;
  status: 'new';
}

// Erro padronizado retornado pelas rotas /api/v1/* para tratamento amigável na interface
export class ApiError extends Error {
  status: number;
  code: string;
  fields?: Record<string, string>;

  constructor(status: number, code: string, message: string, fields?: Record<string, string>) {
    super(message);
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

async function parseErrorResponse(response: Response): Promise<never> {
  let code = 'API_ERROR';
  let message = 'Request failed';
  let fields: Record<string, string> | undefined;

  try {
    const data = (await response.json()) as {
      error?: string;
      message?: string;
      fields?: Record<string, string>;
    };
    if (data.error) code = data.error;
    if (data.message) message = data.message;
    if (data.fields) fields = data.fields;
  } catch {
    // Non-JSON error
  }

  throw new ApiError(response.status, code, message, fields);
}

// Obtém informações institucionais públicas e status de configuração do Pix
export async function fetchOrgInfo(): Promise<OrgInfoResponse> {
  const response = await fetch('/api/v1/org/info');
  if (!response.ok) return parseErrorResponse(response);
  return (await response.json()) as OrgInfoResponse;
}

// Solicita geração de cobrança Pix com chave de idempotência para evitar duplicidade
export async function createPixChargeApi(payload: {
  amountCents: number;
  cpf: string;
  donorName?: string;
  idempotencyKey: string;
}): Promise<PixChargeResponse> {
  const response = await fetch('/api/v1/donations/pix', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Idempotency-Key': payload.idempotencyKey,
    },
    body: JSON.stringify({
      amountCents: payload.amountCents,
      cpf: payload.cpf,
      donorName: payload.donorName,
    }),
  });
  if (!response.ok) return parseErrorResponse(response);
  return (await response.json()) as PixChargeResponse;
}

// Consulta o status atualizado de uma cobrança Pix pelo identificador da doação
export async function fetchPixStatusApi(donationId: string): Promise<{
  donationId: string;
  paymentStatus: 'pending' | 'succeeded' | 'failed' | 'expired';
  paymentMethod: 'asaas_pix' | 'stripe_pix' | 'static_pix';
  updatedAt: string;
}> {
  const response = await fetch(`/api/v1/donations/${encodeURIComponent(donationId)}/status`);
  if (!response.ok) return parseErrorResponse(response);
  return (await response.json()) as {
    donationId: string;
    paymentStatus: 'pending' | 'succeeded' | 'failed' | 'expired';
    paymentMethod: 'asaas_pix' | 'stripe_pix' | 'static_pix';
    updatedAt: string;
  };
}

// Valida e higieniza dados do formulário de contato no servidor antes da gravação no Firestore
export async function validateContactApi(payload: {
  name: string;
  phone: string;
  email?: string;
  category: 'alimentos' | 'voluntariado' | 'duvidas';
  message: string;
  consent: boolean;
}): Promise<ContactApiResponse> {
  const response = await fetch('/api/v1/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!response.ok) return parseErrorResponse(response);
  return (await response.json()) as ContactApiResponse;
}

// Verifica no servidor a validade do token Google/Firebase para acesso administrativo
export async function verifyAdminSessionApi(idToken: string): Promise<{
  verified: boolean;
  uid: string;
  email: string;
  isAllowlistedAdmin: boolean;
}> {
  const response = await fetch('/api/v1/admin/verify', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${idToken}`,
    },
  });
  if (!response.ok) return parseErrorResponse(response);
  return (await response.json()) as {
    verified: boolean;
    uid: string;
    email: string;
    isAllowlistedAdmin: boolean;
  };
}
