import React, { memo, useState, useCallback, useRef, useEffect } from 'react';
import { CartItem } from '@/types';

// Helper to safely format numbers (handles strings from PHP)
const formatNumber = (value: number | string | undefined): string => {
    const num = typeof value === 'string' ? parseFloat(value) : (value || 0);
    return isNaN(num) ? '0.00' : num.toFixed(2);
};

const toNumber = (value: number | string | undefined): number => {
    const num = typeof value === 'string' ? parseFloat(value) : (value || 0);
    return isNaN(num) ? 0 : num;
};

interface CartTableProps {
    cartContents: Record<string, CartItem>;
    onQuantityChange: (rowId: string, quantity: number) => void;
    onRemoveItem: (rowId: string) => void;
    onPriceEdit: (rowId: string, price: number) => void;
    onSourceChange: (rowId: string, source: number) => void;
    onEditStock: (rowId: string, purchasePrice: number, sellingPrice: number) => void;
    currencyIcon: string;
}

const CartTable = memo(function CartTable({
    cartContents,
    onQuantityChange,
    onRemoveItem,
    onPriceEdit,
    onSourceChange,
    onEditStock,
    currencyIcon
}: CartTableProps) {
    const cartItems = Object.values(cartContents);

    return (
        <div className="product-table">
            <div className="table-responsive">
                <table className="table pos_pro_list_table">
                    <thead className="text-center" style={{ background: '#00a65a' }}>
                        <tr style={{ height: '25px', color: '#fff' }}>
                            <th style={{ padding: '4px 0px', margin: '0px', width: '5%' }}>SL</th>
                            <th style={{ padding: '4px 0px', margin: '0px', width: '30%' }}>Name</th>
                            <th style={{ padding: '4px 0px', margin: '0px', width: '5%' }}>Source</th>
                            <th style={{ padding: '4px 0px', margin: '0px', width: '10%' }}>Qty</th>
                            <th style={{ padding: '4px 0px', margin: '0px', width: '5%' }}>Unit</th>
                            <th style={{ padding: '4px 0px', margin: '0px', width: '7%' }}>Price</th>
                            <th style={{ padding: '4px 0px', margin: '0px', width: '10%' }}>Total</th>
                            <th style={{ padding: '4px 0px', margin: '0px', width: '7%' }}>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {cartItems.length === 0 ? (
                            <tr>
                                <td colSpan={8} className="text-center py-4 text-muted">
                                    No items in cart
                                </td>
                            </tr>
                        ) : (
                            cartItems.map((item, index) => (
                                <CartRow
                                    key={item.rowid}
                                    item={item}
                                    index={index + 1}
                                    onQuantityChange={onQuantityChange}
                                    onRemoveItem={onRemoveItem}
                                    onPriceEdit={onPriceEdit}
                                    onSourceChange={onSourceChange}
                                    onEditStock={onEditStock}
                                    currencyIcon={currencyIcon}
                                />
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
});

interface CartRowProps {
    item: CartItem;
    index: number;
    onQuantityChange: (rowId: string, quantity: number) => void;
    onRemoveItem: (rowId: string) => void;
    onPriceEdit: (rowId: string, price: number) => void;
    onSourceChange: (rowId: string, source: number) => void;
    onEditStock: (rowId: string, purchasePrice: number, sellingPrice: number) => void;
    currencyIcon: string;
}

const CartRow = memo(function CartRow({
    item,
    index,
    onQuantityChange,
    onRemoveItem,
    onPriceEdit,
    onSourceChange,
    onEditStock,
    currencyIcon
}: CartRowProps) {
    // Get current values from item
    const currentPrice = toNumber(item.price);
    const currentQty = toNumber(item.qty);
    const currentSubTotal = toNumber(item.sub_total);

    const [editingPrice, setEditingPrice] = useState(false);
    const [localPrice, setLocalPrice] = useState(currentPrice);
    const [localQty, setLocalQty] = useState(currentQty);
    const priceInputRef = useRef<HTMLInputElement>(null);
    const qtyDebounceRef = useRef<NodeJS.Timeout | null>(null);

    // Sync local state with prop changes
    useEffect(() => {
        if (!editingPrice) {
            setLocalPrice(currentPrice);
        }
    }, [currentPrice, editingPrice]);

    useEffect(() => {
        setLocalQty(currentQty);
    }, [currentQty]);

    // Focus price input when editing
    useEffect(() => {
        if (editingPrice && priceInputRef.current) {
            priceInputRef.current.focus();
            priceInputRef.current.select();
        }
    }, [editingPrice]);

    const handleQuantityChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const qty = parseInt(e.target.value) || 1;
        setLocalQty(qty);

        // Debounce the API call
        if (qtyDebounceRef.current) {
            clearTimeout(qtyDebounceRef.current);
        }

        qtyDebounceRef.current = setTimeout(() => {
            if (qty >= 1) {
                onQuantityChange(item.rowid, qty);
            }
        }, 300);
    }, [item.rowid, onQuantityChange]);

    const handleQuantityBlur = useCallback(() => {
        // Clear any pending debounce and trigger immediately
        if (qtyDebounceRef.current) {
            clearTimeout(qtyDebounceRef.current);
        }
        if (localQty >= 1) {
            onQuantityChange(item.rowid, localQty);
        }
    }, [item.rowid, localQty, onQuantityChange]);

    const handleSourceChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
        onSourceChange(item.rowid, parseInt(e.target.value));
    }, [item.rowid, onSourceChange]);

    const handlePriceClick = useCallback(() => {
        setEditingPrice(true);
    }, []);

    const handlePriceChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        setLocalPrice(parseFloat(e.target.value) || 0);
    }, []);

    const handlePriceBlur = useCallback(() => {
        setEditingPrice(false);
        if (localPrice !== toNumber(item.price)) {
            onPriceEdit(item.rowid, localPrice);
        }
    }, [item.rowid, item.price, localPrice, onPriceEdit]);

    const handlePriceKeyDown = useCallback((e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            setEditingPrice(false);
            if (localPrice !== toNumber(item.price)) {
                onPriceEdit(item.rowid, localPrice);
            }
        } else if (e.key === 'Escape') {
            setEditingPrice(false);
            setLocalPrice(toNumber(item.price));
        }
    }, [item.rowid, item.price, localPrice, onPriceEdit]);

    const handleRemove = useCallback(() => {
        onRemoveItem(item.rowid);
    }, [item.rowid, onRemoveItem]);

    const handleEditStock = useCallback(() => {
        onEditStock(item.rowid, toNumber(item.purchase_price), toNumber(item.selling_price));
    }, [item.rowid, item.purchase_price, item.selling_price, onEditStock]);

    // Cleanup debounce on unmount
    useEffect(() => {
        return () => {
            if (qtyDebounceRef.current) {
                clearTimeout(qtyDebounceRef.current);
            }
        };
    }, []);

    const source = toNumber(item.source);

    return (
        <tr data-rowid={item.rowid}>
            <td>
                <p>{index}</p>
            </td>
            <td>
                <p>{item.name}</p>
                {item.variant && (
                    <span className="text-muted small">{item.variant.attribute}</span>
                )}
            </td>
            <td>
                {item.type === 'product' && (
                    <select
                        name="source"
                        value={source}
                        onChange={handleSourceChange}
                        className="form-control form-control-sm"
                    >
                        <option value={1}>From Stock</option>
                        <option value={2}>From Outside</option>
                    </select>
                )}
            </td>
            <td className="px-3">
                <input
                    min={1}
                    type="number"
                    value={localQty}
                    onChange={handleQuantityChange}
                    onBlur={handleQuantityBlur}
                    className="pos_input_qty form-control form-control-sm"
                />
            </td>
            <td className="px-3">{item.unit || ''}</td>
            <td className="price" onClick={!editingPrice ? handlePriceClick : undefined}>
                {editingPrice ? (
                    <input
                        ref={priceInputRef}
                        type="number"
                        value={localPrice || currentPrice}
                        onChange={handlePriceChange}
                        onBlur={handlePriceBlur}
                        onKeyDown={handlePriceKeyDown}
                        className="form-control form-control-sm"
                        style={{ width: '80px' }}
                        step="0.01"
                    />
                ) : (
                    <span style={{ cursor: 'pointer' }} title="Click to edit">
                        {currencyIcon}{currentPrice.toFixed(2)}
                    </span>
                )}
            </td>
            <td className="row_total">{currencyIcon}{currentSubTotal.toFixed(2)}</td>
            <td className="text-center">
                <div className="d-flex align-items-center gap-1 justify-content-center">
                    <button
                        type="button"
                        onClick={handleRemove}
                        className="btn btn-sm btn-link p-1"
                        title="Remove item"
                    >
                        <i className="fa fa-trash text-danger" aria-hidden="true"></i>
                    </button>
                    {source === 2 && (
                        <button
                            type="button"
                            className="btn btn-sm btn-link p-1"
                            onClick={handleEditStock}
                            title="Edit stock prices"
                        >
                            <i className="fas fa-edit text-primary"></i>
                        </button>
                    )}
                </div>
            </td>
        </tr>
    );
});

export default CartTable;
