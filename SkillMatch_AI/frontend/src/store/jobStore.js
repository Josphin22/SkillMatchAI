import { create } from 'zustand';

export const useJobStore = create((set) => ({
    jobs: [], // Array of job objects
    recommendedJobs: [],
    applications: [], // Array of candidate application objects

    setJobs: (jobsList) => set({ jobs: jobsList }),
    setRecommendedJobs: (jobs) => set({ recommendedJobs: jobs }),
    addJob: (job) => set((state) => ({ jobs: [job, ...state.jobs] })),
    setApplications: (appsList) => set({ applications: appsList }),
    updateApplicationStatus: (appId, newStatus) => set((state) => ({
        applications: state.applications.map(app =>
            app.id === appId ? { ...app, status: newStatus } : app
        )
    }))
}));
