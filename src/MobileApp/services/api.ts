import { API_BASE_URL } from '../constants/api';

// --- Consent ---

export interface ConsentStatusResponse {
  consentId: string;
  userId: string;
  state: 'None' | 'Granted' | 'Revoked';
  retention: { duration: string; autoDeleteEnabled: boolean } | null;
  grantedAt: string | null;
  revokedAt: string | null;
}

export async function getConsentStatus(userId: string): Promise<ConsentStatusResponse | null> {
  const res = await fetch(`${API_BASE_URL}/consent/user/${encodeURIComponent(userId)}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Consent status failed: ${res.status}`);
  return res.json();
}

export async function grantConsent(userId: string): Promise<{ id: string }> {
  const res = await fetch(`${API_BASE_URL}/consent/grant`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId }),
  });
  if (!res.ok) throw new Error(`Grant consent failed: ${res.status}`);
  return res.json();
}

export async function revokeConsent(consentId: string): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/consent/${consentId}/revoke`, {
    method: 'POST',
  });
  if (!res.ok) throw new Error(`Revoke consent failed: ${res.status}`);
}

// --- Policies ---

export interface PolicyDocumentResponse {
  id: string;
  userId: string;
  fileName: string;
  status: 'Pending' | 'Processing' | 'Completed' | 'Failed';
}

export interface CoverageItem {
  name: string;
  description: string;
  sourceSection: string;
  sourcePage: string | null;
}

export interface Exclusion {
  name: string;
  description: string;
  sourceSection: string;
}

export interface Deductible {
  amount: number;
  currency: string;
  applicability: string;
}

export interface CoverageLimit {
  amount: number;
  currency: string;
  scope: string;
}

export interface ClaimProcedure {
  steps: string[];
  sourceSection: string;
}

export interface ConfidenceScore {
  value: number;
  threshold: number;
}

export interface AmbiguousClause {
  clauseText: string;
  sourceSection: string;
  reason: string;
}

export interface PolicyKnowledge {
  id: string;
  policyDocumentId: string;
  userId: string;
  coverages: CoverageItem[];
  exclusions: Exclusion[];
  deductibles: Deductible[];
  limits: CoverageLimit[];
  procedures: ClaimProcedure[];
  confidence: ConfidenceScore | null;
  summary: string | null;
  ambiguousClauses: AmbiguousClause[];
}

export interface PolicyWithKnowledge {
  document: PolicyDocumentResponse;
  knowledge: PolicyKnowledge | null;
}

export interface PolicyListResponse {
  policies: PolicyWithKnowledge[];
}

export async function getPolicies(userId: string): Promise<PolicyListResponse> {
  const res = await fetch(`${API_BASE_URL}/policies/${encodeURIComponent(userId)}`);
  if (!res.ok) throw new Error(`Get policies failed: ${res.status}`);
  return res.json();
}

export async function uploadPolicy(
  userId: string,
  fileName: string,
  format: string,
  sizeBytes: number,
): Promise<PolicyDocumentResponse> {
  const res = await fetch(`${API_BASE_URL}/policies/upload`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, fileName, format, sizeBytes }),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(body || `Upload failed: ${res.status}`);
  }
  return res.json();
}

// --- Conversations ---

export interface MessageResponse {
  sender: string;
  content: string;
  timestamp: string;
}

export interface ConversationResponse {
  id: string;
  userId: string;
  startedAt: string;
  messageCount: number;
}

export interface ConversationHistoryResponse {
  id: string;
  userId: string;
  startedAt: string;
  messages: MessageResponse[];
}

export async function startConversation(userId: string): Promise<ConversationResponse> {
  const res = await fetch(`${API_BASE_URL}/chat/${encodeURIComponent(userId)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId }),
  });
  if (!res.ok) throw new Error(`Start conversation failed: ${res.status}`);
  return res.json();
}

export async function sendMessage(
  userId: string,
  conversationId: string,
  content: string,
): Promise<MessageResponse> {
  const res = await fetch(
    `${API_BASE_URL}/chat/${encodeURIComponent(userId)}/message/${conversationId}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content }),
    },
  );
  if (!res.ok) throw new Error(`Send message failed: ${res.status}`);
  return res.json();
}

export async function getConversationHistory(
  userId: string,
): Promise<ConversationHistoryResponse[]> {
  const res = await fetch(
    `${API_BASE_URL}/chat/${encodeURIComponent(userId)}/history`,
  );
  if (!res.ok) throw new Error(`Get history failed: ${res.status}`);
  return res.json();
}

// --- Risk Events ---

export interface RiskEventResponse {
  id: string;
  userId: string;
  type: string;
  description: string;
  details: { time: string | null; location: string | null; circumstances: string } | null;
  coverage: { status: string; referencedSections: string[]; exclusions: string[] } | null;
}

export async function getRiskEvents(userId: string): Promise<RiskEventResponse[]> {
  const res = await fetch(
    `${API_BASE_URL}/risk-events/${encodeURIComponent(userId)}`,
  );
  if (!res.ok) throw new Error(`Get risk events failed: ${res.status}`);
  return res.json();
}

// --- Sessions ---

export async function startSession(
  userId: string,
  authToken: string,
): Promise<{ sessionId: string }> {
  const res = await fetch(`${API_BASE_URL}/sessions/start`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, authToken }),
  });
  if (!res.ok) throw new Error(`Start session failed: ${res.status}`);
  return res.json();
}
