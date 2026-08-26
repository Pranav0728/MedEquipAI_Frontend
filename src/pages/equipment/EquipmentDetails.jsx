import { useEffect, useState } from 'react';
import { ArrowLeft, Edit3, Plus, Sparkles, Calendar, AlertTriangle, Wrench, Activity, FileText, MapPin, Package } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import * as equipmentService from '../../services/equipmentService';
import * as maintenanceService from '../../services/maintenanceService';
import * as breakdownService from '../../services/breakdownService';
import * as aiService from '../../services/aiService';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import EquipmentForm from '../../components/equipment/EquipmentForm';
import { EQUIPMENT_STATUS, EQUIPMENT_CRITICALITY, MAINTENANCE_STATUS, MAINTENANCE_TYPE, BREAKDOWN_SEVERITY, BREAKDOWN_STATUS } from '../../utils/constants';
import { RiskScoreDisplay } from '../../components/ai/RiskBadge';
import AIResponse from '../../components/ai/AIResponse';
import { formatDate, formatRelativeTime, truncateText } from '../../utils/formatters';

const EquipmentDetails = () => {
    const { id } = useParams();
    const [equipment, setEquipment] = useState(null);
    const [maintenance, setMaintenance] = useState([]);
    const [breakdowns, setBreakdowns] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showEdit, setShowEdit] = useState(false);
    const [showMaintModal, setShowMaintModal] = useState(false);
    const [showBdModal, setShowBdModal] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [aiAnalysis, setAiAnalysis] = useState(null);
    const [aiLoading, setAiLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('overview');

    const loadAll = async () => {
        setLoading(true);
        try {
            const [eq, maint, bd] = await Promise.all([
                equipmentService.getEquipmentById(id),
                maintenanceService.getMaintenanceByEquipment(id),
                breakdownService.getBreakdownsByEquipment(id),
            ]);
            setEquipment(eq);
            setMaintenance(maint);
            setBreakdowns(bd);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { loadAll(); }, [id]);

    const runAnalysis = async () => {
        setAiLoading(true);
        try {
            const res = await aiService.analyzeEquipment(id);
            setAiAnalysis(res);
        } catch (err) {
            alert(err.response?.data?.message || 'AI Analysis failed.');
        } finally {
            setAiLoading(false);
        }
    };

    if (loading) return <Loader fullPage text="Loading equipment details..." size="lg" />;
    if (!equipment) return <EmptyState type="error" title="Equipment Not Found" description="The equipment you're looking for doesn't exist or has been removed." />;

    const statusCfg = EQUIPMENT_STATUS[equipment.status];
    const critCfg = EQUIPMENT_CRITICALITY[equipment.criticality];

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                <div className="flex items-start gap-3">
                    <Link to="/equipment">
                        <button className="p-2 -ml-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors mt-0.5">
                            <ArrowLeft className="w-5 h-5" />
                        </button>
                    </Link>
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <span className="font-mono text-xs font-bold text-slate-400 bg-slate-100 px-2 py-1 rounded">{equipment.equipmentId}</span>
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold ${statusCfg.color}`}>{statusCfg.label}</span>
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold ${critCfg.color}`}>{critCfg.label} Criticality</span>
                        </div>
                        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{equipment.name}</h1>
                        <p className="text-slate-500 text-sm mt-1">{equipment.manufacturer} · Model {equipment.model} · S/N {equipment.serialNumber}</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="secondary" leftIcon={Edit3} size="sm" onClick={() => setShowEdit(true)}>
                        Edit
                    </Button>
                    <Button leftIcon={Sparkles} size="sm" onClick={runAnalysis} loading={aiLoading} className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 border-0">
                        AI Analyze
                    </Button>
                </div>
            </div>

            <div className="flex border-b border-slate-200 gap-1 overflow-x-auto">
                {[
                    { key: 'overview', label: 'Overview', icon: Activity },
                    { key: 'maintenance', label: 'Maintenance', icon: Wrench, count: maintenance.length },
                    { key: 'breakdowns', label: 'Breakdowns', icon: AlertTriangle, count: breakdowns.length },
                    { key: 'ai', label: 'AI Analysis', icon: Sparkles },
                ].map((t) => {
                    const Icon = t.icon;
                    const active = activeTab === t.key;
                    return (
                        <button
                            key={t.key}
                            onClick={() => setActiveTab(t.key)}
                            className={`inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold whitespace-nowrap border-b-2 transition-colors ${
                                active
                                    ? 'border-blue-600 text-blue-600'
                                    : 'border-transparent text-slate-500 hover:text-slate-700'
                            }`}
                        >
                            <Icon className="w-4 h-4" />
                            {t.label}
                            {t.count !== undefined && (
                                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${active ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600'}`}>
                                    {t.count}
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>

            {activeTab === 'overview' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                            <InfoCard icon={Package} label="Category" value={equipment.category} />
                            <InfoCard icon={MapPin} label="Location" value={`${equipment.department} · ${equipment.location}`} />
                            <InfoCard icon={Calendar} label="Purchase Date" value={formatDate(equipment.purchaseDate)} />
                            <InfoCard icon={FileText} label="Equipment Age" value={`${equipment.age || 0} years`} />
                            <InfoCard icon={Wrench} label="Last Maintenance" value={formatDate(equipment.lastMaintenanceDate)} />
                            <InfoCard icon={Calendar} label="Next Maintenance" value={formatDate(equipment.nextMaintenanceDate)} />
                        </div>

                        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-semibold text-slate-900">Recent Maintenance</h3>
                                <Link to="/maintenance" className="text-xs font-semibold text-blue-600 hover:text-blue-700">View all →</Link>
                            </div>
                            {maintenance.length === 0 ? (
                                <EmptyState title="No maintenance history" description="Schedule preventive or corrective maintenance to start tracking." type="empty" />
                            ) : (
                                <div className="space-y-3">
                                    {maintenance.slice(0, 5).map((m) => {
                                        const st = MAINTENANCE_STATUS[m.status];
                                        const tp = MAINTENANCE_TYPE[m.type];
                                        return (
                                            <div key={m._id} className="flex items-start justify-between gap-4 p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors">
                                                <div className="flex items-start gap-3">
                                                    <div className={`p-2 rounded-lg ${tp.color}`}>
                                                        <Wrench className="w-4 h-4" />
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-semibold text-slate-900">{tp.label} Maintenance</p>
                                                        <p className="text-xs text-slate-500 mt-0.5">Scheduled: {formatDate(m.scheduledDate)}</p>
                                                        {m.notes && <p className="text-xs text-slate-600 mt-1">{truncateText(m.notes, 100)}</p>}
                                                    </div>
                                                </div>
                                                <span className={`px-2.5 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap ${st.color}`}>{st.label}</span>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-semibold text-slate-900">Recent Breakdowns</h3>
                                <Link to="/breakdowns" className="text-xs font-semibold text-blue-600 hover:text-blue-700">View all →</Link>
                            </div>
                            {breakdowns.length === 0 ? (
                                <EmptyState title="No breakdown records" description="Great news - no breakdowns reported for this equipment." type="empty" />
                            ) : (
                                <div className="space-y-3">
                                    {breakdowns.slice(0, 5).map((b) => {
                                        const sev = BREAKDOWN_SEVERITY[b.severity];
                                        const st = BREAKDOWN_STATUS[b.status];
                                        return (
                                            <div key={b._id} className="flex items-start justify-between gap-4 p-3 rounded-xl bg-slate-50">
                                                <div className="flex items-start gap-3">
                                                    <div className={`p-2 rounded-lg ${sev.color}`}>
                                                        <AlertTriangle className="w-4 h-4" />
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-semibold text-slate-900">{truncateText(b.description, 80)}</p>
                                                        <p className="text-xs text-slate-500 mt-0.5">{formatRelativeTime(b.reportedDate)}</p>
                                                        {b.rootCause && <p className="text-xs text-slate-600 mt-1 italic">Cause: {truncateText(b.rootCause, 60)}</p>}
                                                    </div>
                                                </div>
                                                <div className="flex flex-col items-end gap-1.5">
                                                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${sev.color}`}>{sev.label}</span>
                                                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-semibold ${st.color}`}>{st.label}</span>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="space-y-6">
                        <RiskScoreDisplay score={equipment.riskScore} />
                        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-3">
                            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Risk Factors</h3>
                            {(equipment.riskFactors || []).map((f, i) => (
                                <div key={i} className="flex items-center justify-between p-2.5 bg-slate-50 rounded-lg">
                                    <div>
                                        <p className="text-sm font-medium capitalize text-slate-800">{f.type?.replace(/([A-Z])/g, ' $1').trim()}</p>
                                        <p className="text-xs text-slate-500">{String(f.value)}</p>
                                    </div>
                                    <span className={`text-sm font-bold px-2 py-0.5 rounded ${
                                        f.points >= 20 ? 'bg-red-100 text-red-700' : f.points >= 10 ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'
                                    }`}>
                                        +{f.points}
                                    </span>
                                </div>
                            ))}
                        </div>
                        <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-xl border border-purple-100 p-5">
                            <h3 className="text-sm font-semibold text-purple-900 mb-3 flex items-center gap-2">
                                <Sparkles className="w-4 h-4 text-purple-600" />
                                AI Equipment Analysis
                            </h3>
                            <p className="text-xs text-slate-600 mb-4">
                                Get AI-powered maintenance recommendations and risk interpretation for this equipment.
                            </p>
                            <Button fullWidth onClick={runAnalysis} loading={aiLoading} className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 border-0">
                                <Sparkles className="w-4 h-4" /> Analyze with AI
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'maintenance' && (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                        <h3 className="font-semibold text-slate-900">Maintenance History — {maintenance.length} records</h3>
                        <Button size="sm" leftIcon={Plus} onClick={() => setShowMaintModal(true)}>
                            Schedule Maintenance
                        </Button>
                    </div>
                    {maintenance.length === 0 ? (
                        <EmptyState type="empty" title="No maintenance yet" description="Schedule the first maintenance task for this equipment." />
                    ) : (
                        <div className="divide-y divide-slate-100">
                            {maintenance.map((m) => {
                                const st = MAINTENANCE_STATUS[m.status]; const tp = MAINTENANCE_TYPE[m.type];
                                return (
                                    <div key={m._id} className="p-5 hover:bg-slate-50 transition-colors">
                                        <div className="flex items-start justify-between">
                                            <div>
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${tp.color}`}>{tp.label}</span>
                                                    <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${st.color}`}>{st.label}</span>
                                                </div>
                                                <p className="text-sm font-medium text-slate-900">Scheduled: {formatDate(m.scheduledDate)}</p>
                                                {m.completedDate && <p className="text-xs text-green-700 mt-0.5">✓ Completed: {formatDate(m.completedDate)}</p>}
                                                {m.engineer && <p className="text-xs text-slate-500 mt-1">Engineer: {m.engineer}</p>}
                                            </div>
                                        </div>
                                        {m.notes && <p className="text-sm text-slate-600 mt-3 bg-slate-50 p-3 rounded-lg">{m.notes}</p>}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}

            {activeTab === 'breakdowns' && (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                        <h3 className="font-semibold text-slate-900">Breakdown History — {breakdowns.length} reports</h3>
                        <Button size="sm" leftIcon={Plus} variant="danger" onClick={() => setShowBdModal(true)}>
                            Report Breakdown
                        </Button>
                    </div>
                    {breakdowns.length === 0 ? (
                        <EmptyState type="empty" title="No breakdowns reported" description="Keep it up! No breakdown history for this equipment." />
                    ) : (
                        <div className="divide-y divide-slate-100">
                            {breakdowns.map((b) => {
                                const sev = BREAKDOWN_SEVERITY[b.severity]; const st = BREAKDOWN_STATUS[b.status];
                                return (
                                    <div key={b._id} className="p-5 hover:bg-slate-50 transition-colors">
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${sev.color}`}>{sev.label}</span>
                                                    <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${st.color}`}>{st.label}</span>
                                                    <span className="text-xs text-slate-400">{formatDate(b.reportedDate)}</span>
                                                </div>
                                                <p className="text-sm text-slate-800 leading-relaxed">{b.description}</p>
                                                {b.rootCause && <p className="text-sm text-slate-700 mt-3 bg-amber-50 p-3 rounded-lg border border-amber-100"><strong className="text-amber-800">Root Cause: </strong>{b.rootCause}</p>}
                                                {b.resolution && <p className="text-sm text-slate-700 mt-2 bg-green-50 p-3 rounded-lg border border-green-100"><strong className="text-green-800">Resolution: </strong>{b.resolution}</p>}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}

            {activeTab === 'ai' && (
                <div className="space-y-6">
                    {!aiAnalysis && !aiLoading && (
                        <div className="bg-gradient-to-br from-purple-50 via-white to-blue-50 rounded-2xl border border-purple-100 p-10 text-center">
                            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-blue-600 mx-auto flex items-center justify-center mb-5 shadow-lg shadow-purple-500/20">
                                <Sparkles className="w-8 h-8 text-white" />
                            </div>
                            <h3 className="text-xl font-bold text-slate-900 mb-2">AI-Powered Equipment Analysis</h3>
                            <p className="text-sm text-slate-600 max-w-md mx-auto mb-6 leading-relaxed">
                                Let MedEquipAI analyze this equipment's maintenance history, breakdown patterns, risk factors, and provide actionable maintenance recommendations.
                            </p>
                            <Button onClick={runAnalysis} loading={aiLoading} size="lg" className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 border-0">
                                <Sparkles className="w-4 h-4" /> Run Full Analysis
                            </Button>
                        </div>
                    )}
                    {aiLoading && <div className="p-10"><Loader fullPage text="Running AI analysis on equipment data..." /></div>}
                    {aiAnalysis && <AIResponse analysis={aiAnalysis.analysis} loading={aiLoading} onRefresh={runAnalysis} />}
                </div>
            )}

            <Modal isOpen={showEdit} onClose={() => setShowEdit(false)} title="Edit Equipment" size="lg">
                <EquipmentForm initialData={equipment} onSubmit={(data) => handleSimpleSubmit(async () => { await equipmentService.updateEquipment(equipment._id, data); setShowEdit(false); loadAll(); }, setSubmitting)} onCancel={() => setShowEdit(false)} submitLabel="Save Changes" loading={submitting} />
            </Modal>

            <Modal isOpen={showMaintModal} onClose={() => setShowMaintModal(false)} title="Schedule Maintenance" size="md">
                <QuickMaintenanceForm equipmentId={equipment._id} onDone={() => { setShowMaintModal(false); loadAll(); }} setSubmitting={setSubmitting} submitting={submitting} />
            </Modal>

            <Modal isOpen={showBdModal} onClose={() => setShowBdModal(false)} title="Report Breakdown" size="md">
                <QuickBreakdownForm equipmentId={equipment._id} onDone={() => { setShowBdModal(false); loadAll(); }} setSubmitting={setSubmitting} submitting={submitting} />
            </Modal>
        </div>
    );
};

const InfoCard = ({ icon: Icon, label, value }) => (
    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
            <Icon className="w-3.5 h-3.5" />
            {label}
        </div>
        <p className="text-sm font-semibold text-slate-900">{value || '-'}</p>
    </div>
);

const handleSimpleSubmit = async (fn, setSub) => {
    setSub(true);
    try { await fn(); }
    catch (e) { alert(e.response?.data?.message || 'Failed.'); }
    finally { setSub(false); }
};

const QuickMaintenanceForm = ({ equipmentId, onDone, setSubmitting, submitting }) => {
    const [data, setData] = useState({ type: 'PREVENTIVE', scheduledDate: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0], engineer: '', notes: '', status: 'SCHEDULED' });
    return (
        <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
                <Field label="Type">
                    <select value={data.type} onChange={(e) => setData({ ...data, type: e.target.value })} className="input">
                        <option value="PREVENTIVE">Preventive</option>
                        <option value="CORRECTIVE">Corrective</option>
                    </select>
                </Field>
                <Field label="Status">
                    <select value={data.status} onChange={(e) => setData({ ...data, status: e.target.value })} className="input">
                        <option value="SCHEDULED">Scheduled</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="COMPLETED">Completed</option>
                    </select>
                </Field>
                <Field label="Scheduled Date">
                    <input type="date" value={data.scheduledDate} onChange={(e) => setData({ ...data, scheduledDate: e.target.value })} className="input" />
                </Field>
                <Field label="Engineer">
                    <input value={data.engineer} onChange={(e) => setData({ ...data, engineer: e.target.value })} placeholder="e.g. Sarah Johnson" className="input" />
                </Field>
            </div>
            <Field label="Notes">
                <textarea rows="3" value={data.notes} onChange={(e) => setData({ ...data, notes: e.target.value })} placeholder="Maintenance description..." className="input resize-none" />
            </Field>
            <div className="flex justify-end gap-3 pt-1">
                <Button variant="secondary" onClick={onDone}>Cancel</Button>
                <Button loading={submitting} onClick={() => handleSimpleSubmit(async () => { await maintenanceService.createMaintenance({ equipment: equipmentId, ...data }); onDone(); }, setSubmitting)}>Schedule</Button>
            </div>
            <style>{`.input{w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500;}`}</style>
        </div>
    );
};

const QuickBreakdownForm = ({ equipmentId, onDone, setSubmitting, submitting }) => {
    const [data, setData] = useState({ severity: 'MEDIUM', description: '', status: 'OPEN', rootCause: '', resolution: '' });
    return (
        <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
                <Field label="Severity">
                    <select value={data.severity} onChange={(e) => setData({ ...data, severity: e.target.value })} className="input">
                        <option value="LOW">Low</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="HIGH">High</option>
                        <option value="CRITICAL">Critical</option>
                    </select>
                </Field>
                <Field label="Status">
                    <select value={data.status} onChange={(e) => setData({ ...data, status: e.target.value })} className="input">
                        <option value="OPEN">Open</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="RESOLVED">Resolved</option>
                    </select>
                </Field>
            </div>
            <Field label="Description *">
                <textarea rows="3" value={data.description} onChange={(e) => setData({ ...data, description: e.target.value })} placeholder="Describe the issue in detail..." className="input resize-none" />
            </Field>
            {data.status !== 'OPEN' && <Field label="Root Cause"><textarea rows="2" value={data.rootCause} onChange={(e) => setData({ ...data, rootCause: e.target.value })} placeholder="What caused the issue?" className="input resize-none" /></Field>}
            {data.status === 'RESOLVED' && <Field label="Resolution"><textarea rows="2" value={data.resolution} onChange={(e) => setData({ ...data, resolution: e.target.value })} placeholder="How was it fixed?" className="input resize-none" /></Field>}
            <div className="flex justify-end gap-3 pt-1">
                <Button variant="secondary" onClick={onDone}>Cancel</Button>
                <Button variant="danger" loading={submitting} onClick={() => handleSimpleSubmit(async () => { if (!data.description.trim()) { alert('Description required'); return; } await breakdownService.createBreakdown({ equipment: equipmentId, ...data }); onDone(); }, setSubmitting)}>Report Breakdown</Button>
            </div>
            <style>{`.input{w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500;}`}</style>
        </div>
    );
};

const Field = ({ label, children }) => (
    <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">{label}</label>
        {children}
    </div>
);

export default EquipmentDetails;