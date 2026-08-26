export const EQUIPMENT_STATUS = {
    ACTIVE: { label: 'Active', color: 'bg-green-100 text-green-800' },
    MAINTENANCE: { label: 'Maintenance', color: 'bg-yellow-100 text-yellow-800' },
    INACTIVE: { label: 'Inactive', color: 'bg-gray-100 text-gray-800' },
};

export const EQUIPMENT_CRITICALITY = {
    HIGH: { label: 'High', color: 'bg-red-100 text-red-800' },
    MEDIUM: { label: 'Medium', color: 'bg-orange-100 text-orange-800' },
    LOW: { label: 'Low', color: 'bg-blue-100 text-blue-800' },
};

export const RISK_LEVELS = {
    LOW: { label: 'Low', color: 'bg-green-100 text-green-800', ring: 'ring-green-600/20', bar: 'bg-green-500' },
    MEDIUM: { label: 'Medium', color: 'bg-yellow-100 text-yellow-800', ring: 'ring-yellow-600/20', bar: 'bg-yellow-500' },
    HIGH: { label: 'High', color: 'bg-orange-100 text-orange-800', ring: 'ring-orange-600/20', bar: 'bg-orange-500' },
    CRITICAL: { label: 'Critical', color: 'bg-red-100 text-red-800', ring: 'ring-red-600/20', bar: 'bg-red-500' },
};

export const MAINTENANCE_STATUS = {
    SCHEDULED: { label: 'Scheduled', color: 'bg-blue-100 text-blue-800' },
    IN_PROGRESS: { label: 'In Progress', color: 'bg-yellow-100 text-yellow-800' },
    COMPLETED: { label: 'Completed', color: 'bg-green-100 text-green-800' },
    OVERDUE: { label: 'Overdue', color: 'bg-red-100 text-red-800' },
};

export const MAINTENANCE_TYPE = {
    PREVENTIVE: { label: 'Preventive', color: 'bg-blue-100 text-blue-800' },
    CORRECTIVE: { label: 'Corrective', color: 'bg-purple-100 text-purple-800' },
};

export const BREAKDOWN_SEVERITY = {
    LOW: { label: 'Low', color: 'bg-green-100 text-green-800' },
    MEDIUM: { label: 'Medium', color: 'bg-yellow-100 text-yellow-800' },
    HIGH: { label: 'High', color: 'bg-orange-100 text-orange-800' },
    CRITICAL: { label: 'Critical', color: 'bg-red-100 text-red-800' },
};

export const BREAKDOWN_STATUS = {
    OPEN: { label: 'Open', color: 'bg-red-100 text-red-800' },
    IN_PROGRESS: { label: 'In Progress', color: 'bg-yellow-100 text-yellow-800' },
    RESOLVED: { label: 'Resolved', color: 'bg-green-100 text-green-800' },
};

export const USER_ROLES = {
    HOSPITAL_ADMIN: { label: 'Hospital Admin', color: 'bg-indigo-100 text-indigo-800' },
    SERVICE_ENGINEER: { label: 'Service Engineer', color: 'bg-teal-100 text-teal-800' },
};

export const EQUIPMENT_CATEGORIES = [
    'Respiratory', 'Infusion', 'Cardiology', 'Emergency', 'Monitoring',
    'Imaging', 'Anesthesia', 'Dialysis', 'Laboratory', 'Surgical',
    'Pediatrics', 'General Ward',
];

export const DEPARTMENTS = [
    'ICU', 'ER', 'Cardiology', 'Radiology', 'OR', 'Dialysis',
    'Pediatrics', 'General Ward', 'Laboratory', 'Cath Lab',
];