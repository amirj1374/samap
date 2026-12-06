// Types for the store
export interface CreditApprovalFinancialSummaryDTO {
  createdAt: string | null;
  updatedAt: string | null;
  createdBy: string | null;
  updatedBy: string | null;

  id: number | null;
  cartableId: number | null;

  employmentCount: number | null;
  exportValue: number | null;
  operatingRevenue: number | null;
  operatingCosts: number | null;
  goodsPurchased: number | null;
  operatingProfit: number | null;
  netProfit: number | null;

  currentRatio: number | null;
  otherRatio: number | null;

  tradeReceivables: number | null;
  inventoryValue: number | null;
  totalAssets: number | null;
  shareholdersEquity: number | null;
  retainedEarnings: number | null;

  debtRatio: number | null;

  hasReturnedChecks: boolean;

  guaranteeOutstanding: number | null;
  creditOutstanding: number | null;
  debtOutstanding: number | null;

  lastVisit: string | null;

  netSales: number | null;
  tradeAndOtherPayables: number | null;
  receivedFinancialFacilities: number | null;
  financialSummaryYear: number | null;
  activityLicenses: string | '';
  ownership: string | '';

  startCreditActivityDate: string | null;

  majorShareholders: string;
  boardMembers: string;
  paidUpCapitalPercentage: number | null;
}

export interface ApplicantRequestDTO {
  letterNo: string;
  letterDate: string;
  reqDescription: string;
}
export interface ConditionsDTO {
  otherConditionsAndObservations: string;
}
export interface CreditApprovalLastDecisionDTO {
  createdAt: string | null;
  updatedAt: string | null;
  createdBy: string | null;
  updatedBy: string | null;
  id: number | null;
  cartableId: number | null;
  finalApprovalReference: string;
  attachedByLetterNo: string;
  attachedByLetterNoDate: string;
  regionOrCorpBankingSuggestion: string;
}

export interface PreApprovalState {
  creditApprovalFinancialSummaryDTO: CreditApprovalFinancialSummaryDTO | null;
  creditApprovalLastDecisionDTO: CreditApprovalLastDecisionDTO | null;
  loading: boolean;
  error: string | null;
}

export interface CreditSuggestionData {
  templateBody: string;
  conditions: string;
}

export interface CreditSuggestionDescriptionData {
  description: string;
  cartableId: number;
}
