import React, { useState, useEffect, useCallback, useRef, memo } from 'react';
import { CartHold } from '@/types';

interface HoldModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (note: string) => void;
}

export const HoldModal = memo(function HoldModal({ isOpen, onClose, onSubmit }: HoldModalProps) {
    const [note, setNote] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    // Reset and focus on open
    useEffect(() => {
        if (isOpen) {
            setNote('');
            setIsSubmitting(false);
            setTimeout(() => {
                inputRef.current?.focus();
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

    const handleSubmit = useCallback((e: React.FormEvent) => {
        e.preventDefault();

        if (isSubmitting || !note.trim()) return;

        setIsSubmitting(true);
        onSubmit(note.trim());
    }, [note, isSubmitting, onSubmit]);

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
            aria-labelledby="hold-modal-title"
        >
            <div className="modal-dialog">
                <div className="modal-content hold-modal" onClick={e => e.stopPropagation()}>
                    <div className="modal-header">
                        <h4 className="section_title" id="hold-modal-title">Hold Sale</h4>
                        <button
                            type="button"
                            className="btn-close"
                            onClick={onClose}
                            aria-label="Close"
                        ></button>
                    </div>
                    <div className="modal-body pt-0">
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label htmlFor="hold-note">Note <span className="text-danger">*</span></label>
                                <input
                                    ref={inputRef}
                                    type="text"
                                    id="hold-note"
                                    className="form-control hold-sale-note"
                                    name="note"
                                    value={note}
                                    onChange={(e) => setNote(e.target.value)}
                                    placeholder="Enter a note for this held sale"
                                    required
                                />
                            </div>
                            <div className="d-flex justify-content-end gap-2 mt-3">
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={onClose}
                                    disabled={isSubmitting}
                                >
                                    Cancel
                                </button>
                                <button
                                    className="btn btn-primary"
                                    type="submit"
                                    disabled={isSubmitting || !note.trim()}
                                >
                                    {isSubmitting ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                            Holding...
                                        </>
                                    ) : (
                                        'Hold Sale'
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
});

interface HoldListModalProps {
    isOpen: boolean;
    onClose: () => void;
    cartHolds: CartHold[];
    onDelete: (id: number) => void;
    onEdit: (id: number) => void;
}

export const HoldListModal = memo(function HoldListModal({
    isOpen,
    onClose,
    cartHolds,
    onDelete,
    onEdit
}: HoldListModalProps) {
    const [deletingId, setDeletingId] = useState<number | null>(null);
    const [loadingId, setLoadingId] = useState<number | null>(null);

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

    const handleDelete = useCallback((id: number) => {
        setDeletingId(id);
        onDelete(id);
    }, [onDelete]);

    const handleEdit = useCallback((id: number) => {
        setLoadingId(id);
        onEdit(id);
    }, [onEdit]);

    const handleBackdropClick = useCallback((e: React.MouseEvent) => {
        if (e.target === e.currentTarget) {
            onClose();
        }
    }, [onClose]);

    const formatDate = useCallback((dateString: string) => {
        try {
            return new Date(dateString).toLocaleString('en-GB', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch {
            return dateString;
        }
    }, []);

    if (!isOpen) return null;

    return (
        <div
            className="modal fade show d-block"
            style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
            onClick={handleBackdropClick}
            role="dialog"
            aria-modal="true"
            aria-labelledby="hold-list-modal-title"
        >
            <div className="modal-dialog modal-lg">
                <div className="modal-content hold-modal" onClick={e => e.stopPropagation()}>
                    <div className="modal-header">
                        <h4 className="section_title" id="hold-list-modal-title">Hold Sale List</h4>
                        <button
                            type="button"
                            className="btn-close"
                            onClick={onClose}
                            aria-label="Close"
                        ></button>
                    </div>
                    <div className="modal-body pt-0">
                        <div className="table-responsive">
                            <table className="table table-bordered table-hover m-0">
                                <thead>
                                    <tr>
                                        <th style={{ width: '5%' }}>Sl.</th>
                                        <th style={{ width: '25%' }}>Customer</th>
                                        <th style={{ width: '25%' }}>Time</th>
                                        <th style={{ width: '30%' }}>Note</th>
                                        <th style={{ width: '15%' }}>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {cartHolds.map((hold, index) => (
                                        <tr key={hold.id}>
                                            <td>{index + 1}</td>
                                            <td>{hold.user?.name || 'Walk-in Customer'}</td>
                                            <td>{formatDate(hold.created_at)}</td>
                                            <td>{hold.note}</td>
                                            <td>
                                                <div className="d-flex gap-1">
                                                    <button
                                                        className="btn btn-sm btn-danger"
                                                        onClick={() => handleDelete(hold.id)}
                                                        disabled={deletingId === hold.id}
                                                        title="Delete"
                                                    >
                                                        {deletingId === hold.id ? (
                                                            <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                                                        ) : (
                                                            <i className="fas fa-trash"></i>
                                                        )}
                                                    </button>
                                                    <button
                                                        className="btn btn-sm btn-primary"
                                                        onClick={() => handleEdit(hold.id)}
                                                        disabled={loadingId === hold.id}
                                                        title="Load this sale"
                                                    >
                                                        {loadingId === hold.id ? (
                                                            <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                                                        ) : (
                                                            <i className="fas fa-check"></i>
                                                        )}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {cartHolds.length === 0 && (
                                        <tr>
                                            <td colSpan={5} className="text-center py-4 text-muted">
                                                No held sales found
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                    <div className="modal-footer">
                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={onClose}
                        >
                            Close
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
});
