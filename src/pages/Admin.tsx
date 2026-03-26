import React, { useState, useEffect } from 'react';
import { 
  CloudUpload, 
  Subtitles, 
  Bolt, 
  Info, 
  Search, 
  Filter, 
  Edit, 
  MoreVertical, 
  Play, 
  RefreshCw, 
  AlertCircle,
  Film,
  Languages,
  Trash2
} from 'lucide-react';
import { cn } from '../lib/utils';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { collection, onSnapshot, query, orderBy, doc, deleteDoc, updateDoc } from 'firebase/firestore';
import { Video, Word, SubtitleSentence } from '../types';
import Parser from 'srt-parser-2';
import { useAuth } from '../App';
import { useLanguage } from '../contexts/LanguageContext';

export default function Admin() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedVideoId, setSelectedVideoId] = useState<string>('');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'videos'), orderBy('date', 'desc'));
    const unsub = onSnapshot(q, (snapshot) => {
      const videoList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Video));
      setVideos(videoList);
      if (videoList.length > 0 && !selectedVideoId) {
        setSelectedVideoId(videoList[0].id);
      }
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'videos');
      setLoading(false);
    });

    return () => unsub();
  }, []);

  const handleSubtitleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedVideoId) return;

    setUploading(true);
    const reader = new FileReader();
    reader.onload = async (event) => {
      const text = event.target?.result as string;
      const parser = new Parser();
      const srtData = parser.fromSrt(text);

      const subtitles: SubtitleSentence[] = srtData.map(item => {
        const text = item.text || '';
        const startTime = item.startTime || '00:00:00,000';
        
        const lines = text.split('\n');
        const en = lines[0] || '';
        const cn = lines[1] || '';
        
        return {
          en,
          cn,
          time: startTime.split(',')[0],
          words: en.split(' ').map(word => ({
            text: word.replace(/[.,!?;:]/g, ''),
          }))
        };
      });

      try {
        const videoRef = doc(db, 'videos', selectedVideoId);
        await updateDoc(videoRef, { subtitles });
        alert(t('admin.uploadSuccess'));
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `videos/${selectedVideoId}`);
      } finally {
        setUploading(false);
      }
    };
    reader.readAsText(file);
  };

  const categoryMap: Record<string, string> = {
    'All': 'categories.all',
    'Middle School': 'categories.middleSchool',
    'High School': 'categories.highSchool',
    'CET-4/6': 'categories.cet46',
    'Study Abroad': 'categories.studyAbroad',
    'Business English': 'categories.businessEnglish',
    'Daily life': 'categories.dailyLife'
  };

  const deleteVideo = async (id: string) => {
    if (!window.confirm(t('admin.deleteConfirmVideo'))) return;
    const videoRef = doc(db, 'videos', id);
    try {
      await deleteDoc(videoRef);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, videoRef.path);
    }
  };

  const clearAllContent = async () => {
    if (!window.confirm(t('admin.deleteAllConfirm'))) return;
    try {
      for (const video of videos) {
        await deleteDoc(doc(db, 'videos', video.id));
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'videos');
    }
  };

  return (
    <div className="ml-64 pt-24 px-12 pb-16 min-h-screen">
      <header className="mb-12">
        <div className="flex justify-between items-end mb-4">
          <div>
            <span className="text-primary font-semibold tracking-wider text-xs uppercase mb-2 block">{t('admin.studio')}</span>
            <h2 className="text-4xl font-extrabold tracking-tight text-on-surface">{t('admin.title')}</h2>
          </div>
          <div className="flex gap-4">
            <button 
              onClick={clearAllContent}
              className="px-4 py-2 bg-red-50 text-red-600 rounded-lg text-sm font-bold hover:bg-red-100 transition-colors flex items-center gap-2"
            >
              <Trash2 size={16} />
              {t('admin.deleteAll')}
            </button>
            <div className="flex -space-x-2">
              {[1, 2, 3].map(i => (
                <div key={i} className="w-8 h-8 rounded-full border-2 border-surface bg-slate-200 overflow-hidden">
                  <img src={`https://i.pravatar.cc/150?u=${i}`} alt="avatar" />
                </div>
              ))}
              <div className="w-8 h-8 rounded-full border-2 border-surface bg-surface-container flex items-center justify-center text-[10px] font-bold text-on-surface-variant">+4</div>
            </div>
          </div>
        </div>
        <p className="text-on-surface-variant max-w-2xl leading-relaxed">
          {t('admin.subtitle')}
        </p>
      </header>

      <div className="grid grid-cols-12 gap-8">
        <div className="col-span-12 lg:col-span-8 space-y-8">
          <section className="bg-surface-container-lowest rounded-xl p-8 shadow-[0_20px_40px_rgba(11,28,48,0.06)] border border-outline-variant/15">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-on-surface flex items-center gap-2">
                <CloudUpload className="text-primary" size={24} />
                {t('admin.uploadVideo')}
              </h3>
              <span className="text-xs text-on-surface-variant font-medium bg-surface-container-high px-3 py-1 rounded-full uppercase tracking-tighter">{t('admin.maxSize')}</span>
            </div>
            <div className="group relative flex flex-col items-center justify-center border-2 border-dashed border-outline-variant rounded-xl p-12 bg-surface-container-low/50 hover:bg-surface-container-low transition-all cursor-pointer">
              <div className="w-16 h-16 rounded-full bg-sky-100 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Film className="text-primary" size={32} />
              </div>
              <p className="text-on-surface-variant text-sm">
                {t('admin.dragDrop')} <span className="text-primary underline font-medium">{t('admin.browseFiles')}</span>
              </p>
              <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" />
            </div>
          </section>

          <section className="bg-surface-container-lowest rounded-xl p-8 shadow-[0_20px_40px_rgba(11,28,48,0.06)] border border-outline-variant/15">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-on-surface flex items-center gap-2">
                <Subtitles className="text-secondary" size={24} />
                {t('admin.uploadSubtitles')}
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-on-surface-variant uppercase ml-1">{t('admin.videoAssociation')}</label>
                <div className="relative">
                  <select 
                    value={selectedVideoId}
                    onChange={(e) => setSelectedVideoId(e.target.value)}
                    className="w-full bg-surface-container-low border-none rounded-lg py-3 px-4 appearance-none focus:ring-2 focus:ring-primary/20 text-on-surface font-medium outline-none"
                  >
                    {videos.map(v => (
                      <option key={v.id} value={v.id}>{v.title}</option>
                    ))}
                    {videos.length === 0 && <option>{t('admin.noVideos')}</option>}
                  </select>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-on-surface-variant uppercase ml-1">{t('admin.language')}</label>
                <div className="relative">
                  <select className="w-full bg-surface-container-low border-none rounded-lg py-3 px-4 appearance-none focus:ring-2 focus:ring-primary/20 text-on-surface font-medium outline-none">
                    <option>{t('admin.english')} (United States)</option>
                    <option>{t('admin.english')} (United Kingdom)</option>
                    <option>{t('admin.mandarin')} (Simplified)</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="mt-6 p-6 border-2 border-dashed border-outline-variant rounded-xl bg-surface-container-low/30 flex items-center gap-4 relative group">
              <Languages className="text-outline" size={24} />
              <div className="flex-1">
                <p className="text-sm font-medium text-on-surface">{uploading ? t('common.loading') : t('admin.clickToUpload')}</p>
                <p className="text-xs text-on-surface-variant">{t('admin.syncInfo')}</p>
              </div>
              <button className="bg-surface-container-lowest border border-outline-variant/30 px-4 py-2 rounded-lg text-sm font-semibold text-primary hover:bg-surface-container-high transition-colors">
                {t('admin.selectFile')}
              </button>
              <input 
                type="file" 
                accept=".srt,.vtt"
                onChange={handleSubtitleUpload}
                disabled={uploading || !selectedVideoId}
                className="absolute inset-0 opacity-0 cursor-pointer disabled:cursor-not-allowed" 
              />
            </div>
          </section>
        </div>

        <div className="col-span-12 lg:col-span-4 space-y-8">
          <section className="bg-primary p-8 rounded-xl text-on-primary shadow-xl shadow-primary/20 relative overflow-hidden">
            <div className="relative z-10">
              <h3 className="text-lg font-bold mb-2">{t('admin.intelligenceEngine')}</h3>
              <p className="text-white/80 text-sm mb-6 leading-snug">{t('admin.engineDesc')}</p>
              <button className="w-full bg-white text-primary py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-95 transition-all shadow-lg">
                <Bolt size={20} fill="currentColor" />
                {t('admin.processSubtitles')}
              </button>
              <div className="mt-4 flex items-center gap-2 text-xs text-white/60 justify-center">
                <Info size={14} />
                {t('admin.pendingVideos', { count: 4 })}
              </div>
            </div>
            <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-primary-container rounded-full opacity-50 blur-2xl"></div>
            <div className="absolute -left-4 -top-4 w-24 h-24 bg-white/10 rounded-full blur-xl"></div>
          </section>

          <section className="bg-surface-container-lowest rounded-xl p-8 border border-outline-variant/15">
            <h4 className="text-xs font-bold text-on-surface-variant uppercase tracking-widest mb-6">{t('admin.capacity')}</h4>
            <div className="space-y-6">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="font-medium">{t('admin.storageUsed')}</span>
                  <span className="text-on-surface-variant">72%</span>
                </div>
                <div className="h-2 w-full bg-surface-container rounded-full overflow-hidden">
                  <div className="h-full bg-primary w-[72%]"></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="font-medium">{t('admin.monthlyProcessing')}</span>
                  <span className="text-on-surface-variant">128 / 500 hrs</span>
                </div>
                <div className="h-2 w-full bg-surface-container rounded-full overflow-hidden">
                  <div className="h-full bg-secondary w-[25%]"></div>
                </div>
              </div>
            </div>
          </section>
        </div>

        <div className="col-span-12">
          <section className="bg-surface-container-lowest rounded-xl overflow-hidden shadow-[0_20px_40px_rgba(11,28,48,0.06)] border border-outline-variant/15">
            <div className="p-6 border-b border-outline-variant/10 flex justify-between items-center bg-white">
              <h3 className="font-bold text-lg text-on-surface">{t('admin.recentContent')}</h3>
              <div className="flex gap-2">
                <div className="relative">
                  <input className="bg-surface-container-low border-none rounded-lg pl-10 pr-4 py-2 text-sm focus:ring-1 focus:ring-primary w-64 outline-none" placeholder={t('admin.searchVideos')} type="text"/>
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" size={16} />
                </div>
                <button className="p-2 hover:bg-surface-container rounded-lg transition-colors">
                  <Filter className="text-on-surface-variant" size={20} />
                </button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface-container-low/50">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold text-on-surface-variant uppercase tracking-wider">{t('admin.videoContent')}</th>
                    <th className="px-6 py-4 text-xs font-bold text-on-surface-variant uppercase tracking-wider">{t('admin.category')}</th>
                    <th className="px-6 py-4 text-xs font-bold text-on-surface-variant uppercase tracking-wider">{t('admin.status')}</th>
                    <th className="px-6 py-4 text-xs font-bold text-on-surface-variant uppercase tracking-wider">{t('admin.dateUploaded')}</th>
                    <th className="px-6 py-4 text-xs font-bold text-on-surface-variant uppercase tracking-wider">{t('admin.actions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/10">
                  {videos.map((item) => (
                    <tr key={item.id} className="hover:bg-surface-container-low/30 transition-colors group">
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-4">
                          <div className="w-20 h-12 bg-slate-200 rounded-lg overflow-hidden relative">
                            <img className="w-full h-full object-cover" src={item.thumbnail} alt={item.title} />
                            <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                              <Play className="text-white" size={16} fill="currentColor" />
                            </div>
                          </div>
                          <div>
                            <p className="font-semibold text-on-surface leading-tight">{item.title}</p>
                            <p className="text-xs text-on-surface-variant">{item.duration} • {t('admin.english')}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex flex-wrap gap-1">
                          {(item.categories || []).map(cat => (
                            <span key={cat} className="bg-blue-100 text-on-surface-variant px-2 py-0.5 rounded-full text-[10px] font-bold">
                              {t(categoryMap[cat] as any)}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-secondary"></div>
                          <span className="text-sm font-medium text-secondary">{t('admin.ready')}</span>
                        </div>
                      </td>
                      <td className="px-6 py-5 text-sm text-on-surface-variant">{item.date}</td>
                      <td className="px-6 py-5">
                        <div className="flex gap-2">
                          <button className="p-2 hover:bg-surface-container-high rounded-lg text-primary transition-colors"><Edit size={18} /></button>
                          <button 
                            onClick={() => deleteVideo(item.id)}
                            className="p-2 hover:bg-surface-container-high rounded-lg text-red-500 transition-colors"
                          >
                            <Trash2 size={18} />
                          </button>
                          <button className="p-2 hover:bg-surface-container-high rounded-lg text-on-surface-variant transition-colors"><MoreVertical size={18} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
