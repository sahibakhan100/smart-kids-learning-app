/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type SubjectType = 'Mathematics' | 'English' | 'Quran' | 'Science';

export type NavTabType = 'home' | 'lessons' | 'awards' | 'settings';

export interface Lesson {
  id: string;
  title: string;
  subject: SubjectType;
  duration: string; // e.g. "10 min"
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  description: string;
  type: 'fraction_pie' | 'spelling_match' | 'quran_reciter' | 'plant_lab' | 'planet_tour' | 'math_quiz';
  unlocked: boolean;
  progress: number; // 0 to 100
}

export interface AchievementBadge {
  id: string;
  name: string;
  description: string;
  iconName: string;
  unlocked: boolean;
  category: SubjectType | 'Global';
  unlockedAt?: string;
}

export interface StudentProfile {
  id: string;
  name: string;
  country: string;
  flag: string;
  age: number;
  avatar: string;
  message: string;
  favoriteSubject: SubjectType;
  stats: string;
  xPercent: number; // percentage position on map (horizontal)
  yPercent: number; // percentage position on map (vertical)
}

export interface AppState {
  tab: NavTabType;
  studentName: string;
  studentAvatar: string; // avatar key
  soundEnabled: boolean;
  streakDays: number;
  globalUserCount: number;
  lessons: Lesson[];
  badges: AchievementBadge[];
  selectedLessonId: string | null;
  selectedSubject: SubjectType | null; 
}
