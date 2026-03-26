import React, { useEffect, useState } from 'react';
import { PlayCircle, Flame, Star, History, Timer, Eye, Plus } from 'lucide-react';
import { UserStats, Video } from '../types';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { cn } from '../lib/utils';
import { useAuth } from '../App';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { doc, getDoc, setDoc, collection, onSnapshot, query, limit } from 'firebase/firestore';
import { useLanguage } from '../contexts/LanguageContext';

export default function Dashboard() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [stats, setStats] = useState<UserStats | null>(null);
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const initializeUser = async () => {
      const userRef = doc(db, 'users', user.uid);
      try {
        const userDoc = await getDoc(userRef);
        if (!userDoc.exists()) {
          const initialStats: UserStats = {
            name: user.displayName || 'Scholar',
            level: 'Beginner',
            streak: 0,
            totalWords: 0,
            masteredWords: 0,
            studyTime: '0h 0m'
          };
          await setDoc(userRef, initialStats);
          setStats(initialStats);
        } else {
          setStats(userDoc.data() as UserStats);
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, `users/${user.uid}`);
      }
    };

    initializeUser();

    // Listen to user stats
    const unsubStats = onSnapshot(doc(db, 'users', user.uid), (doc) => {
      if (doc.exists()) {
        setStats(doc.data() as UserStats);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `users/${user.uid}`);
    });

    // Listen to videos
    const q = query(collection(db, 'videos'), limit(4));
    const unsubVideos = onSnapshot(q, (snapshot) => {
      const videoList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Video));
      setVideos(videoList);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'videos');
      setLoading(false);
    });

    return () => {
      unsubStats();
      unsubVideos();
    };
  }, [user]);

  if (loading || !stats) {
    return (
      <div className="ml-64 pt-24 px-12 flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  const featuredVideo = videos[0];
  const recommendedVideos = videos.slice(1, 4);

  return (
    <div className="ml-64 pt-24 px-12 pb-16 min-h-screen">
      <header className="mb-12">
        <p className="text-primary font-bold tracking-[0.2em] text-[10px] uppercase mb-2">
          {t('dashboard.welcome', { name: '' }).split(',')[0]}
        </p>
        <h2 className="text-4xl font-extrabold tracking-tight text-on-surface">{stats.name}</h2>
        <div className="mt-4 flex items-center gap-4 text-on-surface-variant text-sm">
          <span className="flex items-center gap-1">
            <Flame size={16} className="text-orange-500" /> {stats.streak} {t('dashboard.stats.streak')}
          </span>
          <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
          <span className="flex items-center gap-1">
            <Star size={16} className="text-yellow-500" /> {stats.level} {t('dashboard.stats.level')}
          </span>
        </div>
      </header>

      <section className="mb-16">
        <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
          <PlayCircle size={20} className="text-primary" />
          {t('dashboard.continueLearning')}
        </h3>
        <div className="grid grid-cols-12 gap-8 items-stretch">
          {/* Large Video Card */}
          {featuredVideo && (
            <motion.div 
              whileHover={{ y: -4 }}
              className="col-span-12 lg:col-span-8 bg-surface-container-lowest rounded-[2rem] overflow-hidden shadow-[0_20px_40px_rgba(11,28,48,0.06)] group cursor-pointer relative"
            >
              <Link to={`/player/${featuredVideo.id}`} className="flex flex-col md:flex-row h-full">
                <div className="md:w-3/5 relative overflow-hidden">
                  <img 
                    src={featuredVideo.thumbnail} 
                    alt={featuredVideo.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"></div>
                  <div className="absolute bottom-4 left-4 flex items-center gap-2">
                    <span className="bg-primary text-white text-[10px] font-bold px-2 py-1 rounded">CET-6</span>
                    <span className="bg-black/50 backdrop-blur-md text-white text-[10px] px-2 py-1 rounded">{t('dashboard.timeLeft', { time: featuredVideo.duration })}</span>
                  </div>
                </div>
                <div className="md:w-2/5 p-8 flex flex-col justify-center bg-white">
                  <h4 className="text-2xl font-bold leading-tight mb-4">{featuredVideo.title}</h4>
                  <p className="text-on-surface-variant text-sm mb-6 line-clamp-2">{featuredVideo.description}</p>
                  <div className="space-y-4">
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-primary h-full rounded-full" style={{ width: `${featuredVideo.progress}%` }}></div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-semibold text-primary">{t('dashboard.completed', { progress: String(featuredVideo.progress || 0) })}</span>
                      <div className="bg-primary text-white p-3 rounded-full flex items-center justify-center hover:scale-110 transition-transform">
                        <PlayCircle size={20} fill="currentColor" />
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          )}

          {/* Stats Snippet */}
          <div className="col-span-12 lg:col-span-4 flex flex-col gap-4">
            <div className="flex-1 bg-surface-container-low p-6 rounded-[2rem] border border-white/50 flex flex-col justify-between">
              <div>
                <History size={24} className="text-tertiary mb-4" />
                <h4 className="font-bold text-lg">{t('dashboard.stats.mastered')}</h4>
                <p className="text-3xl font-black text-on-surface mt-2">{stats.masteredWords}</p>
              </div>
              <p className="text-xs text-on-surface-variant">{t('dashboard.stats.weeklyGain', { count: '12' })}</p>
            </div>
            <div className="flex-1 bg-surface-container-low p-6 rounded-[2rem] border border-white/50 flex flex-col justify-between">
              <div>
                <Timer size={24} className="text-secondary mb-4" />
                <h4 className="font-bold text-lg">{t('dashboard.stats.studyTime')}</h4>
                <p className="text-3xl font-black text-on-surface mt-2">
                  {(stats.studyTime || '0h 0m').split(' ')[0]} <span className="text-lg font-medium text-slate-400">{(stats.studyTime || '0h 0m').split(' ')[1] || ''}</span>
                </p>
              </div>
              <p className="text-xs text-on-surface-variant">{t('dashboard.stats.topScholars')}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mb-16">
        <div className="flex items-center justify-between mb-8">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Star size={20} className="text-primary" />
            {t('dashboard.recommended')}
          </h3>
          <Link to="/library" className="text-primary text-sm font-bold hover:underline">{t('dashboard.viewLibrary')}</Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {recommendedVideos.map((video) => (
            <motion.div 
              key={video.id}
              whileHover={{ y: -4 }}
              className="bg-surface-container-lowest p-4 rounded-[1.5rem] shadow-[0_4px_20px_rgba(11,28,48,0.02)] group cursor-pointer"
            >
              <Link to={`/player/${video.id}`}>
                <div className="aspect-video rounded-xl overflow-hidden mb-5 relative">
                  <img 
                    src={video.thumbnail} 
                    alt={video.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <span className="absolute bottom-2 right-2 bg-black/70 text-white text-[10px] px-2 py-1 rounded">{video.duration}</span>
                </div>
                <div className="px-2">
                  <div className="flex items-center gap-2 mb-3">
                    {(video.categories || []).map(cat => (
                      <span key={cat} className="px-2 py-0.5 rounded-full bg-green-100 text-[10px] font-bold text-on-secondary-container">
                        {cat}
                      </span>
                    ))}
                    <span className="text-xs text-slate-400 flex items-center gap-1 ml-auto">
                      <Eye size={12} /> {video.views} {t('library.views')}
                    </span>
                  </div>
                  <h4 className="font-bold text-on-surface mb-2 group-hover:text-primary transition-colors line-clamp-1">{video.title}</h4>
                  <p className="text-on-surface-variant text-xs mb-4 line-clamp-2">{video.description}</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      <button className="fixed bottom-10 right-10 w-16 h-16 bg-primary text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all z-50">
        <Plus size={32} />
      </button>
    </div>
  );
}
