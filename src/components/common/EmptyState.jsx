import { FileX, SearchX, Package, AlertCircle } from 'lucide-react';

const icons = {
    empty: Package,
    search: SearchX,
    error: AlertCircle,
    none: FileX,
};

const EmptyState = ({
    title = 'No data',
    description = 'There is no data to display at this time.',
    type = 'empty',
    action,
    icon: CustomIcon,
    className = '',
}) => {
    const Icon = CustomIcon || icons[type] || Package;

    return (
        <div className={`flex flex-col items-center justify-center py-12 px-6 text-center ${className}`}>
            <div className="w-16 h-16 mb-4 rounded-2xl bg-slate-100 flex items-center justify-center">
                <Icon className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="text-lg font-semibold text-slate-700 mb-1">{title}</h3>
            <p className="text-sm text-slate-500 max-w-sm mb-5">{description}</p>
            {action && <div>{action}</div>}
        </div>
    );
};

export default EmptyState;