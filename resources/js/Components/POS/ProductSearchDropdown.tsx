import React, { useState, useRef, useEffect, useCallback, memo } from 'react';
import axios from 'axios';

// Helper to safely convert to number
const toNumber = (value: number | string | undefined | null): number => {
    if (value === undefined || value === null) return 0;
    const num = typeof value === 'string' ? parseFloat(value) : value;
    return isNaN(num) ? 0 : num;
};

interface SearchProduct {
    id: number;
    name: string;
    sku: string;
    barcode?: string;
    stock: number;
    price: number;
    image: string;
    has_variant: boolean;
    unit?: string;
    unit_sale?: string;
    unit_purchase?: string;
    unit_id?: number;
    unit_sale_id?: number;
    unit_purchase_id?: number;
}

interface ProductSearchDropdownProps {
    searchUrl: string;
    onProductSelect: (product: SearchProduct, quantity: number, unitType: 'sale' | 'purchase') => void;
    placeholder?: string;
    currencyIcon: string;
}

const ProductSearchDropdown = memo(function ProductSearchDropdown({
    searchUrl,
    onProductSelect,
    placeholder = 'Search product by name / SKU / Barcode...',
    currencyIcon
}: ProductSearchDropdownProps) {
    const [search, setSearch] = useState('');
    const [results, setResults] = useState<SearchProduct[]>([]);
    const [isOpen, setIsOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [selectedIndex, setSelectedIndex] = useState(-1);
    const [showUnitModal, setShowUnitModal] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState<SearchProduct | null>(null);
    const [quantity, setQuantity] = useState(1);

    const containerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const cancelTokenRef = useRef<ReturnType<typeof axios.CancelToken.source> | null>(null);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Search products
    const searchProducts = useCallback(async (query: string) => {
        if (query.length < 1) {
            setResults([]);
            setIsOpen(false);
            return;
        }

        // Cancel previous request
        if (cancelTokenRef.current) {
            cancelTokenRef.current.cancel('New search');
        }
        cancelTokenRef.current = axios.CancelToken.source();

        setLoading(true);

        try {
            const response = await axios.get(searchUrl, {
                params: { q: query },
                cancelToken: cancelTokenRef.current.token
            });

            setResults(response.data);
            setIsOpen(true);
            setSelectedIndex(-1);
        } catch (error) {
            if (!axios.isCancel(error)) {
                console.error('Search error:', error);
            }
        } finally {
            setLoading(false);
        }
    }, [searchUrl]);

    // Debounced search
    const handleSearchChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setSearch(value);

        if (searchTimeoutRef.current) {
            clearTimeout(searchTimeoutRef.current);
        }

        searchTimeoutRef.current = setTimeout(() => {
            searchProducts(value);
        }, 300);
    }, [searchProducts]);

    // Handle keyboard navigation
    const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
        if (!isOpen || results.length === 0) {
            if (e.key === 'Enter' && search) {
                searchProducts(search);
            }
            return;
        }

        switch (e.key) {
            case 'ArrowDown':
                e.preventDefault();
                setSelectedIndex(prev => (prev < results.length - 1 ? prev + 1 : prev));
                break;
            case 'ArrowUp':
                e.preventDefault();
                setSelectedIndex(prev => (prev > 0 ? prev - 1 : prev));
                break;
            case 'Enter':
                e.preventDefault();
                if (selectedIndex >= 0 && selectedIndex < results.length) {
                    handleProductClick(results[selectedIndex]);
                }
                break;
            case 'Escape':
                setIsOpen(false);
                break;
        }
    }, [isOpen, results, selectedIndex, search, searchProducts]);

    // Handle product selection
    const handleProductClick = useCallback((product: SearchProduct) => {
        if (product.has_variant) {
            // Show toast for variants (to be implemented)
            return;
        }

        // Check if product has different sale and purchase units
        const hasDifferentUnits = product.unit_sale_id && product.unit_purchase_id &&
                                   product.unit_sale_id !== product.unit_purchase_id;

        if (hasDifferentUnits) {
            setSelectedProduct(product);
            setQuantity(1);
            setShowUnitModal(true);
        } else {
            // Add directly with sale unit
            onProductSelect(product, 1, 'sale');
            setSearch('');
            setResults([]);
            setIsOpen(false);
        }
    }, [onProductSelect]);

    // Handle unit selection from modal
    const handleUnitSelect = useCallback((unitType: 'sale' | 'purchase') => {
        if (selectedProduct) {
            onProductSelect(selectedProduct, quantity, unitType);
            setShowUnitModal(false);
            setSelectedProduct(null);
            setQuantity(1);
            setSearch('');
            setResults([]);
            setIsOpen(false);
        }
    }, [selectedProduct, quantity, onProductSelect]);

    // Cleanup
    useEffect(() => {
        return () => {
            if (searchTimeoutRef.current) {
                clearTimeout(searchTimeoutRef.current);
            }
            if (cancelTokenRef.current) {
                cancelTokenRef.current.cancel('Component unmounted');
            }
        };
    }, []);

    return (
        <>
            <div ref={containerRef} className="product-search-dropdown position-relative">
                <div className="input-group">
                    <span className="input-group-text">
                        <i className={loading ? 'fas fa-spinner fa-spin' : 'fas fa-search'}></i>
                    </span>
                    <input
                        ref={inputRef}
                        type="text"
                        className="form-control"
                        placeholder={placeholder}
                        value={search}
                        onChange={handleSearchChange}
                        onKeyDown={handleKeyDown}
                        onFocus={() => results.length > 0 && setIsOpen(true)}
                    />
                </div>

                {isOpen && results.length > 0 && (
                    <div
                        className="position-absolute bg-white border rounded shadow-lg w-100"
                        style={{ top: '100%', left: 0, zIndex: 1050, maxHeight: '400px', overflowY: 'auto' }}
                    >
                        <table className="table table-hover table-sm mb-0">
                            <thead className="table-light sticky-top">
                                <tr>
                                    <th style={{ width: '50px' }}>Image</th>
                                    <th>Product</th>
                                    <th className="text-center" style={{ width: '80px' }}>Stock</th>
                                    <th className="text-end" style={{ width: '100px' }}>Price</th>
                                </tr>
                            </thead>
                            <tbody>
                                {results.map((product, index) => (
                                    <tr
                                        key={product.id}
                                        className={`cursor-pointer ${selectedIndex === index ? 'table-primary' : ''} ${toNumber(product.stock) <= 0 ? 'table-danger' : ''}`}
                                        onClick={() => handleProductClick(product)}
                                        style={{ cursor: 'pointer' }}
                                    >
                                        <td>
                                            <img
                                                src={product.image}
                                                alt={product.name}
                                                style={{ width: '40px', height: '40px', objectFit: 'cover' }}
                                                className="rounded"
                                            />
                                        </td>
                                        <td>
                                            <div className="fw-semibold">{product.name}</div>
                                            <small className="text-muted">
                                                SKU: {product.sku}
                                                {product.unit_sale && ` | Unit: ${product.unit_sale}`}
                                            </small>
                                        </td>
                                        <td className="text-center">
                                            <span className={`badge ${toNumber(product.stock) > 0 ? 'bg-success' : 'bg-danger'}`}>
                                                {product.stock}
                                            </span>
                                        </td>
                                        <td className="text-end fw-semibold">
                                            {currencyIcon}{toNumber(product.price).toFixed(2)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {isOpen && results.length === 0 && search.length > 0 && !loading && (
                    <div
                        className="position-absolute bg-white border rounded shadow-sm w-100 p-3 text-center text-muted"
                        style={{ top: '100%', left: 0, zIndex: 1050 }}
                    >
                        No products found
                    </div>
                )}
            </div>

            {/* Unit Selection Modal */}
            {showUnitModal && selectedProduct && (
                <div
                    className="modal fade show d-block"
                    style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
                    onClick={() => setShowUnitModal(false)}
                >
                    <div className="modal-dialog modal-sm modal-dialog-centered" onClick={e => e.stopPropagation()}>
                        <div className="modal-content">
                            <div className="modal-header">
                                <h6 className="modal-title">Select Unit</h6>
                                <button
                                    type="button"
                                    className="btn-close"
                                    onClick={() => setShowUnitModal(false)}
                                ></button>
                            </div>
                            <div className="modal-body">
                                <div className="text-center mb-3">
                                    <img
                                        src={selectedProduct.image}
                                        alt={selectedProduct.name}
                                        style={{ width: '60px', height: '60px', objectFit: 'cover' }}
                                        className="rounded"
                                    />
                                    <h6 className="mt-2 mb-0">{selectedProduct.name}</h6>
                                    <small className="text-muted">Stock: {selectedProduct.stock}</small>
                                </div>

                                <div className="mb-3">
                                    <label className="form-label">Quantity</label>
                                    <input
                                        type="number"
                                        className="form-control"
                                        value={quantity}
                                        onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                                        min={1}
                                        autoFocus
                                    />
                                </div>

                                <div className="d-grid gap-2">
                                    {selectedProduct.unit_sale && (
                                        <button
                                            type="button"
                                            className="btn btn-primary"
                                            onClick={() => handleUnitSelect('sale')}
                                        >
                                            <i className="fas fa-shopping-cart me-2"></i>
                                            Sale Unit: {selectedProduct.unit_sale}
                                        </button>
                                    )}
                                    {selectedProduct.unit_purchase && selectedProduct.unit_purchase !== selectedProduct.unit_sale && (
                                        <button
                                            type="button"
                                            className="btn btn-outline-secondary"
                                            onClick={() => handleUnitSelect('purchase')}
                                        >
                                            <i className="fas fa-box me-2"></i>
                                            Purchase Unit: {selectedProduct.unit_purchase}
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
});

export default ProductSearchDropdown;
