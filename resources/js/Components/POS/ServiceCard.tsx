import React, { memo, useCallback } from 'react';
import { Service } from '@/types';

const formatPrice = (value: number | string | undefined): string => {
    const num = typeof value === 'string' ? parseFloat(value) : (value || 0);
    return isNaN(num) ? '0.00' : num.toFixed(2);
};

interface ServiceCardProps {
    service: Service;
    onAddToCart: (serviceId: number) => void;
    onToggleWishlist: (serviceId: number, action: 'add' | 'remove') => void;
    currencyIcon: string;
}

const ServiceCard = memo(function ServiceCard({
    service,
    onAddToCart,
    onToggleWishlist,
    currencyIcon
}: ServiceCardProps) {
    const handleClick = useCallback(() => {
        onAddToCart(service.id);
    }, [service.id, onAddToCart]);

    const handleWishlistClick = useCallback((e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        onToggleWishlist(service.id, service.is_favourite ? 'remove' : 'add');
    }, [service.id, service.is_favourite, onToggleWishlist]);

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
                aria-label={`Add ${service.name} to cart`}
            >
                <div className="w-100 produt_card_img">
                    <img
                        src={service.singleImage || '/backend/images/placeholder.png'}
                        className="card-img-top"
                        alt={service.name}
                        loading="lazy"
                    />
                    <button
                        type="button"
                        className={`wishlist_btn ${service.is_favourite ? 'remove' : ''}`}
                        onClick={handleWishlistClick}
                        aria-label={service.is_favourite ? 'Remove from favorites' : 'Add to favorites'}
                    >
                        <i className={service.is_favourite ? 'fas fa-trash' : 'far fa-heart'}></i>
                    </button>
                </div>
                <div className="card-body">
                    <p className="card-title" title={service.name}>
                        {service.name}
                    </p>
                    <p className="price">{currencyIcon}{formatPrice(service.price)}</p>
                </div>
            </div>
        </div>
    );
});

export default ServiceCard;
