import { AlertTriangle } from 'lucide-react';
import Button from './Button';
import Modal from './Modal';

const ConfirmDialog = ({
    isOpen,
    onClose,
    onConfirm,
    title = 'Confirm Action',
    message = 'Are you sure you want to proceed with this action?',
    confirmText = 'Confirm',
    cancelText = 'Cancel',
    variant = 'danger',
    loading = false,
    icon: Icon = AlertTriangle,
}) => {
    return (
        <Modal isOpen={isOpen} onClose={onClose} size="sm" showClose={false}>
            <div className="flex flex-col items-center text-center py-2">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ${
                    variant === 'danger' ? 'bg-red-100' : variant === 'success' ? 'bg-green-100' : 'bg-yellow-100'
                }`}>
                    <Icon className={`w-8 h-8 ${
                        variant === 'danger' ? 'text-red-600' : variant === 'success' ? 'text-green-600' : 'text-yellow-600'
                    }`} />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">{title}</h3>
                <p className="text-sm text-slate-600 mb-6 leading-relaxed">{message}</p>
                <div className="flex gap-3 w-full">
                    <Button
                        variant="secondary"
                        className="flex-1"
                        onClick={onClose}
                        disabled={loading}
                    >
                        {cancelText}
                    </Button>
                    <Button
                        variant={variant}
                        className="flex-1"
                        onClick={onConfirm}
                        loading={loading}
                    >
                        {confirmText}
                    </Button>
                </div>
            </div>
        </Modal>
    );
};

export default ConfirmDialog;