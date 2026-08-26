import { getRiskLevel } from '../../utils/risk';
import { RISK_LEVELS } from '../../utils/constants';

const RiskBadge = ({ score, showScore = false, size = 'md' }) => {
    const level = getRiskLevel(score);
    const config = RISK_LEVELS[level];

    const sizeClasses = {
        xs: 'text-[10px] px-1.5 py-0.5',
        sm: 'text-xs px-2 py-0.5',
        md: 'text-xs px-2.5 py-1',
        lg: 'text-sm px-3 py-1.5',
    };

    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-md font-semibold ${config.color} ${sizeClasses[size]}`}
        >
            {showScore && (
                <span className="font-bold">{score}</span>
            )}
            <span className="capitalize">{config.label.toLowerCase()}</span>
        </span>
    );
};

export const RiskScoreDisplay = ({ score, size = 'lg' }) => {
    const level = getRiskLevel(score);
    const config = RISK_LEVELS[level];
    const pct = Math.min(100, Math.max(0, score || 0));

    return (
        <div className={`flex flex-col items-center p-6 rounded-2xl bg-gradient-to-br ring-1 ${config.ring} ${
            level === 'CRITICAL' ? 'from-red-50 to-orange-50' :
            level === 'HIGH' ? 'from-orange-50 to-amber-50' :
            level === 'MEDIUM' ? 'from-amber-50 to-yellow-50' :
            'from-green-50 to-emerald-50'
        }`}>
            <div className={`relative w-${size === 'lg' ? '28' : '20'} h-${size === 'lg' ? '28' : '20'} flex items-center justify-center`}>
                <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="42" fill="none" stroke="#e2e8f0" strokeWidth="10" />
                    <circle
                        cx="50" cy="50" r="42" fill="none"
                        className={`${config.bar} transition-all duration-1000`}
                        stroke="currentColor"
                        strokeWidth="10"
                        strokeLinecap="round"
                        strokeDasharray={`${(pct / 100) * 264} 264`}
                        style={{
                            color:
                                level === 'CRITICAL' ? '#ef4444' :
                                level === 'HIGH' ? '#f97316' :
                                level === 'MEDIUM' ? '#f59e0b' :
                                '#10b981'
                        }}
                    />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className={`${size === 'lg' ? 'text-4xl' : 'text-2xl'} font-bold ${config.color.split(' ')[1].replace('text-', 'text-')}`}>
                        {score}
                    </span>
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">/ 100</span>
                </div>
            </div>
            <div className={`mt-4 inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${config.color}`}>
                {config.label.toUpperCase()} RISK
            </div>
        </div>
    );
};

export default RiskBadge;