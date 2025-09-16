import { create } from 'zustand'

const useSearch = create((set, get) => ({
    search: '',
    increasePopulation: () => set((state) => ({ bears: state.bears + 1 })),
    removeAllBears: () => set({ bears: 0 }),
    updateBears: (newBears) => set({ bears: newBears }),
}))

export default useSearch