import { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    BrainCircuit,
    Target,
    ShieldCheck,
    Zap,
    LineChart,
    ArrowRight,
    Boxes,
    ShoppingBag,
    MonitorPlay,
    CreditCard,
    Network
} from 'lucide-react';

import { Button } from '../../components/ui/Button';
import ParticleNetwork from '../../components/three/ParticleNetwork';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const Landing = () => {
    const location = useLocation();

    /* Scroll to section when using /#features etc */
    useEffect(() => {
        if (location.hash) {
            const element = document.querySelector(location.hash);
            if (element) {
                setTimeout(() => {
                    element.scrollIntoView({ behavior: "smooth" });
                }, 100);
            }
        }
    }, [location]);

    /* Hero animations */
    useEffect(() => {
        const tl = gsap.timeline();

        tl.fromTo(".hero-title",
            { opacity: 0, y: 40 },
            { opacity: 1, y: 0, duration: 0.8 }
        )
            .fromTo(".hero-subtitle",
                { opacity: 0, y: 30 },
                { opacity: 1, y: 0, duration: 0.6 },
                "-=0.4"
            )
            .fromTo(".cta-group",
                { opacity: 0, y: 30 },
                { opacity: 1, y: 0, duration: 0.6 },
                "-=0.4"
            );

        return () => { };
    }, []);

    return (
        <div className="relative min-h-screen bg-surface dark:bg-gradient-to-b dark:from-[#0B1120] dark:via-[#0F172A] dark:to-[#020617] overflow-x-hidden">
            <ParticleNetwork />

            {/* HERO SECTION */}
            <main className="relative z-10 pt-32 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                >
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary font-medium text-sm mb-8">
                        <SparklesIcon /> Introducing Next-Gen Hiring
                    </div>

                    <h1 className="hero-title text-5xl md:text-6xl lg:text-7xl font-bold text-gray-900 dark:text-white mb-6">
                        Match
                        <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                            {" "}Talent With
                        </span>
                        <br className="hidden md:block" />
                        Companies Using AI
                    </h1>


                    <p className="hero-subtitle max-w-2xl mx-auto text-xl text-gray-500 dark:text-gray-400 mb-10">
                        The smart hiring platform that reads between the lines.
                        Radically accurate skill matching, automated interviews,
                        and bias-free decisions.
                    </p>

                    <div className="cta-group flex flex-col sm:flex-row items-center justify-center gap-4">
                        <Link to="/signup?role=CANDIDATE">
                            <Button
                                size="lg"
                                className="h-14 px-8 text-lg font-semibold gap-2 hover:scale-105 transition shadow-lg shadow-primary/25"
                                style={{
                                    background: "linear-gradient(90deg,#22C55E,#F97316)",
                                    border: "none",
                                    color: "white"
                                }}
                            >
                                Get Started as Candidate
                                <ArrowRight size={20} />
                            </Button>
                        </Link>

                        <Link to="/signup?role=RECRUITER">
                            <Button
                                variant="outline"
                                size="lg"
                                className="h-14 px-8 text-lg font-semibold hover:scale-105 transition"
                            >
                                Hire Talent
                            </Button>
                        </Link>
                    </div>

                    {/* TRUSTED BY */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.6 }}
                        className="mt-16 pt-8 max-w-3xl mx-auto"
                    >
                        <p className="text-sm text-gray-400 mb-6 uppercase tracking-widest font-semibold">
                            Trusted by innovative teams
                        </p>

                        <div className="flex flex-wrap justify-center gap-12 opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
                            <span className="text-xl font-bold flex items-center gap-2">
                                <Boxes size={24} /> Google
                            </span>
                            <span className="text-xl font-bold flex items-center gap-2">
                                <ShoppingBag size={24} /> Amazon
                            </span>
                            <span className="text-xl font-bold flex items-center gap-2">
                                <MonitorPlay size={24} /> Microsoft
                            </span>
                            <span className="text-xl font-bold flex items-center gap-2">
                                <CreditCard size={24} /> Stripe
                            </span>
                        </div>
                    </motion.div>
                </motion.div>
            </main>

            {/* FEATURES */}
            <section id="features" className="py-24 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
                            Powerful Features for Modern Hiring
                        </h2>
                        <p className="text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
                            Everything you need to find the perfect match using AI technology.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                        <FeatureCard
                            icon={<BrainCircuit className="text-green-500" size={24} />}
                            title="AI Resume Parsing"
                            desc="Extract skills and experience instantly."
                        />
                        <FeatureCard
                            icon={<Target className="text-blue-500" size={24} />}
                            title="Hyper Accurate Matching"
                            desc="Match candidates with jobs using AI scoring."
                        />
                        <FeatureCard
                            icon={<ShieldCheck className="text-emerald-500" size={24} />}
                            title="Verified Certificates"
                            desc="QR verification for candidate credentials."
                        />
                        <FeatureCard
                            icon={<Zap className="text-yellow-500" size={24} />}
                            title="AI Interviews"
                            desc="Conduct automated interview assessments."
                        />
                        <FeatureCard
                            icon={<LineChart className="text-indigo-500" size={24} />}
                            title="Career Insights"
                            desc="AI recommends skills to improve job chances."
                        />
                        <FeatureCard
                            icon={<Network className="text-purple-500" size={24} />}
                            title="Bias Free Hiring"
                            desc="Focus on skills instead of demographics."
                        />
                    </div>
                </div>
            </section>

            {/* CTA SECTION */}
            <section className="py-24 bg-primary relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 pointer-events-none">
                    <div className="absolute top-0 left-0 w-64 h-64 bg-white rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
                    <div className="absolute bottom-0 right-0 w-64 h-64 bg-white rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />
                </div>
                <div className="max-w-4xl mx-auto px-6 text-center text-white relative z-10">
                    <h2 className="text-4xl font-bold mb-6">Ready to Transform Your Hiring?</h2>
                    <p className="text-primary-foreground/80 text-lg mb-10 max-w-2xl mx-auto">
                        Join 2,000+ companies already using SkillMatch AI to find their next team members.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link to="/signup">
                            <Button size="lg" className="bg-white text-primary hover:bg-white/90 px-8 py-6 font-bold text-lg">
                                Create Free Account
                            </Button>
                        </Link>
                        <Link to="/contact">
                            <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10 px-8 py-6 font-bold text-lg">
                                Talk to Sales
                            </Button>
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
};

const FeatureCard = ({ icon, title, desc }) => (
    <div className="p-8 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#0f172a] shadow-lg hover:shadow-2xl hover:-translate-y-2 transition-all duration-300">
        <div className="mb-4 flex justify-center p-3 bg-gray-50 dark:bg-white/5 rounded-2xl w-fit mx-auto">
            {icon}
        </div>
        <h3 className="text-xl font-bold mb-3 text-center">
            {title}
        </h3>
        <p className="text-gray-500 dark:text-gray-400 text-sm text-center">
            {desc}
        </p>
    </div>
);

const SparklesIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="2"
        strokeLinecap="round" strokeLinejoin="round">
        <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3Z" />
    </svg>
);
