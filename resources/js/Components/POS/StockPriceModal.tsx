import React, { useState, useEffect, useCallback, useRef, memo } from 'react';

interface StockPriceModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (purchasePrice: number, sellingPrice: number) => void;
    initialPurchasePrice: number;
    initialSellingPrice: number;
    productName: string;
    currencyIcon: string;
}

const StockPriceModal = memo(function StockPriceModal({
    isOpen,
    onClose,
    onSubmit,
    initialPurchasePrice,
    initialSellingPrice,
    productName,
    currencyIcon
}: StockPriceModalProps) {
    const [purchasePrice, setPurchasePrice] = useState(initialPurchasePrice);
    const [sellingPrice, setSellingPrice] = useState(initialSellingPrice);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const purchaseInputRef = useRef<HTMLInputElement>(null);

    // Reset form when modal opens
    useEffect(() => {
        if (isOpen) {
            setPurchasePrice(initialPurchasePrice);
            setSellingPrice(initialSellingPrice);
            setIsSubmitting(false);
            setTimeout(() => {
                purchaseInputRef.current?.focus();
                purchaseInputRef.current?.select();
            }, 100);
        }
    }, [isOpen, initialPurchasePrice, initialSellingPrice]);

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

        if (isSubmitting) return;

        if (sellingPrice <= 0) {
            return;
        }

        setIsSubmitting(true);
        onSubmit(purchasePrice, sellingPrice);
    }, [purchasePrice, sellingPrice, isSubmitting, onSubmit]);

    const handleBackdropClick = useCallback((e: React.MouseEvent) => {
        if (e.target === e.currentTarget) {
            onClose();
        }
    }, [onClose]);

    if (!isOpen) return null;

    const profit = sellingPrice - purchasePrice;
    const profitPercent = purchasePrice > 0 ? ((profit / purchasePrice) * 100).toFixed(1) : '0';

    return (
        <div
            className="modal fade show d-block"
            style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
            onClick={handleBackdropClick}
            role="dialog"
            aria-modal="true"
            aria-labelledby="stock-price-modal-title"
        >
            <div className="modal-dialog">
                <div className="modal-content" onClick={e => e.stopPropagation()}>
                    <div className="modal-header">
                        <h5 className="modal-title" id="stock-price-modal-title">
                            Edit Stock Prices
                        </h5>
                        <button
                            type="button"
                            className="btn-close"
                            onClick={onClose}
                            aria-label="Close"
                        ></button>
                    </div>
                    <form onSubmit={handleSubmit}>
                        <div className="modal-body">
                            <div className="alert alert-info mb-3">
                                <strong>Product:</strong> {productName}
                            </div>

                            <div className="form-group mb-3">
                                <label htmlFor="purchase-price">
                                    Purchase Price ({currencyIcon})
                                </label>
                                <input
                                    ref={purchaseInputRef}
                                    type="number"
                                    id="purchase-price"
                                    className="form-control"
                                    value={purchasePrice || ''}
                                    onChange={(e) => setPurchasePrice(parseFloat(e.target.value) || 0)}
                                    step="0.01"
                                    min="0"
                                    placeholder="Enter purchase price"
                                />
                            </div>

                            <div className="form-group mb-3">
                                <label htmlFor="selling-price">
                                    Selling Price ({currencyIcon}) <span className="text-danger">*</span>
                                </label>
                                <input
                                    type="number"
                                    id="selling-price"
                                    className={`form-control ${sellingPrice <= 0 ? 'is-invalid' : ''}`}
                                    value={sellingPrice || ''}
                                    onChange={(e) => setSellingPrice(parseFloat(e.target.value) || 0)}
                                    step="0.01"
                                    min="0.01"
                                    placeholder="Enter selling price"
                                    required
                                />
                                {sellingPrice <= 0 && (
                                    <div className="invalid-feedback">Selling price is required</div>
                                )}
                            </div>

                            {purchasePrice > 0 && sellingPrice > 0 && (
                                <div className={`alert ${profit >= 0 ? 'alert-success' : 'alert-warning'} mb-0`}>
                                    <div className="d-flex justify-content-between">
                                        <span>Profit:</span>
                                        <strong>{currencyIcon}{profit.toFixed(2)} ({profitPercent}%)</strong>
                                    </div>
                                </div>
                            )}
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
                                disabled={isSubmitting || sellingPrice <= 0}
                            >
                                {isSubmitting ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                        Saving...
                                    </>
                                ) : (
                                    'Save Prices'
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
});

export default StockPriceModal;
