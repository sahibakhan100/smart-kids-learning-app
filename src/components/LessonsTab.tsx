/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Search, BookOpen, Clock, Play, GraduationCap, ArrowRight, Check } from 'lucide-react';
import { Lesson, SubjectType } from '../types';
import { audio } from './AudioEngine';

interface LessonsTabProps {
  lessons: Lesson[];
  onSelectLesson: (id: string) => void;
  selectedSubject: SubjectType | null;
  onSelectSubject: (subject: SubjectType | null) => void;
}

export default function LessonsTab({
  lessons,
  onSelectLesson,
  selectedSubject,
  onSelectSubject,
}: LessonsTabProps) {
  const [searchQuery, setSearchQuery] = useState('');

  // Sorter helpers
  const subjects: { name: SubjectType; emoji: string; color: string; border: string; bg: string }[] = [
    { name: 'Mathematics', emoji: '📐', color: 'text-primary', border: 'border-primary', bg: 'bg-primary/10' },
    { name: 'English', emoji: '📚', color: 'text-blue-500', border: 'border-secondary-container', bg: 'bg-blue-50' },
    { name: 'Quran', emoji: '🕌', color: 'text-emerald-600', border: 'border-emerald-600', bg: 'bg-emerald-50' },
    { name: 'Science', emoji: '🔬', color: 'text-orange-500', border: 'border-orange-400', bg: 'bg-orange-50' },
  ];

  const filteredLessons = lessons.filter(lesson => {
    const matchesSubject = selectedSubject ? lesson.subject === selectedSubject : true;
    const matchesSearch = lesson.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          lesson.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSubject && matchesSearch;
  });

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-extrabold text-on-surface">Academy Learning Lessons</h2>
        <p className="text-xs font-semibold text-gray-400">Select any subject below and start a fun, gamified educational game!</p>
      </div>

      {/* Dynamic Search Bar */}
      <div className="relative">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search standard lesson titles or content..."
          className="w-full h-12 pl-12 pr-4 bg-white border border-gray-200 rounded-xl font-body-md text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
        />
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
      </div>

      {/* Subject Filter grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button
          onClick={() => { audio.playPop(); onSelectSubject(null); }}
          className={`px-4 py-3.5 rounded-xl font-bold text-xs border text-center transition-all ${
            selectedSubject === null
              ? 'bg-primary text-white border-primary shadow'
              : 'bg-white text-gray-600 border-gray-200 hover:border-primary/40'
          }`}
        >
          All Subjects ✨
        </button>

        {subjects.map((sub) => (
          <button
            key={sub.name}
            onClick={() => { audio.playPop(); onSelectSubject(sub.name); }}
            className={`px-4 py-3 rounded-xl font-black text-xs border flex items-center justify-center gap-2 transition-all ${
              selectedSubject === sub.name
                ? 'bg-primary text-white border-primary shadow'
                : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
            }`}
          >
            <span>{sub.emoji}</span>
            <span>{sub.name}</span>
          </button>
        ))}
      </div>

      {/* Lessons Listing */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-sm uppercase font-black tracking-widest text-gray-400">
            {selectedSubject ? `${selectedSubject} Lessons` : 'All Available Lessons'} ({filteredLessons.length})
          </h3>
        </div>

        {filteredLessons.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-xl border border-gray-100 space-y-4">
            <GraduationCap className="w-16 h-16 text-gray-300 mx-auto" />
            <div className="space-y-1">
              <p className="text-lg font-bold text-on-surface">No lessons match your search</p>
              <p className="text-sm text-gray-400 font-semibold">Try typing simplified words or filter by another subject!</p>
            </div>
            <button
              onClick={() => { audio.playPop(); setSearchQuery(''); onSelectSubject(null); }}
              className="text-xs bg-primary text-white font-bold py-2 px-5 rounded-full"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {filteredLessons.map((lesson) => {
              const currentSubjectObj = subjects.find(s => s.name === lesson.subject) || subjects[0];
              const isCompleted = lesson.progress === 100;

              return (
                <div 
                  key={lesson.id} 
                  className={`bg-white border-2 hover:border-primary/30 p-5 rounded-2xl depth-card space-y-4 flex flex-col justify-between transition-all ${
                    isCompleted ? 'border-emerald-250 ring-2 ring-emerald-100' : 'border-gray-100'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex justify-between items-start">
                      {/* Badge and Tag icons */}
                      <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full ${currentSubjectObj.bg} ${currentSubjectObj.color}`}>
                        {currentSubjectObj.emoji} {lesson.subject}
                      </span>
                      <span className="text-[11px] font-bold text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                        {lesson.level}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <h4 className="text-base font-extrabold text-on-surface flex items-center gap-1.5">
                        {lesson.title}
                        {isCompleted && (
                          <span className="w-4 h-4 rounded-full bg-emerald-500 flex items-center justify-center">
                            <Check className="w-2.5 h-2.5 text-white stroke-[4]" />
                          </span>
                        )}
                      </h4>
                      <p className="text-xs text-gray-500 font-medium leading-relaxed">
                        {lesson.description}
                      </p>
                    </div>
                  </div>

                  {/* Actions & Progress details down */}
                  <div className="space-y-3 border-t border-gray-50 pt-3">
                    <div className="flex justify-between items-center text-xs font-semibold text-gray-400">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-gray-400" /> {lesson.duration}
                      </span>
                      <span>Progress: {lesson.progress}%</span>
                    </div>

                    {/* Completion indicator row */}
                    <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full ${isCompleted ? 'bg-emerald-500' : 'bg-primary'}`}
                        style={{ width: `${lesson.progress}%` }}
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => { audio.playPop(); onSelectLesson(lesson.id); }}
                      className={`w-full py-2.5 px-4 font-bold text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                        isCompleted 
                          ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300' 
                          : 'bg-primary hover:bg-primary-container text-white'
                      }`}
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>{isCompleted ? 'Replay Interactive Lesson' : 'Start interactive lesson'}</span>
                      <ArrowRight className="w-3.5 h-3.5 ml-auto" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
