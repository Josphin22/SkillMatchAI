export const generateOTP = () => {
    // Generates a 6 digit code
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    localStorage.setItem("otp", otp);
    return otp;
};

export const verifyOTP = (inputOTP) => {
    const storedOTP = localStorage.getItem("otp");
    return inputOTP === storedOTP;
};

export const clearOTP = () => {
    localStorage.removeItem("otp");
};
