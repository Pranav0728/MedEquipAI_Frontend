import { RISK_LEVELS } from './constants';

export const getRiskLevel = (score) => {
    if (score === undefined || score === null) return 'LOW';
    if (score <= 30) return 'LOW';
    if (score <= 60) return 'MEDIUM';
    if (score <= 80) return 'HIGH';
    return 'CRITICAL';
};

export const getRiskConfig = (score) => {
    const level = getRiskLevel(score);
    return RISK_LEVELS[level];
};

export const getRiskColorClass = (score) => {
    const config = getRiskConfig(score);
    return config.color;
};

export const getRiskBarColor = (score) => {
    const config = getRiskConfig(score);
    return config.bar;
};