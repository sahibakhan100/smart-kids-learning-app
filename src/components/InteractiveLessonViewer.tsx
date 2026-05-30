/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, Check, RefreshCw, Star, Sparkles, Award, 
  Volume2, VolumeX, Flame, Heart, Lightbulb, Play, RotateCcw
} from 'lucide-react';
import { Lesson, AchievementBadge } from '../types';
import { audio } from './AudioEngine';

interface InteractiveLessonViewerProps {
  lesson: Lesson;
  onClose: () => void;
  onUpdateProgress: (lessonId: string, progress: number) => void;
  onUnlockBadge: (badgeId: string) => void;
}

export default function InteractiveLessonViewer({
  lesson,
  onClose,
  onUpdateProgress,
  onUnlockBadge,
}: InteractiveLessonViewerProps) {
  // Common states
  const [step, setStep] = useState<number>(1);
  const [score, setScore] = useState<number>(0);
  const [complete, setComplete] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error' | null; message: string }>({
    type: null,
    message: '',
  });

  // Fraction state
  const [denominator, setDenominator] = useState<number>(4);
  const [selectedSlices, setSelectedSlices] = useState<boolean[]>([false, false, false, false]);
  const [fractionTarget, setFractionTarget] = useState<{ num: number; den: number }>({ num: 3, den: 4 });

  // Quiz state
  const [quizQuestion, setQuizQuestion] = useState<{ num1: number; num2: number; type: '+' | '-'; ans: number; options: number[] }>({
    num1: 4,
    num2: 3,
    type: '+',
    ans: 7,
    options: [5, 7, 8, 9],
  });

  // Spelling state
  const [spellingTarget, setSpellingTarget] = useState<{ word: string; blanks: string; gapIndex: number; char: string; emoji: string }>({
    word: 'FROG',
    blanks: 'FR_G',
    gapIndex: 2,
    char: 'O',
    emoji: '🐸',
  });

  // Quran state
  const [activeVerse, setActiveVerse] = useState<number | null>(null);
  const [micState, setMicState] = useState<'idle' | 'recording' | 'feedback'>('idle');

  // Plant lab state
  const [waterLevel, setWaterLevel] = useState<number>(20);
  const [sunLevel, setSunLevel] = useState<number>(10);
  const [fertiLevel, setFertiLevel] = useState<number>(0);
  const [plantStage, setPlantStage] = useState<'seed' | 'sprout' | 'bud' | 'flower'>('seed');

  // Planet tour state
  const [currentPlanetIndex, setCurrentPlanetIndex] = useState<number>(2); // Start at Earth
  const [rocketFlying, setRocketFlying] = useState<boolean>(false);

  // Sound toggle helper
  const [isMuted, setIsMuted] = useState<boolean>(audio.getMute());

  const toggleLocalMute = () => {
    const nextVal = !isMuted;
    setIsMuted(nextVal);
    audio.setMute(nextVal);
    audio.playPop();
  };

  // 1. Initialize Fraction lesson
  const generateNewFractionTask = () => {
    const denoms = [2, 3, 4, 6, 8];
    const newDen = denoms[Math.floor(Math.random() * denoms.length)];
    const newNum = Math.floor(Math.random() * (newDen - 1)) + 1; // 1 to den-1
    setDenominator(newDen);
    setFractionTarget({ num: newNum, den: newDen });
    setSelectedSlices(Array(newDen).fill(false));
    setFeedback({ type: null, message: '' });
  };

  // Track denominator updates
  useEffect(() => {
    setSelectedSlices(Array(denominator).fill(false));
  }, [denominator]);

  const toggleSlice = (idx: number) => {
    audio.playPop();
    setSelectedSlices(prev => {
      const copy = [...prev];
      copy[idx] = !copy[idx];
      return copy;
    });
  };

  const countSelected = selectedSlices.filter(Boolean).length;

  const verifyFraction = () => {
    if (countSelected === fractionTarget.num && denominator === fractionTarget.den) {
      audio.playSucc();
      setFeedback({ type: 'success', message: 'Hooray! 🍕 Perfect Pizza! The kitten is purring happily!' });
      setScore(s => s + 1);
      onUpdateProgress(lesson.id, Math.min(100, Math.round((step / 3) * 100)));
      if (step >= 3) {
        setTimeout(() => {
          setComplete(true);
          onUnlockBadge('badge_math');
          audio.playLevelUp();
        }, 1200);
      } else {
        setTimeout(() => {
          setStep(s => s + 1);
          generateNewFractionTask();
        }, 1200);
      }
    } else {
      audio.playErr();
      setFeedback({ 
        type: 'error', 
        message: `Oops! That's ${countSelected}/${denominator}. We need exactly ${fractionTarget.num}/${fractionTarget.den}!` 
      });
    }
  };


  // 2. Initialize arithmetic pop quiz
  const generateNewArithmeticTask = () => {
    const isSum = Math.random() > 0.4;
    let n1 = Math.floor(Math.random() * 8) + 2; 
    let n2 = Math.floor(Math.random() * 8) + 1;
    if (!isSum && n1 < n2) {
      const temp = n1;
      n1 = n2;
      n2 = temp;
    }
    const ans = isSum ? n1 + n2 : n1 - n2;
    
    // generate multiple choices
    const opts = new Set<number>();
    opts.add(ans);
    while (opts.size < 4) {
      const rand = Math.floor(Math.random() * 12) + 1;
      opts.add(rand);
    }
    
    setQuizQuestion({
      num1: n1,
      num2: n2,
      type: isSum ? '+' : '-',
      ans,
      options: Array.from(opts).sort(() => Math.random() - 0.5),
    });
    setFeedback({ type: null, message: '' });
  };

  const clickQuizBalloon = (chosen: number) => {
    if (chosen === quizQuestion.ans) {
      audio.playSucc();
      setFeedback({ type: 'success', message: 'POP! 🎈 Splendid! That is the right number!' });
      setScore(s => s + 1);
      onUpdateProgress(lesson.id, Math.min(100, Math.round((step / 3) * 100)));
      if (step >= 3) {
        setTimeout(() => {
          setComplete(true);
          onUnlockBadge('badge_math'); // using same arithmetic badge fallback
          audio.playLevelUp();
        }, 1200);
      } else {
        setTimeout(() => {
          setStep(s => s + 1);
          generateNewArithmeticTask();
        }, 1200);
      }
    } else {
      audio.playErr();
      setFeedback({ type: 'error', message: 'Pop! Incorrect. Try another colorful balloon!' });
    }
  };


  // 3. Initialize Spelling task
  const spellingPool = [
    { word: 'FROG', blanks: 'FR_G', gapIndex: 2, char: 'O', emoji: '🐸' },
    { word: 'LION', blanks: 'L_ON', gapIndex: 1, char: 'I', emoji: '🦁' },
    { word: 'DUCK', blanks: 'D_CK', gapIndex: 1, char: 'U', emoji: '🦆' },
    { word: 'CAT', blanks: 'C_T', gapIndex: 1, char: 'A', emoji: '🐱' },
    { word: 'FISH', blanks: 'F_SH', gapIndex: 1, char: 'I', emoji: '🐟' },
  ];

  const generateNewSpellingTask = () => {
    const item = spellingPool[Math.floor(Math.random() * spellingPool.length)];
    setSpellingTarget(item);
    setFeedback({ type: null, message: '' });
  };

  const testSpellingKey = (key: string) => {
    if (key === spellingTarget.char) {
      audio.playSucc();
      setFeedback({ type: 'success', message: `YES! Sparkles! It is "${spellingTarget.word}"! 🌟` });
      setScore(s => s + 1);
      onUpdateProgress(lesson.id, Math.min(100, Math.round((step / 3) * 100)));
      if (step >= 3) {
        setTimeout(() => {
          setComplete(true);
          onUnlockBadge('badge_spell');
          audio.playLevelUp();
        }, 1200);
      } else {
        setTimeout(() => {
          setStep(s => s + 1);
          generateNewSpellingTask();
        }, 1200);
      }
    } else {
      audio.playErr();
      setFeedback({ type: 'error', message: `Oops! "${key}" makes "${spellingTarget.word.replace(spellingTarget.char, key)}", which is not a real word!` });
    }
  };


  // 4. Quran reciter mock interaction
  const surahAlIkhlas = [
    { ar: 'قُلْ هُوَ اللَّهُ أَحَدٌ', en: 'Say: He is Allah, the One.', ph: 'Qul Huwa-llahu Ahad' },
    { ar: 'اللَّهُ الصَّمَدُ', en: 'Allah, the Eternal Refuge.', ph: 'Allahu-s Samad' },
    { ar: 'لَمْ يَلِدْ وَلَمْ يُولَدْ', en: 'He neither begets nor is born.', ph: 'Lam Yalid Wa Lam Yulad' },
    { ar: 'وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ', en: 'And there is none comparable to Him.', ph: 'Wa Lam Yakun Lahu Kufuwan Ahad' },
  ];

  const handleMicClick = () => {
    if (micState === 'idle') {
      audio.playPop();
      setMicState('recording');
      setTimeout(() => {
        setMicState('feedback');
        audio.playSucc();
        onUnlockBadge('badge_quran');
        onUpdateProgress(lesson.id, 100);
      }, 3000);
    }
  };


  // 5. Plant Green Lab simulator
  const handlePlantAction = (action: 'water' | 'sun' | 'ferti') => {
    audio.playPop();
    if (action === 'water') setWaterLevel(w => Math.min(100, w + 20));
    if (action === 'sun') setSunLevel(s => Math.min(100, s + 15));
    if (action === 'ferti') setFertiLevel(f => Math.min(100, f + 25));
  };

  useEffect(() => {
    // Stage updates according to stats
    const totalResource = waterLevel + sunLevel + fertiLevel;
    let nextStage: 'seed' | 'sprout' | 'bud' | 'flower' = 'seed';
    if (totalResource >= 240) {
      nextStage = 'flower';
    } else if (totalResource >= 160) {
      nextStage = 'bud';
    } else if (totalResource >= 80) {
      nextStage = 'sprout';
    } else {
      nextStage = 'seed';
    }

    if (nextStage !== plantStage) {
      setPlantStage(nextStage);
      audio.playSucc();
      if (nextStage === 'flower') {
        onUnlockBadge('badge_science');
        onUpdateProgress(lesson.id, 100);
      } else {
        onUpdateProgress(lesson.id, Math.round((totalResource / 240) * 80));
      }
    }
  }, [waterLevel, sunLevel, fertiLevel]);

  const resetPlantLab = () => {
    audio.playPop();
    setWaterLevel(20);
    setSunLevel(10);
    setFertiLevel(0);
    setPlantStage('seed');
  };


  // 6. Planets tour guide
  const planets = [
    { name: 'MERCURY', color: 'bg-stone-400 border-stone-300', emoji: '🪐', size: 'w-10 h-10', fact: 'Mercury is the closest planet to our Sun! Days here are insanely boiling, but nights are freezing like an ice cubicle!' },
    { name: 'VENUS', color: 'bg-orange-300 border-orange-200', emoji: '🌕', size: 'w-14 h-14', fact: 'Venus is the hottest planet in our solar neighborhood and rotates backwards! Acid cloud blankets trap all heat.' },
    { name: 'EARTH', color: 'bg-emerald-400 border-blue-400', emoji: '🌍', size: 'w-16 h-16', fact: 'Our beautiful ocean world! It is the only known planet in the universe with bubbly life, forests, and delicious strawberries!' },
    { name: 'MARS', color: 'bg-red-500 border-red-400', emoji: '🔴', size: 'w-12 h-12', fact: 'The rusty red explorer spot! Olympus Mons rests here, which is a volcano three times taller than Mount Everest!' },
    { name: 'JUPITER', color: 'bg-amber-600 border-amber-300', emoji: '🪐', size: 'w-24 h-24', fact: 'The king of planetary grids! Jupiter is so huge that 1,300 Earths could fit inside it. It has an active storm red spot!' },
    { name: 'SATURN', color: 'bg-yellow-200 border-yellow-300', emoji: '🪐', size: 'w-20 h-20', fact: 'The crown jewel! Saturn has gorgeous rings made of shiny ice chunks, cosmic dust, and space pebbles.' },
  ];

  const handleLaunchRocket = () => {
    if (rocketFlying) return;
    audio.playLevelUp();
    setRocketFlying(true);
    setTimeout(() => {
      setRocketFlying(false);
      onUnlockBadge('badge_wanderer');
      onUpdateProgress(lesson.id, 100);
    }, 2500);
  };


  // Clean up initializations
  useEffect(() => {
    if (lesson.type === 'fraction_pie') {
      generateNewFractionTask();
    } else if (lesson.type === 'math_quiz') {
      generateNewArithmeticTask();
    } else if (lesson.type === 'spelling_match') {
      generateNewSpellingTask();
    }
  }, [lesson.id]);

  return (
    <div className="fixed inset-0 z-50 bg-background flex flex-col max-w-full overflow-y-auto">
      {/* Top Bar Navigation */}
      <header className="bg-primary px-gutter py-4 text-on-primary flex items-center justify-between shadow-md">
        <div className="flex items-center gap-4">
          <button 
            type="button"
            id="backToLessonsBtn"
            onClick={() => { audio.playPop(); onClose(); }}
            className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/10 hover:bg-white/25 active:scale-90 transition-transform"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div>
            <span className="text-xs uppercase bg-white/20 px-2 py-0.5 rounded-full font-bold">
              {lesson.subject} • {lesson.level}
            </span>
            <h1 className="text-lg font-bold tracking-tight">{lesson.title}</h1>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            id="muteSoundToggleBtn"
            onClick={toggleLocalMute}
            className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/10 hover:bg-white/20"
          >
            {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Progress Line */}
      <div className="w-full bg-gray-200 h-2">
        <motion.div 
          className="bg-secondary-container h-full"
          initial={{ width: 0 }}
          animate={{ 
            width: complete ? '100%' : `${Math.round(((step - 1) / 3) * 100)}%` 
          }}
          transition={{ duration: 0.3 }}
        />
      </div>

      {/* Body Area */}
      <main className="flex-1 max-w-2xl mx-auto w-full px-6 py-6 pb-24 flex flex-col justify-center">
        {complete ? (
          /* Lesson Complete screen */
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center bg-surface-container-lowest border-4 border-primary p-8 rounded-xl depth-card space-y-6"
          >
            <div className="w-24 h-24 bg-primary-container/20 rounded-full flex items-center justify-center mx-auto relative">
              <Award className="w-16 h-16 text-primary animate-bounce" />
              <motion.div 
                className="absolute inset-0 border-4 border-dashed border-primary rounded-full animate-spin" 
                style={{ animationDuration: '6s' }}
              />
            </div>

            <div className="space-y-2">
              <h2 className="text-3xl font-extrabold text-on-surface">You Did It! 🏆</h2>
              <p className="text-on-surface-variant font-medium">
                Splendid Job, Champion! You completed <span className="font-bold text-primary">"{lesson.title}"</span>.
              </p>
            </div>

            {/* Reward Summary */}
            <div className="bg-primary/5 p-4 rounded-xl flex items-center justify-around">
              <div className="text-center">
                <span className="text-2xl font-bold text-amber-500">🌟 +30</span>
                <p className="text-xs font-semibold text-gray-500">Learning Stars</p>
              </div>
              <div className="h-8 w-px bg-gray-300" />
              <div className="text-center">
                <span className="text-2xl font-bold text-orange-500">💯 100%</span>
                <p className="text-xs font-semibold text-gray-500">Perfect Score</p>
              </div>
              <div className="h-8 w-px bg-gray-300" />
              <div className="text-center">
                <span className="text-xl">🎓 Mastered</span>
                <p className="text-xs font-semibold text-gray-500">Subject Level</p>
              </div>
            </div>

            <p className="text-xs font-semibold text-gray-400">
              Badge Status: <span className="text-emerald-600 font-bold">UNLOCKED IN COLLECTION</span>
            </p>

            <button
              id="congratsHomeReturnBtn"
              onClick={() => { audio.playPop(); onClose(); }}
              className="three-d-button bg-primary text-white font-bold py-4 px-10 rounded-full w-full shadow-lg hover:bg-primary-container hover:scale-102 transition-transform"
            >
              Continue Learning
            </button>
          </motion.div>
        ) : (
          /* Render Active Lesson Type Screens */
          <div>
            {lesson.type === 'fraction_pie' && (
              <div className="space-y-6 text-center">
                <div className="bg-primary/5 p-4 rounded-xl flex justify-between items-center text-left">
                  <div className="flex items-center gap-2">
                    <Heart className="w-5 h-5 text-red-500 fill-red-500 animate-pulse" />
                    <div>
                      <p className="text-xs text-gray-400 font-bold">Kitten\'s Order: Step {step}/3</p>
                      <h3 className="text-lg font-bold text-on-surface">
                        Color <span className="text-primary underline font-extrabold">{fractionTarget.num} of the {fractionTarget.den}</span> slices!
                      </h3>
                    </div>
                  </div>
                  <div className="text-4xl">🐱</div>
                </div>

                {/* The visual fraction canvas representation (Pizza Pie) */}
                <div className="flex justify-center my-4">
                  <div className="relative w-64 h-64 border-4 border-amber-800 rounded-full bg-amber-50 overflow-hidden shadow-lg">
                    {/* Render slices using SVG */}
                    <svg className="w-full h-full rotate-270" viewBox="0 0 100 100">
                      {Array.from({ length: denominator }).map((_, i) => {
                        const angle = 360 / denominator;
                        const startAngle = i * angle;
                        const endAngle = (i + 1) * angle;
                        
                        // Path calculations for circle sectors
                        const x1 = 50 + 50 * Math.cos((Math.PI * startAngle) / 180);
                        const y1 = 50 + 50 * Math.sin((Math.PI * startAngle) / 180);
                        const x2 = 50 + 50 * Math.cos((Math.PI * endAngle) / 180);
                        const y2 = 50 + 50 * Math.sin((Math.PI * endAngle) / 180);
                        
                        const largeArc = angle > 180 ? 1 : 0;
                        const d = `M 50 50 L ${x1} ${y1} A 50 50 0 ${largeArc} 1 ${x2} ${y2} Z`;
                        
                        return (
                          <path
                            key={i}
                            d={d}
                            onClick={() => toggleSlice(i)}
                            className={`cursor-pointer transition-colors duration-200 stroke-amber-800/20 stroke-2 ${
                              selectedSlices[i] 
                                ? 'fill-red-400 hover:fill-red-500' // Tomato colored pizza
                                : 'fill-amber-100 hover:fill-amber-200'
                            }`}
                          />
                        );
                      })}
                      {/* Center olive/pepperoni representation */}
                      <circle cx="50" cy="50" r="4" className="fill-amber-950" />
                    </svg>
                  </div>
                </div>

                {/* Score Tracker & Controls */}
                <div className="space-y-4">
                  <p className="text-gray-500 font-semibold text-sm">
                    Selected slices: <span className="text-primary font-extrabold text-lg">{countSelected}</span> / {denominator}
                  </p>

                  <div className="flex gap-4 max-w-xs mx-auto">
                    <button
                      onClick={generateNewFractionTask}
                      className="flex-1 py-3 px-4 border-2 border-gray-300 rounded-xl font-bold text-gray-600 hover:bg-gray-50 active:scale-95 flex items-center justify-center gap-2"
                    >
                      <RotateCcw className="w-4 h-4" /> Reset
                    </button>
                    <button
                      onClick={verifyFraction}
                      className="flex-1 three-d-button bg-primary text-white font-bold py-3 px-6 rounded-xl shadow-md hover:bg-primary-container"
                    >
                      Bake! 🍕
                    </button>
                  </div>
                </div>

                {/* Interactive Feedback Panel */}
                <AnimatePresence mode="wait">
                  {feedback.type && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className={`p-4 rounded-xl text-center font-bold ${
                        feedback.type === 'success' 
                          ? 'bg-emerald-100 text-emerald-800 border-2 border-emerald-300' 
                          : 'bg-rose-100 text-rose-800 border-2 border-rose-300'
                      }`}
                    >
                      {feedback.message}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {lesson.type === 'math_quiz' && (
              <div className="space-y-8 text-center">
                <div className="bg-primary/5 p-4 rounded-xl">
                  <p className="text-xs text-gray-400 font-bold">Pop Quiz: Step {step}/3</p>
                  <h2 className="text-3xl font-extrabold text-on-surface select-none">
                    What is {quizQuestion.num1} {quizQuestion.type} {quizQuestion.num2} = ? 🤔
                  </h2>
                </div>

                {/* Floating balloons grid */}
                <div className="grid grid-cols-2 gap-6 max-w-sm mx-auto my-6">
                  {quizQuestion.options.map((option, idx) => {
                    const balloonColors = [
                      'bg-red-400 border-red-500', 
                      'bg-blue-400 border-blue-500', 
                      'bg-emerald-400 border-emerald-505', 
                      'bg-amber-400 border-amber-500'
                    ];
                    return (
                      <motion.button
                        key={idx}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => clickQuizBalloon(option)}
                        className={`py-8 text-3xl font-extrabold text-white rounded-full ${balloonColors[idx % balloonColors.length]} depth-card shadow-md flex flex-col items-center justify-center relative cursor-pointer group`}
                      >
                        {option}
                        {/* Cutie balloon string */}
                        <div className="absolute -bottom-4 w-1 h-4 bg-gray-400 rounded-full" />
                        <span className="absolute -bottom-6 text-xs text-gray-400 font-light opacity-0 group-hover:opacity-100 transition-opacity">Pop!</span>
                      </motion.button>
                    );
                  })}
                </div>

                {/* Feedback Panel */}
                <AnimatePresence mode="wait">
                  {feedback.type && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className={`p-4 rounded-xl text-center font-bold max-w-md mx-auto ${
                        feedback.type === 'success' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {feedback.message}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {lesson.type === 'spelling_match' && (
              <div className="space-y-8 text-center">
                <div className="bg-primary/5 p-4 rounded-xl space-y-4">
                  <p className="text-xs text-gray-400 font-bold">Vowel Spelling: Step {step}/3</p>
                  <p className="text-lg font-bold text-on-surface">Find the missing vowel for the name of this animal!</p>
                  
                  {/* Super big cute emoji picture */}
                  <div className="text-8xl py-4 select-none animate-pulse">
                    {spellingTarget.emoji}
                  </div>
                </div>

                {/* Blanks view */}
                <div className="flex justify-center gap-4 py-4">
                  {spellingTarget.word.split('').map((char, index) => {
                    const isGap = index === spellingTarget.gapIndex;
                    return (
                      <div 
                        key={index} 
                        className={`w-16 h-16 border-4 flex items-center justify-center text-3xl font-extrabold rounded-2xl ${
                          isGap 
                            ? 'border-dashed border-primary bg-primary/5 text-transparent' 
                            : 'border-gray-300 bg-white text-on-surface'
                        }`}
                      >
                        {char}
                      </div>
                    );
                  })}
                </div>

                {/* Letter interactive selection cards */}
                <div className="space-y-4">
                  <div className="grid grid-cols-5 gap-3 max-w-sm mx-auto">
                    {['A', 'E', 'I', 'O', 'U'].map((vowel) => (
                      <button
                        key={vowel}
                        onClick={() => testSpellingKey(vowel)}
                        className="three-d-button py-4 text-2xl font-extrabold bg-white border-2 border-primary text-primary hover:bg-primary-container hover:text-white rounded-xl shadow-sm transition-all"
                      >
                        {vowel}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Interactive Feedback Panel */}
                <AnimatePresence mode="wait">
                  {feedback.type && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`p-4 rounded-xl text-center font-bold max-w-md mx-auto ${
                        feedback.type === 'success' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {feedback.message}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {lesson.type === 'quran_reciter' && (
              <div className="space-y-6">
                <div className="bg-primary/5 p-4 rounded-xl text-center space-y-2">
                  <span className="text-xs bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full font-bold">Surah Al-Ikhlas</span>
                  <p className="text-sm font-semibold text-gray-500">Tap on any verse to highlight, then press mic to practice recitation!</p>
                </div>

                {/* Interactive Verses Sheet */}
                <div className="space-y-3">
                  {surahAlIkhlas.map((verse, idx) => (
                    <motion.div
                      key={idx}
                      whileHover={{ scale: 1.01 }}
                      onClick={() => { audio.playPop(); setActiveVerse(idx); }}
                      className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                        activeVerse === idx 
                          ? 'border-emerald-500 bg-emerald-50' 
                          : 'border-gray-200 bg-white hover:border-emerald-200'
                      }`}
                    >
                      <div className="flex justify-between items-center gap-4">
                        <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center justify-center">
                          {idx + 1}
                        </span>
                        {/* Arabic text - clean and large */}
                        <p className="text-2xl font-semibold text-right text-emerald-900 leading-normal" dir="rtl">
                          {verse.ar}
                        </p>
                      </div>
                      <div className="mt-2 pl-10 text-xs space-y-1">
                        <p className="text-gray-400 italic">"{verse.ph}"</p>
                        <p className="text-gray-500 font-medium">{verse.en}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Microphone recite bar */}
                <div className="border-t-2 border-gray-100 pt-6 text-center">
                  {micState === 'idle' && (
                    <button
                      onClick={handleMicClick}
                      className="three-d-button bg-emerald-600 hover:bg-emerald-700 text-white rounded-full p-6 inline-flex items-center justify-center relative shadow-lg group hover:scale-105 transition-all"
                    >
                      <span className="text-2xl">🎙️</span>
                      <span className="absolute -top-12 bg-gray-900 text-white text-xs px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity">Practice recite</span>
                    </button>
                  )}

                  {micState === 'recording' && (
                    <div className="space-y-4">
                      <div className="flex justify-center items-center gap-1.5 h-12">
                        {/* Cute dynamic sound bar waves */}
                        {[...Array(6)].map((_, i) => (
                          <motion.div
                            key={i}
                            animate={{ scaleY: [1, 2.5, 0.8, 1] }}
                            transition={{ repeat: Infinity, duration: 0.6, delay: i * 0.1 }}
                            className="w-1.5 h-6 bg-red-500 rounded-full origin-center"
                          />
                        ))}
                      </div>
                      <p className="text-red-500 font-extrabold text-sm animate-pulse">Listening... Recite Al-Ikhlas Surah now!</p>
                    </div>
                  )}

                  {micState === 'feedback' && (
                    <motion.div 
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="bg-emerald-100 border-2 border-emerald-300 p-4 rounded-xl inline-block max-w-sm"
                    >
                      <h4 className="font-extrabold text-emerald-800 text-lg flex items-center justify-center gap-2">
                        <Sparkles className="text-amber-500 fill-amber-500" /> MashaAllah! Excellent!
                      </h4>
                      <p className="text-emerald-700 text-xs font-semibold mt-1">
                        Your recitation has high clarity and matches perfectly! Badge 'Quran Al-Fatihah Jewel' unlocked!
                      </p>
                      <button
                        onClick={() => { audio.playPop(); setComplete(true); }}
                        className="mt-3 text-xs bg-emerald-600 text-white font-bold py-1.5 px-4 rounded-full"
                      >
                        Finish Lesson
                      </button>
                    </motion.div>
                  )}
                </div>
              </div>
            )}

            {lesson.type === 'plant_lab' && (
              <div className="space-y-8">
                <div className="bg-primary/5 p-4 rounded-xl flex justify-between items-center text-sm font-semibold">
                  <span>Greenhouse Laboratory</span>
                  <button 
                    onClick={resetPlantLab}
                    className="text-xs bg-gray-200 hover:bg-gray-300 text-gray-600 font-bold px-2.5 py-1 rounded-md flex items-center gap-1.5"
                  >
                    <RefreshCw className="w-3 h-3" /> Reset seed
                  </button>
                </div>

                {/* Gardening canvas representation */}
                <div className="flex flex-col items-center justify-center bg-emerald-50 border-2 border-emerald-100 p-6 rounded-2xl relative overflow-hidden h-64 shadow-inner">
                  {/* Glowing background rays */}
                  <div className="absolute inset-0 bg-radial-gradient from-white/30 to-transparent pointer-events-none" />
                  
                  {/* Dynamical flora picture */}
                  <AnimatePresence mode="wait">
                    {plantStage === 'seed' && (
                      <motion.div 
                        key="seed"
                        initial={{ scale: 0.8 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0.8 }}
                        className="text-center space-y-2"
                      >
                        <div className="text-5xl">🌱</div>
                        <p className="text-xs font-bold text-emerald-800 uppercase tracking-widest bg-emerald-100 px-3 py-1 rounded-full">Seeded in Soil</p>
                      </motion.div>
                    )}

                    {plantStage === 'sprout' && (
                      <motion.div 
                        key="sprout"
                        initial={{ scale: 0.7 }}
                        animate={{ scale: 1 }}
                        className="text-center space-y-2"
                      >
                        <div className="text-6xl">🌿</div>
                        <p className="text-xs font-bold text-emerald-800 uppercase tracking-widest bg-emerald-150 px-3 py-1 rounded-full">Green Sprout</p>
                      </motion.div>
                    )}

                    {plantStage === 'bud' && (
                      <motion.div 
                        key="bud"
                        initial={{ scale: 0.8, rotate: -5 }}
                        animate={{ scale: 1, rotate: 0 }}
                        className="text-center space-y-2"
                      >
                        <div className="text-7xl">🪴🥀</div>
                        <p className="text-xs font-bold text-emerald-800 uppercase tracking-widest bg-emerald-200 px-3 py-1 rounded-full">Growing Bud</p>
                      </motion.div>
                    )}

                    {plantStage === 'flower' && (
                      <motion.div 
                        key="flower"
                        initial={{ scale: 0.5, y: 10, rotate: -15 }}
                        animate={{ scale: [1, 1.1, 1], y: 0, rotate: 0 }}
                        className="text-center space-y-2"
                      >
                        <div className="text-8xl w-full text-center">🌸✨</div>
                        <p className="text-xs font-bold text-emerald-900 uppercase tracking-widest bg-emerald-300 px-4 py-1.5 rounded-full ring-2 ring-emerald-500 flex items-center justify-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 animate-spin" /> Blooming Sunflower!
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Resources feed status */}
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <div className="flex justify-between text-xs text-blue-600 font-extrabold mb-1">
                      <span>💧 Water</span>
                      <span>{waterLevel}%</span>
                    </div>
                    <div className="h-2.5 bg-gray-200 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-500 rounded-full" style={{ width: `${waterLevel}%` }} />
                    </div>
                    <button
                      onClick={() => handlePlantAction('water')}
                      className="mt-2 w-full py-1 bg-blue-100 hover:bg-blue-200 text-blue-700 text-xs font-black rounded-lg"
                    >
                      + Feed Water
                    </button>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs text-amber-600 font-extrabold mb-1">
                      <span>☀️ Sunlight</span>
                      <span>{sunLevel}%</span>
                    </div>
                    <div className="h-2.5 bg-gray-200 rounded-full overflow-hidden">
                      <div className="h-full bg-amber-400 rounded-full" style={{ width: `${sunLevel}%` }} />
                    </div>
                    <button
                      onClick={() => handlePlantAction('sun')}
                      className="mt-2 w-full py-1 bg-amber-100 hover:bg-amber-200 text-amber-700 text-xs font-black rounded-lg"
                    >
                      + Set Lamp
                    </button>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs text-emerald-600 font-extrabold mb-1">
                      <span>🪴 Fertilizer</span>
                      <span>{fertiLevel}%</span>
                    </div>
                    <div className="h-2.5 bg-gray-200 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${fertiLevel}%` }} />
                    </div>
                    <button
                      onClick={() => handlePlantAction('ferti')}
                      className="mt-2 w-full py-1 bg-emerald-100 hover:bg-emerald-200 text-emerald-700 text-xs font-black rounded-lg"
                    >
                      + Grow Feed
                    </button>
                  </div>
                </div>

                {/* Final step logic complete pop up */}
                {plantStage === 'flower' && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-emerald-100 border-2 border-emerald-300 p-4 rounded-xl text-center space-y-3"
                  >
                    <p className="text-emerald-800 text-sm font-bold">
                      Amazing scientific observation! Your flower is now fully grown. You unlocked the 'Botanical wizard' Badge!
                    </p>
                    <button
                      onClick={() => { audio.playPop(); setComplete(true); }}
                      className="three-d-button bg-emerald-600 text-white font-bold py-2 px-8 rounded-full"
                    >
                      Claim Prize Certificate!
                    </button>
                  </motion.div>
                )}
              </div>
            )}

            {lesson.type === 'planet_tour' && (
              <div className="space-y-6">
                <div className="bg-slate-900 border-4 border-slate-700 p-6 rounded-2xl relative overflow-hidden h-72 flex flex-col items-center justify-between text-white">
                  {/* Star dust layout background */}
                  <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-900/40 via-slate-900 to-slate-950 pointer-events-none" />

                  {/* Left-Right selectors */}
                  <div className="w-full flex justify-between items-center z-10">
                    <button
                      onClick={() => {
                        audio.playPop();
                        setCurrentPlanetIndex(i => (i - 1 + planets.length) % planets.length);
                      }}
                      className="w-10 h-10 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-lg font-bold"
                    >
                      ◀
                    </button>
                    
                    <span className="text-sm font-extrabold tracking-widest text-slate-400">PLANET EXPLORER</span>

                    <button
                      onClick={() => {
                        audio.playPop();
                        setCurrentPlanetIndex(i => (i + 1) % planets.length);
                      }}
                      className="w-10 h-10 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-lg font-bold"
                    >
                      ▶
                    </button>
                  </div>

                  {/* Visual Sphere planetary orbit */}
                  <div className="relative flex items-center justify-center h-28 my-2 z-10 w-full select-none">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={currentPlanetIndex}
                        initial={{ scale: 0.1, rotate: -40, opacity: 0 }}
                        animate={{ scale: 1, rotate: 360, opacity: 1 }}
                        exit={{ scale: 0.1, rotate: 40, opacity: 0 }}
                        transition={{ duration: 0.8 }}
                        className={`${planets[currentPlanetIndex].size} flex items-center justify-center rounded-full text-5xl relative`}
                      >
                        {planets[currentPlanetIndex].emoji}
                      </motion.div>
                    </AnimatePresence>

                    {/* Fun retro rocket ship flying */}
                    {rocketFlying && (
                      <motion.div
                        initial={{ x: -200, y: 100, rotate: 45 }}
                        animate={{ x: 200, y: -100, rotate: 45 }}
                        transition={{ duration: 2.2 }}
                        className="absolute text-5xl z-20 pointer-events-none"
                      >
                        🚀
                      </motion.div>
                    )}
                  </div>

                  {/* Planet Title */}
                  <div className="z-10 text-center">
                    <h3 className="text-xl font-black text-amber-400 tracking-wide">
                      {planets[currentPlanetIndex].name}
                    </h3>
                  </div>
                </div>

                {/* Facts Description block */}
                <div className="bg-slate-50 border-2 border-slate-100 p-4 rounded-xl relative space-y-4 shadow-sm">
                  <div className="flex items-center gap-2 text-slate-700">
                    <Lightbulb className="w-5 h-5 text-amber-500 fill-amber-150 animate-bounce" />
                    <span className="text-xs uppercase font-extrabold tracking-wider text-slate-500">Cool Space Fact</span>
                  </div>
                  <p className="text-sm font-semibold text-slate-600 leading-relaxed leading-medium">
                    {planets[currentPlanetIndex].fact}
                  </p>

                  <div className="flex gap-4">
                    <button
                      onClick={handleLaunchRocket}
                      disabled={rocketFlying}
                      className="flex-1 py-3 text-sm font-extrabold bg-slate-900 text-white rounded-xl shadow hover:bg-slate-800 disabled:opacity-50"
                    >
                      {rocketFlying ? 'ROCKET LAUNCHED! 🌌' : '🚀 Launch Rocket Starship'}
                    </button>
                    <button
                      onClick={() => { audio.playPop(); setComplete(true); }}
                      className="py-3 px-6 text-sm font-extrabold bg-primary text-white rounded-xl shadow hover:bg-primary-container"
                    >
                      Complete Lessons
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
