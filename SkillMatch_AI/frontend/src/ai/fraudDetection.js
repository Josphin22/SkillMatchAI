// src/ai/fraudDetection.js

/**
 * AI simulation for detecting fraudulent candidate behavior.
 * Evaluates various risk factors and flags suspicious candidates.
 * @param {object} candidateData e.g., location, IPs, past applications
 * @returns {object} Fraud status
 */
export const analyzeFraudRisk = (candidateData) => {
    let riskScore = 0;

    // Simulate detecting multiple IP addresses
    if (candidateData.recentIPs && candidateData.recentIPs.length > 3) {
        riskScore += 30;
    }

    // Simulate detecting suspicious login
    if (candidateData.failedLogins && candidateData.failedLogins > 5) {
        riskScore += 25;
    }

    // Simulate rapid test completion
    if (candidateData.testCompletionTimeMin && candidateData.testCompletionTimeMin < 5) {
        riskScore += 45;
    }

    let status = "Verified Candidate";
    if (riskScore > 60) status = "Highly Suspicious";
    else if (riskScore > 30) status = "Needs Review";

    return {
        status,
        riskScore,
        isVerified: riskScore <= 30
    };
};
