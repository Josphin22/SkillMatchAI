import React from "react";
import { motion } from "framer-motion";
import { Mail, Phone, MapPin, Send } from "lucide-react";
import ParticleNetwork from "../../components/three/ParticleNetwork";
import { Button } from "../../components/ui/Button";

export default function Contact() {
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
                        Contact Us
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3 }}
                        className="text-lg text-gray-500 dark:text-gray-400 max-w-2xl mx-auto"
                    >
                        Have questions about SkillMatch AI? Our team is here to help you revolutionize your hiring process.
                    </motion.p>
                </div>

                <div className="grid lg:grid-cols-2 gap-16">
                    {/* Contact Information */}
                    <motion.div
                        initial={{ opacity: 0, x: -50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.8 }}
                        className="space-y-8"
                    >
                        <div className="flex items-start gap-6">
                            <div className="p-4 bg-primary/10 rounded-2xl text-primary">
                                <Mail size={24} />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold mb-1">Email Us</h3>
                                <p className="text-gray-500 dark:text-gray-400">support@skillmatch.ai</p>
                                <p className="text-gray-500 dark:text-gray-400">sales@skillmatch.ai</p>
                            </div>
                        </div>

                        <div className="flex items-start gap-6">
                            <div className="p-4 bg-green-500/10 rounded-2xl text-green-500">
                                <Phone size={24} />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold mb-1">Call Us</h3>
                                <p className="text-gray-500 dark:text-gray-400">+91 (800) 123-4567</p>
                                <p className="text-gray-500 dark:text-gray-400">Mon-Sat from 9am to 6pm IST</p>
                            </div>
                        </div>

                        <div className="flex items-start gap-6">
                            <div className="p-4 bg-orange-500/10 rounded-2xl text-orange-500">
                                <MapPin size={24} />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold mb-1">Visit Our HQ</h3>
                                <p className="text-gray-500 dark:text-gray-400">102, Innovation Hub, Brigade Road</p>
                                <p className="text-gray-500 dark:text-gray-400">Bangalore, Karnataka 560001, India</p>
                            </div>
                        </div>
                    </motion.div>

                    {/* Contact Form */}
                    <motion.div
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.8 }}
                        className="p-8 rounded-3xl border border-gray-200 dark:border-gray-800 bg-white/50 dark:bg-[#0f172a]/50 backdrop-blur-xl shadow-2xl"
                    >
                        <form className="space-y-6">
                            <div className="grid md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">First Name</label>
                                    <input
                                        type="text"
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 focus:ring-2 focus:ring-primary outline-none transition"
                                        placeholder="Arjun"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Last Name</label>
                                    <input
                                        type="text"
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 focus:ring-2 focus:ring-primary outline-none transition"
                                        placeholder="Reddy"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium">Email Address</label>
                                <input
                                    type="email"
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 focus:ring-2 focus:ring-primary outline-none transition"
                                    placeholder="arjun@example.in"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium">Subject</label>
                                <select className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 focus:ring-2 focus:ring-primary outline-none transition">
                                    <option>General Inquiry</option>
                                    <option>Technical Support</option>
                                    <option>Sales & Partnerships</option>
                                    <option>Other</option>
                                </select>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium">Message</label>
                                <textarea
                                    rows="5"
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 focus:ring-2 focus:ring-primary outline-none transition"
                                    placeholder="How can we help you today?"
                                ></textarea>
                            </div>

                            <Button className="w-full py-6 text-lg font-bold gap-2">
                                Send Message
                                <Send size={20} />
                            </Button>
                        </form>
                    </motion.div>
                </div>
            </section>
        </div>
    );
}
