import { useState } from 'react';
import { ArrowLeft, Plus } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import * as equipmentService from '../../services/equipmentService';
import Button from '../../components/common/Button';
import EquipmentForm from '../../components/equipment/EquipmentForm';

const AddEquipment = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    const onSubmit = async (data) => {
        setLoading(true);
        try {
            const eq = await equipmentService.createEquipment(data);
            navigate(`/equipment/${eq._id}`);
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to create equipment. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6 max-w-5xl mx-auto">
            <div className="flex items-center gap-3">
                <Link to="/equipment">
                    <button className="p-2 -ml-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors">
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                </Link>
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Add New Equipment</h1>
                    <p className="text-slate-500 mt-1 text-sm">Register a new biomedical equipment device into the system</p>
                </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 lg:p-8">
                <EquipmentForm
                    onSubmit={onSubmit}
                    submitLabel="Create Equipment"
                    loading={loading}
                    onCancel={() => navigate('/equipment')}
                />
            </div>
        </div>
    );
};

export default AddEquipment;