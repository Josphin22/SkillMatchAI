import React from 'react';
import logo from '../../assets/images/skillmatch-logo.jpeg';

export default function AppLoader() {
    return (
        <div className="flex flex-col items-center justify-center h-screen bg-surface dark:bg-gray-950">
            <img src={logo} className="w-20 h-20 object-contain animate-pulse bg-transparent" alt="SkillMatch AI Loading" />
            <p className="mt-4 text-sm font-medium text-gray-400 dark:text-gray-500">
                Initializing SkillMatch AI...
            </p>
        </div>
    );
}
