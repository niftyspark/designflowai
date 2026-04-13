import { create } from 'zustand';
import { DesignSpecification } from '@/types/design';

interface DesignState {
  currentDesign: DesignSpecification | null;
  designs: any[];
  isLoading: boolean;
  error: string | null;
  
  setCurrentDesign: (design: DesignSpecification | null) => void;
  setDesigns: (designs: any[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  
  updateElement: (elementId: string, updates: any) => void;
  addElement: (element: any) => void;
  removeElement: (elementId: string) => void;
}

export const useDesignStore = create<DesignState>((set) => ({
  currentDesign: null,
  designs: [],
  isLoading: false,
  error: null,
  
  setCurrentDesign: (design) => set({ currentDesign: design }),
  setDesigns: (designs) => set({ designs }),
  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),
  
  updateElement: (elementId, updates) => set((state) => {
    if (!state.currentDesign) return state;
    return {
      currentDesign: {
        ...state.currentDesign,
        elements: state.currentDesign.elements.map((el) =>
          el.id === elementId ? { ...el, ...updates } : el
        ),
      },
    };
  }),
  
  addElement: (element) => set((state) => {
    if (!state.currentDesign) return state;
    return {
      currentDesign: {
        ...state.currentDesign,
        elements: [...state.currentDesign.elements, element],
      },
    };
  }),
  
  removeElement: (elementId) => set((state) => {
    if (!state.currentDesign) return state;
    return {
      currentDesign: {
        ...state.currentDesign,
        elements: state.currentDesign.elements.filter((el) => el.id !== elementId),
      },
    };
  }),
}));
