export interface Word {
  id: string;
  term: string;
  pronunciation: string;
  definition: string;
  translation: string;
  category: 'Middle School' | 'High School' | 'CET-4/6' | 'Study Abroad';
  status: 'Mastered' | 'Learning' | 'Struggling';
  learningProgress?: number;
  lastReviewed: string;
  isFavorite: boolean;
}

export interface SubtitleSentence {
  en: string;
  cn: string;
  time: string;
  words: {
    text: string;
    highlight?: 'blue' | 'orange' | 'green' | 'yellow';
    phonetic?: string;
    def?: string;
  }[];
}

export interface Video {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  videoUrl?: string;
  duration: string;
  views: string;
  date: string;
  categories: string[];
  progress?: number;
  vocabDensity?: number;
  subtitles?: SubtitleSentence[];
}

export interface UserStats {
  name: string;
  level: string;
  streak: number;
  totalWords: number;
  masteredWords: number;
  studyTime: string;
}
