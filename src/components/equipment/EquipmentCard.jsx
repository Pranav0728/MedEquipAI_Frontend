import { MoreVertical, Calendar, MapPin, AlertTriangle } from 'lucide-react';
import { EQUIPMENT_STATUS, EQUIPMENT_CRITICALITY } from '../../utils/constants';
import { Link } from 'react-router-dom';
import RiskBadge from '../ai/RiskBadge';
import { formatDate, getDaysUntil, truncateText } from '../../utils/formatters';

const EquipmentCard = ({ equipment, onAction }) => {
    const statusConfig = EQUIPMENT_STATUS[equipment.status] || EQUIPMENT_STATUS.ACTIVE;
    const critConfig = EQUIPMENT_CRITICALITY[equipment.criticality] || EQUIPMENT_CRITICALITY.MEDIUM;
    const daysUntilMaintenance = getDaysUntil(equipment.nextMaintenanceDate);

    const isMaintenanceUrgent = daysUntilMaintenance !== null && daysUntilMaintenance <= 7;

    return (
        <Link
            to={`/equipment/${equipment._id}`}
            className="group bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-lg transition-all duration-200 overflow-hidden"
        >
            <div className={`h-1.5 w-full ${
                equipment.riskLevel === 'CRITICAL' ? 'bg-red-500' :
                equipment.riskLevel === 'HIGH' ? 'bg-orange-500' :
                equipment.riskLevel === 'MEDIUM' ? 'bg-yellow-500' :
                'bg-green-500'
            }`} />
            <div className="p-5">
                <div className="flex items-start justify-between mb-3">
                    <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-1">
                            <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                                {equipment.equipmentId}
                            </span>
                        </div>
                        <h3 className="font-semibold text-slate-900 truncate group-hover:text-blue-600 transition-colors">
                            {equipment.name}
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                            {equipment.manufacturer} · {equipment.model}
                        </p>
                    </div>
                    {onAction && (
                        <button
                            onClick={(e) => {
                                e.preventDefault();
                                onAction(equipment);
                            }}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                        >
                            <MoreVertical className="w-4 h-4" />
                        </button>
                    )}
                </div>

                <div className="flex flex-wrap gap-1.5 mb-4">
                    <RiskBadge score={equipment.riskScore} showScore size="sm" />
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold ${statusConfig.color}`}>
                        {statusConfig.label}
                    </span>
                </div>

                <div className="space-y-2 pt-3 border-t border-slate-100">
                    <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-500 flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5" />
                            Location
                        </span>
                        <span className="font-medium text-slate-700">
                            {truncateText(`${equipment.department} · ${equipment.location}`, 25)}
                        </span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-500 flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5" />
                            Next Maintenance
                        </span>
                        <span className={`font-medium ${isMaintenanceUrgent ? 'text-red-600' : 'text-slate-700'}`}>
                            {formatDate(equipment.nextMaintenanceDate)}
                            {isMaintenanceUrgent && daysUntilMaintenance !== null && daysUntilMaintenance >= 0 && (
                                <span className="ml-1.5 text-[10px]">
                                    ({daysUntilMaintenance === 0 ? 'Today' : `${daysUntilMaintenance}d`})
                                </span>
                            )}
                            {daysUntilMaintenance < 0 && (
                                <span className="ml-1.5 inline-flex items-center gap-0.5 text-red-600">
                                    <AlertTriangle className="w-3 h-3" />
                                    Overdue
                                </span>
                            )}
                        </span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-500">Criticality</span>
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold ${critConfig.color}`}>
                            {critConfig.label}
                        </span>
                    </div>
                </div>
            </div>
        </Link>
    );
};

export default EquipmentCard;