
export enum AnalysisMethod {
  IMAGE = 'Analyze by Image',
  DESCRIPTION = 'Analyze by Description',
  BOTH = 'Analyze Both'
}

export interface AnalysisResult {
  plantHealth: string;
  quickSolutions: string;
  comprehensiveAnalysis?: string;
}
