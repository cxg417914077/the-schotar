import React, { useState, useEffect } from 'react';
import { 
  Play, 
  SkipForward, 
  Volume2, 
  Settings, 
  Maximize, 
  Eye, 
  Calendar,
  Search,
  VolumeX,
  Bookmark,
  ChevronRight,
  Zap
} from 'lucide-react';
import { useParams } from 'react-router-dom';
import { Video } from '../types';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { doc, onSnapshot } from 'firebase/firestore';
import { useLanguage } from '../contexts/LanguageContext';

export default function Player() {
  const { id } = useParams<{ id: string }>();
  const { t } = useLanguage();
  const [video, setVideo] = useState<Video | null>(null);
  const [loading, setLoading] = useState(true);
  const [vocabDensity, setVocabDensity] = useState(45);
  const [activeSentence, setActiveSentence] = useState(0);
  const [hoveredWord, setHoveredWord] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    const unsub = onSnapshot(doc(db, 'videos', id), (doc) => {
      if (doc.exists()) {
        setVideo({ id: doc.id, ...doc.data() } as Video);
      } else {
        setVideo(null);
      }
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `videos/${id}`);
      setLoading(false);
    });

    return () => unsub();
  }, [id]);

  if (loading) {
    return (
      <div className="pt-24 flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!video) {
    return (
      <div className="pt-24 flex flex-col items-center justify-center min-h-screen">
        <h2 className="text-2xl font-bold text-on-surface">{t('player.notFound')}</h2>
        <p className="text-on-surface-variant mt-2">{t('player.notFoundDesc')}</p>
      </div>
    );
  }

  const currentScript = video.subtitles || [
    {
      en: "Modern architecture is no longer just about aesthetics and monumental structures.",
      cn: "现代建筑不再仅仅关乎美学和纪念性结构。",
      time: "04:15",
      words: [
        { text: "Modern" },
        { text: "architecture" },
        { text: "is" },
        { text: "no" },
        { text: "longer" },
        { text: "just" },
        { text: "about" },
        { text: "aesthetics", highlight: "blue", phonetic: "/ɛsˈθɛtɪks/", def: "美学；审美观。The branch of philosophy that deals with the principles of beauty and artistic taste." },
        { text: "and" },
        { text: "monumental", highlight: "orange" },
        { text: "structures." }
      ]
    },
    {
      en: "Instead, it is becoming a tool for socio-economic transformation in urban centers.",
      cn: "相反，它正成为城市中心社会经济转型的工具。",
      time: "04:22",
      words: [
        { text: "Instead," },
        { text: "it" },
        { text: "is" },
        { text: "becoming", highlight: "green" },
        { text: "a" },
        { text: "tool" },
        { text: "for" },
        { text: "socio-economic", highlight: "yellow" },
        { text: "transformation" },
        { text: "in" },
        { text: "urban" },
        { text: "centers." }
      ]
    },
    {
      en: "We must consider how materials impact both the environment and local economies.",
      cn: "我们必须考虑材料如何影响环境和当地经济。",
      time: "04:30",
      words: [
        { text: "We" },
        { text: "must" },
        { text: "consider", highlight: "blue" },
        { text: "how" },
        { text: "materials" },
        { text: "impact" },
        { text: "both" },
        { text: "the" },
        { text: "environment" },
        { text: "and" },
        { text: "local" },
        { text: "economies.", highlight: "orange" }
      ]
    }
  ];

  return (
    <div className="pt-24 pb-12 px-8 max-w-[1600px] mx-auto">
      <div className="flex flex-col lg:flex-row gap-8 h-[calc(100vh-160px)]">
        {/* Left: Video Player Section */}
        <div className="lg:w-[70%] flex flex-col gap-6">
          <div className="relative aspect-video rounded-xl overflow-hidden bg-on-surface shadow-2xl group">
            <div 
              className="absolute inset-0 w-full h-full bg-cover bg-center"
              style={{ backgroundImage: `url(${video.thumbnail})` }}
            ></div>
            
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <div className="w-20 h-20 bg-primary/90 text-white rounded-full flex items-center justify-center cursor-pointer shadow-lg transform scale-90 group-hover:scale-100 transition-transform">
                <Play size={40} fill="currentColor" />
              </div>
            </div>

            <div className="absolute bottom-0 left-0 right-0 glass-player p-6 flex flex-col gap-4 translate-y-2 group-hover:translate-y-0 transition-transform bg-black/60 backdrop-blur-md text-white">
              <div className="relative w-full h-1.5 bg-white/20 rounded-full overflow-hidden cursor-pointer">
                <div className="absolute top-0 left-0 h-full w-[45%] bg-primary shadow-[0_0_10px_rgba(0,97,148,0.5)]"></div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-6">
                  <Play size={20} fill="currentColor" className="cursor-pointer hover:text-sky-300" />
                  <SkipForward size={20} className="cursor-pointer hover:text-sky-300" />
                  <div className="flex items-center gap-2 group/vol">
                    <Volume2 size={20} className="cursor-pointer" />
                    <div className="w-0 group-hover/vol:w-20 overflow-hidden transition-all duration-300">
                      <div className="h-1 w-20 bg-white/30 rounded-full">
                        <div className="h-full w-2/3 bg-white rounded-full"></div>
                      </div>
                    </div>
                  </div>
                  <span className="text-sm font-medium tabular-nums">04:22 / 12:45</span>
                </div>

                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] uppercase tracking-widest text-white/60 font-bold">{t('player.vocabDensity')}</span>
                    <input 
                      type="range" 
                      value={vocabDensity}
                      onChange={(e) => setVocabDensity(parseInt(e.target.value))}
                      className="w-24 h-1 bg-white/20 rounded-lg appearance-none cursor-pointer accent-primary"
                    />
                  </div>
                  <div className="flex bg-white/10 rounded-lg p-1">
                    <button className="px-3 py-1 text-xs font-bold bg-white/20 rounded-md">{t('player.bilingual')}</button>
                    <button className="px-3 py-1 text-xs font-medium text-white/60 hover:text-white">EN</button>
                    <button className="px-3 py-1 text-xs font-medium text-white/60 hover:text-white">CN</button>
                  </div>
                  <Settings size={20} className="cursor-pointer hover:text-sky-300" />
                  <Maximize size={20} className="cursor-pointer hover:text-sky-300" />
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-on-surface">{video.title}</h1>
            <div className="flex items-center gap-4 text-sm text-on-surface-variant">
              <span className="flex items-center gap-1"><Eye size={14} /> {video.views} {t('library.views')}</span>
              <span className="flex items-center gap-1"><Calendar size={14} /> {video.date}</span>
              <div className="flex gap-2 ml-auto">
                {(video.categories || []).map(cat => (
                  <span key={cat} className="px-3 py-1 bg-blue-100 text-sky-800 rounded-full text-xs font-semibold">{cat}</span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Subtitle Panel */}
        <div className="lg:w-[30%] flex flex-col bg-surface-container-low rounded-xl border border-outline-variant/10 overflow-hidden">
          <div className="p-5 border-b border-outline-variant/10 flex justify-between items-center bg-white/50 backdrop-blur-md">
            <h2 className="font-bold text-lg text-on-surface flex items-center gap-2">
              <Zap size={20} className="text-primary" fill="currentColor" />
              {t('player.script')}
            </h2>
            <Search className="text-on-surface-variant cursor-pointer hover:bg-surface-container-high p-1 rounded-full" size={24} />
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-8">
            {currentScript.map((sentence, sIdx) => (
              <div 
                key={sIdx}
                onClick={() => setActiveSentence(sIdx)}
                className={cn(
                  "group cursor-pointer relative p-4 rounded-xl transition-all border border-transparent",
                  activeSentence === sIdx 
                    ? "bg-surface-container-lowest shadow-sm ring-1 ring-primary/20" 
                    : "hover:bg-white/40 hover:border-outline-variant/10"
                )}
              >
                {activeSentence === sIdx && (
                  <div className="absolute -left-2 top-1/2 -translate-y-1/2 w-1 h-8 bg-primary rounded-full"></div>
                )}
                <div className={cn(
                  "flex flex-wrap gap-x-1.5 gap-y-2 text-lg leading-relaxed",
                  activeSentence === sIdx ? "font-medium" : "font-normal opacity-70 group-hover:opacity-100"
                )}>
                  {sentence.words.map((word, wIdx) => (
                    <div key={wIdx} className="relative group/word">
                      <span 
                        onMouseEnter={() => word.highlight && setHoveredWord(`${sIdx}-${wIdx}`)}
                        onMouseLeave={() => setHoveredWord(null)}
                        className={cn(
                          "px-1 rounded transition-colors",
                          word.highlight === 'blue' && "bg-blue-100 cursor-help hover:bg-blue-200",
                          word.highlight === 'orange' && "bg-orange-100 cursor-help hover:bg-orange-200",
                          word.highlight === 'green' && "bg-green-100 cursor-help hover:bg-green-200",
                          word.highlight === 'yellow' && "bg-yellow-100 cursor-help hover:bg-yellow-200",
                        )}
                      >
                        {word.text}
                      </span>
                      
                      <AnimatePresence>
                        {hoveredWord === `${sIdx}-${wIdx}` && word.def && (
                          <motion.div 
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 10 }}
                            className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 w-64 p-4 bg-white rounded-xl shadow-[0_20px_40px_rgba(11,28,48,0.15)] z-50 border border-outline-variant/20"
                          >
                            <div className="flex justify-between items-start mb-2">
                              <div className="flex flex-col">
                                <span className="text-primary font-bold text-lg">{word.text}</span>
                                <span className="text-slate-400 text-xs italic">{word.phonetic}</span>
                              </div>
                              <Volume2 size={16} className="text-primary-container cursor-pointer hover:scale-110 transition-transform" />
                            </div>
                            <p className="text-sm text-on-surface-variant mb-4">{word.def}</p>
                            <button className="w-full py-2 bg-primary text-white rounded-lg text-xs font-bold flex items-center justify-center gap-2 hover:bg-primary-container transition-colors">
                              <Bookmark size={14} fill="currentColor" />
                              {t('player.addToNotebook')}
                            </button>
                            <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-l-[8px] border-l-transparent border-r-[8px] border-r-transparent border-t-[8px] border-t-white"></div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  ))}
                </div>
                <p className={cn(
                  "mt-3 text-sm font-normal leading-relaxed",
                  activeSentence === sIdx ? "text-slate-500" : "text-slate-400 opacity-0 group-hover:opacity-100"
                )}>
                  {sentence.cn}
                </p>
                <span className={cn(
                  "absolute right-4 bottom-4 text-[10px] font-bold",
                  activeSentence === sIdx ? "text-primary" : "text-slate-400 opacity-0 group-hover:opacity-100"
                )}>
                  {sentence.time}
                </span>
              </div>
            ))}
          </div>

          <div className="p-4 bg-surface-container flex flex-wrap gap-3">
            {[
              { color: 'bg-blue-100', label: 'Middle School' },
              { color: 'bg-green-100', label: 'High School' },
              { color: 'bg-yellow-100', label: 'CET-4/6' },
              { color: 'bg-orange-100', label: 'Study Abroad' }
            ].map(tag => (
              <div key={tag.label} className="flex items-center gap-1.5">
                <div className={cn("w-3 h-3 rounded-full border border-slate-200", tag.color)}></div>
                <span className="text-[10px] text-on-surface-variant font-bold">{tag.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
