import React from 'react';
import { Link } from 'react-router-dom';
import Logo from '../ui/Logo';

export default function Footer() {
    return (
        <footer className="bg-white dark:bg-gray-950 border-t border-gray-100 dark:border-gray-900 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
                <div>
                    <div className="mb-6">
                        <Logo size={40} />
                    </div>
                    <p className="text-gray-500 dark:text-gray-400 text-sm mt-2">
                        Redefining the future of hiring with objective AI analysis.
                    </p>
                    <p className="text-gray-400 dark:text-gray-500 text-xs mt-4">
                        Made with ❤️ in India <br />
                        HQ: Bangalore, KA
                    </p>
                </div>
                <div>
                    <h4 className="font-bold text-gray-900 dark:text-white mb-4">Product</h4>
                    <ul className="space-y-2 text-gray-500 dark:text-gray-400 text-sm">
                        <li><Link to="/#features" className="hover:text-primary transition-colors">Features</Link></li>
                        <li><Link to="/pricing" className="hover:text-primary transition-colors">Pricing</Link></li>
                        <li><Link to="/how-it-works" className="hover:text-primary transition-colors">How it Works</Link></li>
                    </ul>
                </div>
                <div>
                    <h4 className="font-bold text-gray-900 dark:text-white mb-4">Company</h4>
                    <ul className="space-y-2 text-gray-500 dark:text-gray-400 text-sm">
                        <li><Link to="/about" className="hover:text-primary transition-colors">About</Link></li>
                        <li><Link to="/contact" className="hover:text-primary transition-colors">Contact</Link></li>
                        <li><Link to="/blog" className="hover:text-primary transition-colors">Blog</Link></li>
                    </ul>
                </div>
                <div>
                    <h4 className="font-bold text-gray-900 dark:text-white mb-4">Legal</h4>
                    <ul className="space-y-2 text-gray-500 dark:text-gray-400 text-sm">
                        <li><Link to="/privacy" className="hover:text-primary transition-colors">Privacy</Link></li>
                        <li><Link to="/terms" className="hover:text-primary transition-colors">Terms</Link></li>
                    </ul>
                </div>
            </div>
            <div className="max-w-7xl mx-auto mt-12 pt-8 border-t border-gray-100 dark:border-gray-900 text-center text-gray-400 text-sm">
                © 2026 SkillMatch AI. All rights reserved.
            </div>
        </footer>
    );
}
