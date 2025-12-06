import React, { PropsWithChildren } from 'react';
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

export default function AdminLayout({ children, title, isPos = false }: PropsWithChildren<AdminLayoutProps>) {
    const { auth, setting } = usePage<PageProps>().props;
    const admin = auth?.admin;

    const layoutClasses = isPos
        ? 'light-style layout-menu-fixed layout-compact layout-navbar-fixed layout-menu-collapsed'
        : 'light-style layout-menu-fixed layout-compact layout-navbar-fixed';

    return (
        <div className={layoutClasses}>
            <div className="layout-wrapper layout-content-navbar">
                <div className="layout-container">
                    {/* Sidebar */}
                    <aside id="layout-menu" className="layout-menu menu-vertical menu bg-menu-theme">
                        <div className="app-brand demo">
                            <a href="/admin/dashboard" className="app-brand-link">
                                <span className="app-brand-logo demo">
                                    <img src={setting?.logo ? `/${setting.logo}` : '/backend/images/logo.png'} alt="Logo" />
                                </span>
                            </a>
                            <a href="javascript:void(0);" className="layout-menu-toggle menu-link text-large ms-auto d-block">
                                <i className="bx bx-chevron-left bx-sm d-flex align-items-center justify-content-center"></i>
                            </a>
                        </div>

                        <div className="menu-inner-shadow"></div>

                        <ul className="menu-inner py-1">
                            <li className="menu-item">
                                <a href="/admin/dashboard" className="menu-link">
                                    <i className="menu-icon tf-icons bx bx-home-smile"></i>
                                    <div className="text-truncate">Dashboard</div>
                                </a>
                            </li>

                            <li className="menu-item">
                                <a href="javascript:void(0);" className="menu-link menu-toggle">
                                    <i className="menu-icon tf-icons bx bx-user"></i>
                                    <div className="text-truncate">Suppliers</div>
                                </a>
                                <ul className="menu-sub">
                                    <li className="menu-item">
                                        <a className="menu-link" href="/admin/suppliers">Supplier List</a>
                                    </li>
                                </ul>
                            </li>

                            <li className="menu-item">
                                <a href="javascript:void(0);" className="menu-link menu-toggle">
                                    <i className="menu-icon tf-icons bx bx-group"></i>
                                    <div className="text-truncate">Customers</div>
                                </a>
                                <ul className="menu-sub">
                                    <li className="menu-item">
                                        <a className="menu-link" href="/admin/customers">Customer List</a>
                                    </li>
                                </ul>
                            </li>

                            <li className="menu-item">
                                <a href="javascript:void(0);" className="menu-link menu-toggle">
                                    <i className="menu-icon tf-icons bx bx-package"></i>
                                    <div className="text-truncate">Products</div>
                                </a>
                                <ul className="menu-sub">
                                    <li className="menu-item">
                                        <a className="menu-link" href="/admin/products">Product List</a>
                                    </li>
                                    <li className="menu-item">
                                        <a className="menu-link" href="/admin/categories">Categories</a>
                                    </li>
                                    <li className="menu-item">
                                        <a className="menu-link" href="/admin/brands">Brands</a>
                                    </li>
                                </ul>
                            </li>

                            <li className="menu-item">
                                <a href="javascript:void(0);" className="menu-link menu-toggle">
                                    <i className="menu-icon tf-icons bx bx-cart"></i>
                                    <div className="text-truncate">Purchase</div>
                                </a>
                                <ul className="menu-sub">
                                    <li className="menu-item">
                                        <a className="menu-link" href="/admin/purchases">Purchase List</a>
                                    </li>
                                </ul>
                            </li>

                            <li className="menu-item">
                                <a href="javascript:void(0);" className="menu-link menu-toggle">
                                    <i className="menu-icon tf-icons bx bx-detail"></i>
                                    <div className="text-truncate">Inventory</div>
                                </a>
                                <ul className="menu-sub">
                                    <li className="menu-item">
                                        <a className="menu-link" href="/admin/stock">Stock</a>
                                    </li>
                                </ul>
                            </li>

                            <li className="menu-item">
                                <a href="javascript:void(0);" className="menu-link menu-toggle">
                                    <i className="menu-icon tf-icons bx bx-wrench"></i>
                                    <div className="text-truncate">Services</div>
                                </a>
                                <ul className="menu-sub">
                                    <li className="menu-item">
                                        <a className="menu-link" href="/admin/services">Service List</a>
                                    </li>
                                </ul>
                            </li>

                            <li className="menu-item">
                                <a href="javascript:void(0);" className="menu-link menu-toggle">
                                    <i className="menu-icon tf-icons bx bx-shopping-bag"></i>
                                    <div className="text-truncate">Sales</div>
                                </a>
                                <ul className="menu-sub">
                                    <li className="menu-item">
                                        <a className="menu-link" href="/admin/sales">Sales List</a>
                                    </li>
                                </ul>
                            </li>

                            <li className="menu-item">
                                <a href="javascript:void(0);" className="menu-link menu-toggle">
                                    <i className="menu-icon tf-icons bx bx-wallet"></i>
                                    <div className="text-truncate">Accounts</div>
                                </a>
                                <ul className="menu-sub">
                                    <li className="menu-item">
                                        <a className="menu-link" href="/admin/accounts">Account List</a>
                                    </li>
                                </ul>
                            </li>

                            <li className="menu-item">
                                <a href="javascript:void(0);" className="menu-link menu-toggle">
                                    <i className="menu-icon tf-icons bx bx-line-chart"></i>
                                    <div className="text-truncate">Reports</div>
                                </a>
                                <ul className="menu-sub">
                                    <li className="menu-item">
                                        <a className="menu-link" href="/admin/report/details-sale">Sale Report</a>
                                    </li>
                                </ul>
                            </li>

                            <li className="menu-item">
                                <a href="javascript:void(0);" className="menu-link menu-toggle">
                                    <i className="menu-icon tf-icons bx bx-cog"></i>
                                    <div className="text-truncate">Settings</div>
                                </a>
                                <ul className="menu-sub">
                                    <li className="menu-item">
                                        <a className="menu-link" href="/admin/settings">Business Settings</a>
                                    </li>
                                    <li className="menu-item">
                                        <a className="menu-link" href="/admin/admins">Admins</a>
                                    </li>
                                    <li className="menu-item">
                                        <a className="menu-link" href="/admin/roles">Roles & Permissions</a>
                                    </li>
                                </ul>
                            </li>

                            <li className="mb-5"></li>
                        </ul>
                    </aside>
                    {/* /Sidebar */}

                    {/* Layout container */}
                    <div className="layout-page">
                        {/* Navbar */}
                        <nav className="layout-navbar container-fluid navbar navbar-expand-xl navbar-detached align-items-center bg-navbar-theme" id="layout-navbar">
                            <div className="layout-menu-toggle navbar-nav align-items-xl-center me-4 me-xl-0">
                                <a className="nav_toggler_btn nav-link px-0 me-xl-6" href="javascript:void(0)">
                                    <i className="bx bx-menu bx-md"></i>
                                </a>
                            </div>

                            <div className="navbar-nav-right d-flex flex-wrap align-items-center" id="navbar-collapse">
                                {/* Search */}
                                <div className="navbar-nav align-items-center">
                                    <div className="nav-item d-flex align-items-center navbar_search position-relative">
                                        <i className="bx bx-search bx-md"></i>
                                        <input type="text" className="form-control border-0 shadow-none ps-1 ps-sm-2" placeholder="Search..." aria-label="Search..." />
                                    </div>
                                </div>

                                <ul className="navbar-nav flex-wrap flex-row align-items-center ms-auto">
                                    <li className="nav-item">
                                        <a href="/admin/report/details-sale" className="nav-link nav-link-lg">
                                            <i className="bx bx-dollar-circle"></i> Sale Report
                                        </a>
                                    </li>

                                    <li className="nav-item">
                                        <a href="/admin/stock" className="nav-link nav-link-lg">
                                            <i className="bx bx-package"></i> Stock
                                        </a>
                                    </li>

                                    <li className="nav-item">
                                        <a href="/admin/report/dts" className="nav-link nav-link-lg">
                                            <i className="bx bx-line-chart"></i> Today's Summary
                                        </a>
                                    </li>

                                    <li className="nav-item">
                                        <a href="/admin/pos" className="nav-link nav-link-lg">
                                            <i className="bx bx-basket"></i> POS
                                        </a>
                                    </li>

                                    {/* User */}
                                    <li className="navbar-dropdown dropdown-user dropdown ms-3">
                                        <a className="nav-link dropdown-toggle hide-arrow p-0" href="javascript:void(0);" data-bs-toggle="dropdown">
                                            <div className="avatar avatar-online">
                                                <img src={admin?.image_url ? `/${admin.image_url}` : '/backend/images/default-avatar.png'} alt="" className="w-px-40 h-auto rounded-circle" />
                                            </div>
                                        </a>
                                        <ul className="dropdown-menu dropdown-menu-end">
                                            <li>
                                                <a className="dropdown-item" href="#">
                                                    <div className="d-flex">
                                                        <div className="flex-shrink-0 me-3">
                                                            <div className="avatar avatar-online">
                                                                <img src={admin?.image_url ? `/${admin.image_url}` : '/backend/images/default-avatar.png'} alt="" className="w-px-40 h-auto rounded-circle" />
                                                            </div>
                                                        </div>
                                                        <div className="flex-grow-1">
                                                            <h6 className="mb-0">{admin?.name || 'Admin'}</h6>
                                                            <small className="text-muted">{admin?.roles?.[0]?.name || 'Administrator'}</small>
                                                        </div>
                                                    </div>
                                                </a>
                                            </li>
                                            <li>
                                                <div className="dropdown-divider my-1"></div>
                                            </li>
                                            <li>
                                                <a className="dropdown-item" href="/admin/edit-profile">
                                                    <i className="bx bx-user bx-md me-3"></i><span>My Profile</span>
                                                </a>
                                            </li>
                                            <li>
                                                <div className="dropdown-divider my-1"></div>
                                            </li>
                                            <li>
                                                <form method="POST" action="/admin/logout" id="admin-logout-form">
                                                    <input type="hidden" name="_token" value={document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || ''} />
                                                    <button type="submit" className="dropdown-item">
                                                        <i className="bx bx-power-off bx-md me-3"></i><span>Log Out</span>
                                                    </button>
                                                </form>
                                            </li>
                                        </ul>
                                    </li>
                                </ul>
                            </div>
                        </nav>
                        {/* /Navbar */}

                        {/* Content wrapper */}
                        <div className="content-wrapper">
                            {/* Content */}
                            <div className="container-fluid flex-grow-1 container-p-y">
                                {children}
                            </div>

                            {!isPos && (
                                <footer className="content-footer footer bg-footer-theme">
                                    <div className="container-fluid d-flex flex-wrap justify-content-between py-2 flex-md-row flex-column">
                                        <div className="mb-2 mb-md-0">
                                            &copy; {new Date().getFullYear()} - All rights reserved.
                                        </div>
                                    </div>
                                </footer>
                            )}

                            <div className="content-backdrop fade"></div>
                        </div>
                        {/* /Content wrapper */}
                    </div>
                    {/* /Layout container */}
                </div>

                {/* Overlay */}
                <div className="layout-overlay layout-menu-toggle"></div>
            </div>
        </div>
    );
}
