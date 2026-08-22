import { create } from 'zustand';

export const useCandidateStore = create((set) => ({
    // Initialize candidates dynamically from backend API
    candidates: [],
    shortlisted: [],

    // Set initial candidates
    setCandidates: (candidates) => set({ candidates: candidates || [] }),

    // Shortlist toggle
    shortlistCandidate: (id) => set((state) => {
        const candidate = state.candidates.find(c => c.id === id);
        if (!candidate) return state;

        // Prevent duplicates in shortlisted
        if (state.shortlisted.find(c => c.id === id)) return state;

        return {
            candidates: state.candidates.map(c =>
                c.id === id ? { ...c, status: 'Shortlisted' } : c
            ),
            shortlisted: [...state.shortlisted, { ...candidate, status: 'Shortlisted', interviewStatus: 'Ready' }]
        };
    }),

    // Update interview status
    updateInterviewStatus: (id, status) => set((state) => ({
        shortlisted: state.shortlisted.map(c =>
            c.id === id ? { ...c, interviewStatus: status } : c
        )
    })),

    // Remove from shortlist
    removeFromShortlist: (id) => set((state) => ({
        shortlisted: state.shortlisted.filter(c => c.id !== id),
        candidates: state.candidates.map(c =>
            c.id === id ? { ...c, status: 'Applied' } : c
        )
    }))
}));
