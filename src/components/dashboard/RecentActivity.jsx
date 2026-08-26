import { AlertTriangle, Wrench, Clock } from 'lucide-react';
import { BREAKDOWN_SEVERITY, BREAKDOWN_STATUS } from '../../utils/constants';
import { formatRelativeTime } from '../../utils/formatters';
import { Link } from 'react-router-dom';

const RecentActivity = ({ breakdowns }) => {
    const items = breakdowns?.slice(0, 8) || [];

    if (!items.length) {
        return (
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                <div className="mb-4">
                    <h3 className="text-base font-semibold text-slate-900">Recent Breakdowns</h3>
                </div>
                <div className="py-8 text-center text-sm text-slate-500">
                    No recent breakdowns reported.
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                <div>
                    <h3 className="text-base font-semibold text-slate-900">Recent Breakdowns</h3>
                    <p className="text-xs text-slate-500 mt-0.5">Latest reported equipment issues</p>
                </div>
                <Link
                    to="/breakdowns"
                    className="text-xs font-semibold text-blue-600 hover:text-blue-700"
                >
                    View all →
                </Link>
            </div>
            <div className="divide-y divide-slate-100">
                {items.map((bd) => {
                    const sevConfig = BREAKDOWN_SEVERITY[bd.severity] || BREAKDOWN_SEVERITY.MEDIUM;
                    const statusConfig = BREAKDOWN_STATUS[bd.status] || BREAKDOWN_STATUS.OPEN;

                    return (
                        <Link
                            key={bd._id}
                            to={`/equipment/${bd.equipment?._id || bd.equipment}`}
                            className="flex items-start gap-3 px-5 py-4 hover:bg-slate-50 transition-colors"
                        >
                            <div className={`p-2 rounded-lg flex-shrink-0 ${
                                bd.severity === 'CRITICAL' || bd.severity === 'HIGH'
                                    ? 'bg-red-50'
                                    : bd.severity === 'MEDIUM'
                                    ? 'bg-yellow-50'
                                    : 'bg-green-50'
                            }`}>
                                {bd.status === 'OPEN' || bd.status === 'IN_PROGRESS' ? (
                                    <AlertTriangle className={`w-4 h-4 ${
                                        bd.severity === 'CRITICAL' || bd.severity === 'HIGH'
                                            ? 'text-red-600'
                                            : bd.severity === 'MEDIUM'
                                            ? 'text-yellow-600'
                                            : 'text-green-600'
                                    }`} />
                                ) : (
                                    <Wrench className="w-4 h-4 text-slate-500" />
                                )}
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0">
                                        <p className="text-sm font-semibold text-slate-900 truncate">
                                            {bd.equipment?.name || 'Unknown Equipment'}
                                        </p>
                                        <p className="text-xs text-slate-500 mt-0.5">
                                            {bd.equipment?.department || '-'} · {bd.equipment?.equipmentId || ''}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-1.5 flex-shrink-0">
                                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${sevConfig.color}`}>
                                            {sevConfig.label}
                                        </span>
                                    </div>
                                </div>
                                <p className="text-xs text-slate-600 mt-2 line-clamp-1">{bd.description}</p>
                                <div className="flex items-center gap-3 mt-2">
                                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${statusConfig.color}`}>
                                        {statusConfig.label}
                                    </span>
                                    <span className="inline-flex items-center gap-1 text-[10px] text-slate-400">
                                        <Clock className="w-3 h-3" />
                                        {formatRelativeTime(bd.reportedDate)}
                                    </span>
                                </div>
                            </div>
                        </Link>
                    );
                })}
            </div>
        </div>
    );
};

export default RecentActivity;