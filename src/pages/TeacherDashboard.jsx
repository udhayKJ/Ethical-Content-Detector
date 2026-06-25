import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const TeacherDashboard = () => {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(null); // ID of report being acted upon
    const [deleteConfirm, setDeleteConfirm] = useState(null); // ID of report to delete
    const [editModal, setEditModal] = useState(null); // Report object being edited
    const [selectedIds, setSelectedIds] = useState([]); // Array of IDs for bulk actions

    const [stats, setStats] = useState({
        totalWords: 0,
        avgHumanScore: 0,
        activeProjects: 0
    });
    
    // Pagination State
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    // Search State
    const [searchTerm, setSearchTerm] = useState('');
    const [showSearchDropdown, setShowSearchDropdown] = useState(false);

    const navigate = useNavigate();

    const fetchAllReports = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('http://localhost:5000/api/v1/content/all', {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (response.data.success) {
                console.log(`Successfully fetched ${response.data.data.length} global submissions.`);
                setReports(response.data.data);
                updateStats(response.data.data);
            }
        } catch (err) {
            const msg = err.response?.data?.message || err.message;
            console.error("Dashboard Fetch Error:", msg);
            if (msg.includes("Access denied")) {
                alert("ACCESS ERROR: You must be logged in as a Teacher to view the Submission Registry.");
            }
        } finally {
            setLoading(false);
        }
    };

    const updateStats = (data) => {
        const validReports = data.filter(r => r.originalText);
        const totalWords = validReports.reduce((acc, r) => acc + (r.originalText?.split(' ').length || 0), 0);
        const avgScore = validReports.length 
            ? Math.round(validReports.reduce((acc, r) => acc + (100 - (r.aiScore || 0)), 0) / validReports.length)
            : 0;
        
        setStats({
            totalWords,
            avgHumanScore: avgScore,
            activeProjects: data.length
        });
    };

    const handleDelete = async (id) => {
        setActionLoading(id);
        try {
            const token = localStorage.getItem('token');
            await axios.delete(`http://localhost:5000/api/v1/content/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            const updatedReports = reports.filter(r => r._id !== id);
            setReports(updatedReports);
            updateStats(updatedReports);
            setDeleteConfirm(null);
        } catch (err) {
            alert("Failed to delete report: " + (err.response?.data?.message || err.message));
        } finally {
            setActionLoading(null);
        }
    };

    const toggleAssignment = async (report) => {
        setActionLoading(report._id);
        try {
            const token = localStorage.getItem('token');
            const response = await axios.put(`http://localhost:5000/api/v1/content/${report._id}`, 
                { isAssignment: !report.isAssignment },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (response.data.success) {
                const updatedReports = reports.map(r => 
                    r._id === report._id ? { ...r, isAssignment: !r.isAssignment } : r
                );
                setReports(updatedReports);
                updateStats(updatedReports);
            }
        } catch (err) {
            alert("Failed to update status: " + (err.response?.data?.message || err.message));
        } finally {
            setActionLoading(null);
        }
    };

    const handleUpdateDetails = async (e) => {
        e.preventDefault();
        const id = editModal._id;
        setActionLoading(id);
        try {
            const token = localStorage.getItem('token');
            const response = await axios.put(`http://localhost:5000/api/v1/content/${id}`, 
                { 
                    filename: editModal.filename,
                    notes: editModal.notes
                },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (response.data.success) {
                const updatedReports = reports.map(r => 
                    r._id === id ? { ...r, filename: editModal.filename, notes: editModal.notes } : r
                );
                setReports(updatedReports);
                setEditModal(null);
            }
        } catch (err) {
            alert("Failed to update details: " + (err.response?.data?.message || err.message));
        } finally {
            setActionLoading(null);
        }
    };

    const toggleSelectAll = () => {
        if (selectedIds.length === filteredReports.length) {
            setSelectedIds([]);
        } else {
            setSelectedIds(filteredReports.map(r => r._id));
        }
    };

    const toggleSelectOne = (id) => {
        setSelectedIds(prev => 
            prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
        );
    };

    const handleBulkDelete = async () => {
        if (!window.confirm(`Are you sure you want to delete ${selectedIds.length} records?`)) return;
        
        setActionLoading('bulk');
        try {
            const token = localStorage.getItem('token');
            await Promise.all(selectedIds.map(id => 
                axios.delete(`http://localhost:5000/api/v1/content/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                })
            ));
            
            const updatedReports = reports.filter(r => !selectedIds.includes(r._id));
            setReports(updatedReports);
            updateStats(updatedReports);
            setSelectedIds([]);
        } catch (err) {
            alert("Some deletions failed. Please refresh and try again.");
        } finally {
            setActionLoading(null);
        }
    };

    const handleBulkToggle = async () => {
        setActionLoading('bulk');
        try {
            const token = localStorage.getItem('token');
            // Find reports to toggle
            const targetReports = reports.filter(r => selectedIds.includes(r._id));
            
            await Promise.all(targetReports.map(r => 
                axios.put(`http://localhost:5000/api/v1/content/${r._id}`, 
                    { isAssignment: !r.isAssignment },
                    { headers: { Authorization: `Bearer ${token}` } }
                )
            ));

            const updatedReports = reports.map(r => 
                selectedIds.includes(r._id) ? { ...r, isAssignment: !r.isAssignment } : r
            );
            setReports(updatedReports);
            updateStats(updatedReports);
            setSelectedIds([]);
        } catch (err) {
            alert("Some updates failed.");
        } finally {
            setActionLoading(null);
        }
    };

    useEffect(() => {
        fetchAllReports();
    }, []);

    const handleLogout = () => {
        localStorage.clear();
        navigate('/auth');
    };

    // Filtered Content Logic
    const filteredReports = reports.filter(report => {
        const query = searchTerm.toLowerCase();
        return (
            report.user?.name?.toLowerCase().includes(query) ||
            report.filename?.toLowerCase().includes(query) ||
            report._id.toLowerCase().includes(query) ||
            (report.isAssignment ? 'assignment' : 'report').includes(query)
        );
    });

    // Best Matches for Dropdown (max 5)
    const bestMatches = filteredReports.slice(0, 5);

    // Pagination Logic
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = filteredReports.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredReports.length / itemsPerPage);

    const paginate = (pageNumber) => setCurrentPage(pageNumber);

    return (
        <div className="bg-background-dark text-slate-100 font-display min-h-screen">
            <header className="h-20 border-b border-white/5 bg-surface-dark flex items-center justify-between px-8 shrink-0 sticky top-0 z-[60] backdrop-blur-md">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-accent-teal rounded-xl flex items-center justify-center text-slate-900 shadow-lg shadow-accent-teal/20">
                        <span className="material-symbols-outlined text-2xl">psychology</span>
                    </div>
                    <div>
                        <span className="text-xl font-bold tracking-tight text-white block">Ethical<span className="text-accent-teal">AI</span></span>
                        <span className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.2em]">Administration Panel</span>
                    </div>
                </div>

                <div className="flex items-center gap-6">
                    <div className="px-5 py-2.5 bg-accent-teal/10 border border-accent-teal/20 rounded-xl text-accent-teal text-sm font-bold flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-accent-teal animate-pulse"></span>
                        Teacher Mode
                    </div>
                    <button 
                        onClick={handleLogout}
                        className="px-5 py-2.5 bg-slate-800/50 hover:bg-red-500/10 border border-white/10 hover:border-red-500/30 rounded-xl text-slate-400 hover:text-red-400 text-sm font-bold transition-all flex items-center gap-2 group"
                    >
                        <span className="material-symbols-outlined text-lg group-hover:rotate-12 transition-transform">logout</span>
                        Sign Out
                    </button>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-8 py-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-card-dark p-6 rounded-xl border border-white/5 shadow-xl relative overflow-hidden group">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium text-slate-400">Total Words Analyzed</span>
                            <span className="material-symbols-outlined text-accent-teal">description</span>
                        </div>
                        <div className="text-2xl font-bold text-white tracking-tight">{stats.totalWords.toLocaleString()}</div>
                    </div>
                    <div className="bg-card-dark p-6 rounded-xl border border-white/5 shadow-xl relative overflow-hidden group">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium text-slate-400">Avg. Human Score</span>
                            <span className="material-symbols-outlined text-accent-teal">analytics</span>
                        </div>
                        <div className="text-2xl font-bold text-white tracking-tight">{stats.avgHumanScore}%</div>
                    </div>
                    <div className="bg-card-dark p-6 rounded-xl border border-white/5 shadow-xl relative overflow-hidden group">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium text-slate-400">Total Reports</span>
                            <span className="material-symbols-outlined text-accent-teal">assignment</span>
                        </div>
                        <div className="text-2xl font-bold text-white tracking-tight">{stats.activeProjects}</div>
                    </div>
                </div>

                <div className="bg-card-dark rounded-xl border border-white/10 shadow-2xl overflow-hidden" onClick={() => setShowSearchDropdown(false)}>
                    <div className="px-6 py-5 border-b border-white/5 flex flex-col md:flex-row md:items-center justify-between bg-white/[0.02] gap-4">
                        <h2 className="text-sm font-bold text-white uppercase tracking-widest flex items-center gap-2 shrink-0">
                            <span className="material-symbols-outlined text-accent-teal text-lg">database</span>
                            Submission Registry {searchTerm && <span className="text-slate-500 font-normal normal-case ml-2">Filtering: <span className="text-accent-teal">{searchTerm}</span></span>}
                        </h2>
                        
                        <div className="flex-1 flex items-center justify-end gap-6">
                            {/* Registry-Specific Search Bar */}
                            <div className="w-full max-w-sm relative">
                                <div className="relative group">
                                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm group-focus-within:text-accent-teal transition-colors">search</span>
                                    <input 
                                        type="text" 
                                        placeholder="Search student, id, file..." 
                                        value={searchTerm}
                                        onChange={(e) => {
                                            setSearchTerm(e.target.value);
                                            setShowSearchDropdown(true);
                                            setCurrentPage(1);
                                        }}
                                        onFocus={() => setShowSearchDropdown(true)}
                                        onClick={(e) => e.stopPropagation()}
                                        className="w-full bg-slate-800/40 border border-white/5 rounded-xl py-2 pl-10 pr-4 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-accent-teal/20 focus:border-accent-teal/30 transition-all font-medium"
                                    />
                                </div>

                                {/* Best Match Dropdown */}
                                {showSearchDropdown && searchTerm.trim() !== '' && (
                                    <div className="absolute top-full right-0 mt-2 w-[400px] bg-slate-900 border border-white/10 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden z-[70] backdrop-blur-xl animate-in fade-in slide-in-from-top-1 duration-200" onClick={(e) => e.stopPropagation()}>
                                        <div className="px-4 py-3 bg-white/5 border-b border-white/5 flex items-center justify-between">
                                            <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Best Match Results</span>
                                            <button onClick={() => setShowSearchDropdown(false)} className="text-slate-500 hover:text-white transition-colors">
                                                <span className="material-symbols-outlined text-sm">close</span>
                                            </button>
                                        </div>
                                        <div className="max-h-[300px] overflow-y-auto">
                                            {bestMatches.length > 0 ? (
                                                bestMatches.map((report) => (
                                                    <div 
                                                        key={report._id} 
                                                        onClick={() => {
                                                            setSearchTerm(report.user?.name || report._id);
                                                            setShowSearchDropdown(false);
                                                        }}
                                                        className="px-4 py-2.5 hover:bg-white/5 cursor-pointer transition-colors border-b border-white/5 last:border-none flex items-center justify-between group"
                                                    >
                                                        <div className="flex items-center gap-3">
                                                            <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-[10px] ${report.isAssignment ? 'bg-teal-400/10 text-teal-400' : 'bg-accent-teal/10 text-accent-teal'}`}>
                                                                <span className="material-symbols-outlined text-sm">{report.isAssignment ? 'assignment' : 'description'}</span>
                                                            </div>
                                                            <div>
                                                                <span className="text-xs font-bold text-slate-200 block group-hover:text-accent-teal transition-colors">{report.user?.name || 'Anonymous'}</span>
                                                                <span className="text-[9px] text-slate-500 uppercase tracking-tighter truncate max-w-[200px] block">#{report._id.slice(-6)} • {report.filename || 'Text'}</span>
                                                            </div>
                                                        </div>
                                                        <span className="material-symbols-outlined text-slate-700 text-xs opacity-0 group-hover:opacity-100 transition-opacity">arrow_forward</span>
                                                    </div>
                                                ))
                                            ) : (
                                                <div className="px-4 py-6 text-center text-slate-500 text-[10px] font-bold uppercase tracking-widest">No matches</div>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="flex items-center gap-4 border-l border-white/5 pl-4">
                                {searchTerm && (
                                    <button onClick={() => setSearchTerm('')} className="text-[10px] font-bold text-slate-500 hover:text-white transition-colors uppercase tracking-widest flex items-center gap-1">
                                        <span className="material-symbols-outlined text-xs">close</span> Clear
                                    </button>
                                )}
                                <button onClick={fetchAllReports} className="p-1.5 hover:bg-white/5 rounded-lg text-slate-500 transition-colors">
                                    <span className="material-symbols-outlined text-lg">refresh</span>
                                </button>
                            </div>
                        </div>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-white/5 border-b border-white/10">
                                    <th className="px-6 py-4 w-10">
                                        <div 
                                            onClick={(e) => { e.stopPropagation(); toggleSelectAll(); }}
                                            className={`w-5 h-5 rounded border-2 flex items-center justify-center cursor-pointer transition-all ${selectedIds.length > 0 ? (selectedIds.length === filteredReports.length ? 'bg-accent-teal border-accent-teal' : 'bg-accent-teal/40 border-accent-teal') : 'border-white/20 hover:border-white/40'}`}
                                        >
                                            {selectedIds.length > 0 && (
                                                <span className="material-symbols-outlined text-[14px] text-slate-900 font-bold">
                                                    {selectedIds.length === filteredReports.length ? 'check' : 'remove'}
                                                </span>
                                            )}
                                        </div>
                                    </th>
                                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Submission Details</th>
                                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Student Name</th>
                                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Type</th>
                                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Human-Score</th>
                                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Verdict</th>
                                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Timestamp</th>
                                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {loading ? (
                                    <tr>
                                        <td colSpan="6" className="px-6 py-10 text-center text-slate-500 font-medium">Loading reports...</td>
                                    </tr>
                                ) : currentItems.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="px-6 py-10 text-center text-slate-500 italic">
                                            {searchTerm ? `No results found matching "${searchTerm}"` : 'No reports found.'}
                                        </td>
                                    </tr>
                                ) : (
                                    currentItems.map((report) => (
                                        <tr 
                                            key={report._id} 
                                            onClick={() => toggleSelectOne(report._id)}
                                            className={`transition-colors group relative cursor-pointer ${selectedIds.includes(report._id) ? 'bg-accent-teal/5' : 'hover:bg-white/[0.02]'}`}
                                        >
                                            <td className="px-6 py-4">
                                                <div 
                                                    className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${selectedIds.includes(report._id) ? 'bg-accent-teal border-accent-teal' : 'border-white/20 group-hover:border-white/40'}`}
                                                >
                                                    {selectedIds.includes(report._id) && (
                                                        <span className="material-symbols-outlined text-[14px] text-slate-900 font-bold">check</span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 relative">
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${report.isAssignment ? 'bg-teal-400/10 text-teal-400' : 'bg-accent-teal/10 text-accent-teal'}`}>
                                                        <span className="material-symbols-outlined">{report.isAssignment ? 'assignment_turned_in' : 'description'}</span>
                                                    </div>
                                                    <div className="group/preview relative">
                                                        <span className={`text-sm font-semibold block cursor-help ${report.isAssignment ? 'text-teal-400' : 'text-accent-teal'}`}>
                                                            {report.isAssignment ? 'Assignment' : 'Report'} #{report._id.slice(-6)}
                                                        </span>
                                                        <div className="flex items-center gap-2">
                                                            <p className="text-[11px] text-slate-500 truncate max-w-[150px]">{report.filename || report.originalText.slice(0, 50)}...</p>
                                                            {report.notes && (
                                                                <span className="material-symbols-outlined text-[12px] text-accent-teal" title="Has Teacher Notes">sticky_note_2</span>
                                                            )}
                                                        </div>

                                                        {/* Hover Preview Flyout */}
                                                        <div className="absolute left-0 top-full mt-2 w-[480px] bg-slate-900 border border-white/10 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] p-6 z-50 hidden group-hover/preview:block backdrop-blur-xl animate-in fade-in zoom-in duration-200">
                                                            <div className="flex flex-col gap-4">
                                                                <div>
                                                                    <div className="flex items-center gap-2 mb-2">
                                                                        <span className="w-1.5 h-1.5 rounded-full bg-red-400"></span>
                                                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Original Input</span>
                                                                    </div>
                                                                    <div className="bg-white/5 p-3 rounded-xl border border-white/5 text-xs text-slate-300 leading-relaxed max-h-[150px] overflow-y-auto font-medium">
                                                                        {report.originalText}
                                                                    </div>
                                                                </div>
                                                                <div>
                                                                    <div className="flex items-center gap-2 mb-2">
                                                                        <span className="w-1.5 h-1.5 rounded-full bg-teal-400"></span>
                                                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Humanized Result</span>
                                                                    </div>
                                                                    <div className="bg-teal-400/5 p-3 rounded-xl border border-teal-400/10 text-xs text-teal-100/80 leading-relaxed max-h-[150px] overflow-y-auto font-medium">
                                                                        {report.humanizedResult || "No humanization requested."}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            <div className="mt-4 pt-4 border-t border-white/5 flex justify-between items-center">
                                                                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-tighter">System Intelligence v1.0</span>
                                                                <span className="text-[9px] font-bold text-accent-teal uppercase tracking-tighter">Preview Mode</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-7 h-7 rounded-full bg-slate-800 flex items-center justify-center text-[10px] font-bold text-slate-400 border border-white/5">
                                                        {report.user?.name?.charAt(0) || '?'}
                                                    </div>
                                                    <span className="text-sm font-medium text-slate-300">{report.user?.name || 'Anonymous'}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                {report.isAssignment ? (
                                                    <span className="px-2 py-1 bg-teal-400/10 text-teal-400 text-[10px] font-bold rounded-md border border-teal-400/20 uppercase tracking-wider">Formal</span>
                                                ) : (
                                                    <span className="px-2 py-1 bg-slate-800 text-slate-500 text-[10px] font-bold rounded-md uppercase tracking-wider">Quick Scan</span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-16 h-2 bg-white/10 rounded-full overflow-hidden">
                                                        <div className="bg-accent-teal h-full" style={{ width: `${100 - (report.aiScore || 0)}%` }}></div>
                                                    </div>
                                                    <span className="text-xs font-bold text-accent-teal">{100 - (report.aiScore || 0)}%</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-slate-400 italic">"{report.verdict}"</td>
                                            <td className="px-6 py-4 text-sm text-slate-500">{new Date(report.createdAt).toLocaleDateString()}</td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button 
                                                        onClick={(e) => { e.stopPropagation(); toggleAssignment(report); }}
                                                        disabled={actionLoading === report._id}
                                                        className={`p-2 rounded-lg transition-all ${report.isAssignment ? 'bg-teal-400/10 text-teal-400 hover:bg-teal-400/20' : 'bg-slate-800 text-slate-500 hover:bg-slate-700 hover:text-slate-300'}`}
                                                        title={report.isAssignment ? "Mark as Regular Report" : "Mark as Assignment Submission"}
                                                    >
                                                        <span className="material-symbols-outlined text-lg">{report.isAssignment ? 'assignment_turned_in' : 'description'}</span>
                                                    </button>
                                                    <button 
                                                        onClick={(e) => { e.stopPropagation(); setEditModal({ ...report }); }}
                                                        disabled={actionLoading === report._id}
                                                        className="p-2 bg-accent-teal/10 text-accent-teal hover:bg-accent-teal/20 rounded-lg transition-all"
                                                        title="Edit Details"
                                                    >
                                                        <span className="material-symbols-outlined text-lg">edit_note</span>
                                                    </button>
                                                    <button 
                                                        onClick={(e) => { e.stopPropagation(); setDeleteConfirm(report._id); }}
                                                        disabled={actionLoading === report._id}
                                                        className="p-2 bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded-lg transition-all"
                                                        title="Delete Record"
                                                    >
                                                        <span className="material-symbols-outlined text-lg">delete</span>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                    
                    {/* Pagination Controls */}
                    {!loading && reports.length > itemsPerPage && (
                        <div className="px-6 py-4 bg-white/[0.02] border-t border-white/5 flex items-center justify-between">
                            <div className="text-xs text-slate-500 font-medium">
                                Showing <span className="text-slate-300">{indexOfFirstItem + 1}</span> to <span className="text-slate-300">{Math.min(indexOfLastItem, reports.length)}</span> of <span className="text-slate-300">{reports.length}</span> submissions
                            </div>
                            <div className="flex items-center gap-2">
                                <button 
                                    onClick={() => paginate(Math.max(1, currentPage - 1))}
                                    disabled={currentPage === 1}
                                    className="p-2 rounded-lg border border-white/5 bg-white/5 text-slate-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                                >
                                    <span className="material-symbols-outlined text-lg">chevron_left</span>
                                </button>
                                {[...Array(totalPages)].map((_, i) => (
                                    <button
                                        key={i + 1}
                                        onClick={() => paginate(i + 1)}
                                        className={`w-8 h-8 rounded-lg text-xs font-bold transition-all ${currentPage === i + 1 ? 'bg-accent-teal text-slate-900 shadow-lg shadow-accent-teal/20' : 'hover:bg-white/5 text-slate-500 hover:text-slate-300'}`}
                                    >
                                        {i + 1}
                                    </button>
                                ))}
                                <button 
                                    onClick={() => paginate(Math.min(totalPages, currentPage + 1))}
                                    disabled={currentPage === totalPages}
                                    className="p-2 rounded-lg border border-white/5 bg-white/5 text-slate-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                                >
                                    <span className="material-symbols-outlined text-lg">chevron_right</span>
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </main>

            {/* Delete Confirmation Modal */}
            <AnimatePresence>
                {deleteConfirm && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setDeleteConfirm(null)}
                            className="absolute inset-0 bg-background-dark/80 backdrop-blur-sm"
                        />
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="relative w-full max-w-md bg-slate-900 border border-white/10 rounded-3xl shadow-2xl overflow-hidden p-8"
                        >
                            <div className="w-16 h-16 bg-red-500/10 rounded-2xl flex items-center justify-center text-red-500 mb-6 mx-auto">
                                <span className="material-symbols-outlined text-4xl">warning</span>
                            </div>
                            <h3 className="text-xl font-bold text-white text-center mb-2">Delete Submission?</h3>
                            <p className="text-slate-400 text-center text-sm leading-relaxed mb-8">
                                This action is permanent and cannot be undone. All data associated with this analysis will be removed from the registry.
                            </p>
                            <div className="flex gap-4">
                                <button 
                                    onClick={() => setDeleteConfirm(null)}
                                    className="flex-1 px-6 py-3 bg-slate-800 hover:bg-slate-700 rounded-xl text-sm font-bold text-white transition-colors"
                                >
                                    Cancel
                                </button>
                                <button 
                                    onClick={() => handleDelete(deleteConfirm)}
                                    className="flex-1 px-6 py-3 bg-red-500 hover:bg-red-600 rounded-xl text-sm font-bold text-white shadow-lg shadow-red-500/20 transition-all flex items-center justify-center gap-2"
                                >
                                    {actionLoading === deleteConfirm ? (
                                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                                    ) : (
                                        <>
                                            <span className="material-symbols-outlined text-lg">delete</span>
                                            Delete Now
                                        </>
                                    )}
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Edit Details Modal */}
            <AnimatePresence>
                {editModal && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setEditModal(null)}
                            className="absolute inset-0 bg-background-dark/80 backdrop-blur-sm"
                        />
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="relative w-full max-w-lg bg-slate-900 border border-white/10 rounded-3xl shadow-2xl overflow-hidden shadow-accent-teal/10"
                        >
                            <div className="px-8 py-6 border-b border-white/5 bg-white/[0.02] flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-accent-teal/10 rounded-xl flex items-center justify-center text-accent-teal">
                                        <span className="material-symbols-outlined">edit_note</span>
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-white">Edit Submission Details</h3>
                                        <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Ref: #{editModal._id.slice(-6)}</p>
                                    </div>
                                </div>
                                <button onClick={() => setEditModal(null)} className="text-slate-500 hover:text-white transition-colors">
                                    <span className="material-symbols-outlined">close</span>
                                </button>
                            </div>
                            
                            <form onSubmit={handleUpdateDetails} className="p-8 space-y-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Report Title / Filename</label>
                                    <input 
                                        type="text" 
                                        value={editModal.filename || ''}
                                        onChange={(e) => setEditModal({ ...editModal, filename: e.target.value })}
                                        className="w-full bg-slate-800/50 border border-white/5 rounded-xl py-3 px-4 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-accent-teal/30 focus:border-accent-teal/40 transition-all font-medium"
                                        placeholder="Enter a descriptive title..."
                                    />
                                </div>
                                
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Teacher Notes & Feedback</label>
                                    <textarea 
                                        rows="4"
                                        value={editModal.notes || ''}
                                        onChange={(e) => setEditModal({ ...editModal, notes: e.target.value })}
                                        className="w-full bg-slate-800/50 border border-white/5 rounded-2xl py-3 px-4 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-accent-teal/30 focus:border-accent-teal/40 transition-all font-medium resize-none"
                                        placeholder="Add notes for the student or internal records..."
                                    />
                                </div>

                                <div className="pt-4 flex gap-4">
                                    <button 
                                        type="button"
                                        onClick={() => setEditModal(null)}
                                        className="flex-1 px-6 py-3.5 bg-slate-800 hover:bg-slate-700 rounded-xl text-sm font-bold text-white transition-colors"
                                    >
                                        Discard Changes
                                    </button>
                                    <button 
                                        type="submit"
                                        disabled={actionLoading === editModal._id}
                                        className="flex-1 px-6 py-3.5 bg-accent-teal hover:brightness-110 rounded-xl text-sm font-bold text-slate-900 shadow-lg shadow-accent-teal/20 transition-all flex items-center justify-center gap-2"
                                    >
                                        {actionLoading === editModal._id ? (
                                            <span className="w-5 h-5 border-3 border-slate-900/30 border-t-slate-900 rounded-full animate-spin"></span>
                                        ) : (
                                            <>
                                                <span className="material-symbols-outlined text-lg">save</span>
                                                Save Details
                                            </>
                                        )}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Bulk Actions Floating Bar */}
            <AnimatePresence>
                {selectedIds.length > 0 && (
                    <motion.div 
                        initial={{ y: 100, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: 100, opacity: 0 }}
                        className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[80] bg-slate-900 border border-accent-teal/30 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] px-6 py-4 flex items-center gap-8 backdrop-blur-xl"
                    >
                        <div className="flex items-center gap-3 pr-8 border-r border-white/10">
                            <div className="w-8 h-8 bg-accent-teal text-slate-900 rounded-lg flex items-center justify-center font-bold text-sm">
                                {selectedIds.length}
                            </div>
                            <span className="text-sm font-bold text-white uppercase tracking-widest">Records Selected</span>
                        </div>
                        <div className="flex items-center gap-4">
                            <button 
                                onClick={handleBulkToggle}
                                disabled={actionLoading === 'bulk'}
                                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold transition-all flex items-center gap-2"
                            >
                                <span className="material-symbols-outlined text-lg">swap_horiz</span>
                                Toggle Type
                            </button>
                            <button 
                                onClick={handleBulkDelete}
                                disabled={actionLoading === 'bulk'}
                                className="px-4 py-2 bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white rounded-xl text-xs font-bold transition-all flex items-center gap-2"
                            >
                                <span className="material-symbols-outlined text-lg">delete_sweep</span>
                                {actionLoading === 'bulk' ? 'Deleting...' : 'Delete Selected'}
                            </button>
                            <button 
                                onClick={() => setSelectedIds([])}
                                className="text-slate-500 hover:text-white transition-colors ml-4 text-xs font-bold uppercase tracking-widest"
                            >
                                Cancel
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default TeacherDashboard;
