import { Eye, Edit2, Trash2, ArrowUpDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EQUIPMENT_STATUS } from '../../utils/constants';
import RiskBadge from '../ai/RiskBadge';
import { formatDate, getDaysUntil } from '../../utils/formatters';

const EquipmentTable = ({ equipment = [], onEdit, onDelete }) => {
    if (!equipment.length) {
        return null;
    }

    return (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead>
                        <tr className="bg-slate-50 border-b border-slate-200">
                            {[
                                { label: 'ID', key: 'equipmentId' },
                                { label: 'Equipment', key: 'name' },
                                { label: 'Department', key: 'department' },
                                { label: 'Risk Score', key: 'riskScore' },
                                { label: 'Status', key: 'status' },
                                { label: 'Next Maintenance', key: 'nextMaintenanceDate' },
                                { label: 'Actions', key: 'actions', sortable: false },
                            ].map((col) => (
                                <th
                                    key={col.key}
                                    className="px-4 py-3 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider"
                                >
                                    {col.sortable !== false ? (
                                        <button className="flex items-center gap-1 hover:text-slate-700 transition-colors">
                                            {col.label}
                                            <ArrowUpDown className="w-3 h-3 text-slate-400" />
                                        </button>
                                    ) : col.label}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {equipment.map((eq) => {
                            const statusConfig = EQUIPMENT_STATUS[eq.status] || EQUIPMENT_STATUS.ACTIVE;
                            const daysToMaint = getDaysUntil(eq.nextMaintenanceDate);

                            return (
                                <tr
                                    key={eq._id}
                                    className="hover:bg-slate-50/60 transition-colors group"
                                >
                                    <td className="px-4 py-3.5 text-sm">
                                        <span className="font-mono text-xs font-bold text-slate-600 bg-slate-100 px-2 py-1 rounded">
                                            {eq.equipmentId}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3.5">
                                        <Link to={`/equipment/${eq._id}`} className="block">
                                            <p className="text-sm font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
                                                {eq.name}
                                            </p>
                                            <p className="text-xs text-slate-500 mt-0.5">
                                                {eq.manufacturer} · {eq.model}
                                            </p>
                                        </Link>
                                    </td>
                                    <td className="px-4 py-3.5 text-sm text-slate-600">
                                        {eq.department}
                                        <span className="text-slate-400 mx-1">·</span>
                                        <span className="text-xs text-slate-500">{eq.location}</span>
                                    </td>
                                    <td className="px-4 py-3.5">
                                        <RiskBadge score={eq.riskScore} showScore size="sm" />
                                    </td>
                                    <td className="px-4 py-3.5">
                                        <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold ${statusConfig.color}`}>
                                            {statusConfig.label}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3.5">
                                        <div>
                                            <span className="text-sm text-slate-700">
                                                {formatDate(eq.nextMaintenanceDate)}
                                            </span>
                                            {daysToMaint !== null && daysToMaint <= 7 && (
                                                <p className={`text-xs mt-0.5 ${
                                                    daysToMaint < 0
                                                        ? 'text-red-600 font-semibold'
                                                        : 'text-amber-600 font-medium'
                                                }`}>
                                                    {daysToMaint < 0
                                                        ? `${Math.abs(daysToMaint)}d overdue`
                                                        : daysToMaint === 0
                                                        ? 'Due today'
                                                        : `In ${daysToMaint} days`
                                                    }
                                                </p>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3.5">
                                        <div className="flex items-center gap-1">
                                            <Link
                                                to={`/equipment/${eq._id}`}
                                                className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                                                title="View details"
                                            >
                                                <Eye className="w-4 h-4" />
                                            </Link>
                                            {onEdit && (
                                                <button
                                                    onClick={() => onEdit(eq)}
                                                    className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                                                    title="Edit"
                                                >
                                                    <Edit2 className="w-4 h-4" />
                                                </button>
                                            )}
                                            {onDelete && (
                                                <button
                                                    onClick={() => onDelete(eq)}
                                                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                                                    title="Delete"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default EquipmentTable;