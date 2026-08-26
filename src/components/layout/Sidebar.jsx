import { NavLink } from 'react-router-dom';
import {
    LayoutDashboard,
    Stethoscope,
    Wrench,
    AlertTriangle,
    Bot,
    Settings,
    LogOut,
    Activity,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Sidebar = ({ isOpen, onClose }) => {
    const { user, logout } = useAuth();

    const navItems = [
        { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, color: 'text-blue-600' },
        { path: '/equipment', label: 'Equipment', icon: Stethoscope, color: 'text-indigo-600' },
        { path: '/maintenance', label: 'Maintenance', icon: Wrench, color: 'text-amber-600' },
        { path: '/breakdowns', label: 'Breakdowns', icon: AlertTriangle, color: 'text-red-600' },
        { path: '/ai-copilot', label: 'AI Copilot', icon: Bot, color: 'text-purple-600' },
    ];

    const linkClass = ({ isActive }) =>
        `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group ${
            isActive
                ? 'bg-blue-50 text-blue-700 shadow-sm ring-1 ring-blue-100'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
        }`;

    return (
        <>
            {isOpen && (
                <div
                    className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-30 lg:hidden"
                    onClick={onClose}
                />
            )}
            <aside
                className={`fixed top-0 left-0 z-40 h-screen w-64 bg-white border-r border-slate-200 transition-transform duration-300 lg:translate-x-0 lg:static flex flex-col ${
                    isOpen ? 'translate-x-0' : '-translate-x-full'
                }`}
            >
                <div className="h-16 flex items-center gap-2 px-5 border-b border-slate-200 flex-shrink-0">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-sm">
                        <Activity className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h1 className="text-base font-bold text-slate-900 leading-tight">MedEquipAI</h1>
                        <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wide">Biomed Equipment</p>
                    </div>
                </div>

                <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
                    <p className="px-3 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                        Main Menu
                    </p>
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        return (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                end={item.path === '/dashboard'}
                                className={linkClass}
                                onClick={onClose}
                            >
                                <span className={`flex-shrink-0 p-0.5 rounded-md ${
                                    ({ isActive }) => isActive ? 'bg-blue-100' : 'bg-slate-100 group-hover:bg-white'
                                }`}>
                                    <Icon className={`w-4 h-4 ${item.color}`} />
                                </span>
                                <span className="flex-1">{item.label}</span>
                                {item.path === '/ai-copilot' && (
                                    <span className="text-[10px] font-bold px-1.5 py-0.5 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full">
                                        AI
                                    </span>
                                )}
                            </NavLink>
                        );
                    })}

                    <p className="px-3 text-xs font-semibold text-slate-400 uppercase tracking-wider mt-6 mb-2">
                        Settings
                    </p>
                    <button
                        className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors w-full"
                    >
                        <span className="flex-shrink-0 p-0.5 rounded-md bg-slate-100">
                            <Settings className="w-4 h-4 text-slate-500" />
                        </span>
                        <span>Settings</span>
                    </button>
                </nav>

                <div className="p-3 border-t border-slate-200 flex-shrink-0">
                    <div className="flex items-center gap-3 px-2 py-3 rounded-xl bg-slate-50 mb-2">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
                            {user?.name?.charAt(0) || 'U'}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-slate-900 truncate">
                                {user?.name || 'User'}
                            </p>
                            <p className="text-xs text-slate-500 truncate">
                                {user?.role === 'HOSPITAL_ADMIN' ? 'Hospital Admin' : 'Service Engineer'}
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={logout}
                        className="flex items-center gap-2 px-3 py-2 w-full rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
                    >
                        <LogOut className="w-4 h-4" />
                        Sign out
                    </button>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;