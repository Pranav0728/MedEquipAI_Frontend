import {
    PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip,
    BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts';

const COLORS = {
    LOW: '#10b981',
    MEDIUM: '#f59e0b',
    HIGH: '#f97316',
    CRITICAL: '#ef4444',
};

const STATUS_COLORS = {
    active: '#10b981',
    maintenance: '#f59e0b',
    inactive: '#94a3b8',
};

const SEVERITY_COLORS = {
    CRITICAL: '#ef4444',
    HIGH: '#f97316',
    MEDIUM: '#f59e0b',
    LOW: '#10b981',
};

export const RiskDistributionChart = ({ data }) => {
    const chartData = [
        { name: 'Low', value: data?.LOW || 0, key: 'LOW' },
        { name: 'Medium', value: data?.MEDIUM || 0, key: 'MEDIUM' },
        { name: 'High', value: data?.HIGH || 0, key: 'HIGH' },
        { name: 'Critical', value: data?.CRITICAL || 0, key: 'CRITICAL' },
    ];

    const total = chartData.reduce((s, d) => s + d.value, 0) || 1;

    return (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <div className="mb-4">
                <h3 className="text-base font-semibold text-slate-900">Equipment Risk Distribution</h3>
                <p className="text-xs text-slate-500 mt-0.5">By risk level across all equipment</p>
            </div>
            <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={chartData}
                            cx="50%"
                            cy="50%"
                            innerRadius={55}
                            outerRadius={85}
                            paddingAngle={3}
                            dataKey="value"
                            strokeWidth={2}
                            stroke="#fff"
                        >
                            {chartData.map((entry) => (
                                <Cell key={entry.key} fill={COLORS[entry.key]} />
                            ))}
                        </Pie>
                        <Tooltip
                            contentStyle={{
                                borderRadius: '8px',
                                border: '1px solid #e2e8f0',
                                fontSize: '12px',
                            }}
                            formatter={(value) => [`${value} (${Math.round((value / total) * 100)}%)`, 'Equipment']}
                        />
                        <Legend
                            verticalAlign="bottom"
                            iconType="circle"
                            iconSize={8}
                            wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }}
                        />
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export const EquipmentStatusChart = ({ data }) => {
    const chartData = [
        { name: 'Active', value: data?.active || 0, color: STATUS_COLORS.active },
        { name: 'Maintenance', value: data?.maintenance || 0, color: STATUS_COLORS.maintenance },
        { name: 'Inactive', value: data?.inactive || 0, color: STATUS_COLORS.inactive },
    ];

    const total = chartData.reduce((s, d) => s + d.value, 0) || 1;

    return (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <div className="mb-4">
                <h3 className="text-base font-semibold text-slate-900">Equipment Status</h3>
                <p className="text-xs text-slate-500 mt-0.5">Current operational status</p>
            </div>
            <div className="space-y-4">
                {chartData.map((item) => (
                    <div key={item.name}>
                        <div className="flex items-center justify-between text-sm mb-1.5">
                            <span className="font-medium text-slate-600">{item.name}</span>
                            <span className="text-slate-900 font-semibold">
                                {item.value} <span className="text-slate-400 font-normal text-xs">({Math.round((item.value / total) * 100)}%)</span>
                            </span>
                        </div>
                        <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                            <div
                                className="h-full rounded-full transition-all duration-500"
                                style={{
                                    width: `${(item.value / total) * 100}%`,
                                    backgroundColor: item.color,
                                }}
                            />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export const BreakdownSeverityChart = ({ data }) => {
    const chartData = [
        { name: 'Critical', value: data?.CRITICAL || 0 },
        { name: 'High', value: data?.HIGH || 0 },
        { name: 'Medium', value: data?.MEDIUM || 0 },
        { name: 'Low', value: data?.LOW || 0 },
    ];

    return (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <div className="mb-4">
                <h3 className="text-base font-semibold text-slate-900">Breakdowns by Severity</h3>
                <p className="text-xs text-slate-500 mt-0.5">All reported breakdowns</p>
            </div>
            <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                        <XAxis
                            dataKey="name"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#64748b', fontSize: 12 }}
                            dy={8}
                        />
                        <YAxis
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#64748b', fontSize: 12 }}
                            allowDecimals={false}
                        />
                        <Tooltip
                            cursor={{ fill: '#f8fafc' }}
                            contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                        />
                        <Bar dataKey="value" radius={[6, 6, 0, 0]} barSize={36}>
                            {chartData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={SEVERITY_COLORS[entry.name.toUpperCase()]} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};