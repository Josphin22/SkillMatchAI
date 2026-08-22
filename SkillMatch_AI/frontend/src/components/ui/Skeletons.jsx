import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';
import { useTheme } from '../../hooks/useTheme';

export const CardSkeleton = ({ count = 1 }) => {
    const { themeMode } = useTheme();
    const isDark = themeMode === 'dark';

    return Array(count).fill(0).map((_, idx) => (
        <div key={idx} className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-100 dark:border-gray-700 shadow-sm animate-pulse">
            <div className="flex items-start justify-between mb-4">
                <div className="flex gap-4">
                    <Skeleton circle width={48} height={48} baseColor={isDark ? '#374151' : '#f3f4f6'} highlightColor={isDark ? '#4b5563' : '#e5e7eb'} />
                    <div>
                        <Skeleton width={150} height={20} className="mb-2" baseColor={isDark ? '#374151' : '#f3f4f6'} highlightColor={isDark ? '#4b5563' : '#e5e7eb'} />
                        <Skeleton width={100} height={14} baseColor={isDark ? '#374151' : '#f3f4f6'} highlightColor={isDark ? '#4b5563' : '#e5e7eb'} />
                    </div>
                </div>
            </div>
            <Skeleton count={2} className="mb-2" baseColor={isDark ? '#374151' : '#f3f4f6'} highlightColor={isDark ? '#4b5563' : '#e5e7eb'} />
            <div className="flex gap-2 mt-4">
                <Skeleton width={60} height={24} borderRadius={12} baseColor={isDark ? '#374151' : '#f3f4f6'} highlightColor={isDark ? '#4b5563' : '#e5e7eb'} />
                <Skeleton width={60} height={24} borderRadius={12} baseColor={isDark ? '#374151' : '#f3f4f6'} highlightColor={isDark ? '#4b5563' : '#e5e7eb'} />
            </div>
        </div>
    ));
};

export const TableRowSkeleton = ({ count = 5, columns = 4 }) => {
    const { themeMode } = useTheme();
    const isDark = themeMode === 'dark';

    return Array(count).fill(0).map((_, idx) => (
        <tr key={idx} className="border-b border-gray-100 dark:border-gray-800">
            {Array(columns).fill(0).map((_, colIdx) => (
                <td key={colIdx} className="px-6 py-4">
                    <Skeleton height={20} width={colIdx === 0 ? 120 : (colIdx === columns - 1 ? 60 : 80)} baseColor={isDark ? '#374151' : '#f3f4f6'} highlightColor={isDark ? '#4b5563' : '#e5e7eb'} />
                </td>
            ))}
        </tr>
    ));
};
