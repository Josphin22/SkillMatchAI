// Simulates a network delay
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Randomly generate errors for realism (optional, mostly stable for demo)
const checkNetworkError = () => {
    // 5% chance of network error simulation
    if (Math.random() < 0.05) {
        throw new Error("Simulated Network Error");
    }
};

/**
 * Enhanced Mock API
 * Simulates real backend interactions using Promises and delays
 */
export const mockApi = {
    get: async (endpoint) => {
        await delay(Math.random() * 500 + 300); // 300 to 800ms delay
        checkNetworkError();

        switch (endpoint) {
            case '/jobs':
                const jobs = await import('../mockAPI/jobs.json');
                return jobs.default;
            case '/candidates':
                const candidates = await import('../mockAPI/candidates.json');
                return candidates.default;
            case '/resumes':
                const resumes = await import('../mockAPI/resumes.json');
                return resumes.default;
            default:
                throw new Error("Endpoint not found");
        }
    },

    post: async (endpoint, data) => {
        await delay(800 + Math.random() * 400); // 800 to 1200ms delay
        checkNetworkError();

        // Simulate success responses
        return {
            status: 200,
            message: "Success",
            data: { ...data, id: `new_${Math.floor(Math.random() * 10000)}` }
        };
    },

    put: async (endpoint, data) => {
        await delay(500 + Math.random() * 300);
        checkNetworkError();
        return { status: 200, message: "Updated successfully", data };
    }
};
