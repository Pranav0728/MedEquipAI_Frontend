import { Loader2 } from 'lucide-react';

const variants = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500/30 disabled:bg-blue-400',
    secondary: 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50 focus:ring-slate-400/30',
    danger: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500/30 disabled:bg-red-400',
    success: 'bg-green-600 text-white hover:bg-green-700 focus:ring-green-500/30',
    ghost: 'text-slate-600 hover:bg-slate-100 focus:ring-slate-400/30',
    outline: 'border border-blue-600 text-blue-600 hover:bg-blue-50 focus:ring-blue-500/30',
};

const sizes = {
    xs: 'px-2.5 py-1.5 text-xs gap-1',
    sm: 'px-3 py-1.5 text-sm gap-1.5',
    md: 'px-4 py-2 text-sm gap-2',
    lg: 'px-6 py-3 text-base gap-2.5',
};

const Button = ({
    children,
    variant = 'primary',
    size = 'md',
    loading = false,
    disabled = false,
    type = 'button',
    className = '',
    onClick,
    leftIcon: LeftIcon,
    rightIcon: RightIcon,
    fullWidth = false,
    ...props
}) => {
    const baseClass = `inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-4 shadow-sm ${fullWidth ? 'w-full' : ''}`;

    return (
        <button
            type={type}
            className={`${baseClass} ${variants[variant]} ${sizes[size]} ${loading || disabled ? 'cursor-not-allowed opacity-75' : ''} ${className}`}
            disabled={loading || disabled}
            onClick={onClick}
            {...props}
        >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {!loading && LeftIcon && <LeftIcon className={`${size === 'xs' ? 'w-3 h-3' : size === 'sm' ? 'w-4 h-4' : 'w-5 h-5'}`} />}
            {children}
            {RightIcon && <RightIcon className={`${size === 'xs' ? 'w-3 h-3' : size === 'sm' ? 'w-4 h-4' : 'w-5 h-5'}`} />}
        </button>
    );
};

export default Button;