import crypto from 'node:crypto';
import { EngagementType, EscrowBreakdown } from './domain-catalog';

export interface InquiryReceipt {
  referenceId: string;
  type: 'offer' | 'mandate';
  domainName: string;
  contactName: string;
  contactEmail: string;
  organization?: string;
  offerAmountUsd?: number;
  escrowBreakdown?: EscrowBreakdown;
  mandateType?: EngagementType;
  budgetRange?: string;
  notes?: string;
  status: 'Received' | 'Under NDA Review';
  createdAt: string;
  forwardedToWebhook: boolean;
  syncedToSheet?: boolean;
  emailReceiptSent?: boolean;
  deskAlertSent?: boolean;
}

interface GlobalStoreState {
  inquiries: InquiryReceipt[];
  offerPendingDomainIds: Set<string>;
}

const globalForStore = globalThis as unknown as {
  __thedomainProStore?: GlobalStoreState;
};

function getStore(): GlobalStoreState {
  if (!globalForStore.__thedomainProStore) {
    globalForStore.__thedomainProStore = {
      inquiries: [],
      offerPendingDomainIds: new Set<string>(),
    };
  }
  return globalForStore.__thedomainProStore;
}

export function generateReferenceId(): string {
  const num = crypto.randomInt(100000, 1000000);
  return `TDP-${num}`;
}

export function recordInquiry(
  receipt: Omit<InquiryReceipt, 'referenceId' | 'createdAt' | 'status'>,
  domainId?: string
): InquiryReceipt {
  const store = getStore();
  const fullReceipt: InquiryReceipt = {
    ...receipt,
    referenceId: generateReferenceId(),
    status: receipt.type === 'offer' ? 'Received' : 'Under NDA Review',
    createdAt: new Date().toISOString(),
  };

  store.inquiries.unshift(fullReceipt);
  if (store.inquiries.length > 100) {
    store.inquiries.length = 100;
  }

  if (receipt.type === 'offer' && domainId) {
    store.offerPendingDomainIds.add(domainId);
  }

  return fullReceipt;
}

export function getOfferPendingDomainIds(): Set<string> {
  return new Set(getStore().offerPendingDomainIds);
}

export function getRecentInquiries(): InquiryReceipt[] {
  return [...getStore().inquiries];
}
