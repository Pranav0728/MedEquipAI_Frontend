import { useEffect, useRef, useState } from 'react';
import { Bot, Sparkles, ChevronDown, Send, AlertTriangle, RefreshCw, Check, Search, X } from 'lucide-react';
import * as equipmentService from '../services/equipmentService';
import * as aiService from '../services/aiService';
import Loader from '../components/common/Loader';
import EmptyState from '../components/common/EmptyState';
import Button from '../components/common/Button';
import { RiskScoreDisplay } from '../components/ai/RiskBadge';
import AIResponse from '../components/ai/AIResponse';
import { EQUIPMENT_CRITICALITY } from '../utils/constants';
import { formatDate } from '../utils/formatters';

const AICopilot = () => {
    const [equipment, setEquipment] = useState([]);
    const [selectedId, setSelectedId] = useState('');
    const [selected, setSelected] = useState(null);
    const [loading, setLoading] = useState(true);
    const [analysis, setAnalysis] = useState(null);
    const [analyzing, setAnalyzing] = useState(false);
    const [chatLoading, setChatLoading] = useState(false);
    const [chatInput, setChatInput] = useState('');
    const [chatMessages, setChatMessages] = useState([]);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const chatEndRef = useRef(null);

    useEffect(() => {
        (async () => {
            try {
                const list = await equipmentService.getAllEquipment();
                setEquipment(list);
                if (list.length > 0) {
                    const topRisk = [...list].sort((a, b) => (b.riskScore || 0) - (a.riskScore || 0))[0];
                    setSelectedId(topRisk._id);
                }
            } finally { setLoading(false); }
        })();
    }, []);

    useEffect(() => {
        if (!selectedId) return;
        (async () => {
            const eq = await equipmentService.getEquipmentById(selectedId);
            setSelected(eq); setAnalysis(null); setChatMessages([]);
        })();
    }, [selectedId]);

    useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [chatMessages, chatLoading]);

    const analyze = async () => {
        if (!selectedId) return;
        setAnalyzing(true);
        try {
            const res = await aiService.analyzeEquipment(selectedId);
            setAnalysis(res);
        } catch (e) { alert(e.response?.data?.message || 'Analysis failed.'); }
        finally { setAnalyzing(false); }
    };

    const sendChat = async (e) => {
        e?.preventDefault();
        const msg = chatInput.trim(); if (!msg || !selectedId || chatLoading) return;
        const userMsg = { role: 'user', content: msg, time: new Date() };
        const newHistory = [...chatMessages, userMsg];
        setChatMessages(newHistory); setChatInput(''); setChatLoading(true);
        try {
            const reply = await aiService.chatWithAI(selectedId, msg, newHistory);
            setChatMessages([...newHistory, { role: 'assistant', content: reply, time: new Date() }]);
        } catch (e) {
            setChatMessages([...newHistory, { role: 'assistant', content: '⚠️ Error: ' + (e.response?.data?.message || e.message), time: new Date(), error: true }]);
        } finally { setChatLoading(false); }
    };

    const suggestions = [
        'Why is this equipment high risk?',
        'What maintenance should be done?',
        'Summarize recent breakdowns.',
        'What should the engineer check?',
    ];

    const renderAnalysis = (text) => text
        .replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-slate-900">$1</strong>')
        .replace(/^## (.*$)/gm, '<h3 class="font-bold text-slate-900 mt-4 mb-2 pb-1 border-b border-slate-200 text-base">$1</h3>')
        .replace(/^### (.*$)/gm, '<h4 class="font-semibold text-slate-800 mt-3 mb-1.5 text-sm">$1</h4>')
        .replace(/^• (.*$)/gm, '<li class="ml-5 text-sm text-slate-700 list-disc my-1">$1</li>')
        .replace(/^- (.*$)/gm, '<li class="ml-5 text-sm text-slate-700 list-disc my-1">$1</li>')
        .replace(/\n\n/g, '</p><p class="text-sm text-slate-700 mt-3 leading-relaxed">')
        .replace(/\n/g, '<br />');

    return (
        <div className="space-y-6">
            <div className="bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 rounded-2xl shadow-xl shadow-indigo-500/20 p-6 lg:p-8 text-white relative overflow-hidden">
                <div className="absolute inset-0">
                    <div className="absolute -top-10 -right-10 w-60 h-60 bg-white/10 rounded-full blur-3xl" />
                    <div className="absolute bottom-0 -left-10 w-48 h-48 bg-blue-300/20 rounded-full blur-3xl" />
                </div>
                <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center ring-1 ring-white/30">
                            <Bot className="w-6 h-6" />
                        </div>
                        <div>
                            <h1 className="text-2xl lg:text-3xl font-bold tracking-tight">MedEquipAI Copilot</h1>
                            <p className="text-white/80 text-sm mt-0.5">AI-powered equipment analysis and maintenance recommendations</p>
                        </div>
                    </div>
                    {loading ? <Loader /> : !equipment.length ? <EmptyState type="empty" title="No equipment" /> : (
                        <div className="mt-6 max-w-xl relative">
                            <button onClick={() => setDropdownOpen(!dropdownOpen)}
                                className="w-full flex items-center justify-between gap-3 px-4 py-3.5 rounded-xl bg-white/15 backdrop-blur-md border border-white/25 text-left hover:bg-white/20 transition-colors">
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs text-white/70 font-medium uppercase tracking-wider mb-0.5">Selected Equipment</p>
                                    <p className="font-semibold truncate">{selected?.name || 'Select equipment...'}</p>
                                    <p className="text-xs text-white/70 truncate">{selected ? `${selected.equipmentId} · ${selected.department} · ${selected.location}` : ''}</p>
                                </div>
                                <ChevronDown className={`w-5 h-5 text-white/80 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
                            </button>
                            {dropdownOpen && (
                                <EquipmentDropdown
                                    equipment={equipment}
                                    selectedId={selectedId}
                                    searchQuery={searchQuery}
                                    setSearchQuery={setSearchQuery}
                                    onSelect={(id) => { setSelectedId(id); setDropdownOpen(false); setSearchQuery(''); }}
                                />
                            )}
                        </div>
                    )}
                </div>
            </div>

            {selected && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="space-y-6">
                        <RiskScoreDisplay score={selected.riskScore} />
                        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-3">
                            <div className="flex items-center justify-between">
                                <h3 className="font-semibold text-slate-900 flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-amber-500" /> Equipment Profile</h3>
                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${EQUIPMENT_CRITICALITY[selected.criticality]?.color || ''}`}>{selected.criticality}</span>
                            </div>
                            <div className="space-y-2 text-sm">
                                <InfoRow label="Model" value={`${selected.manufacturer} ${selected.model}`} />
                                <InfoRow label="Serial #" value={selected.serialNumber} mono />
                                <InfoRow label="Department" value={`${selected.department} · ${selected.location}`} />
                                <InfoRow label="Purchased" value={formatDate(selected.purchaseDate)} />
                                <InfoRow label="Age" value={`${selected.age || 0} years`} />
                                <InfoRow label="Last Maintenance" value={formatDate(selected.lastMaintenanceDate)} />
                                <InfoRow label="Next Maintenance" value={formatDate(selected.nextMaintenanceDate)} />
                            </div>
                        </div>
                        <Button fullWidth leftIcon={Sparkles} onClick={analyze} loading={analyzing} size="lg" className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 border-0 shadow-lg shadow-purple-500/20">
                            ✨ Analyze with AI
                        </Button>
                    </div>
                    <div className="lg:col-span-2 space-y-6">
                        {(analyzing || analysis) && (
                            <AIResponse analysis={analysis?.analysis} loading={analyzing} onRefresh={analyze} />
                        )}
                        {!analyzing && !analysis && (
                            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-8 text-center">
                                <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-purple-100 to-blue-100 flex items-center justify-center mb-4">
                                    <Sparkles className="w-8 h-8 text-purple-600" />
                                </div>
                                <h3 className="text-lg font-bold text-slate-900 mb-2">Ready when you are</h3>
                                <p className="text-sm text-slate-500 max-w-sm mx-auto mb-5">
                                    Click "Analyze with AI" to let MedEquipAI Copilot inspect this equipment's history and generate actionable maintenance insights.
                                </p>
                                <Button leftIcon={Sparkles} onClick={analyze} loading={analyzing} className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 border-0">
                                    Run Analysis Now
                                </Button>
                            </div>
                        )}

                        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col" style={{ minHeight: 500 }}>
                            <div className="px-5 py-4 border-b border-slate-200 flex items-center gap-3 bg-slate-50/50">
                                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center">
                                    <Bot className="w-4 h-4 text-white" />
                                </div>
                                <div className="flex-1">
                                    <h3 className="font-semibold text-slate-900 text-sm">Chat with MedEquipAI</h3>
                                    <p className="text-xs text-slate-500">Ask questions about this equipment's maintenance and risk</p>
                                </div>
                            </div>
                            <div className="flex-1 overflow-y-auto p-5 space-y-4">
                                {chatMessages.length === 0 ? (
                                    <div className="h-full flex flex-col items-center justify-center text-center py-8">
                                        <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
                                            <Bot className="w-6 h-6 text-slate-400" />
                                        </div>
                                        <p className="text-sm font-medium text-slate-700 mb-1">Start the conversation</p>
                                        <p className="text-xs text-slate-500 mb-5 max-w-xs">Ask anything about the selected equipment's status, risk, or required actions.</p>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-md">
                                            {suggestions.map((s) => (
                                                <button key={s} onClick={() => { setChatInput(s); setTimeout(() => sendChat(), 50); }}
                                                    className="px-3.5 py-2.5 text-left text-xs text-slate-700 bg-slate-50 hover:bg-purple-50 hover:text-purple-700 border border-slate-200 hover:border-purple-200 rounded-xl transition-all">
                                                    💬 {s}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                ) : (
                                    chatMessages.map((m, i) => (
                                        <div key={i} className={`flex gap-3 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                            {m.role === 'assistant' && (
                                                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center flex-shrink-0 mt-1">
                                                    <Bot className="w-4 h-4 text-white" />
                                                </div>
                                            )}
                                            <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                                                m.role === 'user'
                                                    ? 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-sm'
                                                    : m.error
                                                    ? 'bg-red-50 text-red-800 border border-red-100'
                                                    : 'bg-slate-50 text-slate-800 border border-slate-100'
                                            }`}>
                                                {m.role === 'assistant' ? (
                                                    <div className="prose prose-sm prose-slate max-w-none" dangerouslySetInnerHTML={{ __html: '<p>' + renderAnalysis(m.content) + '</p>' }} />
                                                ) : m.content}
                                            </div>
                                        </div>
                                    ))
                                )}
                                {chatLoading && (
                                    <div className="flex gap-3">
                                        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center flex-shrink-0 mt-1"><Bot className="w-4 h-4 text-white" /></div>
                                        <div className="bg-slate-50 border border-slate-100 rounded-2xl px-4 py-3 flex items-center gap-1.5">
                                            <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                                            <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                                            <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                                        </div>
                                    </div>
                                )}
                                <div ref={chatEndRef} />
                            </div>
                            <form onSubmit={sendChat} className="p-4 border-t border-slate-200 bg-slate-50/50">
                                <div className="flex items-end gap-2">
                                    <textarea
                                        value={chatInput}
                                        onChange={(e) => setChatInput(e.target.value)}
                                        onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendChat(); } }}
                                        rows="1"
                                        placeholder={`Ask about ${selected?.name || 'equipment'}... (Enter to send)`}
                                        className="flex-1 px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-purple-500/10 focus:border-purple-500 resize-none max-h-32"
                                        style={{ minHeight: 48 }}
                                    />
                                    <Button type="submit" disabled={!chatInput.trim() || chatLoading} className="!p-3 rounded-xl h-12 w-12 flex items-center justify-center" aria-label="Send">
                                        <Send className="w-4 h-4" />
                                    </Button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const InfoRow = ({ label, value, mono }) => (
    <div className="flex items-start justify-between gap-3 py-1.5 border-b border-slate-50 last:border-0">
        <span className="text-xs text-slate-500 font-medium uppercase tracking-wider flex-shrink-0 pt-0.5">{label}</span>
        <span className={`text-sm text-slate-800 text-right ${mono ? 'font-mono font-semibold text-slate-600 text-xs' : ''}`}>{value || '-'}</span>
    </div>
);

// ================= Equipment Dropdown =================

const RISK_DROPDOWN_META = {
    CRITICAL: {
        order: 0,
        label: 'Critical',
        headerBg: 'bg-red-50',
        headerText: 'text-red-700',
        headerDot: 'bg-red-500',
        cardBg: 'from-red-50 to-red-100',
        cardText: 'text-red-700',
        cardBar: 'bg-red-500',
        rowText: 'text-red-700',
        pill: 'bg-red-100 text-red-700',
        dot: 'bg-red-500',
        bar: 'bg-red-500',
    },
    HIGH: {
        order: 1,
        label: 'High',
        headerBg: 'bg-orange-50',
        headerText: 'text-orange-700',
        headerDot: 'bg-orange-500',
        cardBg: 'from-orange-50 to-amber-100',
        cardText: 'text-orange-700',
        cardBar: 'bg-orange-500',
        rowText: 'text-orange-700',
        pill: 'bg-orange-100 text-orange-700',
        dot: 'bg-orange-500',
        bar: 'bg-orange-500',
    },
    MEDIUM: {
        order: 2,
        label: 'Medium',
        headerBg: 'bg-yellow-50',
        headerText: 'text-yellow-700',
        headerDot: 'bg-yellow-500',
        cardBg: 'from-yellow-50 to-amber-100',
        cardText: 'text-yellow-700',
        cardBar: 'bg-yellow-500',
        rowText: 'text-yellow-700',
        pill: 'bg-yellow-100 text-yellow-700',
        dot: 'bg-yellow-500',
        bar: 'bg-yellow-500',
    },
    LOW: {
        order: 3,
        label: 'Low',
        headerBg: 'bg-green-50',
        headerText: 'text-green-700',
        headerDot: 'bg-green-500',
        cardBg: 'from-green-50 to-emerald-100',
        cardText: 'text-green-700',
        cardBar: 'bg-green-500',
        rowText: 'text-green-700',
        pill: 'bg-green-100 text-green-700',
        dot: 'bg-green-500',
        bar: 'bg-green-500',
    },
};

const EquipmentDropdown = ({ equipment, selectedId, searchQuery, setSearchQuery, onSelect }) => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = equipment.filter(e => !q ||
        e.name.toLowerCase().includes(q) ||
        e.equipmentId.toLowerCase().includes(q) ||
        e.department.toLowerCase().includes(q) ||
        e.location.toLowerCase().includes(q)
    );

    const groups = filtered.reduce((acc, eq) => {
        const lvl = eq.riskLevel || 'LOW';
        (acc[lvl] = acc[lvl] || []).push(eq);
        return acc;
    }, {});

    const levels = Object.keys(groups).sort((a, b) => RISK_DROPDOWN_META[a].order - RISK_DROPDOWN_META[b].order);
    const totalMatches = filtered.length;

    return (
        <div className="absolute z-20 left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl shadow-slate-900/10 border border-slate-200 overflow-hidden animate-slideUp flex flex-col" style={{ maxHeight: 440 }}>
            {/* Sticky search bar */}
            <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-sm border-b border-slate-100 px-3.5 py-3">
                <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                    <input
                        autoFocus
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search equipment, ID, department..."
                        className="w-full pl-9 pr-9 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400 transition-all"
                    />
                    {searchQuery && (
                        <button
                            type="button"
                            onClick={() => setSearchQuery('')}
                            className="absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-700 transition-colors"
                        >
                            <X className="w-3.5 h-3.5" />
                        </button>
                    )}
                </div>
                <div className="flex items-center justify-between mt-2.5 px-0.5">
                    <span className="text-[11px] font-semibold text-slate-500">{totalMatches} {totalMatches === 1 ? 'result' : 'results'}</span>
                    <div className="flex items-center gap-1.5 flex-wrap justify-end">
                        {['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].filter(l => groups[l]).map(l => {
                            const m = RISK_DROPDOWN_META[l];
                            return (
                                <span key={l} className={`inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded-md ${m.pill}`}>
                                    <span className={`w-1.5 h-1.5 rounded-full ${m.dot}`} />
                                    {groups[l].length} {m.label}
                                </span>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Scrollable list */}
            <div className="overflow-y-auto" style={{ maxHeight: 340, scrollbarGutter: 'stable' }}>
                {totalMatches === 0 ? (
                    <div className="py-14 text-center">
                        <div className="w-12 h-12 mx-auto rounded-xl bg-slate-100 flex items-center justify-center mb-3">
                            <Search className="w-5 h-5 text-slate-400" />
                        </div>
                        <p className="text-sm font-bold text-slate-700">No equipment found</p>
                        <p className="text-xs text-slate-500 mt-0.5">Try a different search term.</p>
                    </div>
                ) : (
                    levels.map(level => {
                        const meta = RISK_DROPDOWN_META[level];
                        const items = groups[level];
                        return (
                            <div key={level}>
                                {/* Sticky group header */}
                                <div className={`sticky top-0 z-[1] ${meta.headerBg} px-4 py-2 border-b border-slate-100 flex items-center gap-2`}>
                                    <span className={`w-2 h-2 rounded-full ${meta.headerDot}`} />
                                    <span className={`text-[11px] font-bold uppercase tracking-wider ${meta.headerText}`}>{meta.label} Risk</span>
                                    <span className={`text-[10px] font-bold ${meta.rowText} bg-white/80 px-2 py-0.5 rounded-md ml-auto shadow-sm`}>{items.length}</span>
                                </div>
                                {/* Items */}
                                <div className="divide-y divide-slate-50">
                                    {items.map(eq => {
                                        const isSelected = selectedId === eq._id;
                                        const lvl = eq.riskLevel || 'LOW';
                                        const m = RISK_DROPDOWN_META[lvl];
                                        const pct = Math.min(100, Math.max(0, eq.riskScore || 0));
                                        return (
                                            <button
                                                key={eq._id}
                                                onClick={() => onSelect(eq._id)}
                                                className={`w-full text-left px-3.5 py-3 transition-all duration-150 relative ${isSelected ? 'bg-purple-50/80' : 'hover:bg-slate-50'}`}
                                            >
                                                <div className="flex items-center gap-3">
                                                    {/* Risk score card */}
                                                    <div className="flex-shrink-0">
                                                        <div className={`relative w-14 h-14 rounded-xl bg-gradient-to-br ${m.cardBg} flex items-center justify-center overflow-hidden ring-1 ring-slate-900/5 shadow-sm`}>
                                                            <div className={`absolute bottom-0 left-0 right-0 ${m.cardBar} transition-all duration-500 opacity-90`} style={{ height: `${pct}%` }} />
                                                            <span className={`relative z-10 text-lg font-black ${m.cardText}`}>{eq.riskScore}</span>
                                                        </div>
                                                    </div>

                                                    {/* Info */}
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-center gap-2">
                                                            <p className={`text-sm font-bold truncate ${isSelected ? 'text-purple-900' : 'text-slate-900'}`}>{eq.name}</p>
                                                            <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${m.dot}`} />
                                                        </div>
                                                        <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                                                            <span className="font-mono font-semibold text-slate-600">{eq.equipmentId}</span>
                                                            <span className="mx-1 text-slate-400">·</span>
                                                            <span>{eq.department}</span>
                                                            <span className="mx-1 text-slate-400">·</span>
                                                            <span>{eq.location}</span>
                                                        </p>
                                                        {/* Mini progress bar */}
                                                        <div className="mt-1.5 h-1 w-full rounded-full bg-slate-100 overflow-hidden">
                                                            <div className={`h-full ${m.bar} rounded-full transition-all duration-500`} style={{ width: `${pct}%` }} />
                                                        </div>
                                                    </div>

                                                    {/* Selection indicator */}
                                                    <div className="flex-shrink-0 w-6 h-6 flex items-center justify-center">
                                                        {isSelected ? (
                                                            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center shadow-sm shadow-purple-500/30">
                                                                <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />
                                                            </div>
                                                        ) : (
                                                            <div className="w-5 h-5 rounded-full border-2 border-slate-200 group-hover:border-purple-300 transition-colors" />
                                                        )}
                                                    </div>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
};

export default AICopilot;