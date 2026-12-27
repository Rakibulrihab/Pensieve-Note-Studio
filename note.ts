export type HouseMoodId = 'gryffindor' | 'slytherin' | 'ravenclaw' | 'hufflepuff';

export interface HouseMood {
  id: HouseMoodId;
  name: string;
  shortLabel: string;
  swatchPrimary: string;
  swatchAccent: string;
  bgHint: string;
  topbarColor: string;
  tagline: string;
}

export interface NotePalette {
  id: string;
  name: string;
  primary: string;
  secondary: string;
  accent: string;
  subhead: string;
}

export interface NoteColors {
  primary: string;
  secondary: string;
  accent: string;
  subhead: string;
}

export interface ModelOption {
  id: string;
  label: string;
  description?: string;
  isCustom?: boolean;
}

export type SourceMode = 'new' | 'refine';
export type DetailDensity = 'full' | 'rapid';

export interface RefinementChips {
  keepContent: boolean;
  verticalBullets: boolean;
  cardsTables: boolean;
  svgFlowcharts: boolean;
  vivaBoxes: boolean;
  zeroGaps: boolean;
}

export interface NoteMetadata {
  topic: string;
  autoTopic: boolean;
  subject: string;
  teacher: string;
  date: string;
  group: string;
  recordedBy: string;
  arrangedBy: string;
  extraInstructions: string;
}

export interface MetadataMemory {
  subjects: string[];
  teachers: string[];
  group: string;
  recordedBy: string;
  arrangedBy: string;
}

export interface AudioFileItem {
  id: string;
  file: File;
  name: string;
  sizeBytes: number;
  mimeType: string;
  objectUrl: string;
  durationSeconds: number;
}

export interface SlideFileItem {
  id: string;
  file: File;
  name: string;
  sizeBytes: number;
  mimeType: string;
}

export interface HistoryEntry {
  id: string;
  title: string;
  subject: string;
  date: string;
  createdAt: number;
  modelUsed: string;
  mode: SourceMode;
  density: DetailDensity;
  html: string;
  colors: NoteColors;
  paletteId: string;
  bodySizePt: number;
  pageMarginMm: number;
}

export interface VivaQAItem {
  question: string;
  answer: string;
  yieldTag: string;
}

export interface ApiErrorInfo {
  message: string;
  status?: number;
  isQuota?: boolean;
  suggestedFallback?: string;
  modelAttempted?: string;
}

export interface GenerationProgress {
  active: boolean;
  phase: string;
  uploadPercent: number;
  estimatedSeconds: number;
  remainingSeconds: number;
}
