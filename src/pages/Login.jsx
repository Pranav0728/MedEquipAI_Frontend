import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Activity, Lock, Mail, AlertCircle, ArrowRight } from 'lucide-react';
import Button from '../components/common/Button';
import { useAuth } from '../context/AuthContext';

const Login = () => {
    const { login, isAuthenticated, loading: authLoading, error, clearError } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [loading, setLoading] = useState(false);
    const [serverError, setServerError] = useState('');

    const from = location.state?.from?.pathname || '/dashboard';

    const { register, handleSubmit, formState: { errors } } = useForm({
        defaultValues: { email: 'admin@medequipai.com', password: 'admin123' }
    });

    useEffect(() => {
        clearError();
    }, [clearError]);

    if (isAuthenticated) {
        return <Navigate to={from} replace />;
    }

    const onSubmit = async (data) => {
        setLoading(true);
        setServerError('');
        try {
            await login(data.email, data.password);
            navigate(from, { replace: true });
        } catch (err) {
            setServerError(err.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex bg-slate-50">
            <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 relative overflow-hidden">
                <div className="absolute inset-0">
                    <div className="absolute top-20 -left-20 w-72 h-72 bg-white/10 rounded-full blur-3xl" />
                    <div className="absolute bottom-20 -right-20 w-96 h-96 bg-purple-400/20 rounded-full blur-3xl" />
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-400/10 rounded-full blur-3xl" />
                </div>
                <div className="relative z-10 flex flex-col justify-between p-12 xl:p-16 w-full">
                    <div className="flex items-center gap-3 text-white">
                        <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center ring-1 ring-white/30">
                            <Activity className="w-7 h-7" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold leading-tight">MedEquipAI</h1>
                            <p className="text-sm text-blue-100/80 font-medium">Biomed Equipment Intelligence</p>
                        </div>
                    </div>

                    <div className="text-white space-y-6 max-w-md">
                        <h2 className="text-4xl xl:text-5xl font-bold leading-[1.1] tracking-tight">
                            Smarter Equipment Management for Modern Hospitals
                        </h2>
                        <p className="text-lg text-blue-100/90 leading-relaxed">
                            AI-powered biomedical equipment lifecycle management. Track maintenance, predict breakdowns, and keep critical equipment operational.
                        </p>
                        <div className="grid grid-cols-3 gap-4 pt-4">
                            {[
                                { num: '20+', label: 'Equipment' },
                                { num: 'AI', label: 'Risk Scoring' },
                                { num: '24/7', label: 'Monitoring' },
                            ].map((s) => (
                                <div key={s.label} className="p-4 rounded-2xl bg-white/10 backdrop-blur-sm ring-1 ring-white/15">
                                    <p className="text-2xl font-bold">{s.num}</p>
                                    <p className="text-xs text-blue-100/70 mt-1">{s.label}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <p className="text-sm text-blue-100/60">
                        © {new Date().getFullYear()} MedEquipAI. Built for biomedical excellence.
                    </p>
                </div>
            </div>

            <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-8 lg:p-12">
                <div className="w-full max-w-md">
                    <div className="lg:hidden flex items-center gap-3 mb-10 justify-center">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center">
                            <Activity className="w-5 h-5 text-white" />
                        </div>
                        <h1 className="text-xl font-bold text-slate-900">MedEquipAI</h1>
                    </div>

                    <div className="mb-8">
                        <h2 className="text-3xl font-bold text-slate-900 tracking-tight mb-2">
                            Welcome back
                        </h2>
                        <p className="text-slate-500">
                            Sign in to your dashboard to manage equipment and maintenance.
                        </p>
                    </div>

                    {error && (
                        <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-100 flex items-start gap-3 animate-fadeIn">
                            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                            <p className="text-sm text-red-700">{error}</p>
                        </div>
                    )}
                    {serverError && !error && (
                        <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-100 flex items-start gap-3 animate-fadeIn">
                            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                            <p className="text-sm text-red-700">{serverError}</p>
                        </div>
                    )}

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Email Address</label>
                            <div className="relative">
                                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input
                                    type="email"
                                    {...register('email', {
                                        required: 'Email is required',
                                        pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' }
                                    })}
                                    className="w-full pl-11 pr-4 py-3 bg-white border border-slate-300 rounded-xl text-sm placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                                    placeholder="admin@medequipai.com"
                                />
                            </div>
                            {errors.email && <p className="mt-1.5 text-xs text-red-600">{errors.email.message}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Password</label>
                            <div className="relative">
                                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input
                                    type="password"
                                    {...register('password', {
                                        required: 'Password is required',
                                        minLength: { value: 6, message: 'Password must be at least 6 characters' }
                                    })}
                                    className="w-full pl-11 pr-4 py-3 bg-white border border-slate-300 rounded-xl text-sm placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                                    placeholder="Enter your password"
                                />
                            </div>
                            {errors.password && <p className="mt-1.5 text-xs text-red-600">{errors.password.message}</p>}
                        </div>

                        <div className="flex items-center justify-between text-sm">
                            <label className="flex items-center gap-2 cursor-pointer group">
                                <input
                                    type="checkbox"
                                    className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500/30"
                                />
                                <span className="text-slate-600 group-hover:text-slate-900 transition-colors">Remember me</span>
                            </label>
                            <a href="#" className="font-semibold text-blue-600 hover:text-blue-700 transition-colors">
                                Forgot password?
                            </a>
                        </div>

                        <Button
                            type="submit"
                            size="lg"
                            fullWidth
                            loading={loading || authLoading}
                            rightIcon={ArrowRight}
                            className="!py-3"
                        >
                            Sign in to Dashboard
                        </Button>
                    </form>

                    <div className="mt-8 p-4 rounded-2xl bg-gradient-to-br from-slate-50 to-blue-50 border border-slate-200">
                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Demo Credentials</p>
                        <div className="text-sm space-y-1">
                            <p><span className="font-medium text-slate-700">Email:</span> <code className="bg-white px-1.5 py-0.5 rounded text-xs font-mono text-slate-800">admin@medequipai.com</code></p>
                            <p><span className="font-medium text-slate-700">Password:</span> <code className="bg-white px-1.5 py-0.5 rounded text-xs font-mono text-slate-800">admin123</code></p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;