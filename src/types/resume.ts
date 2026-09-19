import { EmployeeProfile } from './employee';

export interface ResumeTextExtractionResult {
  text: string;
  fileName: string;
  fileType: 'pdf' | 'docx' | 'txt' | 'other';
  pageCount?: number;
  characterCount?: number;
  extractedAt: string;
}

export type FieldExtractionStatus =
  | 'extracted'
  | 'needs_review'
  | 'not_found'
  | 'user_confirmed';

export interface FieldStatusMeta {
  status: FieldExtractionStatus;
  source: 'resume' | 'manual' | 'not_present';
  sourceTextSnippet?: string;
  existingValue?: string;
  hasConflict?: boolean;
  conflictResolved?: boolean;
}

export interface EmployeeProfileDraft {
  profile: EmployeeProfile;
  metadata: {
    fileName?: string;
    fileType?: 'pdf' | 'docx' | 'txt' | 'other';
    extractedAt: string;
    characterCount?: number;
    engine?: string;
    agentsTelemetry?: { name: string; status: string; role: string; summary?: string }[];
    rawTextSnippet: string;
    fieldStatus: {
      fullName: FieldStatusMeta;
      currentRole: FieldStatusMeta;
      department: FieldStatusMeta;
      yearsOfExperience: FieldStatusMeta;
      email: FieldStatusMeta;
      location: FieldStatusMeta;
      professionalSummary: FieldStatusMeta;
    };
    workExperienceMeta: Record<string, FieldStatusMeta>;
    projectsMeta: Record<string, FieldStatusMeta>;
    learningMeta: Record<string, FieldStatusMeta>;
    certificationsMeta: Record<string, FieldStatusMeta>;
    activitiesMeta: Record<string, FieldStatusMeta>;
    careerInterestsMeta: Record<string, FieldStatusMeta>;
  };
}

export interface ConflictItem {
  fieldKey: string;
  fieldLabel: string;
  existingValue: string;
  resumeValue: string;
  resolvedValue?: string;
}
