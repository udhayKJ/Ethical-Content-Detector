import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

const AuthPage = () => {
    const [isSignIn, setIsSignIn] = useState(true);
    const [role, setRole] = useState('student');
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: ''
    });
    const [fieldErrors, setFieldErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const navigate = useNavigate();

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
        // Clear specific field error when user starts typing
        if (fieldErrors[name]) {
            setFieldErrors({ ...fieldErrors, [name]: '' });
        }
    };

    const validateForm = () => {
        let errors = {};

        // Name validation (Sign-up only)
        if (!isSignIn) {
            if (!formData.name.trim()) {
                errors.name = "Full name is required";
            } else if (formData.name.trim().length < 2) {
                errors.name = "Name must be at least 2 characters";
            }
        }

        // Email validation
        const emailRegex = /^\S+@\S+\.\S+$/;
        if (!formData.email) {
            errors.email = "Email is required";
        } else if (!emailRegex.test(formData.email)) {
            errors.email = "Please enter a valid email address";
        }

        // Password validation
        if (!formData.password) {
            errors.password = "Password is required";
        } else if (formData.password.length < 6) {
            errors.password = "Password must be at least 6 characters";
        }

        setFieldErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleAuth = async (e) => {
        e.preventDefault();

        // Client-side validation check
        if (!validateForm()) return;

        setLoading(true);
        setError('');

        const endpoint = isSignIn ? '/api/v1/auth/login' : '/api/v1/auth/register';
        const payload = isSignIn
            ? { email: formData.email, password: formData.password }
            : { ...formData, role };

        try {
            const response = await axios.post(`http://localhost:5000${endpoint}`, payload);

            if (response.data.success) {
                localStorage.setItem('token', response.data.token);
                localStorage.setItem('role', response.data.data.role);
                localStorage.setItem('user', JSON.stringify(response.data.data));

                if (response.data.data.role === 'teacher') {
                    navigate('/dashboard');
                } else {
                    navigate('/editor');
                }
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Authentication failed. Please check your connection.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-surface text-on-surface font-body selection:bg-primary selection:text-on-primary min-h-screen">
            {/* TopNavBar with Back Arrow */}
            <nav className="fixed top-0 w-full z-50 bg-slate-950/80 backdrop-blur-md shadow-[0_0_40px_rgba(45,212,191,0.08)] flex justify-between items-center px-8 py-4">
                <div className="flex items-center gap-4">
                    <Link to="/" className="flex items-center gap-2 text-slate-400 hover:text-primary transition-colors group">
                        <span className="material-symbols-outlined text-2xl group-hover:-translate-x-1 transition-transform">arrow_back</span>
                        <span className="text-xs font-bold uppercase tracking-widest hidden sm:inline">Back to Home</span>
                    </Link>
                    <div className="w-px h-6 bg-white/10 hidden sm:block"></div>
                    <div className="text-2xl font-bold tracking-tighter text-teal-400 font-headline uppercase tracking-widest">Ethical AI</div>
                </div>
            </nav>

            <main className="min-h-screen pt-24 pb-12 flex items-center justify-center relative overflow-hidden px-4">
                <div className="absolute top-1/4 -left-20 w-96 h-96 bg-primary/10 rounded-full blur-[120px] pointer-events-none"></div>
                <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-primary-container/5 rounded-full blur-[120px] pointer-events-none"></div>

                <div className="w-full max-w-xl relative z-10">
                    <div className="glass-panel rounded-full md:rounded-[3rem] shadow-[0_0_80px_rgba(0,0,0,0.6)] overflow-hidden">
                        <div className="p-8 md:p-14">
                            {/* Toggle Switch */}
                            <div className="flex justify-center mb-12">
                                <div className="bg-surface-container-lowest p-1.5 rounded-full flex relative w-full max-w-[320px]">
                                    <div className={`absolute h-[calc(100%-12px)] w-[calc(50%-6px)] top-1.5 left-1.5 bg-primary-container rounded-full tab-transition ${!isSignIn ? 'translate-x-full' : 'translate-x-0'}`} id="active-tab-bg"></div>
                                    <button
                                        className={`relative z-10 flex-1 px-4 py-2.5 rounded-full text-xs font-bold uppercase tracking-widest tab-transition ${isSignIn ? 'text-on-primary-container' : 'text-on-surface-variant'}`}
                                        onClick={() => { setIsSignIn(true); setFieldErrors({}); }}>Sign In</button>
                                    <button
                                        className={`relative z-10 flex-1 px-4 py-2.5 rounded-full text-xs font-bold uppercase tracking-widest tab-transition ${!isSignIn ? 'text-on-primary-container' : 'text-on-surface-variant'}`}
                                        onClick={() => { setIsSignIn(false); setFieldErrors({}); }}>Sign Up</button>
                                </div>
                            </div>

                            {!isSignIn && (
                                <div className="mb-10">
                                    <label className="block text-[10px] uppercase tracking-[0.3em] text-outline font-bold mb-6 text-center">Select Your Access Role</label>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="group relative cursor-pointer" onClick={() => setRole('student')}>
                                            <input checked={role === 'student'} readOnly className="peer hidden" type="radio" />
                                            <label className="flex flex-col items-center p-6 rounded-full bg-surface-container-low border border-transparent transition-all peer-checked:border-primary-container/50 peer-checked:bg-surface-container-high group-hover:bg-surface-container-high cursor-pointer">
                                                <span className="material-symbols-outlined text-primary mb-3 text-3xl">edit_note</span>
                                                <span className="font-headline text-base font-bold text-on-surface">Student</span>
                                                <span className="text-[9px] text-on-surface-variant uppercase mt-1">Write</span>
                                            </label>
                                        </div>
                                        <div className="group relative cursor-pointer" onClick={() => setRole('teacher')}>
                                            <input checked={role === 'teacher'} readOnly className="peer hidden" type="radio" />
                                            <label className="flex flex-col items-center p-6 rounded-full bg-surface-container-low border border-transparent transition-all peer-checked:border-primary-container/50 peer-checked:bg-surface-container-high group-hover:bg-surface-container-high cursor-pointer">
                                                <span className="material-symbols-outlined text-primary mb-3 text-3xl">analytics</span>
                                                <span className="font-headline text-base font-bold text-on-surface">Teacher</span>
                                                <span className="text-[9px] text-on-surface-variant uppercase mt-1">Review</span>
                                            </label>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {error && <div className="mb-6 p-4 bg-error-container/20 border border-error/50 rounded-xl text-error text-xs text-center">{error}</div>}

                            <form className="space-y-6" onSubmit={handleAuth} noValidate>
                                {!isSignIn && (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 transition-all duration-300">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-bold uppercase tracking-widest text-outline ml-6">Full Name</label>
                                            <input
                                                name="name"
                                                value={formData.name}
                                                onChange={handleInputChange}
                                                className={`w-full bg-surface-container-lowest border-none rounded-full px-8 py-4 text-on-surface focus:ring-1 transition-all placeholder:text-on-surface-variant/30 ${fieldErrors.name ? 'ring-1 ring-error/50' : 'focus:ring-primary/30'}`}
                                                placeholder="John Doe" type="text" />
                                            {fieldErrors.name && <p className="text-[9px] text-error font-bold tracking-wider ml-6 uppercase">{fieldErrors.name}</p>}
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-bold uppercase tracking-widest text-outline ml-6">Email ID</label>
                                            <input
                                                name="email"
                                                value={formData.email}
                                                onChange={handleInputChange}
                                                className={`w-full bg-surface-container-lowest border-none rounded-full px-8 py-4 text-on-surface focus:ring-1 transition-all placeholder:text-on-surface-variant/30 ${fieldErrors.email ? 'ring-1 ring-error/50' : 'focus:ring-primary/30'}`}
                                                placeholder="john@gmail.com" type="email" />
                                            {fieldErrors.email && <p className="text-[9px] text-error font-bold tracking-wider ml-6 uppercase">{fieldErrors.email}</p>}
                                        </div>
                                    </div>
                                )}

                                {isSignIn && (
                                    <div className="space-y-2 transition-all duration-300">
                                        <label className="text-[10px] font-bold uppercase tracking-widest text-outline ml-6">Email ID</label>
                                        <input
                                            name="email"
                                            value={formData.email}
                                            onChange={handleInputChange}
                                            className={`w-full bg-surface-container-lowest border-none rounded-full px-8 py-4 text-on-surface focus:ring-1 transition-all placeholder:text-on-surface-variant/30 ${fieldErrors.email ? 'ring-1 ring-error/50' : 'focus:ring-primary/30'}`}
                                            placeholder="john@gmail.com" type="email" />
                                        {fieldErrors.email && <p className="text-[9px] text-error font-bold tracking-wider ml-6 uppercase">{fieldErrors.email}</p>}
                                    </div>
                                )}

                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold uppercase tracking-widest text-outline ml-6">Password</label>
                                    <div className="relative">
                                        <input
                                            name="password"
                                            value={formData.password}
                                            onChange={handleInputChange}
                                            className={`w-full bg-surface-container-lowest border-none rounded-full px-8 py-4 text-on-surface focus:ring-1 transition-all placeholder:text-on-surface-variant/30 ${fieldErrors.password ? 'ring-1 ring-error/50' : 'focus:ring-primary/30'}`}
                                            placeholder="••••••••••••" type="password" />
                                        <span className="material-symbols-outlined absolute right-8 top-1/2 -translate-y-1/2 text-outline text-lg cursor-pointer hover:text-primary transition-colors">visibility</span>
                                    </div>
                                    {fieldErrors.password && <p className="text-[9px] text-error font-bold tracking-wider ml-6 uppercase">{fieldErrors.password}</p>}
                                </div>

                                <div className="pt-6">
                                    <button
                                        disabled={loading}
                                        className="w-full py-5 rounded-full font-headline font-bold text-on-primary bg-gradient-to-r from-primary to-primary-container uppercase tracking-widest shadow-[0_0_20px_rgba(87,241,219,0.1)] hover:shadow-[0_0_30px_rgba(87,241,219,0.25)] transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                                        type="submit">
                                        {loading ? 'Processing...' : (isSignIn ? 'Sign-In' : 'Initialize Identity')}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </main>

            <footer className="w-full py-12 px-8 bg-slate-950 flex flex-col md:flex-row justify-between items-center border-t border-slate-800/50">
                <div className="mb-6 md:mb-0">
                    <span className="text-teal-500 font-bold font-headline uppercase tracking-widest text-[10px]">© 2024 Ethical AI.</span>
                </div>
                <div className="flex gap-8">
                    <a className="text-slate-600 font-inter text-[10px] uppercase tracking-widest hover:text-teal-300 underline-offset-4 hover:underline transition-all opacity-80 hover:opacity-100"
                        href="#">Privacy Protocol</a>
                    <a className="text-slate-600 font-inter text-[10px] uppercase tracking-widest hover:text-teal-300 underline-offset-4 hover:underline transition-all opacity-80 hover:opacity-100"
                        href="#">Terms of Analysis</a>
                </div>
            </footer>
        </div>
    );
};

export default AuthPage;
