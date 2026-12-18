import { create } from 'zustand';
import { User, Project } from '../types';

interface AppStore {
  user: User | null;
  token: string | null;
  selectedProject: Project | null;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  setSelectedProject: (p: Project | null) => void;
  logout: () => void;
}

export const useStore = create<AppStore>((set) => ({
  user: null,
  token: null,
  selectedProject: null,
  setUser: (user) => set({ user }),
  setToken: (token) => {
    set({ token });
    if (typeof window !== 'undefined') {
      token ? localStorage.setItem('rstac_token', token) : localStorage.removeItem('rstac_token');
    }
  },
  setSelectedProject: (selectedProject) => set({ selectedProject }),
  logout: () => {
    set({ user: null, token: null, selectedProject: null });
    if (typeof window !== 'undefined') localStorage.removeItem('rstac_token');
  },
}));
