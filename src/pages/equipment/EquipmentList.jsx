import { useEffect, useState } from 'react';
import { Plus, Search, Filter, Grid3X3, LayoutList, AlertCircle, Trash2, Edit3 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import * as equipmentService from '../../services/equipmentService';
import Button from '../../components/common/Button';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import EquipmentTable from '../../components/equipment/EquipmentTable';
import EquipmentCard from '../../components/equipment/EquipmentCard';
import Modal from '../../components/common/Modal';
import EquipmentForm from '../../components/equipment/EquipmentForm';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { EQUIPMENT_CATEGORIES, DEPARTMENTS, EQUIPMENT_STATUS } from '../../utils/constants';

const EquipmentList = () => {
    const navigate = useNavigate();
    const [equipment, setEquipment] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [viewMode, setViewMode] = useState('table');
    const [showFilters, setShowFilters] = useState(false);
    const [filters, setFilters] = useState({ category: '', department: '', status: '', criticality: '' });
    const [showAddModal, setShowAddModal] = useState(false);
    const [editing, setEditing] = useState(null);
    const [deleting, setDeleting] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const loadEquipment = async () => {
        setLoading(true);
        setError('');
        try {
            const params = {};
            if (search) params.search = search;
            Object.entries(filters).forEach(([k, v]) => { if (v) params[k] = v; });
            const data = await equipmentService.getAllEquipment(params);
            setEquipment(data);
        } catch (err) {
            setError(err.response?.data?.message || 'Unable to load equipment.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timer = setTimeout(loadEquipment, 300);
        return () => clearTimeout(timer);
    }, [search, filters]);

    const handleSubmit = async (data) => {
        setSubmitting(true);
        try {
            if (editing) {
                await equipmentService.updateEquipment(editing._id, data);
            } else {
                await equipmentService.createEquipment(data);
            }
            setShowAddModal(false);
            setEditing(null);
            loadEquipment();
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to save equipment.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async () => {
        if (!deleting) return;
        setSubmitting(true);
        try {
            await equipmentService.deleteEquipment(deleting._id);
            setDeleting(null);
            loadEquipment();
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to delete equipment.');
        } finally {
            setSubmitting(false);
        }
    };

    const clearFilters = () => {
        setFilters({ category: '', department: '', status: '', criticality: '' });
        setSearch('');
    };

    const activeFilterCount = Object.values(filters).filter(Boolean).length + (search ? 1 : 0);

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Equipment Management</h1>
                    <p className="text-slate-500 mt-1 text-sm">Manage and track all biomedical equipment across departments</p>
                </div>
                <Link to="/equipment/add">
                    <Button leftIcon={Plus}>Add Equipment</Button>
                </Link>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 space-y-4">
                <div className="flex flex-col lg:flex-row gap-3">
                    <div className="relative flex-1">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search by ID, name, manufacturer, model, serial..."
                            className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                        />
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="flex items-center bg-slate-50 border border-slate-200 rounded-lg p-0.5">
                            <button
                                onClick={() => setViewMode('table')}
                                className={`p-2 rounded-md transition-colors ${
                                    viewMode === 'table' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500 hover:text-slate-700'
                                }`}
                            >
                                <LayoutList className="w-4 h-4" />
                            </button>
                            <button
                                onClick={() => setViewMode('grid')}
                                className={`p-2 rounded-md transition-colors ${
                                    viewMode === 'grid' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500 hover:text-slate-700'
                                }`}
                            >
                                <Grid3X3 className="w-4 h-4" />
                            </button>
                        </div>
                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors border ${
                                showFilters || activeFilterCount > 0
                                    ? 'bg-blue-50 border-blue-200 text-blue-700'
                                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                            }`}
                        >
                            <Filter className="w-4 h-4" />
                            Filters
                            {activeFilterCount > 0 && (
                                <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-[10px] flex items-center justify-center font-bold">
                                    {activeFilterCount}
                                </span>
                            )}
                        </button>
                        {activeFilterCount > 0 && (
                            <button onClick={clearFilters} className="text-xs text-slate-500 hover:text-slate-700 underline">
                                Clear all
                            </button>
                        )}
                    </div>
                </div>

                {showFilters && (
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-slate-100 animate-fadeIn">
                        <FilterSelect label="Category" value={filters.category} options={EQUIPMENT_CATEGORIES} onChange={(v) => setFilters({ ...filters, category: v })} />
                        <FilterSelect label="Department" value={filters.department} options={DEPARTMENTS} onChange={(v) => setFilters({ ...filters, department: v })} />
                        <FilterSelect label="Status" value={filters.status} options={Object.keys(EQUIPMENT_STATUS).map((k) => ({ value: k, label: EQUIPMENT_STATUS[k].label }))} onChange={(v) => setFilters({ ...filters, status: v })} />
                        <FilterSelect label="Criticality" value={filters.criticality} options={[{ value: 'HIGH', label: 'High' }, { value: 'MEDIUM', label: 'Medium' }, { value: 'LOW', label: 'Low' }]} onChange={(v) => setFilters({ ...filters, criticality: v })} />
                    </div>
                )}
            </div>

            {error && (
                <div className="p-4 rounded-xl bg-red-50 border border-red-100 flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                    <div>
                        <p className="text-sm font-medium text-red-800">{error}</p>
                        <Button size="xs" variant="ghost" onClick={loadEquipment} className="mt-1 !p-0 !h-auto text-red-600">
                            Click to retry
                        </Button>
                    </div>
                </div>
            )}

            {loading ? (
                <Loader fullPage text="Loading equipment..." />
            ) : equipment.length === 0 ? (
                <EmptyState
                    type="search"
                    title="No equipment found"
                    description={activeFilterCount > 0 ? "Try adjusting your search or filters." : "Get started by adding your first piece of biomedical equipment."}
                    action={
                        <Link to="/equipment/add">
                            <Button leftIcon={Plus}>Add First Equipment</Button>
                        </Link>
                    }
                />
            ) : viewMode === 'table' ? (
                <EquipmentTable
                    equipment={equipment}
                    onEdit={(eq) => { setEditing(eq); setShowAddModal(true); }}
                    onDelete={(eq) => setDeleting(eq)}
                />
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
                    {equipment.map((eq) => (
                        <EquipmentCard
                            key={eq._id}
                            equipment={eq}
                            onAction={(eq) => {
                                setEditing(eq); setShowAddModal(true);
                            }}
                        />
                    ))}
                </div>
            )}

            <Modal
                isOpen={showAddModal}
                onClose={() => { setShowAddModal(false); setEditing(null); }}
                title={editing ? 'Edit Equipment' : 'Add New Equipment'}
                size="lg"
            >
                <EquipmentForm
                    initialData={editing}
                    onSubmit={handleSubmit}
                    onCancel={() => { setShowAddModal(false); setEditing(null); }}
                    submitLabel={editing ? 'Save Changes' : 'Create Equipment'}
                    loading={submitting}
                />
            </Modal>

            <ConfirmDialog
                isOpen={!!deleting}
                onClose={() => setDeleting(null)}
                onConfirm={handleDelete}
                title="Delete Equipment"
                message={`Are you sure you want to delete "${deleting?.name}" (${deleting?.equipmentId})? This action cannot be undone. All associated maintenance and breakdown records may be affected.`}
                confirmText="Delete Equipment"
                loading={submitting}
                icon={Trash2}
            />
        </div>
    );
};

const FilterSelect = ({ label, value, options, onChange }) => (
    <div>
        <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wider">{label}</label>
        <select
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
        >
            <option value="">All {label}</option>
            {options.map((opt) => {
                const v = typeof opt === 'string' ? opt : opt.value;
                const l = typeof opt === 'string' ? opt : opt.label;
                return <option key={v} value={v}>{l}</option>;
            })}
        </select>
    </div>
);

export default EquipmentList;