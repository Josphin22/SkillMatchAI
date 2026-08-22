import React from "react";
import { motion } from "framer-motion";
import { Upload, BrainCircuit, Search, BarChart3 } from "lucide-react";
import ParticleNetwork from "../../components/three/ParticleNetwork";
import { Link } from "react-router-dom";
import { Button } from "../../components/ui/Button";

const containerVariants = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: {
            staggerChildren: 0.25
        }
    }
};

const cardVariants = {
    hidden: { opacity: 0, y: 40 },
    show: { opacity: 1, y: 0 }
};

export default function HowItWorks() {
    return (
        <div className="relative min-h-screen bg-white dark:bg-[#020617] overflow-hidden">
            {/* Background Animation */}
            <ParticleNetwork />

            {/* Page Content */}
            <section className="relative z-10 py-32 px-6 max-w-7xl mx-auto text-center">
                {/* Title */}
                <motion.h1
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7 }}
                    className="text-4xl md:text-5xl font-bold mb-16 text-gray-900 dark:text-white"
                >
                    How SkillMatch AI Works
                </motion.h1>

                {/* Steps */}
                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="show"
                    className="grid md:grid-cols-2 lg:grid-cols-4 gap-8"
                >
                    {/* Step 1 */}
                    <motion.div
                        variants={cardVariants}
                        whileHover={{ scale: 1.05 }}
                        transition={{ duration: 0.6 }}
                        className="p-8 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#0f172a] shadow-lg"
                    >
                        <Upload className="text-green-500 mb-4 mx-auto" size={36} />
                        <h3 className="text-xl font-bold mb-3">
                            Upload Resume
                        </h3>
                        <p className="text-gray-500 dark:text-gray-400 text-sm">
                            Candidates upload their resumes through the platform in PDF or DOC format.
                        </p>
                    </motion.div>

                    {/* Step 2 */}
                    <motion.div
                        variants={cardVariants}
                        whileHover={{ scale: 1.05 }}
                        transition={{ duration: 0.6 }}
                        className="p-8 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#0f172a] shadow-lg"
                    >
                        <BrainCircuit className="text-green-500 mb-4 mx-auto" size={36} />
                        <h3 className="text-xl font-bold mb-3">
                            AI Skill Extraction
                        </h3>
                        <p className="text-gray-500 dark:text-gray-400 text-sm">
                            The system uses Natural Language Processing (NLP) to extract skills,
                            education, and experience from resumes automatically.
                        </p>
                    </motion.div>

                    {/* Step 3 */}
                    <motion.div
                        variants={cardVariants}
                        whileHover={{ scale: 1.05 }}
                        transition={{ duration: 0.6 }}
                        className="p-8 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#0f172a] shadow-lg"
                    >
                        <Search className="text-green-500 mb-4 mx-auto" size={36} />
                        <h3 className="text-xl font-bold mb-3">
                            Job Matching
                        </h3>
                        <p className="text-gray-500 dark:text-gray-400 text-sm">
                            Extracted skills are compared with recruiter job requirements
                            using a powerful matching algorithm.
                        </p>
                    </motion.div>

                    {/* Step 4 */}
                    <motion.div
                        variants={cardVariants}
                        whileHover={{ scale: 1.05 }}
                        transition={{ duration: 0.6 }}
                        className="p-8 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#0f172a] shadow-lg"
                    >
                        <BarChart3 className="text-green-500 mb-4 mx-auto" size={36} />
                        <h3 className="text-xl font-bold mb-3">
                            Candidate Ranking
                        </h3>
                        <p className="text-gray-500 dark:text-gray-400 text-sm">
                            Candidates are ranked based on match score so recruiters
                            can easily identify the best applicants.
                        </p>
                    </motion.div>
                </motion.div>

                {/* Back Button */}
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
