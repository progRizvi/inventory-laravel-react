import React, { memo, useCallback } from 'react';
import { Product } from '@/types';

const formatPrice = (value: number | string | undefined): string => {
    const num = typeof value === 'string' ? parseFloat(value) : (value || 0);
    return isNaN(num) ? '0.00' : num.toFixed(2);
};

interface ProductCardProps {
    product: Product;
    onAddToCart: (productId: number, hasVariant: boolean) => void;
    onToggleWishlist: (productId: number, action: 'add' | 'remove') => void;
    currencyIcon: string;
}

const ProductCard = memo(function ProductCard({
    product,
    onAddToCart,
    onToggleWishlist,
    currencyIcon
}: ProductCardProps) {
    const handleClick = useCallback(() => {
        onAddToCart(product.id, product.has_variant);
    }, [product.id, product.has_variant, onAddToCart]);

    const handleWishlistClick = useCallback((e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        onToggleWishlist(product.id, product.is_favorite ? 'remove' : 'add');
    }, [product.id, product.is_favorite, onToggleWishlist]);

    const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleClick();
        }
    }, [handleClick]);

    return (
        <div className="col-6 col-md-4 col-lg-4">
            <div
                className="card produt_card cursor-pointer"
                onClick={handleClick}
                onKeyDown={handleKeyDown}
                role="button"
                tabIndex={0}
                aria-label={`Add ${product.name} to cart`}
            >
                <div className="w-100 produt_card_img">
                    <img
                        src={product.singleImage || '/backend/images/placeholder.png'}
                        className="card-img-top"
                        alt={product.name}
                        loading="lazy"
                    />
                    <button
                        type="button"
                        className={`wishlist_btn ${product.is_favorite ? 'remove' : ''}`}
                        onClick={handleWishlistClick}
                        aria-label={product.is_favorite ? 'Remove from favorites' : 'Add to favorites'}
                    >
                        <i className={product.is_favorite ? 'fas fa-trash' : 'far fa-heart'}></i>
                    </button>
                    {product.stock !== undefined && product.stock <= 0 && (
                        <span className="badge bg-danger position-absolute top-0 start-0 m-1">
                            Out of Stock
                        </span>
                    )}
                </div>
                <div className="card-body">
                    <p className="card-title" title={product.name}>
                        {product.name}
                    </p>
                    <p className="price">{currencyIcon}{formatPrice(product.current_price)}</p>
                    {product.sku && (
                        <small className="text-muted d-block" style={{ fontSize: '10px' }}>
                            SKU: {product.sku}
                        </small>
                    )}
                </div>
            </div>
        </div>
    );
});

export default ProductCard;
