import { Video, Word } from '../types';

export const MOCK_VIDEOS: Video[] = [
  {
    id: 'v1',
    title: 'Mastering English Conversation',
    description: 'Learn how to speak like a native with these common phrases and idioms.',
    thumbnail: 'https://picsum.photos/seed/learn1/800/450',
    videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    duration: '10:24',
    views: '1.2k',
    date: '2024-03-20',
    categories: ['Daily life', 'Business English'],
    subtitles: [
      {
        en: 'Welcome to our English mastery course.',
        cn: '欢迎来到我们的英语精通课程。',
        time: '00:00:01',
        words: [{ text: 'Welcome' }, { text: 'to' }, { text: 'our' }, { text: 'English' }, { text: 'mastery' }, { text: 'course' }]
      },
      {
        en: 'Today we will focus on daily conversation.',
        cn: '今天我们将专注于日常对话。',
        time: '00:00:05',
        words: [{ text: 'Today' }, { text: 'we' }, { text: 'will' }, { text: 'focus' }, { text: 'on' }, { text: 'daily' }, { text: 'conversation' }]
      }
    ]
  },
  {
    id: 'v2',
    title: 'Business Presentation Tips',
    description: 'Effective strategies for delivering powerful presentations in a professional setting.',
    thumbnail: 'https://picsum.photos/seed/business/800/450',
    videoUrl: 'https://www.w3schools.com/html/movie.mp4',
    duration: '15:45',
    views: '850',
    date: '2024-03-18',
    categories: ['Business English'],
    subtitles: []
  },
  {
    id: 'v3',
    title: 'IELTS Speaking Practice',
    description: 'Mock interview and tips for the IELTS speaking test.',
    thumbnail: 'https://picsum.photos/seed/ielts/800/450',
    videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    duration: '12:10',
    views: '3.2k',
    date: '2024-03-15',
    categories: ['Study Abroad', 'CET-4/6'],
    subtitles: []
  }
];

export const MOCK_WORDS: Word[] = [
  {
    id: 'w1',
    term: 'Eloquent',
    translation: '雄辩的，有口才的',
    pronunciation: '/ˈel.ə.kwənt/',
    definition: 'Fluent or persuasive in speaking or writing.',
    category: 'Study Abroad',
    status: 'Learning',
    lastReviewed: '2024-03-21',
    isFavorite: false
  },
  {
    id: 'w2',
    term: 'Pragmatic',
    translation: '务实的，实事求是的',
    pronunciation: '/præɡˈmæt.ɪk/',
    definition: 'Dealing with things sensibly and realistically.',
    category: 'Business English' as any,
    status: 'Mastered',
    lastReviewed: '2024-03-20',
    isFavorite: true
  },
  {
    id: 'w3',
    term: 'Ambiguous',
    translation: '模棱两可的，含糊不清的',
    pronunciation: '/æmˈbɪɡ.ju.əs/',
    definition: 'Open to more than one interpretation.',
    category: 'CET-4/6',
    status: 'Struggling',
    lastReviewed: '2024-03-19',
    isFavorite: false
  }
];
