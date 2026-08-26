import { ArrowDownRight, ArrowUpRight } from 'lucide-react';

const StatCard = ({ title, value, icon: Icon, trend, trendUp, color = 'blue', description }) => {
    const colorClasses = {
        blue: {
            bg: 'bg-blue-50',
            text: 'text-blue-600',
            ring: 'ring-blue-500/10',
            iconBg: 'bg-blue-600/10',
        },
        green: {
            bg: 'bg-green-50',
            text: 'text-green-600',
            ring: 'ring-green-500/10',
            iconBg: 'bg-green-600/10',
        },
        amber: {
            bg: 'bg-amber-50',
            text: 'text-amber-600',
            ring: 'ring-amber-500/10',
            iconBg: 'bg-amber-600/10',
        },
        red: {
            bg: 'bg-red-50',
            text: 'text-red-600',
            ring: 'ring-red-500/10',
            iconBg: 'bg-red-600/10',
        },
        purple: {
            bg: 'bg-purple-50',
            text: 'text-purple-600',
            ring: 'ring-purple-500/10',
            iconBg: 'bg-purple-600/10',
        },
        indigo: {
            bg: 'bg-indigo-50',
            text: 'text-indigo-600',
            ring: 'ring-indigo-500/10',
            iconBg: 'bg-indigo-600/10',
        },
    };

    const colors = colorClasses[color] || colorClasses.blue;

    return (
        <div className={`bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow duration-200 ring-1 ${colors.ring}`}>
            <div className="flex items-start justify-between mb-3">
                <div>
                    <p className="text-sm font-medium text-slate-500">{title}</p>
                    {description && (
                        <p className="text-xs text-slate-400 mt-0.5">{description}</p>
                    )}
                </div>
                <div className={`p-2.5 rounded-xl ${colors.iconBg}`}>
                    <Icon className={`w-5 h-5 ${colors.text}`} />
                </div>
            </div>
            <div className="flex items-end gap-3">
                <p className="text-2xl lg:text-3xl font-bold text-slate-900 tracking-tight">
                    {value}
                </p>
                {trend !== undefined && (
                    <div className={`flex items-center gap-0.5 text-xs font-semibold mb-1 ${
                        trendUp ? 'text-green-600' : 'text-red-600'
                    }`}>
                        {trendUp ? (
                            <ArrowUpRight className="w-3.5 h-3.5" />
                        ) : (
                            <ArrowDownRight className="w-3.5 h-3.5" />
                        )}
                        {trend}
                    </div>
                )}
            </div>
        </div>
    );
};

export default StatCard;