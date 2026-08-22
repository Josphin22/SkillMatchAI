import React from 'react';
import logo from '../../assets/images/skillmatch-logo.jpeg';

export const Watermark = () => {
    return (
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none opacity-[0.05] dark:opacity-[0.03]">
            {/* Tiled Grid of Logos */}
            <div className="absolute inset-0 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-x-24 gap-y-32 p-10 -rotate-12 scale-110">
                {Array.from({ length: 96 }).map((_, i) => (
                    <div key={i} className="flex flex-col items-center justify-center gap-2">
                        <img
                            src={logo}
                            alt=""
                            className="w-12 md:w-16 h-auto object-contain rounded-lg shadow-sm"
                        />
                        <span className="text-[6px] font-black uppercase tracking-widest text-primary/40">
                            SkillMatch AI
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Watermark;
