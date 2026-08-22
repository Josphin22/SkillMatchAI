import React from "react";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import ParticleNetwork from "../../components/three/ParticleNetwork";
import { Button } from "../../components/ui/Button";

const plans = [
    {
        name: "Basic",
        price: "₹0",
        description: "Perfect for individual job seekers.",
        features: [
            "Resume Upload",
            "Basic Skill Analysis",
            "Job Matching",
            "Public Profile",
            "Email Support"
        ],
        buttonText: "Get Started",
        highlight: false
    },
    {
        name: "Pro",
        price: "₹1,499",
        priceSuffix: "/mo",
        description: "For serious candidates and small teams.",
        features: [
            "AI Resume Analysis",
            "Skill Gap Suggestions",
            "Interview Practice",
            "Priority Search Ranking",
            "Direct Messaging"
        ],
        buttonText: "Upgrade to Pro",
        highlight: true
    },
    {
        name: "Enterprise",
        price: "Custom",
        description: "Advanced tools for high-volume hiring.",
        features: [
            "Bulk Resume Screening",
            "Advanced Analytics",
            "Dedicated Support",
            "API Integration",
            "White Label Options"
        ],
        buttonText: "Contact Sales",
        highlight: false
    }
];

export default function Pricing() {
    return (
        <div className="relative min-h-screen bg-white dark:bg-[#020617] overflow-hidden">
            {/* Background Animation */}
            <ParticleNetwork />

            <section className="relative z-10 py-32 px-6 max-w-7xl mx-auto">
                <div className="text-center mb-16">
                    <motion.h1
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7 }}
                        className="text-4xl md:text-5xl font-bold mb-6 text-gray-900 dark:text-white"
                    >
                        Simple, Transparent Pricing
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3 }}
                        className="text-lg text-gray-500 dark:text-gray-400 max-w-2xl mx-auto"
                    >
                        Choose the plan that's right for you and start matching with your dream job or ideal talent today.
                    </motion.p>
                </div>

                <div className="grid md:grid-cols-3 gap-8">
                    {plans.map((plan, index) => (
                        <motion.div
                            key={plan.name}
                            initial={{ opacity: 0, y: 40 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: index * 0.1 }}
                            className={`relative p-8 rounded-3xl border ${plan.highlight
                                ? "border-primary bg-primary/5 shadow-2xl scale-105 z-10"
                                : "border-gray-200 dark:border-gray-800 bg-white dark:bg-[#0f172a]"
                                } flex flex-col`}
                        >
                            {plan.highlight && (
                                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-white px-4 py-1 rounded-full text-sm font-bold">
                                    Most Popular
                                </div>
                            )}

                            <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                            <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">{plan.description}</p>

                            <div className="mb-8">
                                <span className="text-4xl font-bold text-gray-900 dark:text-white">{plan.price}</span>
                                {plan.priceSuffix && <span className="text-gray-500 dark:text-gray-400">{plan.priceSuffix}</span>}
                            </div>

                            <ul className="space-y-4 mb-8 flex-1">
                                {plan.features.map(feature => (
                                    <li key={feature} className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-300">
                                        <Check className="text-green-500 w-5 h-5 flex-shrink-0" />
                                        {feature}
                                    </li>
                                ))}
                            </ul>

                            <Button
                                className={`w-full py-6 font-bold ${plan.highlight ? "" : "variant-outline"}`}
                                variant={plan.highlight ? "default" : "outline"}
                            >
                                {plan.buttonText}
                            </Button>
                        </motion.div>
                    ))}
                </div>
            </section>
        </div>
    );
}
