import { Loader2 } from 'lucide-react';

const sizes = {
    xs: 'w-3 h-3 border-2',
    sm: 'w-4 h-4 border-2',
    md: 'w-6 h-6 border-3',
    lg: 'w-10 h-10 border-4',
    xl: 'w-16 h-16 border-4',
};

const textSizes = {
    xs: 'text-xs',
    sm: 'text-sm',
    md: 'text-sm',
    lg: 'text-base',
    xl: 'text-lg',
};

const Loader = ({ size = 'md', text, className = '', fullPage = false }) => {
    const content = (
        <div className={`flex flex-col items-center justify-center gap-3 ${className}`}>
            <div className="relative">
                <div className={`animate-spin rounded-full border-blue-200 ${sizes[size]} border-t-blue-600`} />
                <Loader2 className={`absolute inset-0 m-auto animate-spin text-blue-600 ${size === 'xs' || size === 'sm' ? 'w-0 h-0' : size === 'md' ? 'w-3 h-3' : size === 'lg' ? 'w-5 h-5' : 'w-8 h-8'}`} />
            </div>
            {text && <p className={`font-medium text-slate-500 ${textSizes[size]}`}>{text}</p>}
        </div>
    );

    if (fullPage) {
        return (
            <div className="min-h-[400px] flex items-center justify-center">
                {content}
            </div>
        );
    }

    return content;
};

export default Loader;