
export interface CampaignDetail {
  name: string;
  revenue: number;
  sales: number;
  aov: number;
}

export interface AutomationPerformance {
  name: string;
  revenue: number;
  sales: number;
  aov: number;
}

export interface MarketingMetrics {
  clientName: string;
  reportDateRange: string;
  productionDate: string;
  activityType: 'Email' | 'SMS' | 'WhatsApp' | 'Combined';
  campaignsRevenue: number;
  automationsRevenue: number;
  emailRevenue: number;
  smsRevenue: number;
  whatsappRevenue?: number;
  totalAttributedRevenue: number;
  totalStoreRevenue?: number; 
  campaigns: CampaignDetail[];
  automations: AutomationPerformance[];
  monthlyChanges?: string[];
  historicalTrends?: string[];
}

export interface CommissionConfig {
  percentage: number;
  vatRate: number;
}
