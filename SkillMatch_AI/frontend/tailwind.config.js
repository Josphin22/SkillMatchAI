/** @type {import('tailwindcss').Config} */
import colors from 'tailwindcss/colors';

export default {
    darkMode: "class",
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            fontFamily: {
                sans: ['Times New Roman', 'serif'],
                serif: ['Times New Roman', 'serif']
            },
            colors: {
                primary: "#22C55E",
                primaryDark: "#16A34A",
                primaryLight: "#DCFCE7",

                accent: "#F97316",
                accentDark: "#EA580C",
                accentLight: "#FFEDD5",

                bgDark: "#0B1220",
                cardDark: "#1F2937",
                sidebarDark: "#111827",
                surface: "#FFFFFF",
            }
        }
    },
    plugins: [],
}
