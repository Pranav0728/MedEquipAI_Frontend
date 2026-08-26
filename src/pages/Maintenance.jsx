import { useEffect, useState } from 'react';
import { Plus, Wrench, AlertCircle, RefreshCw } from 'lucide-react';
import * as maintenanceService from '../services/maintenanceService';
import * as equipmentService from '../services/equipmentService';
import Button from '../components/common/Button';
import Loader from '../components/common/Loader';
import EmptyState from '../components/common/EmptyState';
import MaintenanceTable from '../components/maintenance/MaintenanceTable';
import Modal from '../components/common/Modal';
import { MAINTENANCE_STATUS, MAINTENANCE_TYPE } from '../utils/constants';
import { useForm } from 'react-hook-form';

const Maintenance = () => {
    const [records, setRecords] = useState([]);
    const [equipment, setEquipment] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [filter, setFilter] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [updatingId, setUpdatingId] = useState(null);

    const load = async () => {
        setLoading(true); setError('');
        try {
            const [r, e] = await Promise.all([maintenanceService.getAllMaintenance(filter ? { status: filter } : {}), equipmentService.getAllEquipment()]);
            setRecords(r); setEquipment(e);
        } catch (err) { setError(err.response?.data?.message || 'Unable to load maintenance.'); }
        finally { setLoading(false); }
    };

    useEffect(() => { load(); }, [filter]);

    const { register, handleSubmit, reset, formState: { errors } } = useForm({
        defaultValues: { equipment: '', type: 'PREVENTIVE', scheduledDate: new Date(Date.now() + 7 * 864e5).toISOString().split('T')[0], engineer: '', status: 'SCHEDULED', notes: '' }
    });

    const onSubmit = async (data) => {
        setSubmitting(true);
        try {
            await maintenanceService.createMaintenance(data);
            reset(); setShowModal(false); load();
        } catch (e) { alert(e.response?.data?.message || 'Failed.'); }
        finally { setSubmitting(false); }
    };

    const updateStatus = async (record, nextStatus) => {
        setUpdatingId(record._id);
        try {
            const patch = { status: nextStatus };
            if (nextStatus === 'COMPLETED' && !record.completedDate) patch.completedDate = new Date().toISOString();
            await maintenanceService.updateMaintenance(record._id, patch);
            load();
        } catch (e) { alert(e.response?.data?.message || 'Update failed.'); }
        finally { setUpdatingId(null); }
    };

    const statusCounts = records.reduce((acc, r) => { acc[r.status] = (acc[r.status] || 0) + 1; return acc; }, {});
    const ic = 'w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500';

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Maintenance Management</h1>
                    <p className="text-slate-500 mt-1 text-sm">Schedule, track, and complete preventive and corrective equipment maintenance</p>
                </div>
                <Button leftIcon={Plus} onClick={() => setShowModal(true)}>Schedule Maintenance</Button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                    { key: '', label: 'All Records', color: 'bg-blue-50 text-blue-700 border-blue-100', icon: Wrench, count: records.length },
                    { key: 'SCHEDULED', label: 'Scheduled', color: 'bg-indigo-50 text-indigo-700 border-indigo-100', count: statusCounts.SCHEDULED || 0 },
                    { key: 'IN_PROGRESS', label: 'In Progress', color: 'bg-amber-50 text-amber-700 border-amber-100', count: statusCounts.IN_PROGRESS || 0 },
                    { key: 'OVERDUE', label: 'Overdue', color: 'bg-red-50 text-red-700 border-red-100', icon: AlertCircle, count: statusCounts.OVERDUE || 0 },
                ].map((t) => {
                    const Ic = t.icon || Wrench;
                    const active = filter === t.key;
                    return (
                        <button key={t.key} onClick={() => setFilter(active ? '' : t.key)}
                            className={`p-4 rounded-xl border text-left transition-all ${active ? `${t.color} shadow-md ring-2 ring-offset-1 ring-current/20 scale-[1.02]` : 'bg-white border-slate-200 hover:shadow-sm'}`}>
                            <div className="flex items-center justify-between mb-2">
                                <div className={`p-2 rounded-lg ${active ? 'bg-white/60' : 'bg-slate-50'}`}><Ic className="w-4 h-4" /></div>
                                {t.key === 'OVERDUE' && (statusCounts.OVERDUE || 0) > 0 && <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />}
                            </div>
                            <p className="text-2xl font-bold">{t.count}</p>
                            <p className="text-xs mt-1 opacity-80">{t.label}</p>
                        </button>
                    );
                })}
            </div>

            {error && <div className="p-4 rounded-xl bg-red-50 border border-red-100 flex items-start gap-3"><AlertCircle className="w-5 h-5 text-red-500 mt-0.5" /><div><p className="text-sm font-medium text-red-800">{error}</p><Button size="xs" variant="ghost" onClick={load} className="mt-1 !p-0 text-red-600">Retry</Button></div></div>}

            {loading ? <Loader fullPage text="Loading maintenance records..." />
                : records.length === 0 ? <EmptyState title="No maintenance records" description={filter ? "No records match this filter." : "Start by scheduling the first maintenance task."} type="empty" action={<Button leftIcon={Plus} onClick={() => setShowModal(true)}>Schedule Maintenance</Button>} />
                : <MaintenanceTable maintenance={records} onUpdateStatus={updatingId ? null : updateStatus} />}

            <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Schedule Maintenance" size="md">
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="col-span-2">
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Equipment *</label>
                            <select {...register('equipment', { required: true })} className={ic}>
                                <option value="">Select equipment...</option>
                                {equipment.map((eq) => <option key={eq._id} value={eq._id}>{eq.equipmentId} — {eq.name} ({eq.department})</option>)}
                            </select>
                            {errors.equipment && <p className="mt-1 text-xs text-red-600">Equipment is required</p>}
                        </div>
                        <div><label className="block text-sm font-medium text-slate-700 mb-1.5">Type</label>
                            <select {...register('type')} className={ic}><option value="PREVENTIVE">Preventive</option><option value="CORRECTIVE">Corrective</option></select>
                        </div>
                        <div><label className="block text-sm font-medium text-slate-700 mb-1.5">Status</label>
                            <select {...register('status')} className={ic}><option value="SCHEDULED">Scheduled</option><option value="IN_PROGRESS">In Progress</option><option value="COMPLETED">Completed</option></select>
                        </div>
                        <div><label className="block text-sm font-medium text-slate-700 mb-1.5">Scheduled Date *</label>
                            <input type="date" {...register('scheduledDate', { required: true })} className={ic} />
                            {errors.scheduledDate && <p className="mt-1 text-xs text-red-600">Date is required</p>}
                        </div>
                        <div><label className="block text-sm font-medium text-slate-700 mb-1.5">Engineer</label>
                            <input {...register('engineer')} placeholder="Service engineer name" className={ic} />
                        </div>
                    </div>
                    <div><label className="block text-sm font-medium text-slate-700 mb-1.5">Notes</label>
                        <textarea rows="3" {...register('notes')} placeholder="Maintenance details..." className={`${ic} resize-none`} />
                    </div>
                    <div className="flex justify-end gap-3 pt-1">
                        <Button variant="secondary" type="button" onClick={() => setShowModal(false)}>Cancel</Button>
                        <Button type="submit" loading={submitting}>Schedule Maintenance</Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default Maintenance;