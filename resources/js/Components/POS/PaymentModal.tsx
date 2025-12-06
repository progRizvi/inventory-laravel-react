import React, { useState, useEffect, useCallback, useMemo, useRef, memo } from 'react';
import { Account } from '@/types';

interface PaymentRow {
    type: string;
    accountId: string;
    amount: number;
}

interface PaymentModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (formData: PaymentFormData) => void;
    accounts: Account[];
    totalAmount: number;
    subTotal: number;
    discountAmount: number;
    itemCount: number;
    previousDue: number;
    currencyIcon: string;
}

export interface PaymentFormData {
    payment_type: string[];
    account_id: string[];
    paying_amount: number[];
    receive_amount: number;
    return_amount: number;
    total_due?: number;
    due_date?: string;
    sale_date: string;
    remark?: string;
}

const formatDate = (): string => {
    const now = new Date();
    const day = String(now.getDate()).padStart(2, '0');
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const year = now.getFullYear();
    return `${day}-${month}-${year}`;
};

const formatDateForInput = (): string => {
    const now = new Date();
    return now.toISOString().split('T')[0];
};

const PAYMENT_TYPES = [
    { value: 'cash', label: 'Cash', icon: 'bx bx-money', color: '#28a745' },
    { value: 'bank', label: 'Bank', icon: 'bx bx-building', color: '#007bff' },
    { value: 'mobile_banking', label: 'Mobile', icon: 'bx bx-mobile', color: '#6f42c1' },
    { value: 'card', label: 'Card', icon: 'bx bx-credit-card', color: '#fd7e14' },
    { value: 'advance', label: 'Advance', icon: 'bx bx-wallet', color: '#17a2b8' },
];

const PaymentModal = memo(function PaymentModal({
    isOpen,
    onClose,
    onSubmit,
    accounts,
    totalAmount,
    subTotal,
    discountAmount,
    itemCount,
    previousDue,
    currencyIcon
}: PaymentModalProps) {
    const [paymentRows, setPaymentRows] = useState<PaymentRow[]>([
        { type: 'cash', accountId: 'cash', amount: totalAmount }
    ]);
    const [receiveAmount, setReceiveAmount] = useState(0);
    const [saleDate, setSaleDate] = useState(formatDateForInput);
    const [dueDate, setDueDate] = useState('');
    const [remark, setRemark] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [activePaymentType, setActivePaymentType] = useState('cash');

    const firstInputRef = useRef<HTMLInputElement>(null);
    const modalRef = useRef<HTMLDivElement>(null);

    // Reset form when modal opens
    useEffect(() => {
        if (isOpen) {
            setPaymentRows([{ type: 'cash', accountId: 'cash', amount: totalAmount }]);
            setReceiveAmount(totalAmount);
            setSaleDate(formatDateForInput());
            setDueDate('');
            setRemark('');
            setIsSubmitting(false);
            setActivePaymentType('cash');

            setTimeout(() => {
                firstInputRef.current?.focus();
                firstInputRef.current?.select();
            }, 100);
        }
    }, [isOpen, totalAmount]);

    // Memoized calculations
    const calculations = useMemo(() => {
        const paidAmount = paymentRows.reduce((sum, row) => sum + (row.amount || 0), 0);
        const changeAmount = receiveAmount > totalAmount ? receiveAmount - totalAmount : 0;
        const currentDue = totalAmount - paidAmount;
        const totalDue = currentDue + previousDue;
        const showDue = currentDue > 0;

        return { paidAmount, changeAmount, currentDue, totalDue, showDue };
    }, [paymentRows, receiveAmount, totalAmount, previousDue]);

    // Get accounts filtered by type
    const getAccountsForType = useCallback((type: string) => {
        return accounts.filter(account => account.account_type === type);
    }, [accounts]);

    // Quick amount buttons
    const quickAmounts = useMemo(() => {
        const amounts = [100, 500, 1000, 2000, 5000];
        return amounts.filter(a => a <= totalAmount * 2);
    }, [totalAmount]);

    // Payment type change handler
    const handlePaymentTypeSelect = useCallback((type: string) => {
        setActivePaymentType(type);
        const isCashOrAdvance = type === 'cash' || type === 'advance';

        setPaymentRows(prev => {
            const newRows = [...prev];
            if (newRows.length === 0) {
                return [{ type, accountId: isCashOrAdvance ? type : '', amount: totalAmount }];
            }
            newRows[0] = {
                ...newRows[0],
                type,
                accountId: isCashOrAdvance ? type : ''
            };
            return newRows;
        });
    }, [totalAmount]);

    // Payment row handlers
    const handleAddPaymentRow = useCallback(() => {
        setPaymentRows(prev => [...prev, { type: 'cash', accountId: 'cash', amount: 0 }]);
    }, []);

    const handleRemovePaymentRow = useCallback((index: number) => {
        setPaymentRows(prev => prev.filter((_, i) => i !== index));
    }, []);

    const handleAccountChange = useCallback((index: number, accountId: string) => {
        setPaymentRows(prev => {
            const newRows = [...prev];
            newRows[index] = { ...newRows[index], accountId };
            return newRows;
        });
    }, []);

    const handleAmountChange = useCallback((index: number, amount: number) => {
        setPaymentRows(prev => {
            const newRows = [...prev];
            newRows[index] = { ...newRows[index], amount };
            return newRows;
        });
        if (index === 0) {
            setReceiveAmount(amount);
        }
    }, []);

    // Quick amount handler
    const handleQuickAmount = useCallback((amount: number) => {
        setPaymentRows(prev => {
            const newRows = [...prev];
            if (newRows.length > 0) {
                newRows[0] = { ...newRows[0], amount };
            }
            return newRows;
        });
        setReceiveAmount(amount);
    }, []);

    // Form submission
    const handleSubmit = useCallback((e: React.FormEvent) => {
        e.preventDefault();

        if (isSubmitting) return;
        setIsSubmitting(true);

        onSubmit({
            payment_type: paymentRows.map(r => r.type),
            account_id: paymentRows.map(r => r.accountId),
            paying_amount: paymentRows.map(r => r.amount),
            receive_amount: receiveAmount,
            return_amount: calculations.changeAmount,
            total_due: calculations.showDue ? calculations.currentDue : undefined,
            due_date: calculations.showDue ? dueDate : undefined,
            sale_date: saleDate,
            remark: remark || undefined
        });
    }, [isSubmitting, onSubmit, paymentRows, receiveAmount, calculations, dueDate, saleDate, remark]);

    // Handle click outside modal
    const handleBackdropClick = useCallback((e: React.MouseEvent) => {
        if (e.target === e.currentTarget) {
            onClose();
        }
    }, [onClose]);

    // Handle keyboard shortcuts
    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                onClose();
            }
            if (e.key === 'Enter' && e.ctrlKey) {
                e.preventDefault();
                const form = modalRef.current?.querySelector('form');
                form?.requestSubmit();
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const isCashOrAdvance = activePaymentType === 'cash' || activePaymentType === 'advance';

    return (
        <div
            className="modal fade show d-block"
            style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
            onClick={handleBackdropClick}
            role="dialog"
            aria-modal="true"
        >
            <div className="modal-dialog modal-lg modal-dialog-centered" ref={modalRef}>
                <div
                    className="modal-content border-0 shadow-lg"
                    onClick={e => e.stopPropagation()}
                    style={{ borderRadius: '16px', overflow: 'hidden' }}
                >
                    <form onSubmit={handleSubmit}>
                        {/* Header */}
                        <div
                            className="modal-header border-0 text-white py-4"
                            style={{
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            }}
                        >
                            <div className="w-100 text-center">
                                <h4 className="mb-1 fw-bold">Complete Payment</h4>
                                <div className="d-flex justify-content-center align-items-center gap-3 mt-3">
                                    <div className="text-center">
                                        <small className="text-white-50">Items</small>
                                        <div className="fs-5 fw-bold">{itemCount}</div>
                                    </div>
                                    <div className="vr bg-white opacity-25" style={{ height: '40px' }}></div>
                                    <div className="text-center">
                                        <small className="text-white-50">Total Amount</small>
                                        <div className="fs-3 fw-bold">{currencyIcon}{totalAmount.toFixed(2)}</div>
                                    </div>
                                    {discountAmount > 0 && (
                                        <>
                                            <div className="vr bg-white opacity-25" style={{ height: '40px' }}></div>
                                            <div className="text-center">
                                                <small className="text-white-50">Discount</small>
                                                <div className="fs-5 fw-bold text-warning">-{currencyIcon}{discountAmount.toFixed(2)}</div>
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>
                            <button
                                type="button"
                                className="btn-close btn-close-white position-absolute"
                                style={{ top: '15px', right: '15px' }}
                                onClick={onClose}
                            ></button>
                        </div>

                        {/* Body */}
                        <div className="modal-body p-4">
                            {/* Payment Type Selection */}
                            <div className="mb-4">
                                <label className="form-label text-muted small text-uppercase fw-semibold mb-2">
                                    Payment Method
                                </label>
                                <div className="d-flex gap-2 flex-wrap">
                                    {PAYMENT_TYPES.map(pt => (
                                        <button
                                            key={pt.value}
                                            type="button"
                                            className={`btn flex-grow-1 d-flex align-items-center justify-content-center gap-2 py-3 ${
                                                activePaymentType === pt.value
                                                    ? 'text-white shadow'
                                                    : 'btn-outline-secondary'
                                            }`}
                                            style={{
                                                backgroundColor: activePaymentType === pt.value ? pt.color : 'transparent',
                                                borderColor: pt.color,
                                                color: activePaymentType === pt.value ? 'white' : pt.color,
                                                minWidth: '100px',
                                                borderRadius: '10px',
                                                transition: 'all 0.2s ease'
                                            }}
                                            onClick={() => handlePaymentTypeSelect(pt.value)}
                                        >
                                            <i className={`${pt.icon} fs-5`}></i>
                                            <span className="fw-semibold">{pt.label}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Account Selection (for non-cash payments) */}
                            {!isCashOrAdvance && (
                                <div className="mb-4">
                                    <label className="form-label text-muted small text-uppercase fw-semibold mb-2">
                                        Select Account
                                    </label>
                                    <select
                                        className="form-select form-select-lg"
                                        style={{ borderRadius: '10px' }}
                                        value={paymentRows[0]?.accountId || ''}
                                        onChange={(e) => handleAccountChange(0, e.target.value)}
                                    >
                                        <option value="">-- Select Account --</option>
                                        {getAccountsForType(activePaymentType).map(account => (
                                            <option key={account.id} value={account.id}>
                                                {activePaymentType === 'bank' && `${account.bank_account_number} (${account.bank?.name})`}
                                                {activePaymentType === 'mobile_banking' && `${account.mobile_number} (${account.mobile_bank_name})`}
                                                {activePaymentType === 'card' && `${account.card_number} (${account.bank?.name})`}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            {/* Amount Input */}
                            <div className="mb-4">
                                <label className="form-label text-muted small text-uppercase fw-semibold mb-2">
                                    Amount Received
                                </label>
                                <div className="input-group input-group-lg">
                                    <span
                                        className="input-group-text fw-bold"
                                        style={{
                                            backgroundColor: '#f8f9fa',
                                            borderRadius: '10px 0 0 10px',
                                            border: '2px solid #e9ecef'
                                        }}
                                    >
                                        {currencyIcon}
                                    </span>
                                    <input
                                        ref={firstInputRef}
                                        type="number"
                                        className="form-control form-control-lg text-end fw-bold"
                                        style={{
                                            fontSize: '1.5rem',
                                            borderRadius: '0 10px 10px 0',
                                            border: '2px solid #e9ecef'
                                        }}
                                        value={paymentRows[0]?.amount || ''}
                                        onChange={(e) => handleAmountChange(0, parseFloat(e.target.value) || 0)}
                                        step="0.01"
                                        min="0"
                                    />
                                </div>
                            </div>

                            {/* Quick Amount Buttons */}
                            <div className="mb-4">
                                <label className="form-label text-muted small text-uppercase fw-semibold mb-2">
                                    Quick Amount
                                </label>
                                <div className="d-flex gap-2 flex-wrap">
                                    <button
                                        type="button"
                                        className="btn btn-outline-success px-3 py-2"
                                        style={{ borderRadius: '8px' }}
                                        onClick={() => handleQuickAmount(totalAmount)}
                                    >
                                        Exact ({currencyIcon}{totalAmount.toFixed(0)})
                                    </button>
                                    {quickAmounts.map(amount => (
                                        <button
                                            key={amount}
                                            type="button"
                                            className="btn btn-outline-secondary px-3 py-2"
                                            style={{ borderRadius: '8px' }}
                                            onClick={() => handleQuickAmount(amount)}
                                        >
                                            {currencyIcon}{amount}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Additional Payment Methods */}
                            {paymentRows.length > 1 && (
                                <div className="mb-4">
                                    <label className="form-label text-muted small text-uppercase fw-semibold mb-2">
                                        Additional Payments
                                    </label>
                                    {paymentRows.slice(1).map((row, idx) => (
                                        <div key={idx + 1} className="d-flex gap-2 mb-2 align-items-center">
                                            <select
                                                className="form-select"
                                                style={{ borderRadius: '8px', flex: '1' }}
                                                value={row.type}
                                                onChange={(e) => {
                                                    const type = e.target.value;
                                                    const isCash = type === 'cash' || type === 'advance';
                                                    setPaymentRows(prev => {
                                                        const newRows = [...prev];
                                                        newRows[idx + 1] = { ...newRows[idx + 1], type, accountId: isCash ? type : '' };
                                                        return newRows;
                                                    });
                                                }}
                                            >
                                                {PAYMENT_TYPES.map(pt => (
                                                    <option key={pt.value} value={pt.value}>{pt.label}</option>
                                                ))}
                                            </select>
                                            {row.type !== 'cash' && row.type !== 'advance' && (
                                                <select
                                                    className="form-select"
                                                    style={{ borderRadius: '8px', flex: '1' }}
                                                    value={row.accountId}
                                                    onChange={(e) => handleAccountChange(idx + 1, e.target.value)}
                                                >
                                                    <option value="">Select Account</option>
                                                    {getAccountsForType(row.type).map(account => (
                                                        <option key={account.id} value={account.id}>
                                                            {row.type === 'bank' && `${account.bank_account_number}`}
                                                            {row.type === 'mobile_banking' && `${account.mobile_number}`}
                                                            {row.type === 'card' && `${account.card_number}`}
                                                        </option>
                                                    ))}
                                                </select>
                                            )}
                                            <input
                                                type="number"
                                                className="form-control text-end"
                                                style={{ borderRadius: '8px', width: '120px' }}
                                                value={row.amount || ''}
                                                onChange={(e) => handleAmountChange(idx + 1, parseFloat(e.target.value) || 0)}
                                                placeholder="Amount"
                                            />
                                            <button
                                                type="button"
                                                className="btn btn-outline-danger"
                                                style={{ borderRadius: '8px' }}
                                                onClick={() => handleRemovePaymentRow(idx + 1)}
                                            >
                                                <i className="bx bx-trash"></i>
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Add Payment Button */}
                            <button
                                type="button"
                                className="btn btn-outline-primary w-100 mb-4 py-2"
                                style={{ borderRadius: '10px', borderStyle: 'dashed' }}
                                onClick={handleAddPaymentRow}
                            >
                                <i className="bx bx-plus me-2"></i>
                                Add Another Payment Method
                            </button>

                            {/* Summary Cards */}
                            <div className="row g-3 mb-4">
                                <div className="col-6 col-md-3">
                                    <div
                                        className="p-3 text-center rounded-3"
                                        style={{ backgroundColor: '#e8f5e9' }}
                                    >
                                        <small className="text-muted d-block">Paid</small>
                                        <span className="fs-5 fw-bold text-success">
                                            {currencyIcon}{calculations.paidAmount.toFixed(2)}
                                        </span>
                                    </div>
                                </div>
                                <div className="col-6 col-md-3">
                                    <div
                                        className="p-3 text-center rounded-3"
                                        style={{ backgroundColor: calculations.changeAmount > 0 ? '#fff3e0' : '#f5f5f5' }}
                                    >
                                        <small className="text-muted d-block">Change</small>
                                        <span className={`fs-5 fw-bold ${calculations.changeAmount > 0 ? 'text-warning' : 'text-muted'}`}>
                                            {currencyIcon}{calculations.changeAmount.toFixed(2)}
                                        </span>
                                    </div>
                                </div>
                                <div className="col-6 col-md-3">
                                    <div
                                        className="p-3 text-center rounded-3"
                                        style={{ backgroundColor: calculations.showDue ? '#ffebee' : '#f5f5f5' }}
                                    >
                                        <small className="text-muted d-block">Due</small>
                                        <span className={`fs-5 fw-bold ${calculations.showDue ? 'text-danger' : 'text-muted'}`}>
                                            {currencyIcon}{calculations.currentDue > 0 ? calculations.currentDue.toFixed(2) : '0.00'}
                                        </span>
                                    </div>
                                </div>
                                {previousDue > 0 && (
                                    <div className="col-6 col-md-3">
                                        <div
                                            className="p-3 text-center rounded-3"
                                            style={{ backgroundColor: '#fce4ec' }}
                                        >
                                            <small className="text-muted d-block">Prev. Due</small>
                                            <span className="fs-5 fw-bold text-danger">
                                                {currencyIcon}{previousDue.toFixed(2)}
                                            </span>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Due Date (if applicable) */}
                            {calculations.showDue && (
                                <div className="mb-4 p-3 rounded-3" style={{ backgroundColor: '#fff8e1' }}>
                                    <div className="row align-items-center">
                                        <div className="col-md-6">
                                            <div className="d-flex align-items-center text-warning">
                                                <i className="bx bx-info-circle fs-4 me-2"></i>
                                                <span className="fw-semibold">
                                                    Total Due: {currencyIcon}{calculations.totalDue.toFixed(2)}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="col-md-6">
                                            <input
                                                type="date"
                                                className="form-control"
                                                style={{ borderRadius: '8px' }}
                                                value={dueDate}
                                                onChange={(e) => setDueDate(e.target.value)}
                                                placeholder="Due Date"
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Sale Date & Remark */}
                            <div className="row g-3">
                                <div className="col-md-6">
                                    <label className="form-label text-muted small">Sale Date</label>
                                    <input
                                        type="date"
                                        className="form-control"
                                        style={{ borderRadius: '8px' }}
                                        value={saleDate}
                                        onChange={(e) => setSaleDate(e.target.value)}
                                    />
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label text-muted small">Remark (Optional)</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        style={{ borderRadius: '8px' }}
                                        value={remark}
                                        onChange={(e) => setRemark(e.target.value)}
                                        placeholder="Add a note..."
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="modal-footer border-0 px-4 pb-4 pt-0">
                            <button
                                type="button"
                                className="btn btn-lg btn-outline-secondary px-4"
                                style={{ borderRadius: '10px' }}
                                onClick={onClose}
                                disabled={isSubmitting}
                            >
                                <i className="bx bx-x me-1"></i>
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="btn btn-lg px-5 text-white"
                                style={{
                                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                    borderRadius: '10px',
                                    minWidth: '200px'
                                }}
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                                        Processing...
                                    </>
                                ) : (
                                    <>
                                        <i className="bx bx-check-circle me-2"></i>
                                        Complete Sale
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
});

export default PaymentModal;
