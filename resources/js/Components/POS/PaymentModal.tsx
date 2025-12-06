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
    const [saleDate, setSaleDate] = useState(formatDate);
    const [dueDate, setDueDate] = useState('');
    const [remark, setRemark] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const firstInputRef = useRef<HTMLInputElement>(null);
    const modalRef = useRef<HTMLDivElement>(null);

    // Reset form when modal opens
    useEffect(() => {
        if (isOpen) {
            setPaymentRows([{ type: 'cash', accountId: 'cash', amount: totalAmount }]);
            setReceiveAmount(totalAmount);
            setSaleDate(formatDate());
            setDueDate('');
            setRemark('');
            setIsSubmitting(false);

            // Focus first input after modal renders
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

    // Payment row handlers
    const handleAddPaymentRow = useCallback(() => {
        setPaymentRows(prev => [...prev, { type: 'cash', accountId: 'cash', amount: 0 }]);
    }, []);

    const handleRemovePaymentRow = useCallback((index: number) => {
        setPaymentRows(prev => prev.filter((_, i) => i !== index));
    }, []);

    const handlePaymentTypeChange = useCallback((index: number, type: string) => {
        setPaymentRows(prev => {
            const newRows = [...prev];
            newRows[index] = {
                ...newRows[index],
                type,
                accountId: type === 'cash' || type === 'advance' ? type : ''
            };
            return newRows;
        });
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
            // Enter to submit when not in text field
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

    return (
        <div
            className="modal fade show d-block"
            style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
            onClick={handleBackdropClick}
            role="dialog"
            aria-modal="true"
            aria-labelledby="payment-modal-title"
        >
            <div className="modal-dialog modal-xl" ref={modalRef}>
                <div className="modal-content" onClick={e => e.stopPropagation()}>
                    <form onSubmit={handleSubmit}>
                        <div className="row">
                            {/* Left Column - Payment Summary */}
                            <div className="col-md-4">
                                <div className="table-responsive">
                                    <table className="table table-bordered table-condensed payment_det_table">
                                        <tbody>
                                            <tr>
                                                <td colSpan={3} className="text-center">
                                                    <h5 className="m-0" id="payment-modal-title">Payment Details</h5>
                                                </td>
                                            </tr>
                                        </tbody>
                                        <tfoot>
                                            <tr>
                                                <th className="text-right w-60" colSpan={2}>Subtotal</th>
                                                <td className="text-right w-40">{currencyIcon}{subTotal.toFixed(2)}</td>
                                            </tr>
                                            {discountAmount > 0 && (
                                                <tr className="discount-row">
                                                    <th className="text-right w-60" colSpan={2}>Discount</th>
                                                    <td className="text-right w-40 text-danger">-{currencyIcon}{discountAmount.toFixed(2)}</td>
                                                </tr>
                                            )}
                                            <tr>
                                                <th className="text-right w-60" colSpan={2}>
                                                    Total Amount<br />
                                                    <small className="text-muted">({itemCount} items)</small>
                                                </th>
                                                <td className="text-right w-40 fw-bold">{currencyIcon}{totalAmount.toFixed(2)}</td>
                                            </tr>
                                            <tr>
                                                <th className="text-right w-60" colSpan={2}>Paid Amount</th>
                                                <td className="text-right w-40 text-success">{currencyIcon}{calculations.paidAmount.toFixed(2)}</td>
                                            </tr>
                                            {previousDue > 0 && (
                                                <tr className="due">
                                                    <th className="text-right w-60" colSpan={2}>Previous Due</th>
                                                    <td className="text-right w-40 text-warning">{currencyIcon}{previousDue.toFixed(2)}</td>
                                                </tr>
                                            )}
                                            {calculations.showDue && (
                                                <tr className="due">
                                                    <th className="text-right w-60" colSpan={2}>Total Due</th>
                                                    <td className="text-right w-40 text-danger fw-bold">{currencyIcon}{calculations.totalDue.toFixed(2)}</td>
                                                </tr>
                                            )}
                                            <tr>
                                                <th className="text-right w-60" colSpan={2}>Sale Date</th>
                                                <td className="text-right w-40">
                                                    <input
                                                        type="text"
                                                        className="form-control form-control-sm"
                                                        value={saleDate}
                                                        onChange={(e) => setSaleDate(e.target.value)}
                                                        placeholder="DD-MM-YYYY"
                                                    />
                                                </td>
                                            </tr>
                                        </tfoot>
                                    </table>
                                </div>
                            </div>

                            {/* Right Column - Payment Methods */}
                            <div className="col-md-8">
                                <div className="row mb-3">
                                    <div className="col-md-12">
                                        <div className="btn btn-block btn-secondary w-100 py-3">
                                            <span className="fs-6">Total Amount:</span>
                                            <span className="text-warning mx-2 fs-3 fw-bold">{totalAmount.toFixed(2)}</span>
                                            <span className="fs-6">TK</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="table-responsive">
                                    <table className="table payment payment_det_table_2">
                                        <thead>
                                            <tr>
                                                <th style={{ width: '25%' }}>Payment Type</th>
                                                <th style={{ width: '35%' }}>Payment Option</th>
                                                <th style={{ width: '30%' }}>Amount Received</th>
                                                <th style={{ width: '10%' }}>Action</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {paymentRows.map((row, index) => (
                                                <PaymentRowComponent
                                                    key={index}
                                                    index={index}
                                                    row={row}
                                                    accounts={getAccountsForType(row.type)}
                                                    isFirst={index === 0}
                                                    onTypeChange={handlePaymentTypeChange}
                                                    onAccountChange={handleAccountChange}
                                                    onAmountChange={handleAmountChange}
                                                    onAdd={handleAddPaymentRow}
                                                    onRemove={handleRemovePaymentRow}
                                                    inputRef={index === 0 ? firstInputRef : undefined}
                                                />
                                            ))}
                                        </tbody>
                                        <tfoot>
                                            {calculations.showDue && (
                                                <>
                                                    <tr>
                                                        <td className="pl-2 align-middle"><label>Due</label></td>
                                                        <td colSpan={3}>
                                                            <input
                                                                type="text"
                                                                className="form-control bg-light"
                                                                value={calculations.currentDue.toFixed(2)}
                                                                readOnly
                                                            />
                                                        </td>
                                                    </tr>
                                                    <tr>
                                                        <td className="pl-2 align-middle"><label>Due Date</label></td>
                                                        <td colSpan={3}>
                                                            <input
                                                                type="date"
                                                                className="form-control"
                                                                value={dueDate}
                                                                onChange={(e) => setDueDate(e.target.value)}
                                                            />
                                                        </td>
                                                    </tr>
                                                </>
                                            )}
                                            <tr>
                                                <td className="pl-2 align-middle"><label>Receive Cash</label></td>
                                                <td colSpan={3}>
                                                    <input
                                                        type="number"
                                                        className="form-control receive_cash"
                                                        value={receiveAmount || ''}
                                                        onChange={(e) => setReceiveAmount(parseFloat(e.target.value) || 0)}
                                                        step="0.01"
                                                        min="0"
                                                    />
                                                </td>
                                            </tr>
                                            <tr>
                                                <td className="pl-2 align-middle"><label>Change</label></td>
                                                <td colSpan={3}>
                                                    <input
                                                        type="text"
                                                        className="form-control change_amount bg-light"
                                                        value={calculations.changeAmount.toFixed(2)}
                                                        readOnly
                                                    />
                                                </td>
                                            </tr>
                                            <tr>
                                                <td className="pl-2 align-middle"><label>Remark</label></td>
                                                <td colSpan={3}>
                                                    <input
                                                        type="text"
                                                        className="form-control"
                                                        value={remark}
                                                        onChange={(e) => setRemark(e.target.value)}
                                                        placeholder="Optional remark..."
                                                    />
                                                </td>
                                            </tr>
                                        </tfoot>
                                    </table>
                                </div>

                                <div className="row mt-3">
                                    <div className="col-12 text-end">
                                        <button
                                            type="button"
                                            className="btn btn-danger"
                                            onClick={onClose}
                                            disabled={isSubmitting}
                                        >
                                            Cancel [Esc]
                                        </button>
                                        <button
                                            type="submit"
                                            className="btn btn-primary ms-2"
                                            disabled={isSubmitting}
                                        >
                                            {isSubmitting ? (
                                                <>
                                                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                                    Processing...
                                                </>
                                            ) : (
                                                'Checkout [Ctrl+Enter]'
                                            )}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
});

// Separate component for payment rows
interface PaymentRowComponentProps {
    index: number;
    row: PaymentRow;
    accounts: Account[];
    isFirst: boolean;
    onTypeChange: (index: number, type: string) => void;
    onAccountChange: (index: number, accountId: string) => void;
    onAmountChange: (index: number, amount: number) => void;
    onAdd: () => void;
    onRemove: (index: number) => void;
    inputRef?: React.RefObject<HTMLInputElement>;
}

const PaymentRowComponent = memo(function PaymentRowComponent({
    index,
    row,
    accounts,
    isFirst,
    onTypeChange,
    onAccountChange,
    onAmountChange,
    onAdd,
    onRemove,
    inputRef
}: PaymentRowComponentProps) {
    const handleTypeChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
        onTypeChange(index, e.target.value);
    }, [index, onTypeChange]);

    const handleAccountSelectChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
        onAccountChange(index, e.target.value);
    }, [index, onAccountChange]);

    const handleAmountInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        onAmountChange(index, parseFloat(e.target.value) || 0);
    }, [index, onAmountChange]);

    const handleRemoveClick = useCallback(() => {
        onRemove(index);
    }, [index, onRemove]);

    const isCashOrAdvance = row.type === 'cash' || row.type === 'advance';

    return (
        <tr>
            <td>
                <select
                    className="form-control"
                    value={row.type}
                    onChange={handleTypeChange}
                >
                    <option value="cash">Cash</option>
                    <option value="bank">Bank</option>
                    <option value="mobile_banking">Mobile Banking</option>
                    <option value="card">Card</option>
                    <option value="advance">Advance</option>
                </select>
            </td>
            <td className="account_info">
                {isCashOrAdvance ? (
                    <input
                        type="text"
                        className="form-control bg-light"
                        value={row.type}
                        readOnly
                    />
                ) : (
                    <select
                        className="form-control"
                        value={row.accountId}
                        onChange={handleAccountSelectChange}
                    >
                        <option value="">Select Account</option>
                        {accounts.map(account => (
                            <option key={account.id} value={account.id}>
                                {row.type === 'bank' && `${account.bank_account_number} (${account.bank?.name})`}
                                {row.type === 'mobile_banking' && `${account.mobile_number} (${account.mobile_bank_name})`}
                                {row.type === 'card' && `${account.card_number} (${account.bank?.name})`}
                            </option>
                        ))}
                    </select>
                )}
            </td>
            <td>
                <input
                    ref={inputRef}
                    type="number"
                    className="form-control paying_amount"
                    value={row.amount || ''}
                    onChange={handleAmountInputChange}
                    step="0.01"
                    min="0"
                />
            </td>
            <td className="text-center">
                {isFirst ? (
                    <button
                        type="button"
                        className="btn btn-sm btn-primary add-payment"
                        onClick={onAdd}
                        title="Add payment method"
                    >
                        <i className="fa fa-plus"></i>
                    </button>
                ) : (
                    <button
                        type="button"
                        className="btn btn-sm btn-danger remove-payment"
                        onClick={handleRemoveClick}
                        title="Remove payment method"
                    >
                        <i className="fa fa-times"></i>
                    </button>
                )}
            </td>
        </tr>
    );
});

export default PaymentModal;
