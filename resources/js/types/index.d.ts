export interface User {
    id: number;
    name: string;
    email: string;
    phone?: string;
    status: string;
    total_due?: number;
}

export interface Admin {
    id: number;
    name: string;
    email: string;
}

export interface Category {
    id: number;
    name: string;
    status: number;
}

export interface Brand {
    id: number;
    name: string;
    status: number;
}

export interface Product {
    id: number;
    name: string;
    sku: string;
    barcode?: string;
    price: number;
    cost: number;
    stock: number;
    total_stock: number;
    current_price: number;
    currentPrice: number;
    image_url: string;
    singleImage: string;
    has_variant: boolean;
    is_favorite: boolean;
    status: number;
    category_id: number;
    brand_id?: number;
    unit_id?: number;
    unit_sale_id?: number;
    unit_purchase_id?: number;
    category?: Category;
    brand?: Brand;
    unit?: Unit;
    unit_sale?: Unit;
    unit_purchase?: Unit;
    variants?: Variant[];
}

export interface Variant {
    id: number;
    product_id: number;
    sku: string;
    price: number;
    stock: number;
    attributes?: string;
    attribute_and_value_ids?: Record<string, number>;
}

export interface Unit {
    id: number;
    name: string;
}

export interface Service {
    id: number;
    name: string;
    price: number;
    singleImage: string;
    is_favourite: boolean;
    status: number;
    category_id?: number;
}

export interface ServiceCategory {
    id: number;
    name: string;
}

export interface CartItem {
    rowid: string;
    id: number;
    name: string;
    type: 'product' | 'service';
    image: string;
    qty: number;
    price: number;
    sub_total: number;
    sku: string;
    unit: string;
    source: number;
    purchase_price: number;
    selling_price: number;
    variant?: {
        attribute: string;
        options: Record<string, number>;
    };
}

export interface CartHold {
    id: number;
    user_id?: number;
    contents: string;
    status: string;
    note: string;
    created_at: string;
    user?: User;
}

export interface Account {
    id: number;
    account_type: string;
    bank_account_number?: string;
    mobile_number?: string;
    mobile_bank_name?: string;
    card_number?: string;
    bank?: {
        id: number;
        name: string;
    };
}

export interface UserGroup {
    id: number;
    name: string;
    type: string;
    status: number;
    discount?: number;
}

export interface Area {
    id: number;
    name: string;
}

export interface Vehicle {
    id: number;
    name: string;
}

export interface PaginatedData<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    links: {
        url: string | null;
        label: string;
        active: boolean;
    }[];
}

export interface POSPageProps {
    products: PaginatedData<Product>;
    categories: Category[];
    customers: User[];
    cart_contents: Record<string, CartItem>;
    brands: Brand[];
    groups: UserGroup[];
    accounts: Account[];
    areaList: Area[];
    vehicles: Vehicle[];
    services: PaginatedData<Service>;
    cart_holds: CartHold[];
    serviceCategories: ServiceCategory[];
    auth: {
        admin: Admin;
    };
    currency_icon: string;
    currency: (amount: number) => string;
    routes: {
        dashboard: string;
        loadProducts: string;
        loadProductsList: string;
        loadProductModal: string;
        addToCart: string;
        cartQuantityUpdate: string;
        cartPriceUpdate: string;
        removeCartItem: string;
        cartClear: string;
        modalCartClear: string;
        placeOrder: string;
        createNewCustomer: string;
        cartSourceUpdate: string;
        cartPriceUpdateRoute: string;
        cartHold: string;
        cartHoldDelete: string;
        cartHoldEdit: string;
        customerSingle: string;
        productWishlist: string;
        serviceWishlist: string;
        salesInvoice: string;
    };
}

declare global {
    interface Window {
        $: JQueryStatic;
        jQuery: JQueryStatic;
        toastr: {
            success: (message: string) => void;
            error: (message: string) => void;
            warning: (message: string) => void;
            info: (message: string) => void;
        };
    }
}
