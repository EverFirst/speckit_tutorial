import type { ReactNode } from 'react';
import Header, { BreadcrumbItem } from './Header';

interface PageLayoutProps {
  title: string;
  description?: string;
  breadcrumbs?: BreadcrumbItem[];
  actions?: ReactNode;
  children: ReactNode;
  /**
   * Optional max-width utility class for the content container.
   * Defaults to a comfortable reading width suitable for dashboard layouts.
   */
  maxWidthClass?: string;
}

export default function PageLayout({
  title,
  description,
  breadcrumbs,
  actions,
  children,
  maxWidthClass = 'max-w-7xl'
}: PageLayoutProps) {
  return (
    <div className={`${maxWidthClass} mx-auto w-full px-4 py-6 sm:px-6 lg:px-8`}>
      <Header
        title={title}
        description={description}
        breadcrumbs={breadcrumbs}
        actions={actions}
      />

      <div className="mt-6 space-y-6">
        {children}
      </div>
    </div>
  );
}
