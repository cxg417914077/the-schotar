import React, { useState, useEffect } from 'react';
import { Search, Filter, Eye, Clock, Play, ChevronDown, Grid, List as ListIcon, Star } from 'lucide-react';
import { Video } from '../types';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { cn } from '../lib/utils';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { useLanguage } from '../contexts/LanguageContext';

export default function Library() {
  const { t } = useLanguage();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'videos'), orderBy('date', 'desc'));
    const unsub = onSnapshot(q, (snapshot) => {
      const videoList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Video));
      setVideos(videoList);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'videos');
      setLoading(false);
    });

    return () => unsub();
  }, []);

  const categoryMap: Record<string, string> = {
    'All': 'categories.all',
    'Middle School': 'categories.middleSchool',
    'High School': 'categories.highSchool',
    'CET-4/6': 'categories.cet46',
    'Study Abroad': 'categories.studyAbroad',
    'Business English': 'categories.businessEnglish',
    'Daily life': 'categories.dailyLife'
  };

  const categories = ['All', 'Middle School', 'High School', 'CET-4/6', 'Study Abroad', 'Business English', 'Daily Life'];

  const filteredVideos = videos.filter(video => {
    const matchesSearch = video.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         video.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || (video.categories || []).includes(selectedCategory);
    return matchesSearch && matchesCategory;
  });

  if (loading) {
    return (
      <div className="ml-64 pt-24 px-12 flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="ml-64 pt-24 px-12 pb-16 min-h-screen">
      <header className="mb-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-primary font-bold tracking-[0.2em] text-[10px] uppercase mb-2">{t('library.explore')}</p>
            <h2 className="text-4xl font-extrabold tracking-tight text-on-surface">{t('library.title')}</h2>
            <p className="text-on-surface-variant mt-2 max-w-xl">
              {t('library.subtitle')}
            </p>
          </div>
          
          <div className="flex items-center gap-3 bg-surface-container-low p-1.5 rounded-2xl border border-outline-variant/20">
            <button 
              onClick={() => setViewMode('grid')}
              className={cn(
                "p-2 rounded-xl transition-all",
                viewMode === 'grid' ? "bg-white shadow-sm text-primary" : "text-on-surface-variant hover:bg-white/50"
              )}
              title={t('library.gridView')}
            >
              <Grid size={20} />
            </button>
            <button 
              onClick={() => setViewMode('list')}
              className={cn(
                "p-2 rounded-xl transition-all",
                viewMode === 'list' ? "bg-white shadow-sm text-primary" : "text-on-surface-variant hover:bg-white/50"
              )}
              title={t('library.listView')}
            >
              <ListIcon size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* Search and Filters */}
      <section className="mb-12 sticky top-24 z-30 bg-background/80 backdrop-blur-md py-4 -mx-4 px-4 rounded-3xl">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="relative flex-1 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant group-focus-within:text-primary transition-colors" size={20} />
            <input 
              type="text" 
              placeholder={t('library.searchPlaceholder')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-surface-container-low border border-outline-variant/30 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm"
            />
          </div>
          
          <div className="flex items-center gap-2 overflow-x-auto pb-2 lg:pb-0 scrollbar-hide">
            {categories.map((cat) => (
              <button 
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={cn(
                  "px-5 py-3 rounded-2xl text-xs font-bold transition-all whitespace-nowrap border",
                  selectedCategory === cat 
                    ? "bg-primary text-white border-primary shadow-lg shadow-primary/20" 
                    : "bg-white text-on-surface-variant border-outline-variant/30 hover:border-primary/50"
                )}
              >
                {t(categoryMap[cat] as any)}
              </button>
            ))}
          </div>

          <button className="flex items-center gap-2 px-6 py-3 bg-surface-container-low border border-outline-variant/30 rounded-2xl text-xs font-bold text-on-surface hover:bg-white transition-all">
            <Filter size={16} />
            {t('library.filters')}
            <ChevronDown size={14} />
          </button>
        </div>
      </section>

      {/* Results Count */}
      <div className="mb-8 flex items-center justify-between">
        <p className="text-sm text-on-surface-variant font-medium">
          {t('library.showingCount', { count: String(filteredVideos.length) })}
        </p>
        <div className="flex items-center gap-2 text-xs font-bold text-on-surface-variant">
          {t('library.sortBy')} 
          <button className="flex items-center gap-1 text-on-surface hover:text-primary transition-colors">
            {t('library.mostRecent')} <ChevronDown size={14} />
          </button>
        </div>
      </div>

      {/* Content Grid/List */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-8">
          {filteredVideos.map((video) => (
            <motion.div 
              key={video.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              whileHover={{ y: -8 }}
              className="bg-surface-container-lowest p-4 rounded-[2rem] shadow-[0_8px_30px_rgba(0,0,0,0.04)] group cursor-pointer border border-outline-variant/10 hover:border-primary/20 transition-all"
            >
              <Link to={`/player/${video.id}`}>
                <div className="aspect-video rounded-2xl overflow-hidden mb-5 relative">
                  <img 
                    src={video.thumbnail} 
                    alt={video.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/0 transition-colors"></div>
                  <span className="absolute bottom-3 right-3 bg-black/70 backdrop-blur-md text-white text-[10px] font-bold px-2.5 py-1.5 rounded-lg">
                    {video.duration}
                  </span>
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="w-12 h-12 bg-primary/90 text-white rounded-full flex items-center justify-center shadow-xl scale-75 group-hover:scale-100 transition-transform">
                      <Play size={24} fill="currentColor" />
                    </div>
                  </div>
                </div>
                <div className="px-2">
                  <div className="flex items-center gap-2 mb-3">
                    {(video.categories || []).map(cat => (
                      <span key={cat} className="px-2.5 py-1 rounded-lg bg-blue-50 text-[10px] font-bold text-primary border border-blue-100">
                        {t(categoryMap[cat] as any)}
                      </span>
                    ))}
                    <div className="flex items-center gap-1 ml-auto text-yellow-500">
                      <Star size={12} fill="currentColor" />
                      <span className="text-[10px] font-bold">4.8</span>
                    </div>
                  </div>
                  <h4 className="font-bold text-on-surface mb-2 group-hover:text-primary transition-colors line-clamp-1 text-lg">{video.title}</h4>
                  <p className="text-on-surface-variant text-xs mb-4 line-clamp-2 leading-relaxed">{video.description}</p>
                  <div className="flex items-center justify-between pt-4 border-t border-outline-variant/10">
                    <span className="text-[10px] font-bold text-on-surface-variant flex items-center gap-1 uppercase tracking-wider">
                      <Eye size={12} /> {video.views} {t('library.views')}
                    </span>
                    <span className="text-[10px] font-bold text-on-surface-variant flex items-center gap-1 uppercase tracking-wider">
                      <Clock size={12} /> {t('library.ago', { count: 2 })}
                    </span>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {filteredVideos.map((video) => (
            <motion.div 
              key={video.id}
              layout
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-surface-container-lowest p-4 rounded-[1.5rem] shadow-[0_4px_20px_rgba(0,0,0,0.02)] group cursor-pointer border border-outline-variant/10 hover:border-primary/20 transition-all"
            >
              <Link to={`/player/${video.id}`} className="flex gap-6">
                <div className="w-64 aspect-video rounded-xl overflow-hidden relative flex-shrink-0">
                  <img 
                    src={video.thumbnail} 
                    alt={video.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                  <span className="absolute bottom-2 right-2 bg-black/70 backdrop-blur-md text-white text-[10px] font-bold px-2 py-1 rounded-lg">
                    {video.duration}
                  </span>
                </div>
                <div className="flex-1 flex flex-col justify-center">
                  <div className="flex items-center gap-2 mb-2">
                    {(video.categories || []).map(cat => (
                      <span key={cat} className="px-2 py-0.5 rounded-md bg-blue-50 text-[10px] font-bold text-primary">
                        {t(categoryMap[cat] as any)}
                      </span>
                    ))}
                  </div>
                  <h4 className="font-bold text-xl text-on-surface mb-2 group-hover:text-primary transition-colors">{video.title}</h4>
                  <p className="text-on-surface-variant text-sm mb-4 line-clamp-2 max-w-2xl">{video.description}</p>
                  <div className="flex items-center gap-6 text-xs text-on-surface-variant font-bold uppercase tracking-wider">
                    <span className="flex items-center gap-1"><Eye size={14} /> {video.views} {t('library.views')}</span>
                    <span className="flex items-center gap-1"><Clock size={14} /> {t('library.ago', { count: 2 })}</span>
                    <span className="flex items-center gap-1 text-yellow-500"><Star size={14} fill="currentColor" /> 4.8 {t('library.rating')}</span>
                  </div>
                </div>
                <div className="flex items-center pr-6">
                  <div className="w-12 h-12 rounded-full border border-outline-variant/30 flex items-center justify-center text-on-surface-variant group-hover:bg-primary group-hover:text-white group-hover:border-primary transition-all">
                    <Play size={20} fill="currentColor" className="ml-1" />
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}

      {filteredVideos.length === 0 && (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-24 h-24 bg-surface-container-low rounded-full flex items-center justify-center mb-6">
            <Search size={40} className="text-outline-variant" />
          </div>
          <h3 className="text-xl font-bold text-on-surface mb-2">{t('library.noResults')}</h3>
          <p className="text-on-surface-variant max-w-xs">
            {t('library.noResultsDesc')}
          </p>
          <button 
            onClick={() => {setSearchQuery(''); setSelectedCategory('All');}}
            className="mt-6 text-primary font-bold hover:underline"
          >
            {t('library.clearFilters')}
          </button>
        </div>
      )}
    </div>
  );
}
