import { useState, useCallback, useMemo } from 'react';
import { CartItem } from '@/types';

interface UseCartOptions {
    initialCart: Record<string, CartItem>;
    currencyIcon: string;
}

interface CartCalculations {
    items: CartItem[];
    itemCount: number;
    subTotal: number;
    discountAmount: number;
    totalAfterDiscount: number;
    extraTotal: number;
    vatAmount: number;
    grandTotal: number;
}

const toNumber = (value: number | string | undefined | null): number => {
    if (value === undefined || value === null) return 0;
    const num = typeof value === 'string' ? parseFloat(value) : value;
    return isNaN(num) ? 0 : num;
};

export function useCart({ initialCart, currencyIcon }: UseCartOptions) {
    const [cart, setCart] = useState<Record<string, CartItem>>(initialCart);
    const [discountType, setDiscountType] = useState<1 | 2>(1); // 1 = amount, 2 = percentage
    const [discountValue, setDiscountValue] = useState(0);
    const [vatPercent, setVatPercent] = useState(0);

    // Optimistically update cart item
    const updateCartItem = useCallback((rowId: string, updates: Partial<CartItem>) => {
        setCart(prev => {
            if (!prev[rowId]) return prev;
            return {
                ...prev,
                [rowId]: { ...prev[rowId], ...updates }
            };
        });
    }, []);

    // Optimistically update quantity and recalculate subtotal
    const updateQuantity = useCallback((rowId: string, quantity: number) => {
        setCart(prev => {
            if (!prev[rowId]) return prev;
            const item = prev[rowId];
            const price = toNumber(item.price);
            const newSubTotal = price * quantity;
            return {
                ...prev,
                [rowId]: {
                    ...item,
                    qty: quantity,
                    sub_total: newSubTotal
                }
            };
        });
    }, []);

    // Optimistically update price
    const updatePrice = useCallback((rowId: string, price: number) => {
        setCart(prev => {
            if (!prev[rowId]) return prev;
            const item = prev[rowId];
            const newSubTotal = price * toNumber(item.qty);
            return {
                ...prev,
                [rowId]: {
                    ...item,
                    price,
                    sub_total: newSubTotal
                }
            };
        });
    }, []);

    // Optimistically update source
    const updateSource = useCallback((rowId: string, source: number) => {
        setCart(prev => {
            if (!prev[rowId]) return prev;
            return {
                ...prev,
                [rowId]: { ...prev[rowId], source }
            };
        });
    }, []);

    // Remove item from cart
    const removeItem = useCallback((rowId: string) => {
        setCart(prev => {
            const newCart = { ...prev };
            delete newCart[rowId];
            return newCart;
        });
    }, []);

    // Add item to cart
    const addItem = useCallback((item: CartItem) => {
        setCart(prev => ({
            ...prev,
            [item.rowid]: item
        }));
    }, []);

    // Clear cart
    const clearCart = useCallback(() => {
        setCart({});
    }, []);

    // Sync cart with server response
    const syncCart = useCallback((serverCart: Record<string, CartItem>) => {
        setCart(serverCart);
    }, []);

    // Reset discount
    const resetDiscount = useCallback(() => {
        setDiscountType(1);
        setDiscountValue(0);
    }, []);

    // Memoized calculations
    const calculations: CartCalculations = useMemo(() => {
        const items = Object.values(cart);
        const itemCount = items.length;
        const subTotal = items.reduce((sum, item) => sum + toNumber(item.sub_total), 0);

        const discountAmount = discountType === 2
            ? (subTotal * discountValue / 100)
            : Math.min(discountValue, subTotal);

        const totalAfterDiscount = subTotal - discountAmount;

        const extraTotal = items
            .filter(item => toNumber(item.source) === 2)
            .reduce((sum, item) => sum + toNumber(item.sub_total), 0);

        const vatAmount = totalAfterDiscount * (vatPercent / 100);
        const grandTotal = totalAfterDiscount + vatAmount;

        return {
            items,
            itemCount,
            subTotal,
            discountAmount,
            totalAfterDiscount,
            extraTotal,
            vatAmount,
            grandTotal
        };
    }, [cart, discountType, discountValue, vatPercent]);

    // Format currency helper
    const formatCurrency = useCallback((amount: number): string => {
        return `${currencyIcon}${amount.toFixed(2)}`;
    }, [currencyIcon]);

    return {
        cart,
        setCart,
        discountType,
        setDiscountType,
        discountValue,
        setDiscountValue,
        vatPercent,
        setVatPercent,
        updateCartItem,
        updateQuantity,
        updatePrice,
        updateSource,
        removeItem,
        addItem,
        clearCart,
        syncCart,
        resetDiscount,
        calculations,
        formatCurrency
    };
}

export { toNumber };
