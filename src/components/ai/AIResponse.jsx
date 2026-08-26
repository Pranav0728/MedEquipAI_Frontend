import { Bot, Copy, Check, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import Button from '../common/Button';

const AIResponse = ({ analysis, loading, onRefresh }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        if (analysis) {
            await navigator.clipboard.writeText(analysis);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    if (loading) {
        return (
            <div className="bg-gradient-to-br from-purple-50 via-white to-blue-50 rounded-2xl border border-purple-100 p-6 shadow-sm">
                <div className="flex items-center gap-3 mb-5">
                    <div className="relative">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center animate-pulse">
                            <Bot className="w-5 h-5 text-white" />
                        </div>
                    </div>
                    <div>
                        <h3 className="font-semibold text-slate-900">MedEquipAI Copilot</h3>
                        <p className="text-sm text-purple-600 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-pulse" />
                            Analyzing equipment data...
                        </p>
                    </div>
                </div>
                <div className="space-y-3">
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                        <div
                            key={i}
                            className="h-4 bg-slate-200 rounded animate-pulse"
                            style={{ width: `${40 + Math.random() * 55}%` }}
                        />
                    ))}
                </div>
            </div>
        );
    }

    if (!analysis) {
        return null;
    }

    const formatAnalysis = (text) => {
        return text
            .replace(/\*\*(.*?)\*\*/g, '<strong class="text-slate-900">$1</strong>')
            .replace(/\*(.*?)\*/g, '<em class="text-slate-700">$1</em>')
            .replace(/^### (.*$)/gm, '<h3 class="text-base font-bold text-slate-900 mt-5 mb-2 first:mt-0">$1</h3>')
            .replace(/^## (.*$)/gm, '<h2 class="text-lg font-bold text-slate-900 mt-6 mb-3 first:mt-0 border-b border-slate-200 pb-2">$1</h2>')
            .replace(/^# (.*$)/gm, '<h1 class="text-xl font-bold text-slate-900 mb-4">$1</h1>')
            .replace(/^• (.*$)/gm, '<li class="ml-4 text-slate-700 text-sm list-disc">$1</li>')
            .replace(/^- (.*$)/gm, '<li class="ml-4 text-slate-700 text-sm list-disc">$1</li>')
            .replace(/\n\n/g, '</p><p class="text-sm text-slate-700 mt-3 leading-relaxed">')
            .replace(/\n/g, '<br />');
    };

    return (
        <div className="bg-gradient-to-br from-purple-50 via-white to-blue-50 rounded-2xl border border-purple-100 shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-purple-100 bg-white/50 backdrop-blur-sm">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center shadow-md shadow-purple-500/20">
                        <Bot className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h3 className="font-semibold text-slate-900">AI Analysis</h3>
                        <p className="text-xs text-slate-500">
                            Equipment maintenance recommendations
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-1">
                    {onRefresh && (
                        <Button variant="ghost" size="xs" onClick={onRefresh}>
                            <RefreshCw className="w-3.5 h-3.5" />
                        </Button>
                    )}
                    <Button variant="ghost" size="xs" onClick={handleCopy}>
                        {copied ? (
                            <>
                                <Check className="w-3.5 h-3.5 text-green-600" />
                                Copied
                            </>
                        ) : (
                            <>
                                <Copy className="w-3.5 h-3.5" />
                                Copy
                            </>
                        )}
                    </Button>
                </div>
            </div>
            <div className="p-6">
                <div
                    className="prose prose-sm prose-slate max-w-none prose-headings:tracking-tight"
                    dangerouslySetInnerHTML={{
                        __html: formatAnalysis(analysis).startsWith('<h') || formatAnalysis(analysis).startsWith('<p')
                            ? formatAnalysis(analysis)
                            : `<p class="text-sm text-slate-700 leading-relaxed">${formatAnalysis(analysis)}</p>`
                    }}
                />
            </div>
        </div>
    );
};

export default AIResponse;