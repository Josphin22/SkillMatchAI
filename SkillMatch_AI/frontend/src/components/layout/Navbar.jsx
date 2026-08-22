import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, Sun, Moon } from 'lucide-react';
import { Button } from '../ui/Button';
import Logo from '../ui/Logo';
import { useThemeStore } from '../../store/themeStore';
import { useAuth } from '../../hooks/useAuth';

export default function Navbar() {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const theme = useThemeStore((state) => state.theme);
    const toggleTheme = useThemeStore((state) => state.toggleTheme);
    const { isAuthenticated, role } = useAuth();

    return (
        <nav className="fixed w-full top-0 z-50 bg-white/50 dark:bg-black/50 backdrop-blur-md border-b border-gray-100 dark:border-gray-800 transition-all">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                {/* Logo */}
                <div className="flex items-center">
                    <Link to="/">
                        <Logo size={36} />
                    </Link>
                </div>

                <div className="hidden md:flex space-x-8 text-sm font-medium text-gray-600 dark:text-gray-300">
                    <Link to="/#features" className="hover:text-primary transition-colors">
                        Features
                    </Link>
                    <Link to="/pricing" className="hover:text-primary transition-colors">
                        Pricing
                    </Link>
                    <Link to="/how-it-works" className="hover:text-primary transition-colors">
                        How it Works
                    </Link>
                    <Link to="/about" className="hover:text-primary transition-colors">
                        About
                    </Link>
                    <Link to="/contact" className="hover:text-primary transition-colors">
                        Contact
                    </Link>
                </div>

                {/* Right Section */}
                <div className="flex items-center gap-4">
                    {/* Theme Toggle */}
                    <button
                        onClick={toggleTheme}
                        className="p-2 rounded-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-cardDark text-gray-500 dark:text-gray-400 hover:text-primary transition-colors"
                    >
                        {theme === "light"
                            ? <Moon size={18} />
                            : <Sun size={18} />
                        }
                    </button>

                    {/* Login */}
                    <Link to="/login" className="hidden sm:block">
                        <Button variant="ghost">Log in</Button>
                    </Link>

                    {/* Signup */}
                    <Link to="/signup" className="hidden sm:block">
                        <Button>Sign up</Button>
                    </Link>

                    {/* Mobile Menu Button */}
                    <button
                        className="md:hidden p-2 text-gray-600 dark:text-gray-300"
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    >
                        {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}
            {isMobileMenuOpen && (
                <div className="md:hidden absolute top-16 left-0 w-full bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 shadow-lg py-4 px-4 flex flex-col gap-4">
                    <Link
                        to="/#features"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="text-gray-600 dark:text-gray-300 font-medium hover:text-primary"
                    >
                        Features
                    </Link>
                    <Link
                        to="/pricing"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="text-gray-600 dark:text-gray-300 font-medium hover:text-primary"
                    >
                        Pricing
                    </Link>
                    <Link
                        to="/how-it-works"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="text-gray-600 dark:text-gray-300 font-medium hover:text-primary"
                    >
                        How it Works
                    </Link>
                    <Link
                        to="/about"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="text-gray-600 dark:text-gray-300 font-medium hover:text-primary"
                    >
                        About
                    </Link>
                    <Link
                        to="/contact"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="text-gray-600 dark:text-gray-300 font-medium hover:text-primary"
                    >
                        Contact
                    </Link>

                    <div className="flex flex-col gap-2 pt-2 border-t border-gray-100 dark:border-gray-800 sm:hidden">
                        <Link to="/login" onClick={() => setIsMobileMenuOpen(false)}>
                            <Button variant="outline" className="w-full">
                                Log in
                            </Button>
                        </Link>
                        <Link to="/signup" onClick={() => setIsMobileMenuOpen(false)}>
                            <Button className="w-full">
                                Sign up
                            </Button>
                        </Link>
                    </div>
                </div>
            )}
        </nav>
    );
}
