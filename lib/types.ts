export type Lead = {
  id?: string;
  customerName: string;
  companyName: string;
  contactMethod: string;
  productInterest: string;
  materialType: string;
  requiredCapacity: string;
  budgetRange: string;
  urgency: string;
  notes: string;
  conversationSummary: string;
  leadScore?: number;
  status?: string;
  createdAt?: string;
  updatedAt?: string;
};
