import { useEffect, useState } from 'react';
import {
    Stethoscope,
    Activity,
    Wrench,
    AlertTriangle,
    ShieldAlert,
    RefreshCw,
} from 'lucide-react';
import api from '../services/api';
import StatCard from '../components/dashboard/StatCard';
import { RiskDistributionChart, EquipmentStatusChart, BreakdownSeverityChart } from '../components/dashboard/RiskChart';
import RecentActivity from '../components/dashboard/RecentActivity';
import Loader from '../components/common/Loader';
import EmptyState from '../components/common/EmptyState';
import Button from '../components/common/Button';

const Dashboard = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const loadDashboard = async () => {
        setLoading(true);
        setError('');
        try {
            const res = await api.get('/dashboard');
            setData(res.data.data);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load dashboard. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadDashboard();
    }, []);

    if (loading) {
        return (
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <Loader text="Loading dashboard..." size="lg" />
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <EmptyState
                type="error"
                title="Unable to load dashboard"
                description={error}
                action={
                    <Button onClick={loadDashboard} leftIcon={RefreshCw}>
                        Try again
                    </Button>
                }
            />
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Dashboard</h1>
                    <p className="text-slate-500 mt-1 text-sm">
                        Overview of all your biomedical equipment and maintenance activities
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="secondary" size="sm" leftIcon={RefreshCw} onClick={loadDashboard}>
                        Refresh
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
                <StatCard
                    title="Total Equipment"
                    value={data?.totalEquipment || 0}
                    icon={Stethoscope}
                    color="blue"
                    description="All devices tracked"
                />
                <StatCard
                    title="Active Equipment"
                    value={data?.activeEquipment || 0}
                    icon={Activity}
                    color="green"
                    trend="90%"
                    trendUp
                    description="Currently operational"
                />
                <StatCard
                    title="Maintenance Due"
                    value={data?.maintenanceDue || 0}
                    icon={Wrench}
                    color="amber"
                    description="Scheduled + overdue"
                />
                <StatCard
                    title="Open Breakdowns"
                    value={data?.openBreakdowns || 0}
                    icon={AlertTriangle}
                    color="red"
                    description="Needs attention"
                />
                <StatCard
                    title="Critical Equipment"
                    value={data?.criticalEquipment || 0}
                    icon={ShieldAlert}
                    color="indigo"
                    description="High criticality devices"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <EquipmentStatusChart data={data?.equipmentStatus} />
                <RiskDistributionChart data={data?.riskDistribution} />
                <BreakdownSeverityChart data={data?.breakdownsBySeverity} />
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                <div className="xl:col-span-2">
                    <RecentActivity breakdowns={data?.recentBreakdowns} />
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                    <h3 className="text-base font-semibold text-slate-900 mb-4">Quick Actions</h3>
                    <div className="space-y-2">
                        {[
                            { label: 'Add New Equipment', path: '/equipment/add', color: 'bg-blue-50 text-blue-700 hover:bg-blue-100' },
                            { label: 'Schedule Maintenance', path: '/maintenance', color: 'bg-amber-50 text-amber-700 hover:bg-amber-100' },
                            { label: 'Report Breakdown', path: '/breakdowns', color: 'bg-red-50 text-red-700 hover:bg-red-100' },
                            { label: 'Run AI Analysis', path: '/ai-copilot', color: 'bg-purple-50 text-purple-700 hover:bg-purple-100' },
                        ].map((action) => (
                            <a
                                key={action.label}
                                href={action.path}
                                className={`block w-full p-3.5 rounded-xl text-sm font-semibold transition-colors ${action.color}`}
                            >
                                {action.label} →
                            </a>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;