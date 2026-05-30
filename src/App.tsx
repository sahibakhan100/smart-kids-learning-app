/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, Flame, Globe2, Sparkles, MapPin, 
  BookOpen, Trophy, Settings, Heart, Info, X
} from 'lucide-react';

import { NavTabType, Lesson, AchievementBadge, StudentProfile, SubjectType } from './types';
import { INITIAL_LESSONS, INITIAL_BADGES, STUDENT_MAP_PROFILES } from './data';
import { audio } from './components/AudioEngine';

// Subcomponents import
import LessonsTab from './components/LessonsTab';
import AwardsTab from './components/AwardsTab';
import SettingsTab from './components/SettingsTab';
import InteractiveLessonViewer from './components/InteractiveLessonViewer';
import SubjectPanel from './components/SubjectPanel';

export default function App() {
  // Global States
  const [activeTab, setActiveTab] = useState<NavTabType>('home');
  const [studentName, setStudentName] = useState<string>('Smart Kid');
  const [studentAvatar, setStudentAvatar] = useState<string>('🦊');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [streakDays, setStreakDays] = useState<number>(7);
  const [globalUserCount, setGlobalUserCount] = useState<number>(12400);

  // Database loaded states
  const [lessons, setLessons] = useState<Lesson[]>(() => {
    const local = localStorage.getItem('academy_lessons');
    return local ? JSON.parse(local) : INITIAL_LESSONS;
  });
  const [badges, setBadges] = useState<AchievementBadge[]>(() => {
    const local = localStorage.getItem('academy_badges');
    return local ? JSON.parse(local) : INITIAL_BADGES;
  });

  // Navigation search transit
  const [dashboardSearch, setDashboardSearch] = useState<string>('');

  // Active overlays
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [activeSubject, setActiveSubject] = useState<SubjectType | null>(null);
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);

  // Synchronize localStorage on shifts
  useEffect(() => {
    localStorage.setItem('academy_lessons', JSON.stringify(lessons));
  }, [lessons]);

  useEffect(() => {
    localStorage.setItem('academy_badges', JSON.stringify(badges));
  }, [badges]);

  // Synchronize dynamic updates
  const handleUpdateProgress = (lessonId: string, progress: number) => {
    setLessons(prev => {
      return prev.map(l => {
        if (l.id === lessonId) {
          return { ...l, progress };
        }
        return l;
      });
    });
  };

  const handleUnlockBadge = (badgeId: string) => {
    setBadges(prev => {
      let isChanged = false;
      const next = prev.map(b => {
        if (b.id === badgeId && !b.unlocked) {
          isChanged = true;
          return { ...b, unlocked: true, unlockedAt: new Date().toISOString().split('T')[0] };
        }
        return b;
      });
      if (isChanged) {
        audio.playLevelUp();
      }
      return next;
    });
  };

  const handleResetProgress = () => {
    setLessons(INITIAL_LESSONS.map(l => ({ ...l, progress: 0 })));
    setBadges(INITIAL_BADGES.map(b => {
      if (b.id === 'badge_streak_7') return b; // keep streak badge unlocked
      return { ...b, unlocked: false, unlockedAt: undefined };
    }));
    setStreakDays(1);
    setActiveTab('home');
  };

  // Compute overall subjects completion based on lessons progress
  const getSubjectProgress = (subj: SubjectType): number => {
    const list = lessons.filter(l => l.subject === subj);
    if (list.length === 0) return 0;
    const sum = list.reduce((acc, curr) => acc + curr.progress, 0);
    return Math.round(sum / list.length);
  };

  // Navigation tab wrapper with click synthesized pops
  const handleTabChange = (target: NavTabType) => {
    audio.playBubble();
    setActiveTab(target);
  };

  // Search trigger on enter key
  const handleSearchKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && dashboardSearch.trim() !== '') {
      audio.playPop();
      setActiveTab('lessons');
    }
  };

  const selectedLesson = lessons.find(l => l.id === activeLessonId);
  const displayStudent = STUDENT_MAP_PROFILES.find(s => s.id === selectedStudentId);

  return (
    <div className="min-h-screen bg-[#fbf8ff] flex flex-col justify-between font-sans relative select-none">
      
      {/* 1. Header (dashboard top) */}
      {activeTab === 'home' && (
        <header className="bg-[#5b4fcf] text-[#e0dbff] w-full px-6 pt-5 pb-8 flex flex-col rounded-b-3xl shadow-[0px_4px_20px_0px_rgba(0,0,0,0.06)] relative overflow-hidden">
          {/* Subtle starry background glows */}
          <div className="absolute inset-0 bg-radial-gradient from-[#5b4fcf] to-transparent pointer-events-none opacity-40 animate-pulse" />
          
          <div className="flex items-center justify-between mb-4 z-10">
            <div className="flex items-center gap-3">
              {/* Profile Image with kids mascot container */}
              <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white/30 bg-white/10 flex items-center justify-center text-2xl">
                {studentAvatar}
              </div>
              <div>
                <h1 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-1.5">
                  Smart Kids Academy
                </h1>
                <p className="text-xs font-semibold text-white/80">Good Morning, {studentName}! 👋</p>
              </div>
            </div>
            {/* Quick search button shortcut */}
            <button 
              onClick={() => { audio.playPop(); setActiveTab('lessons'); }}
              className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/10 active:scale-95 transition-all text-white"
            >
              <Search className="w-5 h-5" />
            </button>
          </div>

          {/* Search bar inside header */}
          <div className="relative w-full z-10">
            <input 
              type="text"
              value={dashboardSearch}
              onChange={(e) => setDashboardSearch(e.target.value)}
              onKeyDown={handleSearchKeyPress}
              placeholder="Search lessons... (Press Enter to view results)"
              className="w-full h-12 bg-white/10 border-none rounded-2xl px-12 text-white placeholder:text-white/50 focus:ring-2 focus:ring-white/30 font-body-md text-sm transition-all"
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/50 w-5 h-5" />
          </div>
        </header>
      )}

      {/* 2. Main Content Wrapper */}
      <main className="flex-1 w-full max-w-2xl mx-auto px-6 py-6 pb-28 space-y-6">
        
        {/* Dynamic Transition with motion */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'home' && (
              <div className="space-y-6">
                
                {/* Stats Row */}
                <section className="grid grid-cols-2 gap-4">
                  <div className="bg-white p-4 rounded-xl flex items-center gap-3 border border-gray-100 depth-card">
                    <div className="w-10 h-10 bg-orange-100/80 text-orange-650 flex items-center justify-center rounded-lg text-xl">
                      🔥
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">7 Day Streak</p>
                      <p className="font-extrabold text-[#1a1c24] text-sm">Active</p>
                    </div>
                  </div>

                  <div className="bg-white p-4 rounded-xl flex items-center gap-3 border border-gray-100 depth-card">
                    <div className="w-10 h-10 bg-blue-100/80 text-blue-600 flex items-center justify-center rounded-lg text-xl">
                      🌍
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Global Users</p>
                      <p className="font-extrabold text-[#1a1c24] text-sm">{globalUserCount.toLocaleString()}+</p>
                    </div>
                  </div>
                </section>

                {/* Featured card block */}
                <section className="bg-primary text-white rounded-2xl p-6 depth-card flex flex-col justify-between hover:scale-[1.01] transition-transform relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-xl" />
                  
                  <div className="flex justify-between items-start gap-4">
                    <div className="space-y-2">
                      <span className="text-[10px] bg-white/20 uppercase font-black px-3 py-1 rounded-full text-white/90">
                        Today's Lesson
                      </span>
                      <h3 className="text-2xl font-black text-white leading-tight">Fractions — Math</h3>
                      <p className="text-xs text-white/85 font-medium">Beginner • 10 min • Learn pie division!</p>
                    </div>
                    {/* Math calculator icon */}
                    <div className="w-14 h-14 bg-white/10 rounded-xl flex items-center justify-center text-4xl">
                      🧮
                    </div>
                  </div>

                  <button 
                    id="featuredLessonStartBtn"
                    onClick={() => { audio.playPop(); setActiveLessonId('math_fractions'); }}
                    className="three-d-button mt-6 bg-white text-primary font-black text-sm py-3 px-8 rounded-full shadow-md w-full sm:w-auto self-start text-center"
                  >
                    Start Now
                  </button>
                </section>

                {/* Subjects 2x2 grid */}
                <section className="space-y-3">
                  <div className="flex justify-between items-center text-on-surface">
                    <h3 className="text-lg font-black tracking-tight">Your Subjects</h3>
                    <button 
                      onClick={() => { audio.playPop(); setActiveTab('lessons'); }}
                      className="text-xs text-primary font-black hover:underline"
                    >
                      View All
                    </button>
                  </div>

                  {/* Subject interactive grid */}
                  <div className="grid grid-cols-2 gap-4">
                    {/* Mathematics */}
                    <div 
                      onClick={() => { audio.playPop(); setActiveSubject('Mathematics'); }}
                      className="cursor-pointer bg-white p-4 border-2 border-gray-100 rounded-xl depth-card space-y-4 hover:border-primary/20 hover:scale-102 transition-all border-t-4 border-t-primary"
                    >
                      <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-2xl">
                        📐
                      </div>
                      <div>
                        <h4 className="text-base font-extrabold text-on-surface">Mathematics</h4>
                        <div className="mt-2 w-full bg-gray-150 h-2 rounded-full overflow-hidden">
                          <div 
                            className="bg-primary h-full transition-all duration-300"
                            style={{ width: `${getSubjectProgress('Mathematics')}%` }} 
                          />
                        </div>
                        <p className="text-[10px] font-bold text-gray-400 mt-1">{getSubjectProgress('Mathematics')}% Complete</p>
                      </div>
                    </div>

                    {/* English */}
                    <div 
                      onClick={() => { audio.playPop(); setActiveSubject('English'); }}
                      className="cursor-pointer bg-white p-4 border-2 border-gray-100 rounded-xl depth-card space-y-4 hover:border-secondary-container/20 hover:scale-102 transition-all border-t-4 border-t-secondary-container"
                    >
                      <div className="w-12 h-12 bg-sky-100 rounded-xl flex items-center justify-center text-2xl">
                        📚
                      </div>
                      <div>
                        <h4 className="text-base font-extrabold text-on-surface">English</h4>
                        <div className="mt-2 w-full bg-gray-150 h-2 rounded-full overflow-hidden">
                          <div 
                            className="bg-secondary-container h-full transition-all duration-300"
                            style={{ width: `${getSubjectProgress('English')}%` }} 
                          />
                        </div>
                        <p className="text-[10px] font-bold text-gray-400 mt-1">{getSubjectProgress('English')}% Complete</p>
                      </div>
                    </div>

                    {/* Quran */}
                    <div 
                      onClick={() => { audio.playPop(); setActiveSubject('Quran'); }}
                      className="cursor-pointer bg-white p-4 border-2 border-gray-100 rounded-xl depth-card space-y-4 hover:border-emerald-600/20 hover:scale-102 transition-all border-t-4 border-t-emerald-600"
                    >
                      <div className="w-12 h-12 bg-emerald-55 bg-emerald-100/50 rounded-xl flex items-center justify-center text-2xl">
                        🕌
                      </div>
                      <div>
                        <h4 className="text-base font-extrabold text-on-surface">Quran</h4>
                        <div className="mt-2 w-full bg-gray-150 h-2 rounded-full overflow-hidden">
                          <div 
                            className="bg-emerald-600 h-full transition-all duration-300"
                            style={{ width: `${getSubjectProgress('Quran')}%` }} 
                          />
                        </div>
                        <p className="text-[10px] font-bold text-gray-400 mt-1">{getSubjectProgress('Quran')}% Complete</p>
                      </div>
                    </div>

                    {/* Science */}
                    <div 
                      onClick={() => { audio.playPop(); setActiveSubject('Science'); }}
                      className="cursor-pointer bg-white p-4 border-2 border-gray-100 rounded-xl depth-card space-y-4 hover:border-orange-400/20 hover:scale-102 transition-all border-t-4 border-t-orange-400"
                    >
                      <div className="w-12 h-12 bg-orange-105 bg-orange-100/50 rounded-xl flex items-center justify-center text-2xl">
                        🔬
                      </div>
                      <div>
                        <h4 className="text-base font-extrabold text-on-surface">Science</h4>
                        <div className="mt-2 w-full bg-gray-150 h-2 rounded-full overflow-hidden">
                          <div 
                            className="bg-orange-400 h-full transition-all duration-300"
                            style={{ width: `${getSubjectProgress('Science')}%` }} 
                          />
                        </div>
                        <p className="text-[10px] font-bold text-gray-400 mt-1">{getSubjectProgress('Science')}% Complete</p>
                      </div>
                    </div>
                  </div>
                </section>

                {/* Students Around the World Interactive Map Block */}
                <section className="bg-gray-100 border border-gray-200/40 p-5 rounded-2xl space-y-4 shadow-inner relative">
                  <div className="flex items-center gap-2">
                    <Globe2 className="w-5 h-5 text-primary" />
                    <h3 className="text-lg font-black tracking-tight text-on-surface">Students Around the World</h3>
                  </div>

                  {/* The visual map canvas wrapper with bouncing active pin coordinates matching the country database */}
                  <div className="relative w-full h-44 bg-blue-50 border-2 border-gray-200 rounded-xl overflow-hidden group shadow-inner">
                    <img 
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuA_zVumJmrZuIMjCrYYzY-HIPw96HdH0RwJepfKzdBWA6Da7P0RQ_4sg_r-awuGq_ehL1_1ltPO7pcLF-z2aEuM7MTgcWqK-CSg8ZKX7xLRYueNpjKBzyVIYd_nCY9NKnQ4NlOPMuhu5ISOdEhFIS16UlLXu6eBRc0zsbXSbF-URmlTcsIie_gHkUhbHYX5oCPPXR7ca4kWBwUmVs8b26yp1CjdKgwjdyohfO3f7QX9vxd_Wi3wgKHFEl0wbkKChGHEAL7ddRuIbtk" 
                      alt="Kid illustrative world map" 
                      className="w-full h-full object-cover opacity-75 mix-blend-multiply" 
                    />

                    {/* Draw coordinates overlay pins */}
                    {STUDENT_MAP_PROFILES.map((std) => (
                      <button
                        key={std.id}
                        type="button"
                        onClick={() => { audio.playPop(); setSelectedStudentId(std.id); }}
                        className="absolute w-8 h-8 rounded-full bg-white border-2 border-primary flex items-center justify-center shadow-lg hover:scale-120 transition-all cursor-pointer overflow-visible z-10 duration-200 bounce-slow"
                        style={{ 
                          left: `${std.xPercent}%`, 
                          top: `${std.yPercent}%`,
                        }}
                      >
                        <MapPin className="w-4 h-4 text-primary fill-primary" />
                      </button>
                    ))}
                  </div>

                  {/* List of countries under the map */}
                  <div className="flex flex-wrap gap-2.5">
                    {STUDENT_MAP_PROFILES.map((std) => (
                      <button
                        key={std.id}
                        onClick={() => { audio.playPop(); setSelectedStudentId(std.id); }}
                        className={`flex-1 min-w-[110px] bg-white border hover:border-primary/40 p-2.5 rounded-xl flex items-center justify-between px-3 shadow-sm transition-all ${
                          selectedStudentId === std.id ? 'border-primary ring-2 ring-primary/10' : 'border-gray-200/50'
                        }`}
                      >
                        <span className="text-xs font-black">{std.flag} {std.country}</span>
                        <span className="text-[10px] font-bold bg-primary/10 text-primary px-2.5 py-0.5 rounded-full">
                          {std.id === 'std_usa' ? '2k+' : std.id === 'std_uk' ? '1.5k+' : std.id === 'std_pakistan' ? '5k+' : std.id === 'std_canada' ? '1.2k+' : '800+'}
                        </span>
                      </button>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {/* Render Tab folder views */}
            {activeTab === 'lessons' && (
              <LessonsTab 
                lessons={lessons}
                onSelectLesson={(id) => { audio.playPop(); setActiveLessonId(id); }}
                selectedSubject={activeSubject}
                onSelectSubject={setActiveSubject}
              />
            )}

            {activeTab === 'awards' && (
              <AwardsTab 
                badges={badges}
                studentName={studentName}
                totalFinishedLessons={lessons.filter(l => l.progress === 100).length}
              />
            )}

            {activeTab === 'settings' && (
              <SettingsTab 
                studentName={studentName}
                onChangeName={setStudentName}
                studentAvatar={studentAvatar}
                onChangeAvatar={setStudentAvatar}
                soundEnabled={soundEnabled}
                onToggleSound={setSoundEnabled}
                streakDays={streakDays}
                onResetProgress={handleResetProgress}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* 3. Global overlays and detailed popups */}
      
      {/* Subject Panel detailed view overlay */}
      {activeSubject && (
        <SubjectPanel 
          subject={activeSubject}
          lessons={lessons}
          onClose={() => setActiveSubject(null)}
          onSelectLesson={(lessonId) => {
            setActiveSubject(null);
            setActiveLessonId(lessonId);
          }}
        />
      )}

      {/* Student Global Profile details drawer overlay */}
      {selectedStudentId && displayStudent && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-end sm:items-center justify-center p-4">
          <motion.div 
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-sm p-6 space-y-4 text-center shadow-2xl relative"
          >
            <button
              onClick={() => { audio.playPop(); setSelectedStudentId(null); }}
              className="absolute right-4 top-4 w-9 h-9 border rounded-full flex items-center justify-center bg-gray-50 hover:bg-gray-100"
            >
              <X className="w-4 h-4 text-gray-500" />
            </button>

            {/* Mascot Avatar sticker */}
            <div className="w-20 h-20 bg-primary/10 rounded-full mx-auto flex items-center justify-center text-5xl border-4 border-white shadow-md">
              {displayStudent.avatar}
            </div>

            <div>
              <span className="text-xs font-black uppercase tracking-widest text-primary block">{displayStudent.flag} {displayStudent.country}</span>
              <h3 className="text-xl font-extrabold text-on-surface mt-1">{displayStudent.name}, Age {displayStudent.age}</h3>
              <span className="text-[11px] font-bold text-gray-400">{displayStudent.stats}</span>
            </div>

            <div className="bg-[#f5f2f9] border border-gray-100/50 rounded-xl p-4 text-xs font-semibold text-gray-600 leading-relaxed italic">
              "{displayStudent.message}"
            </div>

            <div className="flex justify-between items-center text-xs font-bold border-t border-gray-100 pt-3">
              <span className="text-gray-400">Favorite Subject:</span>
              <span className="text-primary font-black">{displayStudent.favoriteSubject}</span>
            </div>

            <button 
              onClick={() => {
                audio.playPop();
                setSelectedStudentId(null);
                setActiveSubject(displayStudent.favoriteSubject);
              }}
              className="w-full py-3 bg-primary hover:bg-primary-container text-white font-extrabold text-xs rounded-xl shadow-md"
            >
              Explore {displayStudent.favoriteSubject} with {displayStudent.name}!
            </button>
          </motion.div>
        </div>
      )}

      {/* Master Interactive Lesson Game screen viewer */}
      {activeLessonId && selectedLesson && (
        <InteractiveLessonViewer 
          lesson={selectedLesson}
          onClose={() => setActiveLessonId(null)}
          onUpdateProgress={handleUpdateProgress}
          onUnlockBadge={handleUnlockBadge}
        />
      )}

      {/* 4. Persistent Bottom Tab Nav Menu */}
      <nav id="persistentBottomNavBar" className="fixed bottom-0 left-0 w-full flex justify-around items-center px-4 py-2 bg-white z-45 rounded-t-2xl shadow-[0px_-4px_22px_0px_rgba(0,0,0,0.05)] border-t border-gray-100">
        
        {/* Home option */}
        <button 
          onClick={() => handleTabChange('home')}
          className={`flex flex-col items-center justify-center rounded-2xl py-1 px-4 cursor-pointer transition-all ${
            activeTab === 'home' 
              ? 'bg-primary/10 text-primary scale-102 font-bold' 
              : 'text-gray-400 hover:text-gray-500'
          }`}
        >
          <BookOpen className="w-5 h-5 fill-current" />
          <span className="text-[10px] uppercase font-black tracking-wider mt-0.5">Home</span>
        </button>

        {/* Lessons option */}
        <button 
          onClick={() => handleTabChange('lessons')}
          className={`flex flex-col items-center justify-center rounded-2xl py-1 px-4 cursor-pointer transition-all ${
            activeTab === 'lessons' 
              ? 'bg-primary/10 text-primary scale-102 font-bold' 
              : 'text-gray-400 hover:text-gray-500'
          }`}
        >
          <GraduationCapIcon className="w-5 h-5" />
          <span className="text-[10px] uppercase font-black tracking-wider mt-0.5">Lessons</span>
        </button>

        {/* Awards option */}
        <button 
          onClick={() => handleTabChange('awards')}
          className={`flex flex-col items-center justify-center rounded-2xl py-1 px-4 cursor-pointer transition-all ${
            activeTab === 'awards' 
              ? 'bg-primary/10 text-primary scale-102 font-bold' 
              : 'text-gray-400 hover:text-gray-500'
          }`}
        >
          <Trophy className="w-5 h-5" />
          <span className="text-[10px] uppercase font-black tracking-wider mt-0.5">Awards</span>
        </button>

        {/* Settings option */}
        <button 
          onClick={() => handleTabChange('settings')}
          className={`flex flex-col items-center justify-center rounded-2xl py-1 px-4 cursor-pointer transition-all ${
            activeTab === 'settings' 
              ? 'bg-primary/10 text-primary scale-102 font-bold' 
              : 'text-gray-400 hover:text-gray-500'
          }`}
        >
          <Settings className="w-5 h-5" />
          <span className="text-[10px] uppercase font-black tracking-wider mt-0.5">Settings</span>
        </button>
      </nav>
    </div>
  );
}

// Simple localized helper icon inside the file to optimize imports
function GraduationCapIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.91a2 2 0 0 0 1.66 0z" />
      <path d="M6 12v5c0 2 2 3 6 3s6-1 6-3v-5" />
    </svg>
  );
}
