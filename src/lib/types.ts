
export type UserRole = 'BUYER' | 'VENDOR';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  googleFormLink?: string; // For vendors
  categories?: string[]; // For vendors to match RFQs
}

export type RFQStatus = 'DRAFT' | 'OPEN' | 'UNDER_REVIEW' | 'CLOSED' | 'AWARDED' | 'CANCELLED';

export interface RFQ {
  id: string;
  buyerId: string;
  title: string;
  description: string;
  category: string;
  deadline: string;
  status: RFQStatus;
  createdAt: string;
  items: RFQItem[];
}

export interface RFQItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
}

export interface Quote {
  id: string;
  rfqId: string;
  vendorId: string;
  vendorName: string;
  totalPrice: number;
  validUntil: string;
  notes: string;
  submittedAt: string;
  items: QuoteItem[];
}

export interface QuoteItem {
  rfqItemId: string;
  unitPrice: number;
}

export interface LifecycleEvent {
  id: string;
  rfqId: string;
  action: string;
  performedBy: string;
  timestamp: string;
  details?: string;
}
