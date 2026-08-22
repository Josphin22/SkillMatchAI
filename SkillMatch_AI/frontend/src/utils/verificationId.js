/**
 * Generates a unique verification ID for the certificate
 */
export const generateVerificationId = () => {
    const random = Math.floor(Math.random() * 900000) + 100000;
    return `SM-AI-${random}`;
};
