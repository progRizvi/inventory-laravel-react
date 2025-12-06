import React, { PropsWithChildren, useState, useEffect, useCallback } from 'react';
import { Link, usePage } from '@inertiajs/react';

interface Admin {
    id: number;
    name: string;
    email: string;
    image_url: string;
    roles?: { name: string }[];
}

interface Setting {
    logo?: string;
    favicon?: string;
}

interface PageProps {
    auth: {
        admin: Admin | null;
        user: unknown;
    };
    setting?: Setting;
    csrf_token: string;
    [key: string]: unknown;
}

interface AdminLayoutProps {
    title?: string;
    isPos?: boolean;
}

interface MenuItem {
    label: string;
    icon: string;
    href?: string;
    children?: SubMenuItem[];
    badge?: string;
    badgeColor?: string;
}

interface SubMenuItem {
    label: string;
    href: string;
    children?: SubMenuItem[];
    badge?: string;
}

// Menu configuration
const menuItems: MenuItem[] = [
    {
        label: 'Dashboard',
        icon: 'bx bxs-dashboard',
        href: '/admin/dashboard',
    },
    {
        label: 'Manage Suppliers',
        icon: 'bx bxs-truck',
        children: [
            { label: 'Supplier List', href: '/admin/suppliers' },
            { label: 'Due Paid List', href: '/admin/suppliers/due-pay-history' },
            { label: 'Supplier Group', href: '/admin/supplierGroup' },
        ],
    },
    {
        label: 'Manage Customer',
        icon: 'bx bxs-user-detail',
        children: [
            { label: 'Customers', href: '/admin/customers' },
            { label: 'Due Receive List', href: '/admin/customers/due-receive/list' },
            { label: 'Customer Group', href: '/admin/customerGroup' },
            { label: 'Vehicle List', href: '/admin/vehicle' },
            { label: 'Area List', href: '/admin/area' },
        ],
    },
    {
        label: 'Manage Product',
        icon: 'bx bxs-package',
        children: [
            { label: 'Product List', href: '/admin/product' },
            { label: 'Add Product', href: '/admin/product/create' },
            { label: 'Unit Type', href: '/admin/unit' },
            { label: 'Category', href: '/admin/category' },
            { label: 'Brand', href: '/admin/brand' },
            { label: 'Print Barcode', href: '/admin/product/barcode' },
        ],
    },
    {
        label: 'Manage Purchase',
        icon: 'bx bxs-cart-add',
        children: [
            { label: 'Add Purchase', href: '/admin/purchase/create' },
            { label: 'Manage Purchase', href: '/admin/purchase' },
            { label: 'Purchases Return', href: '/admin/purchase/return' },
            { label: 'Return Type', href: '/admin/purchase/return/type' },
        ],
    },
    {
        label: 'Inventory',
        icon: 'bx bxs-box',
        children: [
            { label: 'Stock', href: '/admin/stock' },
        ],
    },
    {
        label: 'Services',
        icon: 'bx bxs-wrench',
        children: [
            { label: 'Service List', href: '/admin/service' },
            { label: 'Service Category', href: '/admin/serviceCategory' },
        ],
    },
    {
        label: 'Sales',
        icon: 'bx bxs-shopping-bag',
        badge: 'HOT',
        badgeColor: '#ff4757',
        children: [
            { label: 'POS', href: '/admin/pos', badge: 'New' },
            { label: 'Manage Sales', href: '/admin/sales' },
            { label: 'Sales Return', href: '/admin/sales/return/list' },
        ],
    },
    {
        label: 'Accounts',
        icon: 'bx bxs-bank',
        children: [
            { label: 'Cash Flow', href: '/admin/cashflow' },
            { label: 'Create Account', href: '/admin/accounts/create' },
            { label: 'Account List', href: '/admin/accounts' },
            { label: 'Balance Transfer', href: '/admin/balance/transfer' },
            { label: 'Deposit/Withdraw', href: '/admin/opening-balance' },
            { label: 'Bank', href: '/admin/bank' },
        ],
    },
    {
        label: 'Quotations',
        icon: 'bx bxs-file-doc',
        children: [
            { label: 'Add Quotation', href: '/admin/quotation/create' },
            { label: 'Quotation Manage', href: '/admin/quotation' },
        ],
    },
    {
        label: 'DTS',
        icon: 'bx bxs-calendar-check',
        children: [
            { label: 'Other Income', href: '/admin/report/other-income' },
            { label: 'DTS', href: '/admin/report/dts' },
        ],
    },
    {
        label: 'Others Summary',
        icon: 'bx bxs-pie-chart-alt-2',
        children: [
            { label: 'Customer Other Due', href: '/admin/other-summery/customer' },
            { label: 'Supplier Other Due', href: '/admin/other-summery/supplier' },
        ],
    },
    {
        label: 'Reports',
        icon: 'bx bxs-report',
        children: [
            { label: 'Barcode Wise Product', href: '/admin/report/barcode-wise-product' },
            { label: 'Barcode Wise Sale', href: '/admin/report/barcode-sale' },
            { label: 'Categories Report', href: '/admin/report/categories' },
            { label: 'Customers Report', href: '/admin/report/customers' },
            { label: 'Due Report', href: '/admin/report/receivable' },
            { label: 'Detail Sales Report', href: '/admin/report/details-sale' },
            { label: 'Due Date Sales', href: '/admin/report/due-date-sale' },
            { label: 'Expense Report', href: '/admin/report/expense' },
            { label: 'Payment Received', href: '/admin/report/received-report' },
            { label: 'Purchases Report', href: '/admin/report/purchase' },
            { label: 'Suppliers Report', href: '/admin/report/supplier' },
            { label: 'Suppliers Payment', href: '/admin/report/supplier-payment' },
            { label: 'Salary Report', href: '/admin/report/salary' },
        ],
    },
    {
        label: 'Expenses',
        icon: 'bx bxs-wallet',
        children: [
            { label: 'New Expense', href: '/admin/expense?type=new' },
            { label: 'Expense List', href: '/admin/expense' },
            { label: 'Expense Type', href: '/admin/expense/type' },
        ],
    },
    {
        label: 'Assets',
        icon: 'bx bxs-building-house',
        children: [
            { label: 'Asset List', href: '/admin/assets' },
            { label: 'Asset Type', href: '/admin/asset-category' },
        ],
    },
    {
        label: 'Employees',
        icon: 'bx bxs-id-card',
        children: [
            { label: 'Employee List', href: '/admin/employee' },
            { label: 'Add Employee', href: '/admin/employee/create' },
            { label: 'Paid Salary', href: '/admin/salary/list' },
        ],
    },
    {
        label: 'Attendance',
        icon: 'bx bxs-calendar-event',
        children: [
            {
                label: 'Settings',
                href: '#',
                children: [
                    { label: 'Holiday Setup', href: '/admin/attendance/settings/holidays' },
                ]
            },
            { label: 'Attendance Sheet', href: '/admin/attendance' },
        ],
    },
    {
        label: 'Settings',
        icon: 'bx bxs-cog',
        children: [
            { label: 'Business Settings', href: '/admin/settings' },
            { label: 'Admins', href: '/admin/admin' },
            { label: 'Roles & Permissions', href: '/admin/role' },
            { label: 'Reset Database', href: '/admin/reset/database' },
            { label: 'Clear Cache', href: '/admin/cache/clear' },
        ],
    },
];

// Modern Sidebar Styles
const sidebarStyles = `
    .modern-sidebar {
        background: linear-gradient(180deg, #1e1e2d 0%, #1a1a27 100%);
        box-shadow: 4px 0 25px rgba(0, 0, 0, 0.15);
        scrollbar-width: thin;
        scrollbar-color: rgba(255,255,255,0.1) transparent;
    }

    .modern-sidebar::-webkit-scrollbar {
        width: 6px;
    }

    .modern-sidebar::-webkit-scrollbar-track {
        background: transparent;
    }

    .modern-sidebar::-webkit-scrollbar-thumb {
        background: rgba(255,255,255,0.1);
        border-radius: 3px;
    }

    .modern-sidebar::-webkit-scrollbar-thumb:hover {
        background: rgba(255,255,255,0.2);
    }

    .sidebar-brand {
        padding: 1.5rem 1.25rem;
        background: linear-gradient(135deg, rgba(115, 103, 240, 0.1) 0%, rgba(115, 103, 240, 0.05) 100%);
        border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        display: flex;
        align-items: center;
        justify-content: space-between;
    }

    .sidebar-brand img {
        max-height: 40px;
        filter: brightness(1.1);
        transition: transform 0.3s ease;
    }

    .sidebar-brand:hover img {
        transform: scale(1.05);
    }

    .sidebar-toggle-btn {
        width: 32px;
        height: 32px;
        border-radius: 8px;
        background: rgba(115, 103, 240, 0.15);
        border: none;
        color: #7367f0;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: all 0.3s ease;
    }

    .sidebar-toggle-btn:hover {
        background: rgba(115, 103, 240, 0.25);
        transform: translateX(-2px);
    }

    .sidebar-menu {
        padding: 1rem 0;
        list-style: none;
        margin: 0;
    }

    .menu-section {
        padding: 0.5rem 1.25rem;
        margin-top: 0.5rem;
    }

    .menu-section-title {
        font-size: 0.65rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 1.2px;
        color: rgba(255, 255, 255, 0.35);
        margin-bottom: 0.5rem;
    }

    .sidebar-menu-item {
        margin: 2px 0.75rem;
        border-radius: 10px;
        overflow: hidden;
        transition: all 0.2s ease;
    }

    .sidebar-menu-link {
        display: flex;
        align-items: center;
        padding: 0.75rem 1rem;
        color: rgba(255, 255, 255, 0.7);
        text-decoration: none;
        font-size: 0.875rem;
        font-weight: 500;
        border-radius: 10px;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        position: relative;
        overflow: hidden;
    }

    .sidebar-menu-link::before {
        content: '';
        position: absolute;
        left: 0;
        top: 0;
        width: 3px;
        height: 100%;
        background: linear-gradient(180deg, #7367f0 0%, #9e95f5 100%);
        transform: scaleY(0);
        transition: transform 0.3s ease;
        border-radius: 0 3px 3px 0;
    }

    .sidebar-menu-link:hover {
        color: #fff;
        background: rgba(115, 103, 240, 0.12);
    }

    .sidebar-menu-link:hover::before {
        transform: scaleY(0.6);
    }

    .sidebar-menu-item.active > .sidebar-menu-link {
        color: #fff;
        background: linear-gradient(118deg, rgba(115, 103, 240, 0.85), rgba(115, 103, 240, 0.7));
        box-shadow: 0 4px 15px rgba(115, 103, 240, 0.4);
    }

    .sidebar-menu-item.active > .sidebar-menu-link::before {
        transform: scaleY(1);
        background: #fff;
    }

    .sidebar-menu-icon {
        width: 22px;
        height: 22px;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-right: 12px;
        font-size: 1.25rem;
        transition: transform 0.3s ease;
    }

    .sidebar-menu-link:hover .sidebar-menu-icon {
        transform: scale(1.15);
    }

    .sidebar-menu-text {
        flex: 1;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .sidebar-menu-badge {
        padding: 0.2rem 0.5rem;
        border-radius: 20px;
        font-size: 0.65rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        margin-left: auto;
    }

    .sidebar-menu-arrow {
        margin-left: auto;
        transition: transform 0.3s ease;
        font-size: 1rem;
        opacity: 0.5;
    }

    .sidebar-menu-item.open > .sidebar-menu-link .sidebar-menu-arrow {
        transform: rotate(90deg);
        opacity: 1;
    }

    .sidebar-submenu {
        list-style: none;
        padding: 0;
        margin: 0;
        max-height: 0;
        overflow: hidden;
        transition: max-height 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        background: rgba(0, 0, 0, 0.15);
        border-radius: 0 0 10px 10px;
    }

    .sidebar-menu-item.open > .sidebar-submenu {
        max-height: 1000px;
    }

    .sidebar-submenu-item {
        margin: 0;
    }

    .sidebar-submenu-link {
        display: flex;
        align-items: center;
        padding: 0.6rem 1rem 0.6rem 3rem;
        color: rgba(255, 255, 255, 0.55);
        text-decoration: none;
        font-size: 0.8125rem;
        font-weight: 400;
        transition: all 0.25s ease;
        position: relative;
    }

    .sidebar-submenu-link::before {
        content: '';
        position: absolute;
        left: 1.75rem;
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.3);
        transition: all 0.25s ease;
    }

    .sidebar-submenu-link:hover {
        color: #fff;
        background: rgba(115, 103, 240, 0.1);
        padding-left: 3.25rem;
    }

    .sidebar-submenu-link:hover::before {
        background: #7367f0;
        box-shadow: 0 0 8px rgba(115, 103, 240, 0.6);
    }

    .sidebar-submenu-item.active > .sidebar-submenu-link {
        color: #7367f0;
        font-weight: 500;
    }

    .sidebar-submenu-item.active > .sidebar-submenu-link::before {
        background: #7367f0;
        box-shadow: 0 0 10px rgba(115, 103, 240, 0.8);
        transform: scale(1.3);
    }

    /* Nested submenu */
    .sidebar-nested-submenu {
        list-style: none;
        padding: 0;
        margin: 0;
        max-height: 0;
        overflow: hidden;
        transition: max-height 0.3s ease;
    }

    .sidebar-submenu-item.open > .sidebar-nested-submenu {
        max-height: 500px;
    }

    .sidebar-nested-submenu .sidebar-submenu-link {
        padding-left: 4rem;
    }

    .sidebar-nested-submenu .sidebar-submenu-link::before {
        left: 2.75rem;
        width: 5px;
        height: 5px;
    }

    /* Modern Navbar Styles */
    .modern-navbar {
        background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
        box-shadow: 0 2px 20px rgba(0, 0, 0, 0.08);
        border-radius: 12px;
        margin: 1rem 1rem 0;
        padding: 0.5rem 1rem;
    }

    .navbar-search-box {
        background: #f1f3f5;
        border-radius: 10px;
        padding: 0.5rem 1rem;
        display: flex;
        align-items: center;
        transition: all 0.3s ease;
        border: 2px solid transparent;
    }

    .navbar-search-box:focus-within {
        background: #fff;
        border-color: rgba(115, 103, 240, 0.3);
        box-shadow: 0 4px 15px rgba(115, 103, 240, 0.15);
    }

    .navbar-search-box i {
        color: #a0a0a0;
        margin-right: 0.5rem;
        transition: color 0.3s ease;
    }

    .navbar-search-box:focus-within i {
        color: #7367f0;
    }

    .navbar-search-box input {
        border: none;
        background: transparent;
        outline: none;
        width: 200px;
        font-size: 0.875rem;
        color: #333;
    }

    .navbar-quick-link {
        display: flex;
        align-items: center;
        padding: 0.5rem 1rem;
        color: #5a5a5a;
        text-decoration: none;
        font-size: 0.8125rem;
        font-weight: 500;
        border-radius: 8px;
        transition: all 0.3s ease;
        margin: 0 0.25rem;
    }

    .navbar-quick-link i {
        margin-right: 0.4rem;
        font-size: 1.1rem;
    }

    .navbar-quick-link:hover {
        background: rgba(115, 103, 240, 0.1);
        color: #7367f0;
        transform: translateY(-2px);
    }

    .navbar-quick-link.pos-link {
        background: linear-gradient(135deg, #7367f0 0%, #9e95f5 100%);
        color: #fff;
        box-shadow: 0 4px 15px rgba(115, 103, 240, 0.4);
    }

    .navbar-quick-link.pos-link:hover {
        background: linear-gradient(135deg, #6255ec 0%, #8c82f0 100%);
        color: #fff;
        transform: translateY(-2px);
        box-shadow: 0 6px 20px rgba(115, 103, 240, 0.5);
    }

    .user-avatar-wrapper {
        position: relative;
        cursor: pointer;
    }

    .user-avatar {
        width: 42px;
        height: 42px;
        border-radius: 12px;
        object-fit: cover;
        border: 2px solid rgba(115, 103, 240, 0.3);
        transition: all 0.3s ease;
    }

    .user-avatar:hover {
        border-color: #7367f0;
        transform: scale(1.05);
    }

    .user-status-dot {
        position: absolute;
        bottom: 2px;
        right: 2px;
        width: 10px;
        height: 10px;
        background: #28c76f;
        border-radius: 50%;
        border: 2px solid #fff;
    }

    .user-dropdown {
        min-width: 220px;
        padding: 0.5rem;
        border: none;
        border-radius: 12px;
        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
    }

    .user-dropdown-header {
        padding: 1rem;
        background: linear-gradient(135deg, rgba(115, 103, 240, 0.1) 0%, rgba(115, 103, 240, 0.05) 100%);
        border-radius: 10px;
        margin-bottom: 0.5rem;
    }

    .user-dropdown-item {
        padding: 0.6rem 1rem;
        border-radius: 8px;
        display: flex;
        align-items: center;
        color: #5a5a5a;
        text-decoration: none;
        transition: all 0.2s ease;
    }

    .user-dropdown-item:hover {
        background: rgba(115, 103, 240, 0.1);
        color: #7367f0;
    }

    .user-dropdown-item i {
        margin-right: 0.75rem;
        font-size: 1.2rem;
    }

    .user-dropdown-divider {
        height: 1px;
        background: #eee;
        margin: 0.5rem 0;
    }

    /* Footer Styles */
    .modern-footer {
        background: linear-gradient(135deg, #f8f9fa 0%, #fff 100%);
        border-top: 1px solid rgba(0, 0, 0, 0.05);
        padding: 1rem 1.5rem;
        font-size: 0.8125rem;
        color: #888;
    }
`;

// Sidebar Menu Item Component
const SidebarMenuItem = ({
    item,
    currentPath,
    openMenus,
    toggleMenu
}: {
    item: MenuItem;
    currentPath: string;
    openMenus: Set<string>;
    toggleMenu: (label: string) => void;
}) => {
    const hasChildren = item.children && item.children.length > 0;
    const isOpen = openMenus.has(item.label);

    const isActive = item.href
        ? currentPath === item.href || currentPath.startsWith(item.href + '/')
        : item.children?.some(child =>
            currentPath === child.href ||
            currentPath.startsWith(child.href + '/') ||
            child.children?.some(subChild => currentPath === subChild.href || currentPath.startsWith(subChild.href + '/'))
        );

    if (!hasChildren && item.href) {
        return (
            <li className={`sidebar-menu-item ${isActive ? 'active' : ''}`}>
                <a href={item.href} className="sidebar-menu-link">
                    <span className="sidebar-menu-icon">
                        <i className={item.icon}></i>
                    </span>
                    <span className="sidebar-menu-text">{item.label}</span>
                    {item.badge && (
                        <span
                            className="sidebar-menu-badge"
                            style={{ background: item.badgeColor || '#7367f0', color: '#fff' }}
                        >
                            {item.badge}
                        </span>
                    )}
                </a>
            </li>
        );
    }

    return (
        <li className={`sidebar-menu-item ${isActive ? 'active' : ''} ${isOpen ? 'open' : ''}`}>
            <a
                href="javascript:void(0);"
                className="sidebar-menu-link"
                onClick={() => toggleMenu(item.label)}
            >
                <span className="sidebar-menu-icon">
                    <i className={item.icon}></i>
                </span>
                <span className="sidebar-menu-text">{item.label}</span>
                {item.badge && (
                    <span
                        className="sidebar-menu-badge"
                        style={{ background: item.badgeColor || '#7367f0', color: '#fff' }}
                    >
                        {item.badge}
                    </span>
                )}
                <i className="bx bx-chevron-right sidebar-menu-arrow"></i>
            </a>
            <ul className="sidebar-submenu">
                {item.children?.map((child, index) => (
                    <SidebarSubMenuItem
                        key={index}
                        item={child}
                        currentPath={currentPath}
                        openMenus={openMenus}
                        toggleMenu={toggleMenu}
                        parentLabel={item.label}
                    />
                ))}
            </ul>
        </li>
    );
};

// Sidebar Sub Menu Item Component
const SidebarSubMenuItem = ({
    item,
    currentPath,
    openMenus,
    toggleMenu,
    parentLabel
}: {
    item: SubMenuItem;
    currentPath: string;
    openMenus: Set<string>;
    toggleMenu: (label: string) => void;
    parentLabel: string;
}) => {
    const hasChildren = item.children && item.children.length > 0;
    const menuKey = `${parentLabel}-${item.label}`;
    const isOpen = openMenus.has(menuKey);
    const isActive = currentPath === item.href || currentPath.startsWith(item.href + '/');

    if (hasChildren) {
        const isChildActive = item.children?.some(child =>
            currentPath === child.href || currentPath.startsWith(child.href + '/')
        );

        return (
            <li className={`sidebar-submenu-item ${isChildActive ? 'active' : ''} ${isOpen ? 'open' : ''}`}>
                <a
                    href="javascript:void(0);"
                    className="sidebar-submenu-link"
                    onClick={() => toggleMenu(menuKey)}
                    style={{ paddingLeft: '2.5rem' }}
                >
                    <span style={{ flex: 1 }}>{item.label}</span>
                    <i className="bx bx-chevron-right sidebar-menu-arrow" style={{ marginLeft: '0.5rem' }}></i>
                </a>
                <ul className="sidebar-nested-submenu">
                    {item.children?.map((subChild, index) => (
                        <li
                            key={index}
                            className={`sidebar-submenu-item ${currentPath === subChild.href || currentPath.startsWith(subChild.href + '/') ? 'active' : ''}`}
                        >
                            <a href={subChild.href} className="sidebar-submenu-link">
                                {subChild.label}
                            </a>
                        </li>
                    ))}
                </ul>
            </li>
        );
    }

    return (
        <li className={`sidebar-submenu-item ${isActive ? 'active' : ''}`}>
            <a href={item.href} className="sidebar-submenu-link">
                {item.label}
                {item.badge && (
                    <span
                        className="sidebar-menu-badge"
                        style={{ background: '#28c76f', color: '#fff', marginLeft: 'auto', fontSize: '0.6rem' }}
                    >
                        {item.badge}
                    </span>
                )}
            </a>
        </li>
    );
};

export default function AdminLayout({ children, title, isPos = false }: PropsWithChildren<AdminLayoutProps>) {
    const { auth, setting } = usePage<PageProps>().props;
    const admin = auth?.admin;
    const currentPath = typeof window !== 'undefined' ? window.location.pathname : '';

    const [openMenus, setOpenMenus] = useState<Set<string>>(new Set());

    useEffect(() => {
        const newOpenMenus = new Set<string>();
        menuItems.forEach(item => {
            if (item.children) {
                const isChildActive = item.children.some(child =>
                    currentPath === child.href ||
                    currentPath.startsWith(child.href + '/') ||
                    child.children?.some(subChild =>
                        currentPath === subChild.href || currentPath.startsWith(subChild.href + '/')
                    )
                );
                if (isChildActive) {
                    newOpenMenus.add(item.label);
                    item.children.forEach(child => {
                        if (child.children?.some(subChild =>
                            currentPath === subChild.href || currentPath.startsWith(subChild.href + '/')
                        )) {
                            newOpenMenus.add(`${item.label}-${child.label}`);
                        }
                    });
                }
            }
        });
        setOpenMenus(newOpenMenus);
    }, [currentPath]);

    const toggleMenu = useCallback((label: string) => {
        setOpenMenus(prev => {
            const newSet = new Set(prev);
            if (newSet.has(label)) {
                newSet.delete(label);
            } else {
                newSet.add(label);
            }
            return newSet;
        });
    }, []);

    const layoutClasses = isPos
        ? 'light-style layout-menu-fixed layout-compact layout-navbar-fixed layout-menu-collapsed'
        : 'light-style layout-menu-fixed layout-compact layout-navbar-fixed';

    return (
        <>
            <style>{sidebarStyles}</style>
            <div className={layoutClasses}>
                <div className="layout-wrapper layout-content-navbar">
                    <div className="layout-container">
                        {/* Modern Sidebar */}
                        <aside id="layout-menu" className="layout-menu menu-vertical menu modern-sidebar">
                            <div className="sidebar-brand">
                                <a href="/admin/dashboard">
                                    <img src={setting?.logo ? `/${setting.logo}` : '/backend/images/logo.png'} alt="Logo" />
                                </a>
                                <button className="sidebar-toggle-btn layout-menu-toggle">
                                    <i className="bx bx-chevron-left"></i>
                                </button>
                            </div>

                            <ul className="sidebar-menu" style={{ overflowY: 'auto', maxHeight: 'calc(100vh - 80px)' }}>
                                {menuItems.map((item, index) => (
                                    <SidebarMenuItem
                                        key={index}
                                        item={item}
                                        currentPath={currentPath}
                                        openMenus={openMenus}
                                        toggleMenu={toggleMenu}
                                    />
                                ))}
                                <li style={{ height: '100px' }}></li>
                            </ul>
                        </aside>

                        {/* Layout container */}
                        <div className="layout-page">
                            {/* Modern Navbar */}
                            <nav className="layout-navbar container-fluid navbar navbar-expand-xl navbar-detached align-items-center modern-navbar" id="layout-navbar">
                                <div className="layout-menu-toggle navbar-nav align-items-xl-center me-3 me-xl-0">
                                    <a className="nav-link px-0" href="javascript:void(0)">
                                        <i className="bx bx-menu bx-md" style={{ color: '#5a5a5a' }}></i>
                                    </a>
                                </div>

                                <div className="navbar-nav-right d-flex flex-wrap align-items-center" id="navbar-collapse">
                                    {/* Search */}
                                    <div className="navbar-search-box">
                                        <i className="bx bx-search"></i>
                                        <input type="text" placeholder="Search..." />
                                    </div>

                                    <ul className="navbar-nav flex-wrap flex-row align-items-center ms-auto" style={{ gap: '0.25rem' }}>
                                        <li className="nav-item">
                                            <a href="/admin/report/details-sale" className="navbar-quick-link">
                                                <i className="bx bx-trending-up"></i>
                                                <span className="d-none d-lg-inline">Sales</span>
                                            </a>
                                        </li>

                                        <li className="nav-item">
                                            <a href="/admin/stock" className="navbar-quick-link">
                                                <i className="bx bx-package"></i>
                                                <span className="d-none d-lg-inline">Stock</span>
                                            </a>
                                        </li>

                                        <li className="nav-item">
                                            <a href="/admin/report/dts" className="navbar-quick-link">
                                                <i className="bx bx-bar-chart-alt-2"></i>
                                                <span className="d-none d-lg-inline">DTS</span>
                                            </a>
                                        </li>

                                        <li className="nav-item">
                                            <a href="/admin/pos" className="navbar-quick-link pos-link">
                                                <i className="bx bx-cart"></i>
                                                <span>POS</span>
                                            </a>
                                        </li>

                                        {/* User */}
                                        <li className="nav-item dropdown ms-2">
                                            <a className="nav-link dropdown-toggle hide-arrow p-0" href="javascript:void(0);" data-bs-toggle="dropdown">
                                                <div className="user-avatar-wrapper">
                                                    <img
                                                        src={admin?.image_url ? `/${admin.image_url}` : '/backend/images/default-avatar.png'}
                                                        alt=""
                                                        className="user-avatar"
                                                    />
                                                    <span className="user-status-dot"></span>
                                                </div>
                                            </a>
                                            <ul className="dropdown-menu dropdown-menu-end user-dropdown">
                                                <li>
                                                    <div className="user-dropdown-header">
                                                        <div className="d-flex align-items-center">
                                                            <img
                                                                src={admin?.image_url ? `/${admin.image_url}` : '/backend/images/default-avatar.png'}
                                                                alt=""
                                                                style={{ width: '45px', height: '45px', borderRadius: '10px', objectFit: 'cover' }}
                                                            />
                                                            <div className="ms-3">
                                                                <h6 className="mb-0" style={{ fontWeight: 600 }}>{admin?.name || 'Admin'}</h6>
                                                                <small style={{ color: '#7367f0' }}>{admin?.roles?.[0]?.name || 'Administrator'}</small>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </li>
                                                <li>
                                                    <a className="user-dropdown-item" href="/admin/edit-profile">
                                                        <i className="bx bx-user"></i>
                                                        <span>My Profile</span>
                                                    </a>
                                                </li>
                                                <li>
                                                    <a className="user-dropdown-item" href="/admin/settings">
                                                        <i className="bx bx-cog"></i>
                                                        <span>Settings</span>
                                                    </a>
                                                </li>
                                                <li><div className="user-dropdown-divider"></div></li>
                                                <li>
                                                    <form method="POST" action="/admin/logout">
                                                        <input type="hidden" name="_token" value={document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || ''} />
                                                        <button type="submit" className="user-dropdown-item" style={{ width: '100%', border: 'none', background: 'transparent', cursor: 'pointer', textAlign: 'left' }}>
                                                            <i className="bx bx-power-off" style={{ color: '#ea5455' }}></i>
                                                            <span style={{ color: '#ea5455' }}>Log Out</span>
                                                        </button>
                                                    </form>
                                                </li>
                                            </ul>
                                        </li>
                                    </ul>
                                </div>
                            </nav>

                            {/* Content wrapper */}
                            <div className="content-wrapper">
                                <div className="container-fluid flex-grow-1 container-p-y">
                                    {children}
                                </div>

                                {!isPos && (
                                    <footer className="content-footer footer modern-footer">
                                        <div className="container-fluid d-flex flex-wrap justify-content-between flex-md-row flex-column">
                                            <div>
                                                &copy; {new Date().getFullYear()} <span style={{ color: '#7367f0', fontWeight: 500 }}>Your Company</span>. All rights reserved.
                                            </div>
                                            <div>
                                                Made with <i className="bx bxs-heart" style={{ color: '#ea5455' }}></i> by Your Team
                                            </div>
                                        </div>
                                    </footer>
                                )}

                                <div className="content-backdrop fade"></div>
                            </div>
                        </div>
                    </div>

                    <div className="layout-overlay layout-menu-toggle"></div>
                </div>
            </div>
        </>
    );
}
