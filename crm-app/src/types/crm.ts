// crm-app/src/types/crm.ts

export type AccountTier = 'High Mid-Market' | 'Low Mid-Market' | 'Growth';
export type PaymentCadence = 'Annual' | 'Quarterly' | 'Monthly';

// 1. Telemetry Metrics Streaming from your Live Mockaroo endpoint
export interface UserTelemetry {
  contract_start_date: string;
  contract_end_date: string;
  account_ID: string;
  company_name: string;
  user_id: number;
  first_name: string;
  email: string;
  user_role: 'POC' | 'Executive Stakeholder' | 'End User';
  account_tier: AccountTier;
  contract_seats: number;
  weekly_app_logins: number;
  monthly_app_logins: number;
  quarterly_app_logins: number;
  annual_app_logins: number; // Macro historical engine tracking
  support_tickets_opened: number;
}

// 2. Structural Properties Parsed from your GitHub Markdown Headers
export interface ContractMetadata {
  account_id: string;
  company_name: string;
  account_tier: AccountTier;
  contract_duration_years: number;
  contract_start_date: string;
  contract_end_date: string;
  payment_cadence: PaymentCadence;
  allocated_seats: number;
  base_seat_price_per_year: number;
  upfront_discount_percentage: number;
  custom_engineering_fee: number;
  annual_contract_value: number;
  access_scope_full_suite: boolean;
  access_scope_custom_analytics: boolean;
  custom_sla_response_hours: number;
  governing_jurisdiction: string;
  provider_entity: string;
  provider_signatory: string;
  customer_signatory: string;
}

// 3. Complete Consolidated Account Analysis for the Frontend Dashboard Grid
export interface CompanyAggregates {
  metadata: ContractMetadata;
  users: UserTelemetry[];
  analytics: {
    totalActiveUsers: number;
    platformUtilizationRate: number; // Numerator vs Denominator metric
    totalOpenTickets: number;
    accountHealthStatus: 'HEALTHY' | 'STABLE' | 'CRITICAL_ENGAGEMENT_DECAY';
  };
}
