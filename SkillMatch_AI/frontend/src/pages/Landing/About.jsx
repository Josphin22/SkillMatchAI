import React from "react";
import { motion } from "framer-motion";
import { BrainCircuit, ShieldCheck, Network } from "lucide-react";
import ParticleNetwork from "../../components/three/ParticleNetwork";
import { Link } from "react-router-dom";
import { Button } from "../../components/ui/Button";

const containerVariants = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: { staggerChildren: 0.25 }
    }
};

const cardVariants = {
    hidden: { opacity: 0, y: 40 },
    show: { opacity: 1, y: 0 }
};

export default function About() {
    return (
        <div className="relative min-h-screen bg-white dark:bg-[#020617] overflow-hidden">
            {/* Background Animation */}
            <ParticleNetwork />

            <section className="relative z-10 py-32 px-6 max-w-6xl mx-auto text-center">
                <motion.h1
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7 }}
                    className="text-4xl md:text-5xl font-bold mb-10 text-gray-900 dark:text-white"
                >
                    About SkillMatch AI
                </motion.h1>

                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="max-w-3xl mx-auto text-lg text-gray-500 dark:text-gray-400 mb-20"
                >
                    SkillMatch AI is an intelligent hiring platform built to bridge the gap in the
                    <span className="text-gray-900 dark:text-white font-bold ml-1">Indian talent ecosystem</span>.
                    Our system uses artificial intelligence to connect skilled candidates with the most innovative
                    startups and enterprises across India, ensuring a fair and objective hiring process.
                </motion.p>

                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="show"
                    className="grid md:grid-cols-3 gap-10"
                >
                    <motion.div
                        variants={cardVariants}
                        whileHover={{ scale: 1.05 }}
                        className="p-8 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#0f172a] shadow-lg"
                    >
                        <BrainCircuit className="text-green-500 mb-4 mx-auto" size={36} />
                        <h3 className="text-xl font-bold mb-3">AI Powered</h3>
                        <p className="text-gray-500 dark:text-gray-400 text-sm">
                            Advanced machine learning analyzes resumes and extracts skills automatically.
                        </p>
                    </motion.div>

                    <motion.div
                        variants={cardVariants}
                        whileHover={{ scale: 1.05 }}
                        className="p-8 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#0f172a] shadow-lg"
                    >
                        <ShieldCheck className="text-green-500 mb-4 mx-auto" size={36} />
                        <h3 className="text-xl font-bold mb-3">Bias-Free Hiring</h3>
                        <p className="text-gray-500 dark:text-gray-400 text-sm">
                            The system focuses on skills and qualifications to ensure fair hiring.
                        </p>
                    </motion.div>

                    <motion.div
                        variants={cardVariants}
                        whileHover={{ scale: 1.05 }}
                        className="p-8 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#0f172a] shadow-lg"
                    >
                        <Network className="text-green-500 mb-4 mx-auto" size={36} />
                        <h3 className="text-xl font-bold mb-3">Smart Matching</h3>
                        <p className="text-gray-500 dark:text-gray-400 text-sm">
                            AI algorithms connect recruiters with the most suitable candidates.
                        </p>
                    </motion.div>
                </motion.div>

                <div className="mt-16">
                    <Link to="/">
                        <Button className="px-8 py-3">
                            Back to Home
                        </Button>
                    </Link>
                </div>
            </section>
        </div>
    );
}
