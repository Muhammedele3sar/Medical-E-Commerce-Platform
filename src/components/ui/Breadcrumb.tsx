import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, Home } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface BreadcrumbProps {
  items: BreadcrumbItem[];
}

export const Breadcrumb: React.FC<BreadcrumbProps> = ({ items }) => {
  return (
    <nav className="flex items-center gap-2 text-xs font-semibold text-slate-500 my-4 dir-rtl overflow-x-auto">
      <Link to="/" className="hover:text-brand-600 flex items-center gap-1 shrink-0">
        <Home className="w-3.5 h-3.5" />
        <span>الرئيسية</span>
      </Link>
      {items.map((item, index) => (
        <React.Fragment key={index}>
          <ChevronLeft className="w-3.5 h-3.5 text-slate-300 shrink-0" />
          {item.href ? (
            <Link to={item.href} className="hover:text-brand-600 shrink-0 whitespace-nowrap">
              {item.label}
            </Link>
          ) : (
            <span className="text-slate-800 font-bold shrink-0 whitespace-nowrap">{item.label}</span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
};
