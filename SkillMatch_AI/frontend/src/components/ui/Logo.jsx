import React from 'react';
import logo from '../../assets/images/skillmatch-logo.jpeg';

export default function Logo({ size = 40, className = '', showText = true, variant = 'default' }) {
    const isWhite = variant === 'white';

    return (
        <div className={`flex items-center gap-3 ${className}`}>
            <div className={`flex items-center justify-center p-1 rounded-xl bg-white shadow-sm border border-gray-100 dark:border-transparent`}>
                <img
                    src={logo}
                    alt="SkillMatch AI"
                    style={{ width: size - 8, height: size - 8 }}
                    className="object-contain"
                />
            </div>
            {showText && (
                <span className={`font-black tracking-tight ${size > 40 ? 'text-2xl' : 'text-lg'} ${isWhite
                        ? 'text-white'
                        : 'bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent'
                    }`}>
                    SkillMatch AI
                </span>
            )}
        </div>
    );
}
