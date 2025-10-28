import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User } from './auth';

export type UserRole = 'Admin' | 'Scheduler' | 'Teacher' | 'Viewer';

export interface SchoolData {
  name: string;
  shifts: string[];
  workingDays: string[];
  timezone?: string;
}

export interface AppState {
  // Auth
  user: User | null;
  setUser: (user: User | null) => void;
  
  // Role management
  currentRole: UserRole;
  setCurrentRole: (role: UserRole) => void;
  
  // School data
  schoolData: SchoolData | null;
  setSchoolData: (data: SchoolData | null) => void;
  
  // Onboarding
  onboardingComplete: boolean;
  setOnboardingComplete: (complete: boolean) => void;
  
  // Timetable state for undo/redo
  timetableHistory: any[];
  timetableHistoryIndex: number;
  canUndo: boolean;
  canRedo: boolean;
  undo: () => void;
  redo: () => void;
  addToHistory: (state: any) => void;
  
  // UI state
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Auth
      user: null,
      setUser: (user) => set({ user }),
      
      // Role management
      currentRole: 'Admin',
      setCurrentRole: (role) => set({ currentRole: role }),
      
      // School data
      schoolData: null,
      setSchoolData: (data) => set({ schoolData: data }),
      
      // Onboarding
      onboardingComplete: false,
      setOnboardingComplete: (complete) => set({ onboardingComplete: complete }),
      
      // Timetable undo/redo
      timetableHistory: [],
      timetableHistoryIndex: -1,
      canUndo: false,
      canRedo: false,
      undo: () => {
        const { timetableHistory, timetableHistoryIndex } = get();
        if (timetableHistoryIndex > 0) {
          set({ timetableHistoryIndex: timetableHistoryIndex - 1 });
        }
      },
      redo: () => {
        const { timetableHistory, timetableHistoryIndex } = get();
        if (timetableHistoryIndex < timetableHistory.length - 1) {
          set({ timetableHistoryIndex: timetableHistoryIndex + 1 });
        }
      },
      addToHistory: (state) => {
        const { timetableHistory, timetableHistoryIndex } = get();
        const newHistory = timetableHistory.slice(0, timetableHistoryIndex + 1);
        newHistory.push(state);
        set({
          timetableHistory: newHistory,
          timetableHistoryIndex: newHistory.length - 1,
        });
      },
      
      // UI state
      sidebarOpen: true,
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
    }),
    {
      name: 'edutimetable-storage',
    }
  )
);
