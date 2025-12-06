import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Head, router } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import ProductCard from '@/Components/POS/ProductCard';
import ServiceCard from '@/Components/POS/ServiceCard';
import CartTable from '@/Components/POS/CartTable';
import PaymentModal from '@/Components/POS/PaymentModal';
import CustomerModal from '@/Components/POS/CustomerModal';
import { HoldModal, HoldListModal } from '@/Components/POS/HoldModal';
import StockPriceModal from '@/Components/POS/StockPriceModal';
import SearchableSelect from '@/Components/POS/SearchableSelect';
import ProductSearchDropdown from '@/Components/POS/ProductSearchDropdown';
import Pagination from '@/Components/POS/Pagination';
import { useCart, useDebounce, usePOSApi, toNumber } from '@/hooks';
import type { POSRoutes } from '@/hooks';
import {
    Product,
    Service,
    Category,
    Brand,
    User,
    CartItem,
    CartHold,
    Account,
    UserGroup,
    ServiceCategory,
    PaginatedData
} from '@/types';

type TabType = 'products' | 'favoriteProducts' | 'service' | 'favoriteService';

interface POSIndexProps {
    products: PaginatedData<Product>;
    categories: Category[];
    customers: User[];
    cart_contents: Record<string, CartItem>;
    brands: Brand[];
    groups: UserGroup[];
    accounts: Account[];
    cart_holds: CartHold[];
    services: PaginatedData<Service>;
    serviceCategories: ServiceCategory[];
    currency_icon: string;
    routes: POSRoutes;
}

export default function POSIndex({
    products: initialProducts,
    categories,
    customers: initialCustomers,
    cart_contents: initialCartContents,
    brands,
    accounts,
    cart_holds: initialCartHolds,
    services: initialServices,
    serviceCategories,
    currency_icon,
    routes
}: POSIndexProps) {
    // Refs for preventing unnecessary re-renders
    const isInitialMount = useRef(true);
    const isFilterInitialMount = useRef(true);

    // Tab state
    const [activeTab, setActiveTab] = useState<TabType>('products');

    // Data states - sync with props when they change from server
    const [products, setProducts] = useState(initialProducts);
    const [services, setServices] = useState(initialServices);
    const [customers, setCustomers] = useState(initialCustomers);
    const [cartHolds, setCartHolds] = useState(initialCartHolds);

    // Sync products when initialProducts changes (from server filtering)
    useEffect(() => {
        setProducts(initialProducts);
    }, [initialProducts]);

    // Sync services when initialServices changes
    useEffect(() => {
        setServices(initialServices);
    }, [initialServices]);

    // Customer selection
    const [selectedCustomer, setSelectedCustomer] = useState<string>('walk-in-customer');
    const [previousDue, setPreviousDue] = useState(0);

    // Search/Filter states
    const [categoryId, setCategoryId] = useState('');
    const [brandId, setBrandId] = useState('');
    const [serviceSearchName, setServiceSearchName] = useState('');
    const [serviceCategoryId, setServiceCategoryId] = useState('');

    // Debounced search values
    const debouncedServiceSearch = useDebounce(serviceSearchName, 300);

    // Modal states
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [showCustomerModal, setShowCustomerModal] = useState(false);
    const [showHoldModal, setShowHoldModal] = useState(false);
    const [showHoldListModal, setShowHoldListModal] = useState(false);

    // Discount form toggle
    const [showDiscountForm, setShowDiscountForm] = useState(false);

    // Stock price modal state
    const [showStockPriceModal, setShowStockPriceModal] = useState(false);
    const [editingStockItem, setEditingStockItem] = useState<{
        rowId: string;
        name: string;
        purchasePrice: number;
        sellingPrice: number;
    } | null>(null);

    // Loading state
    const [loading, setLoading] = useState(false);

    // Custom hooks
    const {
        cart,
        discountType,
        setDiscountType,
        discountValue,
        setDiscountValue,
        updateQuantity,
        updatePrice,
        updateSource,
        removeItem,
        addItem,
        clearCart: clearLocalCart,
        syncCart,
        resetDiscount,
        calculations,
        formatCurrency
    } = useCart({ initialCart: initialCartContents, currencyIcon: currency_icon });

    const api = usePOSApi(routes);

    // Sync cart when initial cart contents change
    useEffect(() => {
        if (!isInitialMount.current) {
            syncCart(initialCartContents);
        }
        isInitialMount.current = false;
    }, [initialCartContents, syncCart]);

    // Server-side filtering for products when category/brand changes
    const debouncedCategoryId = useDebounce(categoryId, 300);
    const debouncedBrandId = useDebounce(brandId, 300);

    useEffect(() => {
        // Skip on initial mount
        if (isFilterInitialMount.current) {
            isFilterInitialMount.current = false;
            return;
        }

        // Build query params
        const params: Record<string, string> = {};
        if (debouncedCategoryId) params.category_id = debouncedCategoryId;
        if (debouncedBrandId) params.brand_id = debouncedBrandId;

        // Reload products from server with filters
        router.get(
            window.location.pathname,
            params,
            {
                preserveState: true,
                preserveScroll: true,
                only: ['products'],
            }
        );
    }, [debouncedCategoryId, debouncedBrandId]);

    // Memoized filtered products - server handles category/brand filtering
    const filteredProducts = useMemo(() => {
        return products.data;
    }, [products.data]);

    // Memoized favorite products
    const favoriteProducts = useMemo(() => {
        return products.data.filter(p => p.is_favorite);
    }, [products.data]);

    // Memoized filtered services
    const filteredServices = useMemo(() => {
        let filtered = services.data;

        if (debouncedServiceSearch) {
            const search = debouncedServiceSearch.toLowerCase();
            filtered = filtered.filter(s => s.name.toLowerCase().includes(search));
        }

        if (serviceCategoryId) {
            filtered = filtered.filter(s => String(s.category_id) === serviceCategoryId);
        }

        return filtered;
    }, [services.data, debouncedServiceSearch, serviceCategoryId]);

    // Memoized favorite services
    const favoriteServices = useMemo(() => {
        return services.data.filter(s => s.is_favourite);
    }, [services.data]);

    // Memoized select options
    const categoryOptions = useMemo(() => {
        return categories.map(cat => ({
            value: String(cat.id),
            label: cat.name
        }));
    }, [categories]);

    const brandOptions = useMemo(() => {
        return brands.map(brand => ({
            value: String(brand.id),
            label: brand.name
        }));
    }, [brands]);

    const serviceCategoryOptions = useMemo(() => {
        return serviceCategories.map(cat => ({
            value: String(cat.id),
            label: cat.name
        }));
    }, [serviceCategories]);

    const customerOptions = useMemo(() => {
        return [
            { value: 'walk-in-customer', label: 'Walk-in Customer', subLabel: '' },
            ...customers.map(customer => ({
                value: String(customer.id),
                label: customer.name,
                subLabel: customer.phone || customer.email || ''
            }))
        ];
    }, [customers]);

    // Add to cart handler with optimistic update
    const handleAddToCart = useCallback(async (productId: number, hasVariant: boolean, type: 'product' | 'service' = 'product') => {
        if (hasVariant) {
            api.showToast('Variant selection coming soon', 'info');
            return;
        }

        // Find the product/service for optimistic update
        let itemData: { name: string; price: number; image?: string } | null = null;
        if (type === 'product') {
            const product = products.data.find(p => p.id === productId);
            if (product) {
                itemData = {
                    name: product.name,
                    price: toNumber(product.current_price),
                    image: product.singleImage
                };
            }
        } else {
            const service = services.data.find(s => s.id === productId);
            if (service) {
                itemData = {
                    name: service.name,
                    price: toNumber(service.price),
                    image: service.singleImage
                };
            }
        }

        // Optimistic update - add temporary item to cart
        if (itemData) {
            const tempRowId = `temp_${productId}_${Date.now()}`;
            const tempItem: CartItem = {
                rowid: tempRowId,
                id: productId,
                name: itemData.name,
                price: itemData.price,
                qty: 1,
                sub_total: itemData.price,
                type: type,
                source: 1,
                unit: '',
                purchase_price: 0,
                selling_price: itemData.price
            };
            addItem(tempItem);
        }

        // Make API call in background
        const result = await api.addToCart(productId, type);

        if (result.success) {
            // Sync with server response
            router.reload({ only: ['cart_contents'] });
            api.showToast('Item added successfully', 'success');
        } else if (result.error !== 'cancelled') {
            // Revert on error
            router.reload({ only: ['cart_contents'] });
            api.showToast(result.error || 'Error adding item', 'error');
        }
    }, [api, products.data, services.data, addItem]);

    // Handle product selection from search dropdown
    const handleSearchProductSelect = useCallback(async (
        product: {
            id: number;
            name: string;
            price: number;
            image: string;
            has_variant: boolean;
            unit_sale?: string;
        },
        quantity: number,
        unitType: 'sale' | 'purchase'
    ) => {
        if (product.has_variant) {
            api.showToast('Variant selection coming soon', 'info');
            return;
        }

        // Optimistic update
        const tempRowId = `temp_${product.id}_${Date.now()}`;
        const tempItem: CartItem = {
            rowid: tempRowId,
            id: product.id,
            name: product.name,
            price: product.price,
            qty: quantity,
            sub_total: product.price * quantity,
            type: 'product',
            source: 1,
            unit: product.unit_sale || '',
            purchase_price: 0,
            selling_price: product.price
        };
        addItem(tempItem);

        // Make API call with quantity and unit type
        const result = await api.addToCart(product.id, 'product', quantity, unitType);

        if (result.success) {
            router.reload({ only: ['cart_contents'] });
            api.showToast('Item added successfully', 'success');
        } else if (result.error !== 'cancelled') {
            router.reload({ only: ['cart_contents'] });
            api.showToast(result.error || 'Error adding item', 'error');
        }
    }, [api, addItem]);

    // Update quantity handler with optimistic update
    const handleQuantityChange = useCallback(async (rowId: string, quantity: number) => {
        if (quantity < 1) return;

        // Optimistic update
        updateQuantity(rowId, quantity);

        const result = await api.updateCartQuantity(rowId, quantity);

        if (!result.success && result.error !== 'cancelled') {
            // Revert on error
            router.reload({ only: ['cart_contents'] });
            api.showToast('Error updating quantity', 'error');
        }
    }, [api, updateQuantity]);

    // Update price handler with optimistic update
    const handlePriceEdit = useCallback(async (rowId: string, price: number) => {
        // Optimistic update
        updatePrice(rowId, price);

        const result = await api.updateCartPrice(rowId, price);

        if (!result.success && result.error !== 'cancelled') {
            router.reload({ only: ['cart_contents'] });
            api.showToast('Error updating price', 'error');
        }
    }, [api, updatePrice]);

    // Update source handler with optimistic update
    const handleSourceChange = useCallback(async (rowId: string, source: number) => {
        // Optimistic update
        updateSource(rowId, source);

        const result = await api.updateCartSource(rowId, source);

        if (!result.success && result.error !== 'cancelled') {
            router.reload({ only: ['cart_contents'] });
            api.showToast('Error updating source', 'error');
        }
    }, [api, updateSource]);

    // Remove item handler with optimistic update
    const handleRemoveItem = useCallback(async (rowId: string) => {
        // Optimistic update
        removeItem(rowId);

        const result = await api.removeCartItem(rowId);

        if (result.success) {
            api.showToast('Item removed successfully', 'success');
        } else {
            router.reload({ only: ['cart_contents'] });
            api.showToast('Error removing item', 'error');
        }
    }, [api, removeItem]);

    // Clear cart handler
    const handleClearCart = useCallback(async () => {
        // Optimistic update
        clearLocalCart();

        const result = await api.clearCart();

        if (result.success) {
            api.showToast('Cart cleared successfully', 'success');
        } else {
            router.reload({ only: ['cart_contents'] });
            api.showToast('Error clearing cart', 'error');
        }
    }, [api, clearLocalCart]);

    // Open stock price modal
    const handleEditStock = useCallback((rowId: string, purchasePrice: number, sellingPrice: number) => {
        const item = cart[rowId];
        if (item) {
            setEditingStockItem({
                rowId,
                name: item.name,
                purchasePrice: purchasePrice || toNumber(item.price),
                sellingPrice: sellingPrice || toNumber(item.price)
            });
            setShowStockPriceModal(true);
        }
    }, [cart]);

    // Submit stock price update
    const handleStockPriceSubmit = useCallback(async (purchasePrice: number, sellingPrice: number) => {
        if (!editingStockItem) return;

        const { rowId } = editingStockItem;

        // Optimistic update
        updatePrice(rowId, sellingPrice);

        setShowStockPriceModal(false);
        setEditingStockItem(null);

        const result = await api.updateCartPrice(rowId, sellingPrice, purchasePrice, sellingPrice);

        if (result.success) {
            api.showToast('Stock prices updated successfully', 'success');
        } else if (result.error !== 'cancelled') {
            router.reload({ only: ['cart_contents'] });
            api.showToast('Error updating stock', 'error');
        }
    }, [api, updatePrice, editingStockItem]);

    // Toggle wishlist handler with optimistic update
    const handleToggleWishlist = useCallback(async (productId: number, action: 'add' | 'remove', type: 'product' | 'service' = 'product') => {
        const newFavoriteState = action === 'add';

        // Optimistic update - immediately update UI
        if (type === 'product') {
            setProducts(prev => ({
                ...prev,
                data: prev.data.map(p =>
                    p.id === productId ? { ...p, is_favorite: newFavoriteState } : p
                )
            }));
        } else {
            setServices(prev => ({
                ...prev,
                data: prev.data.map(s =>
                    s.id === productId ? { ...s, is_favourite: newFavoriteState } : s
                )
            }));
        }

        const result = await api.toggleWishlist(productId, action, type);

        if (result.success && result.data?.['alert-type'] === 'success') {
            api.showToast(action === 'add' ? 'Added to favorites' : 'Removed from favorites', 'success');
        } else {
            // Revert on error
            if (type === 'product') {
                setProducts(prev => ({
                    ...prev,
                    data: prev.data.map(p =>
                        p.id === productId ? { ...p, is_favorite: !newFavoriteState } : p
                    )
                }));
            } else {
                setServices(prev => ({
                    ...prev,
                    data: prev.data.map(s =>
                        s.id === productId ? { ...s, is_favourite: !newFavoriteState } : s
                    )
                }));
            }
            api.showToast('Error updating favorites', 'error');
        }
    }, [api]);

    // Customer change handler
    const handleCustomerChange = useCallback(async (customerId: string) => {
        setSelectedCustomer(customerId);

        if (customerId && customerId !== 'walk-in-customer') {
            const result = await api.getCustomerInfo(customerId);
            if (result.success && result.data) {
                setPreviousDue(toNumber(result.data.total_due));
            } else {
                setPreviousDue(0);
            }
        } else {
            setPreviousDue(0);
        }
    }, [api]);

    // Create customer handler
    const handleCreateCustomer = useCallback(async (data: { name: string; email?: string; phone: string; address?: string }) => {
        const result = await api.createCustomer(data);

        if (result.success) {
            api.showToast(result.data?.message || 'Customer created', 'success');
            setShowCustomerModal(false);
            router.reload({ only: ['customers'] });
        } else {
            api.showToast(result.error || 'Error creating customer', 'error');
        }
    }, [api]);

    // Place order handler
    const handlePlaceOrder = useCallback(async (formData: {
        payment_type: string[];
        account_id: string[];
        paying_amount: number[];
        receive_amount: number;
        return_amount: number;
        sale_date: string;
        remark?: string;
        total_due?: number;
        due_date?: string;
    }) => {
        if (calculations.itemCount === 0) {
            api.showToast('Cart is empty', 'error');
            return;
        }

        const totalPaid = formData.paying_amount.reduce((sum, amt) => sum + amt, 0);

        if (selectedCustomer === 'walk-in-customer' && totalPaid < calculations.grandTotal) {
            api.showToast("Can't make due sale for guest customer", 'error');
            return;
        }

        setLoading(true);

        const orderData = {
            ...formData,
            order_customer_id: selectedCustomer,
            discount_type: discountType,
            discount_total_amount: discountValue,
            sub_total: calculations.subTotal,
            total_amount: calculations.grandTotal,
            discount_amount: calculations.discountAmount
        };

        const result = await api.placeOrder(orderData);

        if (result.success && result.data?.['alert-type'] === 'success') {
            api.showToast(result.data.message, 'success');
            setShowPaymentModal(false);
            resetDiscount();
            setSelectedCustomer('walk-in-customer');
            setPreviousDue(0);
            router.reload({ only: ['cart_contents', 'cart_holds'] });

            if (result.data.invoiceRoute) {
                window.open(result.data.invoiceRoute, '_blank');
            }
        } else {
            api.showToast(result.data?.message || result.error || 'Error placing order', 'error');
        }

        setLoading(false);
    }, [api, calculations, selectedCustomer, discountType, discountValue, resetDiscount]);

    // Hold cart handler
    const handleHoldCart = useCallback(async (note: string) => {
        if (calculations.itemCount === 0) {
            api.showToast('Cart is empty', 'error');
            return;
        }

        const userId = selectedCustomer === 'walk-in-customer' ? 0 : selectedCustomer;
        const result = await api.holdCart(note, userId);

        if (result.success) {
            api.showToast('Cart held successfully', 'success');
            setShowHoldModal(false);
            router.reload({ only: ['cart_contents', 'cart_holds'] });
        } else {
            api.showToast('Error holding cart', 'error');
        }
    }, [api, calculations.itemCount, selectedCustomer]);

    // Delete hold handler
    const handleDeleteHold = useCallback(async (id: number) => {
        const result = await api.deleteHold(id);

        if (result.success) {
            setCartHolds(prev => prev.filter(h => h.id !== id));
            api.showToast('Hold deleted successfully', 'success');
        } else {
            api.showToast('Error deleting hold', 'error');
        }
    }, [api]);

    // Edit hold handler
    const handleEditHold = useCallback(async (id: number) => {
        const result = await api.editHold(id);

        if (result.success) {
            router.reload({ only: ['cart_contents', 'cart_holds'] });
            setShowHoldListModal(false);
        } else {
            api.showToast('Error loading held cart', 'error');
        }
    }, [api]);

    // Keyboard shortcuts
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setShowPaymentModal(false);
                setShowCustomerModal(false);
                setShowHoldModal(false);
                setShowHoldListModal(false);
            }
            // F2 for payment
            if (e.key === 'F2' && !showPaymentModal) {
                e.preventDefault();
                setShowPaymentModal(true);
            }
            // F4 for hold
            if (e.key === 'F4') {
                e.preventDefault();
                setShowHoldModal(true);
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [showPaymentModal]);

    // Tab content renderer
    const renderTabContent = useMemo(() => {
        switch (activeTab) {
            case 'products':
                return (
                    <div className="card">
                        <div className="card-header">
                            <div className="pos_pro_search_form w-100">
                                <div className="row">
                                    <div className="col-12">
                                        <div className="form-group mb-2">
                                            <ProductSearchDropdown
                                                searchUrl={routes.product_search}
                                                onProductSelect={handleSearchProductSelect}
                                                placeholder="Search product by name / SKU / Barcode..."
                                                currencyIcon={currency_icon}
                                            />
                                        </div>
                                    </div>
                                    <div className="col-6">
                                        <div className="form-group mb-2">
                                            <SearchableSelect
                                                options={categoryOptions}
                                                value={categoryId}
                                                onChange={setCategoryId}
                                                placeholder="All Categories"
                                                searchPlaceholder="Search category..."
                                            />
                                        </div>
                                    </div>
                                    <div className="col-6">
                                        <div className="form-group mb-2">
                                            <SearchableSelect
                                                options={brandOptions}
                                                value={brandId}
                                                onChange={setBrandId}
                                                placeholder="All Brands"
                                                searchPlaceholder="Search brand..."
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="card-body product_body">
                            <div className="pos_product_area">
                                <div className="row">
                                    {filteredProducts.map(product => (
                                        <ProductCard
                                            key={product.id}
                                            product={product}
                                            onAddToCart={(id, hasVariant) => handleAddToCart(id, hasVariant, 'product')}
                                            onToggleWishlist={(id, action) => handleToggleWishlist(id, action, 'product')}
                                            currencyIcon={currency_icon}
                                        />
                                    ))}
                                </div>
                            </div>
                            <Pagination data={products} onPageChange={(url) => router.visit(url)} />
                        </div>
                    </div>
                );

            case 'favoriteProducts':
                return (
                    <div className="card">
                        <div className="card-body product_body">
                            <div className="pos_product_area">
                                <div className="row">
                                    {favoriteProducts.map(product => (
                                        <ProductCard
                                            key={product.id}
                                            product={product}
                                            onAddToCart={(id, hasVariant) => handleAddToCart(id, hasVariant, 'product')}
                                            onToggleWishlist={(id, action) => handleToggleWishlist(id, action, 'product')}
                                            currencyIcon={currency_icon}
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                );

            case 'service':
                return (
                    <div className="card">
                        <div className="card-header">
                            <div className="pos_pro_search_form w-100">
                                <div className="row">
                                    <div className="col-md-8">
                                        <div className="form-group mb-2">
                                            <input
                                                type="text"
                                                className="form-control"
                                                placeholder="Enter Service name"
                                                value={serviceSearchName}
                                                onChange={(e) => setServiceSearchName(e.target.value)}
                                            />
                                        </div>
                                    </div>
                                    <div className="col-md-4">
                                        <div className="form-group mb-2">
                                            <SearchableSelect
                                                options={serviceCategoryOptions}
                                                value={serviceCategoryId}
                                                onChange={setServiceCategoryId}
                                                placeholder="All Categories"
                                                searchPlaceholder="Search..."
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="card-body service_body">
                            <div className="pos_product_area">
                                <div className="row">
                                    {filteredServices.map(service => (
                                        <ServiceCard
                                            key={service.id}
                                            service={service}
                                            onAddToCart={(id) => handleAddToCart(id, false, 'service')}
                                            onToggleWishlist={(id, action) => handleToggleWishlist(id, action, 'service')}
                                            currencyIcon={currency_icon}
                                        />
                                    ))}
                                </div>
                            </div>
                            <Pagination data={services} onPageChange={(url) => router.visit(url)} />
                        </div>
                    </div>
                );

            case 'favoriteService':
                return (
                    <div className="card">
                        <div className="card-body favorite_service_body">
                            <div className="pos_product_area">
                                <div className="row">
                                    {favoriteServices.map(service => (
                                        <ServiceCard
                                            key={service.id}
                                            service={service}
                                            onAddToCart={(id) => handleAddToCart(id, false, 'service')}
                                            onToggleWishlist={(id, action) => handleToggleWishlist(id, action, 'service')}
                                            currencyIcon={currency_icon}
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                );

            default:
                return null;
        }
    }, [
        activeTab,
        categoryId,
        brandId,
        serviceSearchName,
        serviceCategoryId,
        categoryOptions,
        brandOptions,
        serviceCategoryOptions,
        filteredProducts,
        favoriteProducts,
        filteredServices,
        favoriteServices,
        products,
        services,
        currency_icon,
        routes.product_search,
        handleAddToCart,
        handleToggleWishlist,
        handleSearchProductSelect
    ]);

    return (
        <AdminLayout title="POS" isPos={true}>
            <Head title="POS" />

            {/* Loading Overlay */}
            {loading && (
                <div className="preloader_area">
                    <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                </div>
            )}

            {/* Main Content */}
            <div className="main-content">
                <section className="section">
                    <div className="section-body">
                        <div className="row">
                            {/* Left Column - Products/Services */}
                            <div className="col-lg-5">
                                <div className="row">
                                    <div className="col-md-12">
                                        <ul className="nav nav-tabs pos_tabs" role="tablist">
                                            {(['products', 'favoriteProducts', 'service', 'favoriteService'] as TabType[]).map(tab => (
                                                <li key={tab} className="nav-item">
                                                    <button
                                                        className={`nav-link ${activeTab === tab ? 'active' : ''}`}
                                                        onClick={() => setActiveTab(tab)}
                                                    >
                                                        {tab === 'products' && 'Products'}
                                                        {tab === 'favoriteProducts' && 'Favorite Products'}
                                                        {tab === 'service' && 'Service'}
                                                        {tab === 'favoriteService' && 'Favorite Service'}
                                                    </button>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>

                                <div className="tab-content p-0 mt-3">
                                    {renderTabContent}
                                </div>
                            </div>

                            {/* Right Column - Cart */}
                            <div className="col-lg-7">
                                <div className="card">
                                    <div className="card-header pos_sidebar_button">
                                        <div className="row w-100">
                                            <div className="col-md-9 col-lg-10">
                                                <div className="form-group mb-2">
                                                    <SearchableSelect
                                                        options={customerOptions}
                                                        value={selectedCustomer}
                                                        onChange={handleCustomerChange}
                                                        placeholder="Select Customer"
                                                        searchPlaceholder="Search customer..."
                                                    />
                                                </div>
                                            </div>
                                            <div className="col-md-3 col-lg-2 pe-0">
                                                <div className="form-group mb-0">
                                                    <button
                                                        type="button"
                                                        className="btn btn-primary w-100"
                                                        onClick={() => setShowCustomerModal(true)}
                                                    >
                                                        <i className="fa fa-plus"></i> New
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="card-body pos_pro_table">
                                        <div className="row">
                                            <div className="col-md-12 product-table-container">
                                                <CartTable
                                                    cartContents={cart}
                                                    onQuantityChange={handleQuantityChange}
                                                    onRemoveItem={handleRemoveItem}
                                                    onPriceEdit={handlePriceEdit}
                                                    onSourceChange={handleSourceChange}
                                                    onEditStock={handleEditStock}
                                                    currencyIcon={currency_icon}
                                                />
                                            </div>
                                        </div>

                                        {/* Summary Table */}
                                        <div className="table-responsive">
                                            <table className="summary-table">
                                                <tbody>
                                                    <tr>
                                                        <td>Items</td>
                                                        <td><span>{calculations.itemCount}</span></td>
                                                        <td className="custom_width">Total</td>
                                                        <td><span>{formatCurrency(calculations.subTotal)}</span></td>
                                                    </tr>
                                                    <tr>
                                                        <td>Extra</td>
                                                        <td><span>{formatCurrency(calculations.extraTotal)}</span></td>
                                                        <td className="custom_width">
                                                            <div className="d-flex align-items-center justify-content-between">
                                                                <span>Discount</span>
                                                                <button
                                                                    type="button"
                                                                    className="btn btn-outline-primary btn-sm py-0 px-2"
                                                                    onClick={(e) => {
                                                                        e.preventDefault();
                                                                        e.stopPropagation();
                                                                        setShowDiscountForm(prev => !prev);
                                                                    }}
                                                                    title="Edit discount"
                                                                    style={{ fontSize: '12px' }}
                                                                >
                                                                    <i className="bx bx-edit-alt"></i>
                                                                </button>
                                                            </div>
                                                        </td>
                                                        <td><span>{calculations.discountAmount.toFixed(2)}</span></td>
                                                    </tr>
                                                    {showDiscountForm && (
                                                        <tr>
                                                            <td colSpan={4}>
                                                                <div className="bg-light border rounded p-2">
                                                                    <div className="row g-2 align-items-end">
                                                                        <div className="col-md-4">
                                                                            <label className="form-label small mb-1">Discount Type</label>
                                                                            <select
                                                                                className="form-select form-select-sm"
                                                                                value={discountType}
                                                                                onChange={(e) => setDiscountType(parseInt(e.target.value) as 1 | 2)}
                                                                            >
                                                                                <option value={1}>Amount (TK)</option>
                                                                                <option value={2}>Percentage (%)</option>
                                                                            </select>
                                                                        </div>
                                                                        <div className="col-md-4">
                                                                            <label className="form-label small mb-1">
                                                                                {discountType === 2 ? 'Percentage (%)' : 'Amount (TK)'}
                                                                            </label>
                                                                            <input
                                                                                type="number"
                                                                                className="form-control form-control-sm"
                                                                                value={discountValue || ''}
                                                                                onChange={(e) => setDiscountValue(parseFloat(e.target.value) || 0)}
                                                                                step="0.1"
                                                                                min="0"
                                                                                max={discountType === 2 ? 100 : undefined}
                                                                                placeholder={discountType === 2 ? 'Enter %' : 'Enter amount'}
                                                                            />
                                                                        </div>
                                                                        <div className="col-md-4">
                                                                            <button
                                                                                type="button"
                                                                                className="btn btn-sm btn-primary w-100"
                                                                                onClick={() => setShowDiscountForm(false)}
                                                                            >
                                                                                <i className="bx bx-check me-1"></i> Apply
                                                                            </button>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    )}
                                                    <tr>
                                                        <td colSpan={3}>After Discount Price</td>
                                                        <td><span>{formatCurrency(calculations.totalAfterDiscount)}</span></td>
                                                    </tr>
                                                    <tr className="pay-row">
                                                        <td colSpan={3}>Total Payable</td>
                                                        <td>{formatCurrency(calculations.grandTotal)}</td>
                                                    </tr>
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </div>

            {/* Footer */}
            <footer className="pos-footer" style={{ zIndex: 9999 }}>
                <div>
                    <a href={routes.dashboard} className="btn btn-block back-btn">
                        <i className="fa fa-backward fa-lg mt-3"></i>
                    </a>
                </div>
                <h3 className="final-text">
                    Total: <span>{formatCurrency(calculations.grandTotal)}</span>
                </h3>
                <div className="btn-group lg-btns">
                    <div className="btn-group">
                        <button
                            type="button"
                            className="btn hold-list-btn"
                            title="Hold Sale List [F5]"
                            onClick={() => setShowHoldListModal(true)}
                        >
                            <i className="fa fa-list"></i>
                        </button>
                        <button
                            type="button"
                            className="btn hold-btn"
                            title="Hold Current Sale [F4]"
                            onClick={() => setShowHoldModal(true)}
                        >
                            Hold
                        </button>
                    </div>
                    <button type="button" className="btn cancel-btn" onClick={handleClearCart}>
                        Clear
                    </button>
                    <button
                        type="button"
                        className="btn payment-btn"
                        onClick={() => setShowPaymentModal(true)}
                    >
                        Payment [F2]
                    </button>
                </div>
            </footer>

            {/* Modals */}
            <PaymentModal
                isOpen={showPaymentModal}
                onClose={() => setShowPaymentModal(false)}
                onSubmit={handlePlaceOrder}
                accounts={accounts}
                totalAmount={calculations.grandTotal}
                subTotal={calculations.subTotal}
                discountAmount={calculations.discountAmount}
                itemCount={calculations.itemCount}
                previousDue={previousDue}
                currencyIcon={currency_icon}
            />

            <CustomerModal
                isOpen={showCustomerModal}
                onClose={() => setShowCustomerModal(false)}
                onSubmit={handleCreateCustomer}
            />

            <HoldModal
                isOpen={showHoldModal}
                onClose={() => setShowHoldModal(false)}
                onSubmit={handleHoldCart}
            />

            <HoldListModal
                isOpen={showHoldListModal}
                onClose={() => setShowHoldListModal(false)}
                cartHolds={cartHolds}
                onDelete={handleDeleteHold}
                onEdit={handleEditHold}
            />

            {editingStockItem && (
                <StockPriceModal
                    isOpen={showStockPriceModal}
                    onClose={() => {
                        setShowStockPriceModal(false);
                        setEditingStockItem(null);
                    }}
                    onSubmit={handleStockPriceSubmit}
                    initialPurchasePrice={editingStockItem.purchasePrice}
                    initialSellingPrice={editingStockItem.sellingPrice}
                    productName={editingStockItem.name}
                    currencyIcon={currency_icon}
                />
            )}
        </AdminLayout>
    );
}
