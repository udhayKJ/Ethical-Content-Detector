import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const StudentEditor = () => {
    const [aiInput, setAiInput] = useState('Artificial intelligence has seen significant advancements in recent years, leading to the creation of highly sophisticated language models.');
    const [humanizedOutput, setHumanizedOutput] = useState('Results will appear here after analysis and humanization.');
    const [intensity, setIntensity] = useState('standard');
    const [tone, setTone] = useState('casual');
    const [loading, setLoading] = useState(false);
    const [loadingText, setLoadingText] = useState('Analyzing content...');
    const [selectedFile, setSelectedFile] = useState(null);

    // History & UI State
    const [history, setHistory] = useState([]);
    const [showHistory, setShowHistory] = useState(false);
    const [historyLoading, setHistoryLoading] = useState(false);
    const [actionLoading, setActionLoading] = useState(null);
    const [entryToEdit, setEntryToEdit] = useState(null); // Report to rename
    const [activeReportId, setActiveReportId] = useState(null); // ID of current scan in view

    // Stats
    const [stats, setStats] = useState({
        words: 0,
        chars: 0,
        humanScore: 0,
        aiProb: 0,
        confidence: 0,
        grade: "0.0",
        readingTime: "0s"
    });

    const [verdict, setVerdict] = useState('Enter text to begin real-time analysis.');
    const [statusBadge, setStatusBadge] = useState({ text: 'READY', color: 'text-slate-500 bg-slate-500/10' });

    const navigate = useNavigate();
    const fileInputRef = useRef(null);

    const handleLogout = () => {
        localStorage.clear();
        navigate('/auth');
    };

    const updateStats = () => {
        const text = aiInput.trim();
        const words = text ? text.split(/\s+/).filter(w => w.length > 0).length : 0;
        const chars = text.length;

        let grade = "0.0";
        let readingTime = "0s";

        if (words >= 2) {
            const sentences = Math.max(1, text.split(/[.!?]+/).filter(s => s.trim().length > 0).length);
            const syllables = Math.max(1, text.split(/[aeiouy]+/i).length);
            const g = 0.39 * (words / sentences) + 11.8 * (syllables / words) - 15.59;
            grade = Math.max(0, g).toFixed(1);
            readingTime = Math.max(1, Math.ceil(words / 200 * 60)) + 's';
        }

        setStats(prev => ({ ...prev, words, chars, grade, readingTime }));
    };

    useEffect(() => {
        updateStats();
    }, [aiInput]);

    const fetchHistory = async () => {
        setHistoryLoading(true);
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('http://localhost:5000/api/v1/content/history', {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.data.success) {
                setHistory(response.data.data);
            }
        } catch (err) {
            console.error("History Fetch Error:", err);
        } finally {
            setHistoryLoading(false);
        }
    };

    const deleteHistoryItem = async (e, id) => {
        e.stopPropagation();
        setActionLoading(id);
        try {
            const token = localStorage.getItem('token');
            await axios.delete(`http://localhost:5000/api/v1/content/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setHistory(prev => prev.filter(item => item._id !== id));
        } catch (err) {
            alert("Failed to delete history item");
        } finally {
            setActionLoading(null);
        }
    };

    const loadHistoryItem = (item) => {
        setAiInput(item.originalText);
        setHumanizedOutput(item.humanizedResult || "No humanized version saved.");
        setActiveReportId(item._id);
        setStats(prev => ({
            ...prev,
            humanScore: 100 - item.aiScore,
            aiProb: item.aiScore,
            confidence: item.meta?.confidence || 0
        }));
        setVerdict(item.verdict);
        setStatusBadge({ text: 'RELOADED FROM HISTORY', color: 'text-primary bg-primary/10' });
        setShowHistory(false);
    };

    const handleRename = async (e) => {
        e.preventDefault();
        const id = entryToEdit._id;
        setActionLoading(id);
        try {
            const token = localStorage.getItem('token');
            const response = await axios.put(`http://localhost:5000/api/v1/content/${id}`,
                { filename: entryToEdit.filename },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (response.data.success) {
                setHistory(prev => prev.map(item => item._id === id ? { ...item, filename: entryToEdit.filename } : item));
                setEntryToEdit(null);
            }
        } catch (err) {
            alert("Failed to rename report");
        } finally {
            setActionLoading(null);
        }
    };

    const handleAction = async (isAssignment = false) => {
        // Use latest input
        const textToSubmit = aiInput.trim();
        if (!textToSubmit && !selectedFile) {
            return alert("Please enter some text or select a valid file first.");
        }

        setLoading(true);
        setLoadingText(isAssignment ? "Submitting assignment..." : "Analyzing content patterns...");

        try {
            const token = localStorage.getItem('token');
            const formData = new FormData();

            if (selectedFile) {
                formData.append('file', selectedFile);
            } else {
                formData.append('text', aiInput);
            }

            formData.append('isAssignment', isAssignment);
            formData.append('options', JSON.stringify({ tone, intensity }));

            const response = await axios.post('http://localhost:5000/api/v1/content/analyze', formData, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.data.success) {
                const data = response.data.data;
                setStats(prev => ({
                    ...prev,
                    humanScore: 100 - data.aiScore,
                    aiProb: data.aiScore,
                    confidence: data.meta?.confidence || 0
                }));
                setVerdict(data.verdict);
                setHumanizedOutput(data.humanizedResult);
                setActiveReportId(data._id);
                setStatusBadge({
                    text: isAssignment ? 'ASSIGNMENT SUBMITTED' : 'ANALYSIS COMPLETE',
                    color: isAssignment ? 'text-teal-400 bg-teal-400/10' : 'text-primary bg-primary/10'
                });

                if (isAssignment) alert("Assignment submitted successfully!");
            }
        } catch (err) {
            console.error("Action Error:", err.response?.data || err.message);
            alert(err.response?.data?.message || "Analysis/Submission failed. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleSync = async () => {
        if (!activeReportId) return alert("Run an analysis first to sync changes.");

        setActionLoading('syncing');
        try {
            const token = localStorage.getItem('token');
            await axios.put(`http://localhost:5000/api/v1/content/${activeReportId}`,
                {
                    originalText: aiInput,
                    humanizedResult: humanizedOutput
                },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setStatusBadge({ text: 'SYNCED TO DATABASE', color: 'text-teal-400 bg-teal-400/10' });
        } catch (err) {
            alert("Failed to sync changes: " + (err.response?.data?.message || err.message));
        } finally {
            setActionLoading(null);
        }
    };

    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Validation: .pdf, .txt, .docx only
        const allowedTypes = ['.pdf', '.txt', '.docx'];
        const extension = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();

        if (!allowedTypes.includes(extension)) {
            alert("Invalid file type. Please upload a .pdf, .txt, or .docx file.");
            e.target.value = '';
            return;
        }

        // Validation: 2MB max
        if (file.size > 2 * 1024 * 1024) {
            alert("File is too large. Maximum size is 2MB.");
            e.target.value = '';
            return;
        }

        setSelectedFile(file);

        // If it's a simple text file, we can preview it in the textarea
        if (extension === '.txt') {
            const reader = new FileReader();
            reader.onload = (event) => setAiInput(event.target.result);
            reader.readAsText(file);
        } else {
            setAiInput(`[Selected File: ${file.name}]`);
        }
    };

    const handleCopy = () => {
        navigator.clipboard.writeText(humanizedOutput);
        alert("Copied to clipboard!");
    };

    return (
        <div className="bg-background-dark text-slate-100 min-h-screen flex flex-col font-display">
            <header className="h-20 border-b border-white/5 bg-surface-dark flex items-center justify-between px-8 shrink-0">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-slate-900 shadow-lg shadow-primary/20">
                        <span className="material-symbols-outlined text-2xl">auto_fix_high</span>
                    </div>
                    <div>
                        <span className="text-xl font-bold tracking-tight text-white block">Ethical<span className="text-primary">AI</span></span>
                    </div>
                </div>
                <div className="flex items-center gap-6">
                    <div className="px-5 py-2.5 bg-primary/10 border border-primary/20 rounded-xl text-primary text-sm font-bold flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
                        Active Editor
                    </div>
                    <button
                        onClick={() => { setShowHistory(true); fetchHistory(); }}
                        className="px-5 py-2.5 bg-slate-800/50 hover:bg-primary/10 border border-white/10 hover:border-primary/30 rounded-xl text-slate-400 hover:text-primary text-sm font-bold transition-all flex items-center gap-2 group"
                    >
                        <span className="material-symbols-outlined text-lg group-hover:rotate-12 transition-transform">history</span>
                        Manage History
                    </button>
                    <button
                        onClick={handleLogout}
                        className="px-5 py-2.5 bg-slate-800/50 hover:bg-red-500/10 border border-white/10 hover:border-red-500/30 rounded-xl text-slate-400 hover:text-red-400 text-sm font-bold transition-all flex items-center gap-2 group"
                    >
                        <span className="material-symbols-outlined text-lg group-hover:rotate-12 transition-transform">logout</span>
                        Sign Out
                    </button>
                </div>
            </header>

            <div className="bg-surface-dark border-b border-white/5 px-8 py-5 flex flex-wrap items-center justify-between gap-6">
                <div className="flex flex-wrap items-center gap-8">
                    <div className="space-y-2">
                        <label className="text-[10px] uppercase tracking-widest font-bold text-slate-500 ml-1">Intensity Level</label>
                        <div className="flex bg-slate-900/50 p-1.5 rounded-2xl border border-white/5">
                            {['standard', 'balanced', 'creative'].map(level => (
                                <button
                                    key={level}
                                    onClick={() => setIntensity(level)}
                                    className={`px-5 py-2 text-xs font-bold rounded-xl transition-all ${intensity === level ? 'bg-primary text-slate-900 shadow-lg shadow-primary/10' : 'text-slate-500 hover:text-white'}`}
                                >
                                    {level.charAt(0).toUpperCase() + level.slice(1)}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] uppercase tracking-widest font-bold text-slate-500 ml-1">Writing Style</label>
                        <select
                            value={tone}
                            onChange={(e) => setTone(e.target.value)}
                            className="bg-slate-900/50 px-5 py-2.5 rounded-2xl border border-white/5 text-xs font-bold text-slate-300 focus:ring-1 focus:ring-primary/30 outline-none appearance-none pr-10 relative cursor-pointer"
                        >
                            <option value="casual">Casual & Natural</option>
                            <option value="professional">Professional & Academic</option>
                            <option value="journalistic">Journalistic</option>
                            <option value="conversational">Conversational</option>
                        </select>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => handleAction(false)}
                        className="bg-primary hover:brightness-110 text-slate-900 px-8 py-3.5 rounded-2xl font-bold flex items-center gap-2 shadow-xl shadow-primary/10 transition-all active:scale-[0.98]"
                    >
                        <span className="material-icons text-xl">bolt</span>
                        <span>Humanize Content</span>
                    </button>
                    <button
                        onClick={() => handleAction(true)}
                        className="bg-teal-500/10 hover:bg-teal-500 text-teal-400 hover:text-slate-900 border border-teal-500/30 px-8 py-3.5 rounded-2xl font-bold flex items-center gap-2 transition-all active:scale-[0.98]"
                    >
                        <span className="material-symbols-outlined text-xl">file_upload</span>
                        <span>Submit Assignment</span>
                    </button>
                </div>
            </div>

            <main className="flex-1 flex overflow-hidden relative">
                {/* Loading Overlay */}
                {loading && (
                    <div className="absolute inset-0 bg-background-dark/90 backdrop-blur-md z-50 flex flex-col items-center justify-center space-y-6">
                        <div className="relative">
                            <div className="w-20 h-20 border-[3px] border-primary/20 border-t-primary rounded-full animate-spin"></div>
                            <div className="absolute inset-0 flex items-center justify-center">
                                <span className="material-symbols-outlined text-primary animate-pulse text-2xl">science</span>
                            </div>
                        </div>
                        <div className="text-center">
                            <p className="text-primary font-headline text-lg font-bold tracking-tight mb-1">{loadingText}</p>
                        </div>
                    </div>
                )}

                <div className="flex-1 flex flex-col md:flex-row divide-x divide-white/5 bg-background-dark">
                    <div className="flex-1 flex flex-col min-w-0 p-6 relative">
                        <div className="flex items-center justify-between mb-3 px-1">
                            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-slate-600"></span>
                                AI Input Source
                            </h3>
                            <div className="flex items-center gap-2">
                                <input
                                    ref={fileInputRef}
                                    style={{ display: 'none' }}
                                    type="file"
                                    onChange={handleFileUpload}
                                    accept=".txt"
                                />
                                <button className="text-xs font-medium text-primary hover:opacity-80" onClick={() => fileInputRef.current.click()}>Upload File</button>
                                <button className="text-xs font-medium text-primary hover:opacity-80" onClick={() => setAiInput('')}>Clear All</button>
                            </div>
                        </div>
                        <div className="flex-1 bg-editor-bg rounded-2xl shadow-xl border border-white/5 overflow-hidden flex flex-col">
                            <textarea
                                value={aiInput}
                                onChange={(e) => setAiInput(e.target.value)}
                                className="flex-1 w-full p-6 text-lg bg-transparent border-none focus:ring-0 resize-none custom-scrollbar text-slate-200 placeholder:text-slate-600 outline-none"
                                placeholder="Paste your AI-generated text here (ChatGPT, Claude, Gemini...)"
                            />
                            <div className="h-10 px-4 border-t border-white/5 flex items-center justify-between text-slate-500 text-[11px] font-medium">
                                <span>{stats.words} Words | {stats.chars} Characters</span>
                                <div className="flex items-center gap-3">
                                    <span className="flex items-center gap-1"><span className="material-icons text-xs">translate</span> English (US)</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex-1 flex flex-col min-w-0 p-6 relative">
                        <div className="flex items-center justify-between mb-3 px-1">
                            <h3 className="text-xs font-bold text-primary uppercase tracking-widest flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
                                Humanized Result
                            </h3>
                        </div>
                        <div className="flex-1 bg-editor-bg rounded-2xl shadow-xl border border-white/5 overflow-hidden flex flex-col">
                            <textarea
                                value={humanizedOutput}
                                onChange={(e) => setHumanizedOutput(e.target.value)}
                                className="flex-1 w-full p-6 text-lg bg-transparent border-none focus:ring-0 resize-none custom-scrollbar text-slate-200 outline-none"
                                placeholder="Humanized results will appear here..."
                            />
                            <div className="h-12 px-4 border-t border-white/5 flex items-center justify-between bg-white/5">
                                <div className="flex items-center gap-2">
                                    <button onClick={handleCopy} className="p-2 hover:bg-primary/10 hover:text-primary rounded-lg transition-colors text-slate-500" title="Copy to clipboard">
                                        <span className="material-symbols-outlined text-sm">content_copy</span>
                                    </button>
                                    <button
                                        onClick={handleSync}
                                        disabled={!activeReportId || actionLoading === 'syncing'}
                                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all ${activeReportId ? 'text-primary hover:bg-primary/10' : 'text-slate-600 cursor-not-allowed'}`}
                                        title="Save manual edits to history"
                                    >
                                        <span className={`material-symbols-outlined text-sm ${actionLoading === 'syncing' ? 'animate-spin' : ''}`}>
                                            {actionLoading === 'syncing' ? 'sync' : 'cloud_upload'}
                                        </span>
                                        {actionLoading === 'syncing' ? 'Syncing...' : 'Sync Edits'}
                                    </button>
                                </div>
                                <span className={`text-[11px] font-bold px-2 py-1 rounded ${statusBadge.color}`}>{statusBadge.text}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <aside className="w-80 bg-surface-dark border-l border-white/5 p-6 overflow-y-auto hidden xl:block">
                    <h2 className="text-sm font-bold text-white mb-6 flex items-center gap-2">
                        <span className="material-symbols-outlined text-primary text-xl">analytics</span>
                        Real-time Analysis
                    </h2>
                    <div className="mb-8 bg-slate-800/30 p-6 rounded-2xl border border-white/5 flex flex-col items-center">
                        <div className="relative w-32 h-32 flex items-center justify-center">
                            <svg className="w-full h-full transform -rotate-90">
                                <circle className="text-slate-700" cx="64" cy="64" fill="transparent" r="58" stroke="currentColor" strokeWidth="8"></circle>
                                <circle
                                    className="text-primary transition-all duration-1000"
                                    cx="64" cy="64"
                                    fill="transparent" r="58" stroke="currentColor"
                                    strokeDasharray="364.4"
                                    strokeDashoffset={364.4 - (364.4 * stats.humanScore) / 100}
                                    strokeLinecap="round" strokeWidth="8"
                                ></circle>
                            </svg>
                            <div className="absolute flex flex-col items-center">
                                <span className="text-3xl font-bold text-white">{stats.humanScore}%</span>
                                <span className="text-[10px] font-bold text-slate-500 uppercase">Human Score</span>
                            </div>
                        </div>
                        <p className="mt-4 text-center text-xs text-slate-400 leading-relaxed italic">
                            "{verdict}"
                        </p>
                    </div>
                    <div className="space-y-6">
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <div className="flex justify-between text-xs font-semibold">
                                    <span className="text-slate-400">Probability AI</span>
                                    <span className="text-primary">{stats.aiProb}%</span>
                                </div>
                                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                                    <div className="bg-primary h-full rounded-full transition-all duration-1000" style={{ width: `${stats.aiProb}%` }}></div>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <div className="flex justify-between text-xs font-semibold">
                                    <span className="text-slate-400">Confidence Score</span>
                                    <span className="text-primary">{stats.confidence}%</span>
                                </div>
                                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                                    <div className="bg-primary h-full rounded-full transition-all duration-1000" style={{ width: `${stats.confidence}%` }}></div>
                                </div>
                            </div>
                        </div>
                        <div className="pt-6 border-t border-white/5">
                            <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4">Readability Stats</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-slate-800/30 p-3 rounded-xl border border-white/5">
                                    <div className="text-[10px] font-bold text-slate-500">Flesch Grade</div>
                                    <div className="text-lg font-bold text-white">{stats.grade}</div>
                                </div>
                                <div className="bg-slate-800/30 p-3 rounded-xl border border-white/5">
                                    <div className="text-[10px] font-bold text-slate-500">Reading Time</div>
                                    <div className="text-lg font-bold text-white">{stats.readingTime}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </aside>
            </main>
            <footer className="h-10 bg-surface-dark border-t border-white/5 px-6 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-4 text-[10px] font-bold text-slate-500">
                    <div className="flex items-center gap-1.5 text-primary">
                        <span className="w-2 h-2 rounded-full bg-primary shadow-[0_0_8px_rgba(45,212,191,0.5)]"></span>
                        SYSTEM ACTIVE
                    </div>
                </div>
            </footer>

            {/* History Drawer Overlay */}
            <AnimatePresence>
                {showHistory && (
                    <div className="fixed inset-0 z-[100] flex justify-end">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowHistory(false)}
                            className="absolute inset-0 bg-background-dark/80 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                            className="relative w-full max-w-md bg-slate-900 border-l border-white/10 shadow-2xl flex flex-col h-full"
                        >
                            <div className="p-6 border-b border-white/5 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <span className="material-symbols-outlined text-primary">history</span>
                                    <h2 className="text-sm font-bold text-white uppercase tracking-widest">Scan History</h2>
                                </div>
                                <button onClick={() => setShowHistory(false)} className="text-slate-500 hover:text-white transition-colors">
                                    <span className="material-symbols-outlined">close</span>
                                </button>
                            </div>

                            <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                                {historyLoading ? (
                                    <div className="space-y-3">
                                        {[1, 2, 3, 4].map(i => (
                                            <div key={i} className="p-4 bg-slate-800/40 border border-white/5 rounded-2xl animate-pulse">
                                                <div className="flex items-center gap-3 mb-3">
                                                    <div className="w-8 h-8 bg-slate-700 rounded-lg"></div>
                                                    <div className="flex-1">
                                                        <div className="h-2 bg-slate-700 rounded w-1/4 mb-2"></div>
                                                        <div className="h-3 bg-slate-700 rounded w-1/2"></div>
                                                    </div>
                                                </div>
                                                <div className="h-2 bg-slate-700 rounded w-full mb-2"></div>
                                                <div className="h-2 bg-slate-700 rounded w-3/4"></div>
                                            </div>
                                        ))}
                                    </div>
                                ) : history.length === 0 ? (
                                    <div className="h-full flex flex-col items-center justify-center text-center space-y-4 px-8">
                                        <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center text-slate-600">
                                            <span className="material-symbols-outlined text-3xl">history_toggle_off</span>
                                        </div>
                                        <div>
                                            <p className="text-white font-bold">No history found</p>
                                            <p className="text-xs text-slate-500 mt-1">Your AI analysis reports will appear here once you start scanning content.</p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {history.map((item) => (
                                            <div
                                                key={item._id}
                                                onClick={() => loadHistoryItem(item)}
                                                className="group p-4 bg-slate-800/40 hover:bg-slate-800 border border-white/5 hover:border-primary/30 rounded-2xl cursor-pointer transition-all relative overflow-hidden"
                                            >
                                                <div className="flex items-start justify-between gap-4 mb-2">
                                                    <div className="flex items-center gap-2">
                                                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs ${item.isAssignment ? 'bg-teal-400/10 text-teal-400' : 'bg-primary/10 text-primary'}`}>
                                                            <span className="material-symbols-outlined text-lg">{item.isAssignment ? 'assignment_turned_in' : 'description'}</span>
                                                        </div>
                                                        <div>
                                                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">#{item._id.slice(-6)}</span>
                                                            <h4 className="text-xs font-bold text-white truncate max-w-[150px]">{item.filename || 'Direct Text Input'}</h4>
                                                        </div>
                                                    </div>
                                                    <div className="flex flex-col items-end">
                                                        <span className="text-[10px] font-bold text-primary">{100 - (item.aiScore || 0)}% Human</span>
                                                        <span className="text-[9px] text-slate-500">{new Date(item.createdAt).toLocaleDateString()}</span>
                                                    </div>
                                                </div>
                                                <p className="text-[10px] text-slate-400 line-clamp-2 leading-relaxed italic mb-3">"{item.verdict}"</p>

                                                {item.notes && (
                                                    <div className="mb-3 p-2.5 bg-primary/5 border border-primary/10 rounded-xl">
                                                        <div className="flex items-center gap-1.5 mb-1">
                                                            <span className="material-symbols-outlined text-[10px] text-primary">comment</span>
                                                            <span className="text-[9px] font-bold text-primary uppercase tracking-widest">Teacher Feedback</span>
                                                        </div>
                                                        <p className="text-[10px] text-slate-300 leading-relaxed italic">{item.notes}</p>
                                                    </div>
                                                )}

                                                <div className="flex items-center justify-between pt-3 border-t border-white/5">
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">{item.isAssignment ? 'Assignment' : 'Quick Scan'}</span>
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); setEntryToEdit({ ...item }); }}
                                                            className="p-1 text-primary hover:text-white transition-colors"
                                                            title="Rename Report"
                                                        >
                                                            <span className="material-symbols-outlined text-sm">edit</span>
                                                        </button>
                                                    </div>
                                                    <button
                                                        onClick={(e) => deleteHistoryItem(e, item._id)}
                                                        disabled={actionLoading === item._id}
                                                        className="p-1.5 bg-red-500/10 text-red-500 hover:bg-red-500/20 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                                                    >
                                                        {actionLoading === item._id ? (
                                                            <span className="w-3 h-3 border-2 border-red-500/30 border-t-red-500 rounded-full animate-spin inline-block"></span>
                                                        ) : (
                                                            <span className="material-symbols-outlined text-sm">delete</span>
                                                        )}
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Rename Modal */}
            <AnimatePresence>
                {entryToEdit && (
                    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setEntryToEdit(null)}
                            className="absolute inset-0 bg-background-dark/80 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="relative w-full max-w-sm bg-slate-900 border border-white/10 rounded-2xl shadow-2xl p-6"
                        >
                            <h3 className="text-sm font-bold text-white mb-4 uppercase tracking-widest">Rename Report</h3>
                            <form onSubmit={handleRename} className="space-y-4">
                                <input
                                    type="text"
                                    autoFocus
                                    value={entryToEdit.filename || ''}
                                    onChange={(e) => setEntryToEdit({ ...entryToEdit, filename: e.target.value })}
                                    className="w-full bg-slate-800 border border-white/5 rounded-xl py-2.5 px-4 text-sm text-white focus:outline-none focus:ring-1 focus:ring-primary/30 outline-none"
                                />
                                <div className="flex gap-3 pt-2">
                                    <button
                                        type="button"
                                        onClick={() => setEntryToEdit(null)}
                                        className="flex-1 px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-xl text-xs font-bold text-slate-400"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={actionLoading === entryToEdit._id}
                                        className="flex-1 px-4 py-2 bg-primary hover:brightness-110 rounded-xl text-xs font-bold text-slate-900 flex items-center justify-center"
                                    >
                                        {actionLoading === entryToEdit._id ? (
                                            <span className="w-4 h-4 border-2 border-slate-900/30 border-t-slate-900 rounded-full animate-spin"></span>
                                        ) : 'Save Rename'}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default StudentEditor;
