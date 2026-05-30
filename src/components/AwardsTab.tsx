/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Award, Star, Sparkles, Flame, CheckCircle, ShieldAlert,
  Download, Printer, User, Palette, Heart, Landmark, Trophy
} from 'lucide-react';
import { AchievementBadge } from '../types';
import { audio } from './AudioEngine';

interface AwardsTabProps {
  badges: AchievementBadge[];
  studentName: string;
  totalFinishedLessons: number;
}

export default function AwardsTab({
  badges,
  studentName,
  totalFinishedLessons,
}: AwardsTabProps) {
  // Configs for dynamic certificates
  const [certBorder, setCertBorder] = useState<'purple' | 'gold' | 'green' | 'red'>('purple');
  const [certSticker, setCertSticker] = useState<string | null>(null);
  const [showCertEditor, setShowCertEditor] = useState<boolean>(false);

  // Score stats: 1 finished lesson = 30 stars. Each badge unlocked = 25 stars. Startup bonus = 30 stars.
  const unlockedCount = badges.filter(b => b.unlocked).length;
  const totalStars = (totalFinishedLessons * 30) + (unlockedCount * 25) + 30;

  // Sound play pops
  const handleBorderSelect = (border: 'purple' | 'gold' | 'green' | 'red') => {
    audio.playPop();
    setCertBorder(border);
  };

  const handleStickerSelect = (sticker: string) => {
    audio.playPop();
    setCertSticker(sticker);
  };

  const currentDayText = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  // Global Mock Rank list sorted with current student inserted at proper location
  const baseLeaderboard = [
    { name: 'Chloe 🐻', country: 'Canada', stars: 150 },
    { name: 'Yuto 🦝', country: 'Japan', stars: 130 },
    { name: 'Oliver 🦁', country: 'UK', stars: 110 },
    { name: 'Alex 🦊', country: 'USA', stars: 95 },
    { name: 'Zainab 🐼', country: 'Pakistan', stars: 70 },
    { name: 'Liam 🐨', country: 'Australia', stars: 55 },
  ];

  const studentEntry = { name: `${studentName} 🎓 (You)`, country: 'Local', stars: totalStars };
  const combinedLeaderboard = [...baseLeaderboard, studentEntry].sort((a, b) => b.stars - a.stars);
  const studentRank = combinedLeaderboard.findIndex(item => item.name.includes('(You)')) + 1;

  const handlePrint = () => {
    audio.playLevelUp();
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Overview Block */}
      <div className="bg-primary hover:scale-[1.01] transition-transform text-on-primary rounded-2xl p-6 depth-card flex flex-col sm:flex-row justify-between items-center gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-on-primary/15 rounded-full blur-2xl pointer-events-none" />
        <div className="space-y-3 text-center sm:text-left z-10">
          <span className="text-xs uppercase bg-white/25 px-3 py-1 rounded-full font-black tracking-widest">Active Achievement Center</span>
          <h2 className="text-3xl font-black">Hall of Fame</h2>
          <p className="text-sm text-on-primary-container font-medium">Keep completing lessons and answer math, English, and science puzzles to unlock prestigious badges and certificates!</p>
        </div>
        <div className="flex gap-4 z-10">
          <div className="bg-white/10 p-4 rounded-xl text-center min-w-20">
            <span className="text-3xl font-black block text-amber-300">🌟 {totalStars}</span>
            <span className="text-[10px] font-bold text-white/80">Total Stars</span>
          </div>
          <div className="bg-white/10 p-4 rounded-xl text-center min-w-20">
            <span className="text-3xl font-black block text-on-primary-container">🏅 {unlockedCount}</span>
            <span className="text-[10px] font-bold text-white/80">Badges</span>
          </div>
        </div>
      </div>

      {/* Badges Collection */}
      <div className="space-y-3">
        <h3 className="text-sm uppercase font-black tracking-wider text-gray-400">Badge Collection ({unlockedCount} unlocked)</h3>
        
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {badges.map((badge) => {
            // Mapping of icons
            const emojiMap: Record<string, string> = {
              pizza: '🍕',
              star_rate: '✨',
              gavel: '🕌',
              spa: '🌿',
              local_fire_department: '🔥',
              travel_explore: '🌍'
            };

            const colorsMap: Record<string, string> = {
              Mathematics: 'bg-primary/10 text-primary border-primary/20',
              English: 'bg-blue-50 text-blue-600 border-blue-200',
              Quran: 'bg-emerald-50 text-emerald-600 border-emerald-200',
              Science: 'bg-orange-50 text-orange-600 border-orange-200',
              Global: 'bg-purple-50 text-purple-600 border-purple-200'
            };

            return (
              <div 
                key={badge.id}
                className={`bg-white border-2 p-4 rounded-xl depth-card space-y-3 text-center transition-all ${
                  badge.unlocked 
                    ? 'border-amber-300 ring-2 ring-amber-50 hover:scale-102' 
                    : 'border-gray-100 opacity-60'
                }`}
              >
                <div className={`w-14 h-14 rounded-full mx-auto flex items-center justify-center text-3xl relative ${
                  badge.unlocked ? 'bg-amber-100' : 'bg-gray-100'
                }`}>
                  {emojiMap[badge.iconName] || '🏅'}
                  {badge.unlocked && (
                    <span className="absolute -top-1 -right-1 text-xs">⭐</span>
                  )}
                </div>

                <div className="space-y-1">
                  <h4 className="text-xs font-black text-on-surface line-clamp-1">{badge.name}</h4>
                  <p className="text-[10px] font-medium text-gray-400 line-clamp-2 leading-tight">{badge.description}</p>
                </div>

                <div className="pt-2 border-t border-gray-50 flex items-center justify-center gap-1">
                  <span className={`text-[8px] font-bold uppercase py-0.5 px-2 rounded-full border ${colorsMap[badge.category]}`}>
                    {badge.category}
                  </span>
                  {badge.unlocked ? (
                    <span className="text-[7.5px] font-semibold text-emerald-600">Earned ✔</span>
                  ) : (
                    <span className="text-[7.5px] font-semibold text-gray-400">Locked 🔒</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Leaderboard layout panel */}
      <div className="bg-white border border-gray-100 rounded-xl p-5 depth-card space-y-4">
        <h3 className="font-extrabold text-lg text-on-surface flex items-center gap-2">
          <Trophy className="w-5 h-5 text-amber-500 fill-amber-300" />
          Global High Score Leaderboard
        </h3>
        
        <div className="space-y-2">
          {combinedLeaderboard.map((item, idx) => {
            const isSelf = item.name.includes('(You)');
            return (
              <div 
                key={idx}
                className={`flex justify-between items-center p-2 px-3 rounded-lg text-xs font-semibold ${
                  isSelf 
                    ? 'bg-primary text-white scale-[1.01] shadow' 
                    : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center font-bold pb-0.5 ${
                    idx === 0 ? 'bg-amber-400 text-white' : idx === 1 ? 'bg-stone-300 text-white' : 'text-gray-400'
                  }`}>
                    {idx + 1}
                  </span>
                  <span>{item.name}</span>
                </div>
                <div className="flex items-center gap-4">
                  {item.country !== 'Local' && <span className="text-[10px] font-light">{item.country}</span>}
                  <span className="font-bold">🌟 {item.stars}</span>
                </div>
              </div>
            );
          })}
        </div>
        <p className="text-[10px] text-gray-400 font-bold text-center">Your global ranking is determined by your accrued learning stars. Complete quizzes to raise your ranking! You are currently Rank #{studentRank}!</p>
      </div>

      {/* Dynamic Certificate of Achievement section */}
      <div className="bg-surface-container-low p-5 rounded-xl border-t-4 border-amber-400 space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h4 className="text-base font-extrabold text-on-surface">Digital Student Diploma</h4>
            <p className="text-xs text-gray-500 font-medium">Design and print a high-resolution certificate celebrate your achievements!</p>
          </div>
          <button
            onClick={() => { audio.playPop(); setShowCertEditor(!showCertEditor); }}
            className="text-xs font-black bg-primary text-white py-2 px-4 rounded-full"
          >
            {showCertEditor ? 'Hide Design Editor' : 'Open Design Studio'}
          </button>
        </div>

        {showCertEditor && (
          <div className="space-y-6">
            {/* The Certificate Canvas Design Component */}
            <div className="flex justify-center p-2">
              <div 
                id="printable-diploma-section"
                className={`w-full max-w-lg bg-white border-[12px] p-6 text-center space-y-6 relative rounded shadow-lg ${
                  certBorder === 'purple' ? 'border-primary' : 
                  certBorder === 'gold' ? 'border-amber-500' : 
                  certBorder === 'green' ? 'border-emerald-600' : 'border-rose-500'
                }`}
              >
                {/* Vintage Watermark background emblem */}
                <div className="absolute inset-0 flex items-center justify-center opacity-5 select-none pointer-events-none text-9xl">
                  🎓
                </div>

                <div className="space-y-1">
                  <span className="text-xs uppercase font-black text-amber-500 tracking-widest block">Certificate of Achievement</span>
                  <div className="w-16 h-0.5 bg-gray-300 mx-auto" />
                </div>

                <div className="space-y-2">
                  <p className="font-serif italic text-xs text-gray-400">This prestigious credential is proudly awarded to</p>
                  <h3 className="text-2xl font-black tracking-tight text-gray-900 border-b-2 border-dashed border-gray-300 w-3/4 mx-auto pb-1 mt-2">
                    {studentName || 'Smart Student'}
                  </h3>
                  <p className="text-[11px] font-medium text-gray-500 max-w-xs mx-auto pt-2">
                    For meritorious academic achievements and outstanding milestones in learning courses including Mathematics, English, Quran reciting, and Science laboratory experiments at Smart Kids Academy.
                  </p>
                </div>

                {/* Date & Signature panel */}
                <div className="flex justify-between items-end px-4 pt-4 text-left">
                  <div className="space-y-1">
                    <span className="block text-[8px] text-gray-400 uppercase font-bold">Graduation Date</span>
                    <span className="text-[10px] font-extrabold text-gray-700">{currentDayText}</span>
                  </div>
                  
                  {/* Dynamic sticker layout */}
                  <div className="h-14 flex items-center">
                    {certSticker ? (
                      <motion.div 
                        initial={{ scale: 0.1 }}
                        animate={{ scale: 1 }}
                        className="text-4xl filter drop-shadow select-none"
                      >
                        {certSticker}
                      </motion.div>
                    ) : (
                      <div className="w-12 h-12 rounded-full border-2 border-dashed border-gray-200 flex items-center justify-center text-[8px] text-gray-400 leading-tight">
                        Place Sticker
                      </div>
                    )}
                  </div>

                  <div className="text-right space-y-1">
                    <span className="font-serif italic text-[11px] text-gray-600 block">Smart Academy Dean</span>
                    <span className="block text-[8px] text-gray-400 uppercase font-bold">Official Seal</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Design customization tool bar */}
            <div className="bg-white border border-gray-100 p-4 rounded-xl space-y-4 shadow-sm">
              <div className="space-y-2">
                <span className="text-xs font-black text-gray-400 flex items-center gap-1">
                  <Palette className="w-3.5 h-3.5 text-primary" /> Border Profile Theme
                </span>
                <div className="flex gap-2">
                  {(['purple', 'gold', 'green', 'red'] as const).map((col) => (
                    <button
                      key={col}
                      onClick={() => handleBorderSelect(col)}
                      className={`text-xs capitalize px-4 py-1.5 rounded-full font-bold border-2 transition-all ${
                        certBorder === col 
                          ? 'bg-primary text-white border-primary' 
                          : 'bg-white text-gray-700 border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      {col === 'purple' ? '💜 Academic Purple' :
                       col === 'gold' ? '💛 Golden Star' :
                       col === 'green' ? '💚 Botanical Field' : '💖 Cherry Blossom'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-xs font-black text-gray-400 flex items-center gap-1 font-sans">
                  ⭐ Apply Badge & Sticker Decals
                </span>
                <div className="flex gap-3 text-3xl">
                  {['👑', '🚀', '🐱', '✨', '🏆', '💯', '🌈', '🌸'].map((emoji) => (
                    <button
                      key={emoji}
                      onClick={() => handleStickerSelect(emoji)}
                      className={`hover:scale-115 active:scale-90 transition-transform p-1.5 bg-gray-50 rounded-lg ${
                        certSticker === emoji ? 'ring-2 ring-primary bg-primary/5' : ''
                      }`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={handlePrint}
                  className="flex-1 py-3 px-4 bg-primary hover:bg-primary-container text-white font-black text-sm rounded-xl shadow flex items-center justify-center gap-2"
                >
                  <Printer className="w-4 h-4" /> Print PDF / Save Certificate
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
