import { PageProps as InertiaPageProps } from '@inertiajs/core';
import { Admin } from './index';

declare module '@inertiajs/core' {
    interface PageProps extends InertiaPageProps {
        auth: {
            admin: Admin;
        };
        csrf_token: string;
    }
}

declare global {
    function route(name: string, params?: Record<string, unknown>): string;
}
