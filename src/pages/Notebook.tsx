import React, { useEffect, useState } from 'react';
import { Star, Bolt, ChevronDown, Library, ArrowRight, Trash2, BookOpen } from 'lucide-react';
import { Word } from '../types';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';
import { useAuth } from '../App';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { collection, onSnapshot, query, orderBy, doc, deleteDoc, updateDoc } from 'firebase/firestore';
import { useLanguage } from '../contexts/LanguageContext';

export default function Notebook() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [words, setWords] = useState<Word[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const q = query(collection(db, 'users', user.uid, 'words'), orderBy('lastReviewed', 'desc'));
    const unsub = onSnapshot(q, (snapshot) => {
      const wordList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Word));
      setWords(wordList);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, `users/${user.uid}/words`);
      setLoading(false);
    });

    return () => unsub();
  }, [user]);

  const toggleFavorite = async (word: Word) => {
    if (!user) return;
    const wordRef = doc(db, 'users', user.uid, 'words', word.id);
    try {
      await updateDoc(wordRef, { isFavorite: !word.isFavorite });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, wordRef.path);
    }
  };

  const deleteWord = async (id: string) => {
    if (!user) return;
    if (!window.confirm(t('notebook.deleteConfirm'))) return;
    const wordRef = doc(db, 'users', user.uid, 'words', id);
    try {
      await deleteDoc(wordRef);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, wordRef.path);
    }
  };

  if (loading) {
    return (
      <div className="ml-64 pt-24 px-12 flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }
  return (
    <div className="ml-64 pt-24 px-12 pb-16 min-h-screen max-w-7xl mx-auto">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div className="space-y-2">
          <h1 className="text-4xl font-extrabold tracking-tight text-on-surface">{t('notebook.title')}</h1>
          <p className="text-on-surface-variant max-w-lg">{t('notebook.subtitle')}</p>
        </div>
        <button className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-br from-primary to-primary-container text-white font-bold rounded-xl shadow-xl shadow-primary/25 hover:translate-y-[-2px] transition-all active:scale-95">
          <Bolt size={20} fill="currentColor" />
          {t('notebook.practiceNow')}
        </button>
      </header>

      <section className="mb-10 flex flex-wrap items-center justify-between gap-6 bg-surface-container-low p-6 rounded-2xl">
        <div className="flex flex-wrap items-center gap-4">
          <div className="relative">
            <select className="appearance-none bg-surface-container-lowest border-none rounded-lg py-2 pl-4 pr-10 text-sm font-medium text-on-surface-variant focus:ring-2 focus:ring-primary shadow-sm outline-none">
              <option>{t('categories.all')}</option>
              <option>{t('categories.middleSchool')}</option>
              <option>{t('categories.highSchool')}</option>
              <option>{t('categories.cet46')}</option>
              <option>{t('categories.studyAbroad')}</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400" size={16} />
          </div>
          <div className="relative">
            <select className="appearance-none bg-surface-container-lowest border-none rounded-lg py-2 pl-4 pr-10 text-sm font-medium text-on-surface-variant focus:ring-2 focus:ring-primary shadow-sm outline-none">
              <option>{t('notebook.masteryStatus')}</option>
              <option>{t('notebook.newWord')}</option>
              <option>{t('notebook.learning')}</option>
              <option>{t('notebook.mastered')}</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400" size={16} />
          </div>
        </div>
        <div className="flex gap-8 text-sm">
          <div className="flex flex-col">
            <span className="text-on-surface-variant">{t('dashboard.stats.totalWords')}</span>
            <span className="text-xl font-bold text-primary leading-none">{words.length}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-on-surface-variant">{t('dashboard.stats.mastered')}</span>
            <span className="text-xl font-bold text-secondary leading-none">
              {words.filter(w => w.status === 'Mastered').length}
            </span>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {words.map((word, index) => (
          <motion.article 
            key={word.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className={cn(
              "p-6 rounded-2xl group border border-transparent hover:border-primary/10 hover:shadow-2xl hover:shadow-on-surface/5 transition-all flex flex-col justify-between bg-surface-container-lowest"
            )}
          >
            <div>
              <div className="flex justify-between items-start mb-4">
                <span className={cn(
                  "px-3 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase bg-blue-100 text-primary"
                )}>
                  {word.category}
                </span>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => toggleFavorite(word)}
                    className={cn(
                      "transition-colors",
                      word.isFavorite ? "text-tertiary" : "text-slate-300"
                    )}
                  >
                    <Star size={18} fill={word.isFavorite ? "currentColor" : "none"} />
                  </button>
                  <button 
                    onClick={() => deleteWord(word.id)}
                    className="text-slate-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
              <h2 className={cn("text-2xl font-bold mb-1 text-on-surface")}>
                {word.term}
              </h2>
              <p className={cn(
                "text-sm font-medium italic mb-3 text-primary-container"
              )}>
                {word.pronunciation}
              </p>
              <p className={cn(
                "mb-4 leading-relaxed line-clamp-2 text-on-surface-variant"
              )}>
                {word.definition}
              </p>
              <p className={cn(
                "font-medium text-sm mb-6 text-secondary"
              )}>
                {word.translation}
              </p>
            </div>
            <div className={cn(
              "flex items-center justify-between pt-4 border-t border-slate-50"
            )}>
              <div className="flex items-center gap-2">
                <div className={cn(
                  "w-2 h-2 rounded-full",
                  word.status === 'Mastered' ? "bg-secondary" : 
                  word.status === 'Struggling' ? "bg-red-400" : "bg-yellow-400"
                )}></div>
                <span className={cn(
                  "text-xs font-semibold text-on-surface-variant"
                )}>
                  {word.status === 'Mastered' ? t('notebook.mastered') : 
                   word.status === 'Struggling' ? t('notebook.struggling') : t('notebook.learning')} 
                  {word.learningProgress ? `(${word.learningProgress}%)` : ''}
                </span>
              </div>
              <span className={cn(
                "text-[10px] font-medium text-slate-400"
              )}>
                LAST REVIEWED: {word.lastReviewed}
              </span>
            </div>
          </motion.article>
        ))}
      </div>

      {words.length === 0 && (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-24 h-24 bg-surface-container-low rounded-full flex items-center justify-center mb-6">
            <BookOpen size={40} className="text-outline-variant" />
          </div>
          <h3 className="text-xl font-bold text-on-surface mb-2">{t('notebook.noWords')}</h3>
        </div>
      )}

      <div className="mt-16 flex flex-col items-center justify-center py-12 px-6 bg-surface-container/30 rounded-[3rem] border-2 border-dashed border-outline-variant/20">
        <Library className="text-outline-variant mb-4" size={48} />
        <h3 className="text-lg font-bold text-on-surface">{t('notebook.journeyTitle')}</h3>
        <p className="text-on-surface-variant text-sm text-center mb-6 max-w-xs">{t('notebook.journeyDesc', { count: String(words.filter(w => w.status === 'Mastered').length) })}</p>
        <button className="text-primary font-bold text-sm hover:underline flex items-center gap-2">
          {t('notebook.viewReport')}
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}
