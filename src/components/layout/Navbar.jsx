import { Bell, Menu, Search } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';

const Navbar = ({ onMenuClick }) => {
    const { user } = useAuth();
    const [showNotifications] = useState(false);

    const notifications = [
        { id: 1, text: 'Ventilator V-102 maintenance overdue', time: '2h ago', type: 'critical' },
        { id: 2, text: '3 breakdown reports require attention', time: '5h ago', type: 'warning' },
        { id: 3, text: 'MRI-042 marked as inactive', time: '1d ago', type: 'info' },
    ];

    return (
        <header className="h-16 bg-white border-b border-slate-200 px-4 lg:px-6 flex items-center gap-4 sticky top-0 z-20">
            <button
                onClick={onMenuClick}
                className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden transition-colors"
            >
                <Menu className="w-5 h-5" />
            </button>

            <div className="flex-1 max-w-md hidden md:block">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search equipment, maintenance..."
                        className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-slate-400"
                    />
                </div>
            </div>

            <div className="flex-1 md:hidden" />

            <div className="flex items-center gap-2">
                <div className="relative">
                    <button
                        className="relative p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
                    >
                        <Bell className="w-5 h-5" />
                        <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 ring-2 ring-white" />
                    </button>

                    {showNotifications && (
                        <div className="absolute right-0 top-12 w-80 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50">
                            <div className="px-4 py-2 border-b border-slate-100">
                                <h3 className="text-sm font-semibold text-slate-900">Notifications</h3>
                            </div>
                            <div className="max-h-72 overflow-y-auto">
                                {notifications.map((n) => (
                                    <div key={n.id} className="px-4 py-3 hover:bg-slate-50 cursor-pointer border-b border-slate-50 last:border-0">
                                        <p className="text-sm text-slate-700">{n.text}</p>
                                        <p className="text-xs text-slate-400 mt-1">{n.time}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                <div className="h-8 w-px bg-slate-200 mx-1" />

                <div className="flex items-center gap-3">
                    <div className="hidden sm:flex flex-col items-end">
                        <span className="text-sm font-medium text-slate-900 leading-tight">
                            {user?.name || 'User'}
                        </span>
                        <span className="text-xs text-slate-500">
                            {user?.role === 'HOSPITAL_ADMIN' ? 'Admin' : 'Engineer'}
                        </span>
                    </div>
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-semibold text-sm ring-2 ring-white shadow-sm">
                        {user?.name?.charAt(0) || 'U'}
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Navbar;