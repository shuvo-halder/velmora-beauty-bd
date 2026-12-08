'use client';
import React from 'react';
import { useStorefront } from '../../context/StorefrontContext';
import { formatPrice } from '../../utils/formatters';
import { X, RotateCcw, Filter, Check, Star, Search } from 'lucide-react';

interface FilterSidebarProps {
  onCloseMobile?: () => void;
}

export const ProductFilterSidebar: React.FC<FilterSidebarProps> = ({ onCloseMobile }) => {
  const { categories, brands, filters, setFilters, resetFilters } = useStorefront();

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilters(prev => ({ ...prev, searchQuery: e.target.value, page: 1 }));
  };

  const handleCategorySelect = (slug: string | null) => {
    setFilters(prev => ({ 
      ...prev, 
      categorySlug: prev.categorySlug === slug ? null : slug,
      page: 1 
    }));
  };

  const handleBrandToggle = (brandSlug: string) => {
    setFilters(prev => {
      const exists = prev.brandSlugs.includes(brandSlug);
      const updated = exists 
        ? prev.brandSlugs.filter(s => s !== brandSlug)
        : [...prev.brandSlugs, brandSlug];
      return { ...prev, brandSlugs: updated, page: 1 };
    });
  };

  const handleMinPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    setFilters(prev => ({ ...prev, minPrice: val, page: 1 }));
  };

  const handleMaxPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value === '' ? 100000 : Number(e.target.value);
    setFilters(prev => ({ ...prev, maxPrice: val, page: 1 }));
  };

  return (
    <aside className="w-full space-y-6 text-ink">
      
      {/* Title & Reset Button */}
      <div className="flex items-center justify-between pb-3 border-b border-champagne/50">
        <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-wider text-ink">
          <Filter size={15} className="text-primary" />
          <span>Filter Catalog</span>
        </div>
        <button
          onClick={resetFilters}
          className="text-xs font-semibold text-primary hover:text-primary-hover flex items-center gap-1 transition-colors cursor-pointer"
        >
          <RotateCcw size={12} />
          <span>Reset All</span>
        </button>
      </div>

      {/* Quick Search inside Sidebar */}
      <div className="space-y-1.5">
        <h4 className="text-[11px] font-bold uppercase tracking-wider text-muted">
          Quick Search
        </h4>
        <div className="relative">
          <input
            type="text"
            value={filters.searchQuery}
            onChange={handleSearchChange}
            placeholder="Search products..."
            className="w-full py-2 pl-8 pr-3 bg-white border border-champagne/50 rounded-lg text-xs font-medium text-ink focus:outline-none focus:border-primary transition-colors"
          />
          <Search size={14} className="text-taupe absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>

      {/* Category Filter */}
      <div className="space-y-2 pt-3 border-t border-champagne/50">
        <h4 className="text-[11px] font-bold uppercase tracking-wider text-muted">
          Category / Department
        </h4>
        <div className="space-y-1">
          <button
            onClick={() => handleCategorySelect(null)}
            className={`w-full text-left py-1.5 px-2.5 rounded-lg text-xs font-medium transition-colors flex items-center justify-between cursor-pointer ${
              filters.categorySlug === null ? 'bg-sage/30 text-primary font-semibold' : 'hover:bg-bg-alt/50 text-ink'
            }`}
          >
            <span>All Departments</span>
            {filters.categorySlug === null && <Check size={14} />}
          </button>

          {categories.map((cat) => {
            const isSelected = filters.categorySlug === cat.slug;
            const subs = cat.subcategories || cat.children || [];

            return (
              <div key={cat.id} className="space-y-0.5">
                <button
                  onClick={() => handleCategorySelect(cat.slug)}
                  className={`w-full text-left py-1.5 px-2.5 rounded-lg text-xs font-medium transition-colors flex items-center justify-between cursor-pointer ${
                    isSelected ? 'bg-sage/30 text-primary font-semibold' : 'hover:bg-bg-alt/50 text-ink'
                  }`}
                >
                  <span>{cat.name}</span>
                  <span className="text-[10px] bg-sage/20 border border-champagne/40 text-muted px-2 py-0.5 rounded-full font-medium">
                    {cat.itemCount}
                  </span>
                </button>

                {/* Nested Subcategories in Sidebar */}
                {subs.length > 0 && (
                  <div className="pl-3.5 border-l border-slate-100 my-0.5 space-y-0.5">
                    {subs.map((sub: any) => {
                      const isSubSelected = filters.categorySlug === sub.slug;
                      return (
                        <button
                          key={sub.id}
                          onClick={() => handleCategorySelect(sub.slug)}
                          className={`w-full text-left py-1 px-2 rounded-md text-[11px] font-medium transition-colors flex items-center justify-between cursor-pointer ${
                            isSubSelected ? 'bg-sage/30 text-primary font-bold' : 'hover:bg-bg-alt/50 text-[#4B5563] hover:text-primary'
                          }`}
                        >
                          <span className="truncate">└ {sub.name}</span>
                          {isSubSelected && <Check size={12} />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Brand Filter Checkboxes */}
      <div className="space-y-2 pt-3 border-t border-champagne/50">
        <h4 className="text-[11px] font-bold uppercase tracking-wider text-muted">
          Brand
        </h4>
        <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
          {brands.map((b) => {
            const isChecked = filters.brandSlugs.includes(b.slug);
            return (
              <label 
                key={b.id} 
                className="flex items-center gap-2.5 text-xs text-ink hover:text-primary cursor-pointer py-1"
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => handleBrandToggle(b.slug)}
                  className="w-4 h-4 rounded text-primary focus:ring-primary border-champagne/50 accent-primary"
                />
                <span className={isChecked ? 'font-bold text-primary' : 'font-medium'}>
                  {b.name}
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Price Range Controls */}
      <div className="space-y-3 pt-3 border-t border-champagne/50">
        <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-muted">
          <span>Price Range</span>
          <span className="text-primary font-mono font-bold text-xs">
            {formatPrice(filters.minPrice)} - {filters.maxPrice >= 100000 ? 'Any' : formatPrice(filters.maxPrice)}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-[10px] font-medium text-muted block mb-1">Min (৳)</label>
            <input
              type="number"
              min={0}
              max={filters.maxPrice}
              value={filters.minPrice}
              onChange={handleMinPriceChange}
              className="w-full py-1.5 px-2 bg-white border border-champagne/50 rounded-lg text-xs font-mono font-semibold text-ink focus:outline-none focus:border-primary"
            />
          </div>
          <div>
            <label className="text-[10px] font-medium text-muted block mb-1">Max (৳)</label>
            <input
              type="number"
              min={filters.minPrice}
              max={100000}
              value={filters.maxPrice >= 100000 ? '' : filters.maxPrice}
              placeholder="Any"
              onChange={handleMaxPriceChange}
              className="w-full py-1.5 px-2 bg-white border border-champagne/50 rounded-lg text-xs font-mono font-semibold text-ink focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        <input
          type="range"
          min={0}
          max={100000}
          step={1000}
          value={filters.maxPrice}
          onChange={handleMaxPriceChange}
          className="w-full accent-primary cursor-pointer"
        />
      </div>

      {/* Minimum Rating Filter */}
      <div className="space-y-2 pt-3 border-t border-champagne/50">
        <h4 className="text-[11px] font-bold uppercase tracking-wider text-muted">
          Minimum Rating
        </h4>
        <div className="space-y-1">
          {[4.5, 4.0, 3.5].map((rate) => {
            const isSelected = filters.ratingMin === rate;
            return (
              <button
                key={rate}
                onClick={() => setFilters(prev => ({ ...prev, ratingMin: prev.ratingMin === rate ? 0 : rate, page: 1 }))}
                className={`w-full text-left py-1.5 px-2.5 rounded-lg text-xs font-medium transition-colors flex items-center justify-between cursor-pointer ${
                  isSelected ? 'bg-sage/30 text-primary font-semibold' : 'hover:bg-bg-alt/50 text-ink'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <Star size={14} className="fill-amber-400 text-amber-400" />
                  <span>{rate} Stars & Above</span>
                </div>
                {isSelected && <Check size={14} />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Availability / In Stock Toggle */}
      <div className="pt-3 border-t border-champagne/50">
        <label className="flex items-center justify-between text-xs font-semibold text-ink cursor-pointer">
          <span>In Stock Only</span>
          <input
            type="checkbox"
            checked={filters.inStockOnly}
            onChange={(e) => setFilters(prev => ({ ...prev, inStockOnly: e.target.checked, page: 1 }))}
            className="w-4 h-4 rounded text-primary focus:ring-primary border-champagne/50 accent-primary cursor-pointer"
          />
        </label>
      </div>

    </aside>
  );
};
