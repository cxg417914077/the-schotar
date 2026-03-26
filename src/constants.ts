import { Word, Video, UserStats } from './types';

export const USER_STATS: UserStats = {
  name: "Alex Mercer",
  level: "Elite Level",
  streak: 14,
  totalWords: 1284,
  masteredWords: 412,
  studyTime: "42h 15m"
};

export const MOCK_WORDS: Word[] = [
  {
    id: '1',
    term: 'Ephemeral',
    pronunciation: '/əˈfem(ə)rəl/',
    definition: 'Lasting for a very short time; fleeting or transitory in nature.',
    translation: '转瞬即逝的，短暂的',
    category: 'Study Abroad',
    status: 'Mastered',
    lastReviewed: '2D AGO',
    isFavorite: false
  },
  {
    id: '2',
    term: 'Benevolent',
    pronunciation: '/bəˈnevələnt/',
    definition: 'Well meaning and kindly; serving a charitable rather than a profit-making purpose.',
    translation: '仁慈的，慈善的',
    category: 'High School',
    status: 'Learning',
    learningProgress: 75,
    lastReviewed: 'TODAY',
    isFavorite: true
  },
  {
    id: '3',
    term: 'Resilient',
    pronunciation: '/rəˈzilyənt/',
    definition: 'Able to withstand or recover quickly from difficult conditions.',
    translation: '有弹性的，能复原的',
    category: 'CET-4/6',
    status: 'Learning',
    learningProgress: 20,
    lastReviewed: 'NEWLY ADDED',
    isFavorite: false
  },
  {
    id: '4',
    term: 'Cacophony',
    pronunciation: '/kəˈkäfənē/',
    definition: 'A harsh discordant mixture of sounds; lack of harmony.',
    translation: '刺耳的嘈杂声',
    category: 'Study Abroad',
    status: 'Struggling',
    lastReviewed: '4H AGO',
    isFavorite: false
  },
  {
    id: '5',
    term: 'Optimistic',
    pronunciation: '/ˌäptəˈmistik/',
    definition: 'Hopeful and confident about the future.',
    translation: '乐观的',
    category: 'Middle School',
    status: 'Mastered',
    lastReviewed: '1W AGO',
    isFavorite: false
  },
  {
    id: '6',
    term: 'Ambiguous',
    pronunciation: '/amˈbiɡyo͞oəs/',
    definition: 'Open to more than one interpretation; having a double meaning.',
    translation: '模棱两可的，含糊的',
    category: 'CET-4/6',
    status: 'Learning',
    learningProgress: 50,
    lastReviewed: '1D AGO',
    isFavorite: true
  }
];

export const MOCK_VIDEOS: Video[] = [
  {
    id: 'v1',
    title: 'The Economics of Architecture: Designing for Social Impact',
    description: 'Explore complex sentence structures and persuasive vocabulary used in top-tier research papers.',
    thumbnail: 'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&q=80&w=800',
    duration: '12:45',
    views: '1.2k',
    date: 'Oct 24, 2023',
    categories: ['Middle School', 'High School'],
    progress: 65
  },
  {
    id: 'v2',
    title: 'Everyday Idioms: Understanding Social Nuance',
    description: 'Learn the literal and figurative meanings of 20 essential social idioms used in the UK.',
    thumbnail: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&q=80&w=800',
    duration: '18:20',
    views: '1.2k',
    date: 'Oct 20, 2023',
    categories: ['High School']
  },
  {
    id: 'v3',
    title: 'IELTS Speaking: Band 8 Strategy Guide',
    description: 'A deep dive into the speaking rubric and how to structure complex answers under pressure.',
    thumbnail: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&q=80&w=800',
    duration: '24:15',
    views: '856',
    date: 'Oct 18, 2023',
    categories: ['Study Abroad']
  },
  {
    id: 'v4',
    title: 'Foundations of Grammar: Tense Consistency',
    description: 'Master the art of maintaining verb tense through storytelling and descriptive writing.',
    thumbnail: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&q=80&w=800',
    duration: '12:05',
    views: '2.4k',
    date: 'Oct 15, 2023',
    categories: ['Middle School']
  }
];
