import { useCallback, useRef } from 'react';
import axios, { AxiosError, CancelTokenSource } from 'axios';
import { CartItem } from '@/types';

interface POSRoutes {
    load_products: string;
    load_products_list: string;
    add_to_cart: string;
    cart_quantity_update: string;
    cart_price_update: string;
    remove_cart_item: string;
    modal_cart_clear: string;
    place_order: string;
    create_new_customer: string;
    cart_source_update: string;
    cart_hold: string;
    cart_hold_delete: string;
    cart_hold_edit: string;
    customer_single: string;
    product_wishlist: string;
    service_wishlist: string;
    product_search: string;
}

interface ApiResponse<T = unknown> {
    success: boolean;
    data?: T;
    error?: string;
}

interface PlaceOrderData {
    order_customer_id: string;
    discount_type: number;
    discount_total_amount: number;
    sub_total: number;
    total_amount: number;
    discount_amount: number;
    payment_type: string[];
    account_id: string[];
    paying_amount: number[];
    receive_amount: number;
    return_amount: number;
    sale_date: string;
    remark?: string;
    total_due?: number;
    due_date?: string;
}

// Toast notification helper
const showToast = (message: string, type: 'success' | 'error' | 'info' | 'warning' = 'info') => {
    if (typeof window !== 'undefined' && (window as unknown as { toastr?: { [key: string]: (msg: string) => void } }).toastr) {
        const toastr = (window as unknown as { toastr: { [key: string]: (msg: string) => void } }).toastr;
        toastr[type](message);
    }
};

export function usePOSApi(routes: POSRoutes) {
    const cancelTokens = useRef<Map<string, CancelTokenSource>>(new Map());

    // Cancel previous request with same key
    const cancelRequest = useCallback((key: string) => {
        const source = cancelTokens.current.get(key);
        if (source) {
            source.cancel('Request cancelled');
            cancelTokens.current.delete(key);
        }
    }, []);

    // Create new cancel token
    const createCancelToken = useCallback((key: string): CancelTokenSource => {
        cancelRequest(key);
        const source = axios.CancelToken.source();
        cancelTokens.current.set(key, source);
        return source;
    }, [cancelRequest]);

    // Generic API call handler
    const apiCall = useCallback(async <T>(
        key: string,
        request: () => Promise<{ data: T }>
    ): Promise<ApiResponse<T>> => {
        try {
            const response = await request();
            return { success: true, data: response.data };
        } catch (error) {
            if (axios.isCancel(error)) {
                return { success: false, error: 'cancelled' };
            }
            const axiosError = error as AxiosError<{ message?: string }>;
            const message = axiosError.response?.data?.message || 'An error occurred';
            return { success: false, error: message };
        }
    }, []);

    // Add item to cart
    const addToCart = useCallback(async (
        productId: number,
        type: 'product' | 'service' = 'product',
        quantity: number = 1,
        unitType: 'sale' | 'purchase' = 'sale'
    ): Promise<ApiResponse<Record<string, CartItem>>> => {
        const source = createCancelToken('addToCart');
        return apiCall('addToCart', () =>
            axios.get(routes.add_to_cart, {
                params: {
                    product_id: productId,
                    type: 'single',
                    serviceType: type,
                    quantity: quantity,
                    unit_type: unitType
                },
                cancelToken: source.token
            })
        );
    }, [routes.add_to_cart, createCancelToken, apiCall]);

    // Update cart quantity
    const updateCartQuantity = useCallback(async (
        rowId: string,
        quantity: number
    ): Promise<ApiResponse<Record<string, CartItem>>> => {
        const source = createCancelToken(`quantity-${rowId}`);
        return apiCall(`quantity-${rowId}`, () =>
            axios.get(routes.cart_quantity_update, {
                params: { rowid: rowId, quantity },
                cancelToken: source.token
            })
        );
    }, [routes.cart_quantity_update, createCancelToken, apiCall]);

    // Update cart price
    const updateCartPrice = useCallback(async (
        rowId: string,
        price: number,
        purchasePrice?: number,
        sellingPrice?: number
    ): Promise<ApiResponse<Record<string, CartItem>>> => {
        const source = createCancelToken(`price-${rowId}`);
        return apiCall(`price-${rowId}`, () =>
            axios.get(routes.cart_price_update, {
                params: {
                    rowId,
                    price,
                    ...(purchasePrice !== undefined && { purchase_price: purchasePrice }),
                    ...(sellingPrice !== undefined && { selling_price: sellingPrice })
                },
                cancelToken: source.token
            })
        );
    }, [routes.cart_price_update, createCancelToken, apiCall]);

    // Update cart source
    const updateCartSource = useCallback(async (
        rowId: string,
        source: number
    ): Promise<ApiResponse<void>> => {
        const cancelSource = createCancelToken(`source-${rowId}`);
        return apiCall(`source-${rowId}`, () =>
            axios.get(routes.cart_source_update, {
                params: { rowid: rowId, source },
                cancelToken: cancelSource.token
            })
        );
    }, [routes.cart_source_update, createCancelToken, apiCall]);

    // Remove cart item
    const removeCartItem = useCallback(async (
        rowId: string
    ): Promise<ApiResponse<void>> => {
        return apiCall('removeItem', () =>
            axios.get(`${routes.remove_cart_item}/${rowId}`)
        );
    }, [routes.remove_cart_item, apiCall]);

    // Clear cart
    const clearCart = useCallback(async (): Promise<ApiResponse<void>> => {
        return apiCall('clearCart', () =>
            axios.get(routes.modal_cart_clear)
        );
    }, [routes.modal_cart_clear, apiCall]);

    // Place order
    const placeOrder = useCallback(async (
        data: PlaceOrderData
    ): Promise<ApiResponse<{
        'alert-type': string;
        message: string;
        invoice?: string;
        invoiceRoute?: string;
    }>> => {
        return apiCall('placeOrder', () =>
            axios.post(routes.place_order, data)
        );
    }, [routes.place_order, apiCall]);

    // Create customer
    const createCustomer = useCallback(async (
        data: { name: string; email?: string; phone: string; address?: string }
    ): Promise<ApiResponse<{ message: string; view?: string }>> => {
        return apiCall('createCustomer', () =>
            axios.post(routes.create_new_customer, data)
        );
    }, [routes.create_new_customer, apiCall]);

    // Get customer info
    const getCustomerInfo = useCallback(async (
        customerId: string
    ): Promise<ApiResponse<{ total_due: number }>> => {
        const source = createCancelToken('customerInfo');
        return apiCall('customerInfo', () =>
            axios.get(`${routes.customer_single}/${customerId}`, {
                cancelToken: source.token
            })
        );
    }, [routes.customer_single, createCancelToken, apiCall]);

    // Hold cart
    const holdCart = useCallback(async (
        note: string,
        userId: string | number
    ): Promise<ApiResponse<void>> => {
        return apiCall('holdCart', () =>
            axios.post(routes.cart_hold, { note, user_id: userId })
        );
    }, [routes.cart_hold, apiCall]);

    // Delete hold
    const deleteHold = useCallback(async (
        id: number
    ): Promise<ApiResponse<void>> => {
        return apiCall('deleteHold', () =>
            axios.get(`${routes.cart_hold_delete}/${id}`)
        );
    }, [routes.cart_hold_delete, apiCall]);

    // Edit hold (load held cart)
    const editHold = useCallback(async (
        id: number
    ): Promise<ApiResponse<Record<string, CartItem>>> => {
        return apiCall('editHold', () =>
            axios.get(`${routes.cart_hold_edit}/${id}`)
        );
    }, [routes.cart_hold_edit, apiCall]);

    // Toggle wishlist
    const toggleWishlist = useCallback(async (
        id: number,
        action: 'add' | 'remove',
        type: 'product' | 'service' = 'product'
    ): Promise<ApiResponse<{ 'alert-type': string; message: string }>> => {
        const url = type === 'product'
            ? routes.product_wishlist.replace(':id', id.toString())
            : routes.service_wishlist.replace(':id', id.toString());
        return apiCall('toggleWishlist', () =>
            axios.post(url, { type: action })
        );
    }, [routes.product_wishlist, routes.service_wishlist, apiCall]);

    // Search products
    const searchProducts = useCallback(async (
        params: { name?: string; category_id?: string; brand?: string; favorite?: number }
    ): Promise<ApiResponse<{
        productView?: string;
        favProductView?: string;
        serviceView?: string;
        favoriteServiceView?: string;
    }>> => {
        const source = createCancelToken('searchProducts');
        return apiCall('searchProducts', () =>
            axios.get(routes.load_products, {
                params,
                cancelToken: source.token
            })
        );
    }, [routes.load_products, createCancelToken, apiCall]);

    return {
        addToCart,
        updateCartQuantity,
        updateCartPrice,
        updateCartSource,
        removeCartItem,
        clearCart,
        placeOrder,
        createCustomer,
        getCustomerInfo,
        holdCart,
        deleteHold,
        editHold,
        toggleWishlist,
        searchProducts,
        showToast,
        cancelRequest
    };
}

export type { POSRoutes, PlaceOrderData };
