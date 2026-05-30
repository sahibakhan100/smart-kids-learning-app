/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, BookOpen, Clock, Play, HelpCircle, 
  Sparkles, Star, ChevronRight, Check
} from 'lucide-react';
import { Lesson, SubjectType } from '../types';
import { audio } from './AudioEngine';

interface SubjectPanelProps {
  subject: SubjectType;
  lessons: Lesson[];
  onClose: () => void;
  onSelectLesson: (id: string) => void;
}

export default function SubjectPanel({
  subject,
  lessons,
  onClose,
  onSelectLesson,
}: SubjectPanelProps) {
  const [activeTab, setActiveTab] = useState<'lessons' | 'sandbox'>('lessons');
  const [pressedCard, setPressedCard] = useState<number | null>(null);

  // Filter lessons belonging to this subject
  const subjectLessons = lessons.filter(l => l.subject === subject);
  const finishedCount = subjectLessons.filter(l => l.progress === 100).length;
  const overallProgress = Math.round(
    subjectLessons.reduce((acc, curr) => acc + curr.progress, 0) / subjectLessons.length
  );

  // Subject configurations
  const subConfig: Record<SubjectType, { 
    emoji: string; 
    bgAccent: string; 
    borderAccent: string; 
    textColor: string; 
    desc: string; 
    funFact: string; 
    sandboxLabel: string;
  }> = {
    Mathematics: {
      emoji: '📐',
      bgAccent: 'bg-primary/10',
      borderAccent: 'border-primary',
      textColor: 'text-primary',
      desc: 'Count, add, subtract, and partition whole pieces of sweet objects into fractions!',
      funFact: 'Did you know? Zero (0) was invented in ancient times as a magical space holder!',
      sandboxLabel: 'Sparkle Star Counter',
    },
    English: {
      emoji: '📚',
      bgAccent: 'bg-blue-150',
      borderAccent: 'border-secondary-container',
      textColor: 'text-blue-600',
      desc: 'Form complete word spellings, explore amazing vowels, and read colorful story books!',
      funFact: '"Vowels" are the glue characters! Every single English block word has a vowel!',
      sandboxLabel: 'Vocabulary Flipper',
    },
    Quran: {
      emoji: '🕌',
      bgAccent: 'bg-emerald-100',
      borderAccent: 'border-emerald-600',
      textColor: 'text-emerald-700',
      desc: 'Read Al-Ikhlas, Al-Kawthar, and master correct recitation pronunciation steps!',
      funFact: 'Learning the Quran is highly rewarded! Each letter read yields 10 gorgeous rewards!',
      sandboxLabel: 'Letter pronunciations',
    },
    Science: {
      emoji: '🔬',
      bgAccent: 'bg-orange-100',
      borderAccent: 'border-orange-400',
      textColor: 'text-orange-600',
      desc: 'Exquisite laboratory botany, celestial star navigation, gravity, and planet rotations!',
      funFact: 'Wonders! Plants are solar chefs! They cook starch cookies using sunlight!',
      sandboxLabel: 'Starry Greenhouse Tracker',
    },
  };

  const activeConfig = subConfig[subject];

  // Sandbox interaction states
  // Math Sandbox State
  const [countState, setCountState] = useState<number>(3);
  // English Sandbox state
  const [activeWordIdx, setActiveWordIdx] = useState<number>(0);
  const words = [
    { word: 'Apple 🍎', desc: 'A crunchy red sweet tree fruit.' },
    { word: 'Elephant 🐘', desc: 'The largest land animal with huge floppy ears!' },
    { word: 'Rainbow 🌈', desc: 'Beautiful colors painted in the sky after raindrops!' }
  ];
  // Quran Sandbox letters
  const letters = [
    { char: 'ا', name: 'Alif', sound: 'ah' },
    { char: 'ب', name: 'Baa', sound: 'ba' },
    { char: 'ت', name: 'Taa', sound: 'ta' },
    { char: 'ث', name: 'Thaa', sound: 'tha' }
  ];
  const [playedLetter, setPlayedLetter] = useState<string | null>(null);

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl flex flex-col max-h-[85vh]"
      >
        {/* Modal Header */}
        <header className={`${activeConfig.textColor} p-6 border-b border-gray-100 flex justify-between items-center relative`}>
          <div className="flex gap-4 items-center">
            <span className="text-4xl">{activeConfig.emoji}</span>
            <div>
              <h2 className="text-xl font-extrabold text-on-surface">{subject} Lab</h2>
              <p className="text-xs text-gray-400 font-bold">Progress: {overallProgress}% Complete ({finishedCount}/{subjectLessons.length} finished)</p>
            </div>
          </div>
          <button
            onClick={() => { audio.playPop(); onClose(); }}
            className="w-10 h-10 bg-gray-50 border hover:bg-gray-100 rounded-full flex items-center justify-center"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </header>

        {/* Content Navigation tab */}
        <div className="flex border-b border-gray-50 bg-gray-50/50">
          <button
            onClick={() => { audio.playPop(); setActiveTab('lessons'); }}
            className={`flex-1 py-3 text-xs font-black uppercase text-center focus:outline-none transition-all ${
              activeTab === 'lessons' ? 'bg-white text-primary border-b-2 border-primary shadow-sm' : 'text-gray-500 hover:bg-gray-50'
            }`}
          >
            📚 Lessons Folder
          </button>
          <button
            onClick={() => { audio.playPop(); setActiveTab('sandbox'); }}
            className={`flex-1 py-3 text-xs font-black uppercase text-center focus:outline-none transition-all ${
              activeTab === 'sandbox' ? 'bg-white text-primary border-b-2 border-primary shadow-sm' : 'text-gray-500 hover:bg-gray-50'
            }`}
          >
            🧩 Play Sandbox: {activeConfig.sandboxLabel}
          </button>
        </div>

        {/* Scrollable contents */}
        <main className="flex-1 p-6 overflow-y-auto space-y-6">
          {activeTab === 'lessons' ? (
            /* Lessons Tab list */
            <div className="space-y-4">
              <div className="space-y-2">
                <blockquote className="text-xs text-gray-500 leading-relaxed font-semibold">
                  "{activeConfig.desc}"
                </blockquote>
                <div className="bg-amber-50 rounded-xl p-3 border border-amber-200/50 flex gap-2 items-start text-xs text-amber-800">
                  <Sparkles className="w-4 h-4 mt-0.5 text-amber-500" />
                  <p><strong>Fun facts:</strong> {activeConfig.funFact}</p>
                </div>
              </div>

              <div className="space-y-3">
                <span className="text-[10px] font-black uppercase text-gray-400 block tracking-widest">Select interactive lessons</span>
                
                {subjectLessons.map((lesson) => {
                  const isDone = lesson.progress === 100;
                  return (
                    <div 
                      key={lesson.id}
                      onClick={() => { audio.playPop(); onSelectLesson(lesson.id); }}
                      className="group cursor-pointer p-3 bg-white hover:bg-gray-50 border-2 hover:border-primary/20 rounded-xl flex items-center justify-between transition-all"
                    >
                      <div className="space-y-1">
                        <h4 className="text-sm font-extrabold text-on-surface flex items-center gap-1.5">
                          {lesson.title}
                          {isDone && <Check className="w-4.5 h-4.5 text-white bg-emerald-500 rounded-full p-0.5" />}
                        </h4>
                        <div className="flex items-center gap-3 text-[10px] font-bold text-gray-400">
                          <span className="bg-gray-100 py-0.5 px-2 rounded-full">{lesson.level}</span>
                          <span>• {lesson.duration}</span>
                          <span>• {lesson.progress}% done</span>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-primary transition-colors" />
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            /* Sandbox Interactive mini widgets */
            <div className="bg-slate-50 border rounded-2xl p-4 text-center space-y-4">
              {subject === 'Mathematics' && (
                <div className="space-y-3">
                  <p className="text-xs font-bold text-gray-500">Tap to count sparkly stars!</p>
                  <div className="flex justify-center gap-2 text-3xl py-4 h-16">
                    {Array.from({ length: countState }).map((_, i) => (
                      <span key={i} className="animate-bounce">🌟</span>
                    ))}
                  </div>
                  <div className="flex justify-center gap-2">
                    <button
                      onClick={() => { if (countState > 1) { audio.playPop(); setCountState(c => c - 1); } }}
                      className="px-3 py-1 bg-white border border-gray-300 rounded text-sm font-bold active:scale-90"
                    >
                      - Less
                    </button>
                    <span className="px-4 py-1.5 font-bold text-gray-700 bg-white border rounded text-sm">
                      {countState} Stars
                    </span>
                    <button
                      onClick={() => { if (countState < 6) { audio.playPop(); setCountState(c => c + 1); } }}
                      className="px-3 py-1 bg-white border border-gray-300 rounded text-sm font-bold active:scale-90"
                    >
                      + More
                    </button>
                  </div>
                </div>
              )}

              {subject === 'English' && (
                <div className="space-y-3">
                  <p className="text-xs font-bold text-gray-500">Tap to flip vocabulary words!</p>
                  <div className="bg-white border rounded-xl p-6 shadow-sm min-h-24 flex flex-col justify-center items-center">
                    <h4 className="text-xl font-extrabold text-blue-600">{words[activeWordIdx].word}</h4>
                    <p className="text-xs text-gray-500 font-semibold mt-1">{words[activeWordIdx].desc}</p>
                  </div>
                  <button
                    onClick={() => {
                      audio.playPop();
                      setActiveWordIdx(i => (i + 1) % words.length);
                    }}
                    className="text-xs bg-blue-600 text-white font-bold py-2 px-6 rounded-full"
                  >
                    Next Flipper word
                  </button>
                </div>
              )}

              {subject === 'Quran' && (
                <div className="space-y-4">
                  <p className="text-xs font-bold text-gray-500">Tap to hear arabic alphabet sounds!</p>
                  <div className="grid grid-cols-4 gap-2">
                    {letters.map((letObj, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          audio.playSucc();
                          setPlayedLetter(letObj.name);
                        }}
                        className={`py-4 bg-white border-2 hover:border-emerald-300 rounded-xl transition-all ${
                          playedLetter === letObj.name ? 'border-emerald-600 ring-2 ring-emerald-100 bg-emerald-50' : 'border-gray-200'
                        }`}
                      >
                        <h4 className="text-3xl font-bold text-emerald-800" dir="rtl">{letObj.char}</h4>
                        <p className="text-[10px] font-bold text-gray-400 uppercase mt-1">{letObj.name}</p>
                      </button>
                    ))}
                  </div>

                  {playedLetter && (
                    <p className="text-[10px] text-emerald-800 font-extrabold uppercase tracking-wide bg-emerald-100 py-1 px-4 rounded-full inline-block">
                      Acoustic Sound: "{letters.find(l => l.name === playedLetter)?.sound}"
                    </p>
                  )}
                </div>
              )}

              {subject === 'Science' && (
                <div className="space-y-3">
                  <p className="text-xs font-bold text-gray-500">Water the digital bonsai plant!</p>
                  <div className="text-6xl animate-pulse">🌸</div>
                  <div className="w-1/2 bg-gray-200 h-2 mx-auto rounded-full overflow-hidden">
                    <div className="h-full bg-orange-400 rounded-full w-3/4" />
                  </div>
                  <p className="text-xs font-bold text-gray-500">Greenhouse Humidity Level: 75% Complete</p>
                </div>
              )}
            </div>
          )}
        </main>
      </motion.div>
    </div>
  );
}
