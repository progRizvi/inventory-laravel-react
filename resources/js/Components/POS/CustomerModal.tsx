import React, { useState, useEffect, useCallback, useRef, memo } from 'react';

interface CustomerModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: CustomerFormData) => void;
}

export interface CustomerFormData {
    name: string;
    email?: string;
    phone: string;
    address?: string;
}

const initialFormState: CustomerFormData = {
    name: '',
    email: '',
    phone: '',
    address: ''
};

const CustomerModal = memo(function CustomerModal({ isOpen, onClose, onSubmit }: CustomerModalProps) {
    const [formData, setFormData] = useState<CustomerFormData>(initialFormState);
    const [errors, setErrors] = useState<Partial<Record<keyof CustomerFormData, string>>>({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    const nameInputRef = useRef<HTMLInputElement>(null);
    const modalRef = useRef<HTMLDivElement>(null);

    // Reset and focus on open
    useEffect(() => {
        if (isOpen) {
            setFormData(initialFormState);
            setErrors({});
            setIsSubmitting(false);
            setTimeout(() => {
                nameInputRef.current?.focus();
            }, 100);
        }
    }, [isOpen]);

    // Handle keyboard
    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                onClose();
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose]);

    const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        // Clear error on change
        if (errors[name as keyof CustomerFormData]) {
            setErrors(prev => ({ ...prev, [name]: undefined }));
        }
    }, [errors]);

    const validate = useCallback((): boolean => {
        const newErrors: Partial<Record<keyof CustomerFormData, string>> = {};

        if (!formData.name.trim()) {
            newErrors.name = 'Name is required';
        }

        if (!formData.phone.trim()) {
            newErrors.phone = 'Phone is required';
        } else if (!/^[0-9+\-\s()]+$/.test(formData.phone)) {
            newErrors.phone = 'Invalid phone number';
        }

        if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            newErrors.email = 'Invalid email address';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }, [formData]);

    const handleSubmit = useCallback((e: React.FormEvent) => {
        e.preventDefault();

        if (isSubmitting) return;

        if (!validate()) return;

        setIsSubmitting(true);
        onSubmit({
            name: formData.name.trim(),
            email: formData.email?.trim() || undefined,
            phone: formData.phone.trim(),
            address: formData.address?.trim() || undefined
        });
    }, [formData, isSubmitting, validate, onSubmit]);

    const handleBackdropClick = useCallback((e: React.MouseEvent) => {
        if (e.target === e.currentTarget) {
            onClose();
        }
    }, [onClose]);

    if (!isOpen) return null;

    return (
        <div
            className="modal fade show d-block"
            style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
            onClick={handleBackdropClick}
            role="dialog"
            aria-modal="true"
            aria-labelledby="customer-modal-title"
        >
            <div className="modal-dialog" ref={modalRef}>
                <div className="modal-content" onClick={e => e.stopPropagation()}>
                    <div className="modal-header">
                        <h5 className="modal-title" id="customer-modal-title">Add New Customer</h5>
                        <button
                            type="button"
                            className="btn-close"
                            onClick={onClose}
                            aria-label="Close"
                        ></button>
                    </div>
                    <form onSubmit={handleSubmit} noValidate>
                        <div className="modal-body">
                            <div className="form-group mb-3">
                                <label htmlFor="customer-name">
                                    Name <span className="text-danger">*</span>
                                </label>
                                <input
                                    ref={nameInputRef}
                                    type="text"
                                    id="customer-name"
                                    className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="Enter customer name"
                                    autoComplete="name"
                                />
                                {errors.name && (
                                    <div className="invalid-feedback">{errors.name}</div>
                                )}
                            </div>

                            <div className="form-group mb-3">
                                <label htmlFor="customer-phone">
                                    Phone <span className="text-danger">*</span>
                                </label>
                                <input
                                    type="tel"
                                    id="customer-phone"
                                    className={`form-control ${errors.phone ? 'is-invalid' : ''}`}
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    placeholder="Enter phone number"
                                    autoComplete="tel"
                                />
                                {errors.phone && (
                                    <div className="invalid-feedback">{errors.phone}</div>
                                )}
                            </div>

                            <div className="form-group mb-3">
                                <label htmlFor="customer-email">Email</label>
                                <input
                                    type="email"
                                    id="customer-email"
                                    className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="Enter email (optional)"
                                    autoComplete="email"
                                />
                                {errors.email && (
                                    <div className="invalid-feedback">{errors.email}</div>
                                )}
                            </div>

                            <div className="form-group mb-3">
                                <label htmlFor="customer-address">Address</label>
                                <textarea
                                    id="customer-address"
                                    className="form-control"
                                    name="address"
                                    value={formData.address}
                                    onChange={handleChange}
                                    rows={2}
                                    placeholder="Enter address (optional)"
                                    autoComplete="street-address"
                                />
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={onClose}
                                disabled={isSubmitting}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                        Saving...
                                    </>
                                ) : (
                                    'Save Customer'
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
});

export default CustomerModal;
