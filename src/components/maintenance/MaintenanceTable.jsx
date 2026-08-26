import { CheckCircle, Clock, Calendar } from 'lucide-react';
import { MAINTENANCE_STATUS, MAINTENANCE_TYPE } from '../../utils/constants';
import { formatDate } from '../../utils/formatters';
import Button from '../common/Button';

const MaintenanceTable = ({ maintenance = [], onUpdateStatus }) => {
    if (!maintenance.length) return null;

    const getNextStatus = (current) => {
        const flow = {
            SCHEDULED: 'IN_PROGRESS',
            IN_PROGRESS: 'COMPLETED',
        };
        return flow[current];
    };

    const getNextStatusLabel = (current) => {
        const labels = {
            SCHEDULED: 'Start',
            IN_PROGRESS: 'Complete',
        };
        return labels[current];
    };

    return (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead>
                        <tr className="bg-slate-50 border-b border-slate-200">
                            <th className="px-4 py-3 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Equipment</th>
                            <th className="px-4 py-3 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Type</th>
                            <th className="px-4 py-3 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Scheduled Date</th>
                            <th className="px-4 py-3 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Completed</th>
                            <th className="px-4 py-3 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Engineer</th>
                            <th className="px-4 py-3 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                            {onUpdateStatus && (
                                <th className="px-4 py-3 text-right text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Action</th>
                            )}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {maintenance.map((m) => {
                            const statusConfig = MAINTENANCE_STATUS[m.status] || MAINTENANCE_STATUS.SCHEDULED;
                            const typeConfig = MAINTENANCE_TYPE[m.type] || MAINTENANCE_TYPE.PREVENTIVE;
                            const nextStatus = getNextStatus(m.status);

                            return (
                                <tr key={m._id} className="hover:bg-slate-50/60 transition-colors">
                                    <td className="px-4 py-3.5">
                                        <p className="text-sm font-semibold text-slate-900">{m.equipment?.name || '-'}</p>
                                        <p className="text-xs text-slate-500 mt-0.5 font-mono">{m.equipment?.equipmentId || ''}</p>
                                    </td>
                                    <td className="px-4 py-3.5">
                                        <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold ${typeConfig.color}`}>
                                            {typeConfig.label}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3.5">
                                        <div className="flex items-center gap-1.5 text-sm text-slate-700">
                                            <Calendar className="w-3.5 h-3.5 text-slate-400" />
                                            {formatDate(m.scheduledDate)}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3.5">
                                        {m.completedDate ? (
                                            <div className="flex items-center gap-1.5 text-sm text-slate-700">
                                                <CheckCircle className="w-3.5 h-3.5 text-green-500" />
                                                {formatDate(m.completedDate)}
                                            </div>
                                        ) : (
                                            <span className="text-sm text-slate-400">—</span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3.5 text-sm text-slate-700">
                                        {m.engineer || (
                                            <span className="text-slate-400 text-xs">Unassigned</span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3.5">
                                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold ${statusConfig.color}`}>
                                            {m.status === 'IN_PROGRESS' && <Clock className="w-3 h-3 animate-pulse" />}
                                            {statusConfig.label}
                                        </span>
                                    </td>
                                    {onUpdateStatus && nextStatus && (
                                        <td className="px-4 py-3.5 text-right">
                                            <Button
                                                size="xs"
                                                variant={m.status === 'IN_PROGRESS' ? 'success' : 'primary'}
                                                onClick={() => onUpdateStatus(m, nextStatus)}
                                            >
                                                {getNextStatusLabel(m.status)}
                                            </Button>
                                        </td>
                                    )}
                                    {onUpdateStatus && !nextStatus && (
                                        <td className="px-4 py-3.5 text-right text-xs text-slate-400">Done</td>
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

export default MaintenanceTable;