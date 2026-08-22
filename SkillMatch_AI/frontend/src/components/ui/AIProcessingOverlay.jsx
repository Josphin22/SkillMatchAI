import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export const AIProcessingOverlay = ({ isProcessing, steps = [], currentStepIndex = 0 }) => {
    if (!isProcessing) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
            >
                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    className="bg-white dark:bg-gray-900 p-8 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-800 max-w-sm w-full text-center"
                >
                    <div className="relative w-24 h-24 mx-auto mb-6">
                        {/* Outer rotating ring */}
                        <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                            className="absolute inset-0 border-4 border-transparent border-t-primary rounded-full opacity-70"
                        />
                        {/* Inner rotating ring */}
                        <motion.div
                            animate={{ rotate: -360 }}
                            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                            className="absolute inset-2 border-4 border-transparent border-t-accent rounded-full opacity-50"
                        />
                        <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-primary font-bold">AI</span>
                        </div>
                    </div>

                    <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-gray-100">
                        Processing...
                    </h3>

                    <div className="h-6 mb-4">
                        <AnimatePresence mode="wait">
                            <motion.p
                                key={currentStepIndex}
                                initial={{ y: 10, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                exit={{ y: -10, opacity: 0 }}
                                transition={{ duration: 0.3 }}
                                className="text-gray-500 dark:text-gray-400 text-sm font-medium"
                            >
                                {steps[currentStepIndex] || "Analyzing data..."}
                            </motion.p>
                        </AnimatePresence>
                    </div>

                    <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2.5 mb-2 overflow-hidden">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${((currentStepIndex + 1) / Math.max(steps.length, 1)) * 100}%` }}
                            transition={{ ease: "easeInOut", duration: 0.5 }}
                            className="bg-primary h-2.5 rounded-full"
                        />
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};
