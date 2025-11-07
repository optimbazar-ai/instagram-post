
export type GenerationStatus = 'IDLE' | 'GENERATING' | 'COMPLETE' | 'ERROR';

export type ProgressStepStatus = 'pending' | 'running' | 'complete' | 'error';

export interface ProgressStep {
  id: 'script' | 'image' | 'audio';
  label: string;
  status: ProgressStepStatus;
}

export interface ReelContent {
  script: string;
  imagePrompt: string;
  imageUrls: string[]; // Bir nechta rasm
  audioB64: string;
  captions?: string[]; // Video sarlavhalari (har bir rasm uchun)
}
