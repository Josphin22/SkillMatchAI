import { useUiStore } from '../store/uiStore';
import { useEffect } from 'react';

export const useTheme = () => {
    const { themeMode, toggleTheme } = useUiStore();

    // Initialize theme based on system preference or saved state if needed
    useEffect(() => {
        if (themeMode === 'dark') {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    }, [themeMode]);

    return { themeMode, toggleTheme };
};
