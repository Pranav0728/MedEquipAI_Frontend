import { useEffect, useState } from 'react';
import { Plus, AlertTriangle, AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import * as breakdownService from '../services/breakdownService';
import * as equipmentService from '../services/equipmentService';
import Button from '../components/common/Button';
import Loader from '../components/common/Loader';
import EmptyState from '../components/common/EmptyState';
import BreakdownTable from '../components/breakdown/BreakdownTable';
import Modal from '../components/common/Modal';
import { BREAKDOWN_SEVERITY } from '../utils/constants';
import { useForm } from 'react-hook-form';

const Breakdowns = () => {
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
            const params = filter ? { status: filter } : {};
            const [r, e] = await Promise.all([breakdownService.getAllBreakdowns(params), equipmentService.getAllEquipment()]);
            setRecords(r); setEquipment(e);
        } catch (err) { setError(err.response?.data?.message || 'Unable to load breakdowns.'); }
        finally { setLoading(false); }
    };

    useEffect(() => { load(); }, [filter]);

    const { register, handleSubmit, reset, watch, formState: { errors } } = useForm({
        defaultValues: { equipment: '', severity: 'MEDIUM', description: '', status: 'OPEN', rootCause: '', resolution: '' }
    });
    const status = watch('status');

    const onSubmit = async (data) => {
        setSubmitting(true);
        try {
            await breakdownService.createBreakdown(data);
            reset(); setShowModal(false); load();
        } catch (e) { alert(e.response?.data?.message || 'Failed to report breakdown.'); }
        finally { setSubmitting(false); }
    };

    const updateStatus = async (record, nextStatus) => {
        setUpdatingId(record._id);
        try {
            const patch = { status: nextStatus };
            if (nextStatus === 'RESOLVED' && !record.resolution) patch.resolution = 'Marked resolved from dashboard.';
            if (nextStatus === 'IN_PROGRESS' && !record.rootCause) patch.rootCause = 'Investigation in progress.';
            await breakdownService.updateBreakdown(record._id, patch);
            load();
        } catch (e) { alert(e.response?.data?.message || 'Update failed.'); }
        finally { setUpdatingId(null); }
    };

    const sevCounts = records.reduce((acc, r) => { acc[r.severity] = (acc[r.severity] || 0) + 1; return acc; }, {});
    const openCount = records.filter((r) => r.status === 'OPEN' || r.status === 'IN_PROGRESS').length;
    const ic = 'w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500';

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Breakdown Management</h1>
                    <p className="text-slate-500 mt-1 text-sm">Report, track, and resolve equipment breakdowns and incidents</p>
                </div>
                <Button leftIcon={Plus} variant="danger" onClick={() => setShowModal(true)}>Report Breakdown</Button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {[
                    { key: '', label: 'All Reports', color: 'bg-slate-50 text-slate-700 border-slate-200', count: records.length },
                    { key: 'OPEN', label: 'Open Cases', color: 'bg-red-50 text-red-700 border-red-100', icon: AlertTriangle, count: openCount },
                    { key: '', label: 'Critical', color: 'bg-red-50 text-red-700 border-red-200', icon: AlertCircle, count: sevCounts.CRITICAL || 0, onClick: () => {} },
                    { key: '', label: 'High', color: 'bg-orange-50 text-orange-700 border-orange-100', count: sevCounts.HIGH || 0, onClick: () => {} },
                    { key: 'RESOLVED', label: 'Resolved', color: 'bg-green-50 text-green-700 border-green-100', icon: CheckCircle2, count: records.filter((r) => r.status === 'RESOLVED').length },
                ].map((t, i) => {
                    const Ic = t.icon || (i === 0 ? AlertTriangle : Clock);
                    const active = t.key !== '' && filter === t.key;
                    const clickable = t.key !== '' || false;
                    return (
                        <div key={i} onClick={clickable ? () => setFilter(active ? '' : t.key) : undefined}
                            className={`p-4 rounded-xl border transition-all ${active ? `${t.color} shadow-md ring-2 ring-offset-1 ring-current/20 scale-[1.02]` : 'bg-white border-slate-200 hover:shadow-sm'} ${clickable ? 'cursor-pointer' : ''}`}>
                            <div className="flex items-center justify-between mb-2">
                                <div className={`p-2 rounded-lg ${active ? 'bg-white/60' : 'bg-slate-50'}`}><Ic className="w-4 h-4" /></div>
                                {i === 1 && openCount > 0 && <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />}
                                {i === 2 && (sevCounts.CRITICAL || 0) > 0 && <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse" />}
                            </div>
                            <p className="text-2xl font-bold">{t.count}</p>
                            <p className="text-xs mt-1 opacity-80">{t.label}</p>
                        </div>
                    );
                })}
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-3 flex items-center gap-2 overflow-x-auto">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider mx-2 whitespace-nowrap">Status:</span>
                {['', 'OPEN', 'IN_PROGRESS', 'RESOLVED'].map((k) => (
                    <button key={k || 'all'} onClick={() => setFilter(k)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                            filter === k ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
                        }`}>
                        {k || 'All'}
                    </button>
                ))}
            </div>

            {error && <div className="p-4 rounded-xl bg-red-50 border border-red-100 flex items-start gap-3"><AlertCircle className="w-5 h-5 text-red-500 mt-0.5" /><div><p className="text-sm font-medium text-red-800">{error}</p><Button size="xs" variant="ghost" onClick={load} className="mt-1 !p-0 text-red-600">Retry</Button></div></div>}

            {loading ? <Loader fullPage text="Loading breakdown records..." />
                : records.length === 0 ? <EmptyState title="No breakdown reports" description={filter ? "Nothing matches this filter." : "Great news! No breakdowns reported yet."} type="empty" action={<Button leftIcon={Plus} variant="danger" onClick={() => setShowModal(true)}>Report First Breakdown</Button>} />
                : <BreakdownTable breakdowns={records} onUpdateStatus={updatingId ? null : updateStatus} />}

            <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Report Equipment Breakdown" size="lg">
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Equipment *</label>
                            <select {...register('equipment', { required: true })} className={ic}>
                                <option value="">Select the affected equipment...</option>
                                {equipment.map((eq) => (
                                    <option key={eq._id} value={eq._id}>
                                        {eq.equipmentId} — {eq.name} ({eq.department} · {eq.location})
                                    </option>
                                ))}
                            </select>
                            {errors.equipment && <p className="mt-1 text-xs text-red-600">Please select equipment</p>}
                        </div>
                        <div><label className="block text-sm font-medium text-slate-700 mb-1.5">Severity *</label>
                            <select {...register('severity', { required: true })} className={ic}>
                                {Object.entries(BREAKDOWN_SEVERITY).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                            </select>
                        </div>
                        <div><label className="block text-sm font-medium text-slate-700 mb-1.5">Initial Status</label>
                            <select {...register('status')} className={ic}>
                                <option value="OPEN">Open</option><option value="IN_PROGRESS">In Progress</option><option value="RESOLVED">Resolved</option>
                            </select>
                        </div>
                    </div>
                    <div><label className="block text-sm font-medium text-slate-700 mb-1.5">Issue Description *</label>
                        <textarea rows="4" {...register('description', { required: true })} placeholder="Describe the breakdown, symptoms, error codes, and impact..." className={`${ic} resize-none`} />
                        {errors.description && <p className="mt-1 text-xs text-red-600">Description is required</p>}
                    </div>
                    {status !== 'OPEN' && <div><label className="block text-sm font-medium text-slate-700 mb-1.5">Root Cause (known)</label>
                        <textarea rows="2" {...register('rootCause')} placeholder="What caused the issue?" className={`${ic} resize-none`} /></div>}
                    {status === 'RESOLVED' && <div><label className="block text-sm font-medium text-slate-700 mb-1.5">Resolution</label>
                        <textarea rows="2" {...register('resolution')} placeholder="How was it fixed?" className={`${ic} resize-none`} /></div>}
                    <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
                        <Button variant="secondary" type="button" onClick={() => setShowModal(false)}>Cancel</Button>
                        <Button type="submit" variant="danger" loading={submitting}>Submit Report</Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default Breakdowns;