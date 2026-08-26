export const formatDate = (date, options = {}) => {
    if (!date) return '-';
    const d = new Date(date);
    return d.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        ...options,
    });
};

export const formatDateTime = (date) => {
    if (!date) return '-';
    const d = new Date(date);
    return d.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
};

export const formatRelativeTime = (date) => {
    if (!date) return '-';
    const now = new Date();
    const d = new Date(date);
    const diffMs = now - d;
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHour = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHour / 24);

    if (diffSec < 60) return `${diffSec}s ago`;
    if (diffMin < 60) return `${diffMin}m ago`;
    if (diffHour < 24) return `${diffHour}h ago`;
    if (diffDay < 30) return `${diffDay}d ago`;
    return formatDate(date);
};

export const formatNumber = (num) => {
    if (num === undefined || num === null) return '-';
    return new Intl.NumberFormat().format(num);
};

export const truncateText = (text, maxLength = 50) => {
    if (!text) return '-';
    if (text.length <= maxLength) return text;
    return text.slice(0, maxLength) + '...';
};

export const getDaysUntil = (date) => {
    if (!date) return null;
    const now = new Date();
    const d = new Date(date);
    const diffMs = d - now;
    return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
};

export const getDaysSince = (date) => {
    if (!date) return null;
    const now = new Date();
    const d = new Date(date);
    const diffMs = now - d;
    return Math.floor(diffMs / (1000 * 60 * 60 * 24));
};