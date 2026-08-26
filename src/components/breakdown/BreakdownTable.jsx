import { AlertTriangle, Clock, CheckCircle2 } from 'lucide-react';
import { BREAKDOWN_SEVERITY, BREAKDOWN_STATUS } from '../../utils/constants';
import { formatDate, formatRelativeTime, truncateText } from '../../utils/formatters';
import Button from '../common/Button';

const BreakdownTable = ({ breakdowns = [], onUpdateStatus }) => {
    if (!breakdowns.length) return null;

    const getNextStatus = (current) => {
        const flow = {
            OPEN: 'IN_PROGRESS',
            IN_PROGRESS: 'RESOLVED',
        };
        return flow[current];
    };

    const getNextStatusLabel = (current) => {
        const labels = {
            OPEN: 'Start Work',
            IN_PROGRESS: 'Resolve',
        };
        return labels[current];
    };

    const getStatusIcon = (status) => {
        if (status === 'RESOLVED') return <CheckCircle2 className="w-3 h-3" />;
        if (status === 'OPEN') return <AlertTriangle className="w-3 h-3" />;
        return <Clock className="w-3 h-3" />;
    };

    return (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead>
                        <tr className="bg-slate-50 border-b border-slate-200">
                            <th className="px-4 py-3 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Equipment</th>
                            <th className="px-4 py-3 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Severity</th>
                            <th className="px-4 py-3 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Description</th>
                            <th className="px-4 py-3 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Reported</th>
                            <th className="px-4 py-3 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                            {onUpdateStatus && (
                                <th className="px-4 py-3 text-right text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Action</th>
                            )}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {breakdowns.map((bd) => {
                            const sevConfig = BREAKDOWN_SEVERITY[bd.severity] || BREAKDOWN_SEVERITY.MEDIUM;
                            const statusConfig = BREAKDOWN_STATUS[bd.status] || BREAKDOWN_STATUS.OPEN;
                            const nextStatus = getNextStatus(bd.status);

                            return (
                                <tr key={bd._id} className="hover:bg-slate-50/60 transition-colors">
                                    <td className="px-4 py-3.5 min-w-[180px]">
                                        <p className="text-sm font-semibold text-slate-900">{bd.equipment?.name || '-'}</p>
                                        <div className="flex items-center gap-1.5 mt-0.5">
                                            <span className="text-xs font-mono text-slate-500">{bd.equipment?.equipmentId || ''}</span>
                                            <span className="text-slate-300">·</span>
                                            <span className="text-xs text-slate-500">{bd.equipment?.department || ''}</span>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3.5">
                                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold ${sevConfig.color}`}>
                                            {sevConfig.label}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3.5 max-w-[320px]">
                                        <p className="text-sm text-slate-700" title={bd.description}>
                                            {truncateText(bd.description, 60)}
                                        </p>
                                        {bd.rootCause && bd.status !== 'OPEN' && (
                                            <p className="text-xs text-slate-500 mt-1 italic">
                                                Cause: {truncateText(bd.rootCause, 40)}
                                            </p>
                                        )}
                                    </td>
                                    <td className="px-4 py-3.5">
                                        <div>
                                            <p className="text-sm text-slate-700">{formatDate(bd.reportedDate)}</p>
                                            <p className="text-xs text-slate-400 mt-0.5">{formatRelativeTime(bd.reportedDate)}</p>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3.5">
                                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold ${statusConfig.color}`}>
                                            {getStatusIcon(bd.status)}
                                            {statusConfig.label}
                                        </span>
                                    </td>
                                    {onUpdateStatus && nextStatus && (
                                        <td className="px-4 py-3.5 text-right">
                                            <Button
                                                size="xs"
                                                variant={bd.status === 'IN_PROGRESS' ? 'success' : 'primary'}
                                                onClick={() => onUpdateStatus(bd, nextStatus)}
                                            >
                                                {getNextStatusLabel(bd.status)}
                                            </Button>
                                        </td>
                                    )}
                                    {onUpdateStatus && !nextStatus && (
                                        <td className="px-4 py-3.5 text-right text-xs text-slate-400">Closed</td>
                                    )}
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default BreakdownTable;