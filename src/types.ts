export type ReportType = "near_miss" | "complaint";

export type SafetyCategory =
  | "Electrical"
  | "Slips-Trips-Falls"
  | "Working at Height"
  | "PPE Violation"
  | "Chemical/Hazardous"
  | "Equipment/Machinery"
  | "Sanitation/Hygiene"
  | "Other Welfare";

export type ReportStatus =
  | "New"
  | "Under Review"
  | "Investigating"
  | "Action Taken"
  | "Resolved";

export type ReportRiskLevel = "Low" | "Medium" | "High" | "Critical" | "Pending";

export interface AiSafetyAnalysis {
  riskLevel: "Low" | "Medium" | "High" | "Critical";
  aiCategory: SafetyCategory | string;
  summary: string;
  immediateActions: string[];
  longTermActions: string[];
  oshaReference: string;
  isSimulated: boolean;
  analyzedAt: string;
}

export interface SafetyReport {
  id: string;
  type: ReportType;
  title: string;
  description: string;
  location: string;
  declaredCategory: SafetyCategory;
  image?: string; // Base64 data-URI if provided
  reporterName: string; // Worker name or "Anonymous"
  reporterPhone?: string;
  timestamp: string;
  status: ReportStatus;
  riskLevel: ReportRiskLevel;
  inspectorNotes?: string;
  assignedInspector?: string;
  aiAnalysis?: AiSafetyAnalysis;
}

export interface SiteStatistics {
  totalReports: number;
  nearMissCount: number;
  complaintCount: number;
  resolvedCount: number;
  highRiskCount: number;
}
