import { useForm } from 'react-hook-form';
import Button from '../common/Button';
import { EQUIPMENT_CATEGORIES, DEPARTMENTS } from '../../utils/constants';

const defaultValues = {
    equipmentId: '',
    name: '',
    category: '',
    manufacturer: '',
    model: '',
    serialNumber: '',
    department: '',
    location: '',
    status: 'ACTIVE',
    criticality: 'MEDIUM',
    purchaseDate: '',
    lastMaintenanceDate: '',
    nextMaintenanceDate: '',
};

const statusOptions = [
    { value: 'ACTIVE', label: 'Active' },
    { value: 'MAINTENANCE', label: 'Maintenance' },
    { value: 'INACTIVE', label: 'Inactive' },
];

const criticalityOptions = [
    { value: 'HIGH', label: 'High Criticality' },
    { value: 'MEDIUM', label: 'Medium Criticality' },
    { value: 'LOW', label: 'Low Criticality' },
];

const EquipmentForm = ({ onSubmit, onCancel, initialData, submitLabel = 'Create Equipment', loading = false }) => {
    const values = initialData
        ? {
            ...defaultValues,
            ...initialData,
            purchaseDate: initialData.purchaseDate ? new Date(initialData.purchaseDate).toISOString().split('T')[0] : '',
            lastMaintenanceDate: initialData.lastMaintenanceDate ? new Date(initialData.lastMaintenanceDate).toISOString().split('T')[0] : '',
            nextMaintenanceDate: initialData.nextMaintenanceDate ? new Date(initialData.nextMaintenanceDate).toISOString().split('T')[0] : '',
        }
        : defaultValues;

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm({ defaultValues: values });

    const inputClass = (fieldName) => `w-full px-3.5 py-2.5 text-sm bg-white border rounded-lg transition-colors placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 ${
        errors[fieldName] ? 'border-red-300 focus:ring-red-500/20 focus:border-red-500' : 'border-slate-300'
    }`;

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Equipment ID *</label>
                    <input
                        {...register('equipmentId', { required: 'Equipment ID is required' })}
                        placeholder="e.g. EQ-1001"
                        className={inputClass('equipmentId')}
                        disabled={!!initialData}
                    />
                    {errors.equipmentId && <p className="mt-1 text-xs text-red-600">{errors.equipmentId.message}</p>}
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Equipment Name *</label>
                    <input
                        {...register('name', { required: 'Name is required' })}
                        placeholder="e.g. Ventilator V-102"
                        className={inputClass('name')}
                    />
                    {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Category *</label>
                    <select
                        {...register('category', { required: 'Category is required' })}
                        className={inputClass('category')}
                    >
                        <option value="">Select category...</option>
                        {EQUIPMENT_CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>{cat}</option>
                        ))}
                    </select>
                    {errors.category && <p className="mt-1 text-xs text-red-600">{errors.category.message}</p>}
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Manufacturer *</label>
                    <input
                        {...register('manufacturer', { required: 'Manufacturer is required' })}
                        placeholder="e.g. MedTech, Philips"
                        className={inputClass('manufacturer')}
                    />
                    {errors.manufacturer && <p className="mt-1 text-xs text-red-600">{errors.manufacturer.message}</p>}
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Model *</label>
                    <input
                        {...register('model', { required: 'Model is required' })}
                        placeholder="e.g. VT-500"
                        className={inputClass('model')}
                    />
                    {errors.model && <p className="mt-1 text-xs text-red-600">{errors.model.message}</p>}
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Serial Number *</label>
                    <input
                        {...register('serialNumber', { required: 'Serial number is required' })}
                        placeholder="e.g. VT500-7821"
                        className={inputClass('serialNumber')}
                        disabled={!!initialData}
                    />
                    {errors.serialNumber && <p className="mt-1 text-xs text-red-600">{errors.serialNumber.message}</p>}
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Department *</label>
                    <select
                        {...register('department', { required: 'Department is required' })}
                        className={inputClass('department')}
                    >
                        <option value="">Select department...</option>
                        {DEPARTMENTS.map((d) => (
                            <option key={d} value={d}>{d}</option>
                        ))}
                    </select>
                    {errors.department && <p className="mt-1 text-xs text-red-600">{errors.department.message}</p>}
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Location *</label>
                    <input
                        {...register('location', { required: 'Location is required' })}
                        placeholder="e.g. ICU-01, ER-Bed-03"
                        className={inputClass('location')}
                    />
                    {errors.location && <p className="mt-1 text-xs text-red-600">{errors.location.message}</p>}
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Status</label>
                    <select {...register('status')} className={inputClass('status')}>
                        {statusOptions.map((opt) => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Criticality *</label>
                    <select
                        {...register('criticality', { required: 'Criticality is required' })}
                        className={inputClass('criticality')}
                    >
                        {criticalityOptions.map((opt) => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                    </select>
                    {errors.criticality && <p className="mt-1 text-xs text-red-600">{errors.criticality.message}</p>}
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Purchase Date *</label>
                    <input
                        type="date"
                        {...register('purchaseDate', { required: 'Purchase date is required' })}
                        className={inputClass('purchaseDate')}
                    />
                    {errors.purchaseDate && <p className="mt-1 text-xs text-red-600">{errors.purchaseDate.message}</p>}
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Last Maintenance Date</label>
                    <input
                        type="date"
                        {...register('lastMaintenanceDate')}
                        className={inputClass('lastMaintenanceDate')}
                    />
                </div>
                <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Next Maintenance Date</label>
                    <input
                        type="date"
                        {...register('nextMaintenanceDate')}
                        className={inputClass('nextMaintenanceDate')}
                    />
                </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
                {onCancel && (
                    <Button type="button" variant="secondary" onClick={onCancel}>
                        Cancel
                    </Button>
                )}
                <Button type="submit" loading={loading}>
                    {submitLabel}
                </Button>
            </div>
        </form>
    );
};

export default EquipmentForm;