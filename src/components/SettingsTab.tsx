/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { 
  User, Volume2, VolumeX, RefreshCw, Flame, Mail, Scale,
  Cpu, Heart, HelpCircle, Check, Smile
} from 'lucide-react';
import { audio } from './AudioEngine';

interface SettingsTabProps {
  studentName: string;
  onChangeName: (name: string) => void;
  studentAvatar: string;
  onChangeAvatar: (avatar: string) => void;
  soundEnabled: boolean;
  onToggleSound: (enabled: boolean) => void;
  streakDays: number;
  onResetProgress: () => void;
  userEmail?: string;
}

export default function SettingsTab({
  studentName,
  onChangeName,
  studentAvatar,
  onChangeAvatar,
  soundEnabled,
  onToggleSound,
  streakDays,
  onResetProgress,
  userEmail = 'babafalak32@gmail.com',
}: SettingsTabProps) {
  const [editingName, setEditingName] = useState(studentName);
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('easy');
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const avatars = [
    { key: '🦊', label: 'Playful Fox' },
    { key: '🦁', label: 'Brave Lion' },
    { key: '🐼', label: 'Zen Panda' },
    { key: '🐻', label: 'Cuddly Bear' },
    { key: '🐨', label: 'Soft Koala' },
    { key: '🐰', label: 'Happy Bunny' },
  ];

  const handleSaveName = () => {
    if (editingName.trim()) {
      onChangeName(editingName.trim());
      audio.playSucc();
    }
  };

  const handleSelectAvatar = (key: string) => {
    audio.playPop();
    onChangeAvatar(key);
  };

  const handleToggleAudio = () => {
    const nextVal = !soundEnabled;
    onToggleSound(nextVal);
    audio.setMute(!nextVal);
    // Play test audio pulse
    audio.playPop();
  };

  const triggerResetAction = () => {
    audio.playErr();
    onResetProgress();
    setShowResetConfirm(false);
    setEditingName('Smart Kid');
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-2xl font-extrabold text-on-surface">Academy Settings</h2>
        <p className="text-xs font-semibold text-gray-400">Configure your profile, sounds, and customized stats here!</p>
      </div>

      {/* Profile Management Section */}
      <div className="bg-white border border-gray-100 p-5 rounded-xl depth-card space-y-4">
        <h3 className="font-extrabold text-base text-on-surface flex items-center gap-2">
          <User className="w-5 h-5 text-primary" />
          Student Profile
        </h3>

        <div className="space-y-3">
          <label className="block text-xs font-black text-gray-400 uppercase">Student Name</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={editingName}
              onChange={(e) => setEditingName(e.target.value)}
              className="flex-1 h-11 px-3 border border-gray-200 rounded-xl font-body-md text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            <button
              id="saveProfileNameBtn"
              onClick={handleSaveName}
              className="px-4 bg-primary text-white hover:bg-primary-container font-black text-xs rounded-xl transition-all flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" /> Save
            </button>
          </div>
        </div>

        {/* Avatar Select list */}
        <div className="space-y-3">
          <label className="block text-xs font-black text-gray-400 uppercase">Choose Avatar Mascot</label>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
            {avatars.map((av) => (
              <button
                key={av.key}
                onClick={() => handleSelectAvatar(av.key)}
                className={`py-3 text-3xl border-2 rounded-xl flex flex-col items-center justify-center transition-all ${
                  studentAvatar === av.key 
                    ? 'border-primary bg-primary/5 scale-102 ring-2 ring-primary/25' 
                    : 'border-gray-100 bg-gray-50 hover:bg-gray-100 hover:border-gray-200'
                }`}
              >
                <span>{av.key}</span>
                <span className="text-[8px] font-extrabold text-gray-400 uppercase mt-1">{av.label.split(' ')[1]}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive Sound Settings */}
      <div className="bg-white border border-gray-100 p-5 rounded-xl depth-card space-y-4">
        <h3 className="font-extrabold text-base text-on-surface flex items-center gap-2">
          <Volume2 className="w-5 h-5 text-primary" />
          Voice & Sound Effects
        </h3>

        <div className="flex justify-between items-center bg-gray-50 p-4 rounded-xl">
          <div>
            <h4 className="text-xs font-extrabold text-on-surface">Playful Synthesizer Audio</h4>
            <p className="text-[10px] text-gray-400 font-semibold mt-0.5">Sounds play instantly during correct matching answers or awards!</p>
          </div>
          <button
            onClick={handleToggleAudio}
            className={`w-12 h-6 rounded-full p-0.5 transition-all duration-200 focus:outline-none ${
              soundEnabled ? 'bg-primary' : 'bg-gray-300'
            }`}
          >
            <div className={`w-5 h-5 bg-white rounded-full shadow-md transition-all duration-200 ${
              soundEnabled ? 'translate-x-6' : 'translate-x-0'
            }`} />
          </button>
        </div>

        {/* Difficulty Level Setup */}
        <div className="space-y-3">
          <label className="block text-xs font-black text-gray-400 uppercase">Interactive Challenge Level</label>
          <div className="grid grid-cols-3 gap-3">
            {(['easy', 'medium', 'hard'] as const).map((level) => (
              <button
                key={level}
                onClick={() => { audio.playPop(); setDifficulty(level); }}
                className={`py-3 rounded-xl border-2 font-black text-xs capitalize transition-all ${
                  difficulty === level 
                    ? 'border-primary bg-primary text-white shadow-sm' 
                    : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                }`}
              >
                {level === 'easy' ? '🧸 Preschool' : level === 'medium' ? '🦁 Kinder' : '🚀 School Prep'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Advanced Reset Section */}
      <div className="bg-red-50/50 border border-red-150 p-5 rounded-xl space-y-4">
        <h3 className="font-extrabold text-base text-red-800 flex items-center gap-2">
          <RefreshCw className="w-5 h-5 text-red-600 animate-spin" style={{ animationDuration: '4s' }} />
          Reset Academic Progress
        </h3>
        <p className="text-xs text-red-600 font-medium">Resetting deletes statistics, streak status, and locks badges to start learning subjects again.</p>

        {showResetConfirm ? (
          <div className="bg-white border-2 border-red-500 p-4 rounded-xl space-y-3 text-center">
            <Smile className="w-10 h-10 text-red-500 mx-auto" />
            <p className="text-xs text-on-surface font-extrabold">Are you absolutely sure you want to clear your badges and learning accomplishments?</p>
            <div className="flex gap-2 justify-center">
              <button
                onClick={triggerResetAction}
                className="bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs px-4 py-2 rounded-xl"
              >
                Yes, Reset All!
              </button>
              <button
                onClick={() => { audio.playPop(); setShowResetConfirm(false); }}
                className="bg-gray-100 hover:bg-gray-200 text-gray-600 font-extrabold text-xs px-4 py-2 rounded-xl"
              >
                Cancel Reset
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => { audio.playPop(); setShowResetConfirm(true); }}
            className="w-full py-2.5 bg-red-100 hover:bg-red-200 text-red-700 font-extrabold text-xs rounded-xl"
          >
            Clear stats and restore locking
          </button>
        )}
      </div>

      {/* Support metadata */}
      <div className="border-t border-gray-100 pt-6 space-y-3">
        <h4 className="text-xs uppercase font-black tracking-widest text-gray-400">Classroom Support Informational</h4>
        <div className="bg-gray-50 p-4 rounded-xl text-xs space-y-2 text-gray-500 font-medium">
          <div className="flex justify-between items-center">
            <span>Student Email Support:</span>
            <span className="font-black text-gray-700 flex items-center gap-1.5 hover:underline">
              <Mail className="w-3.5 h-3.5 text-primary" /> {userEmail}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span>Academy Platform Version:</span>
            <span className="font-mono text-gray-650 font-black">v1.2.4 (TypeScript/React)</span>
          </div>
          <div className="flex justify-between items-center">
            <span>Active Server Code:</span>
            <span className="font-mono text-gray-650 font-black">Online (Standard SPA)</span>
          </div>
          <div className="flex justify-between items-center pt-2 border-t border-gray-200 text-[10px] text-gray-400">
            <span>Created by Smart Kids Academy Team</span>
            <span className="flex items-center gap-0.5">Babafalak Tech</span>
          </div>
        </div>
      </div>
    </div>
  );
}
