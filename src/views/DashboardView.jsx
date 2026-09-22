import React from 'react';
import { MetricCards } from '../components/MetricCards';
import { SalesPerformanceChart } from '../components/SalesPerformanceChart';
import { TopPerformingProducts } from '../components/TopPerformingProducts';
import { MarketHighlights } from '../components/MarketHighlights';
import { QuickActions } from '../components/QuickActions';
import { CategoryPerformanceDonut } from '../components/CategoryPerformanceDonut';
import { NewlyListedProducts } from '../components/NewlyListedProducts';
import { RecentProductsTable } from '../components/RecentProductsTable';
import { ProductMarketMovement } from '../components/ProductMarketMovement';
import { LowStockAlert } from '../components/LowStockAlert';

export const DashboardView = () => {
  return (
    <div className="space-y-6">
      {/* Row 1: KPI Metric Cards with Greeting */}
      <MetricCards />

      {/* Row 2: Sales Performance (Left) + Top Performing Products (Center) + Highlights & Actions (Right) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        <div className="xl:col-span-5 flex flex-col">
          <SalesPerformanceChart />
        </div>

        <div className="xl:col-span-4 flex flex-col">
          <TopPerformingProducts />
        </div>

        <div className="xl:col-span-3 flex flex-col gap-5">
          <MarketHighlights />
          <QuickActions />
        </div>
      </div>

      {/* Row 3: Category Performance Donut + Newly Listed Products */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        <div className="xl:col-span-5 flex flex-col">
          <CategoryPerformanceDonut />
        </div>

        <div className="xl:col-span-7 flex flex-col">
          <NewlyListedProducts />
        </div>
      </div>

      {/* Row 4: Recent Products Table + Product Market Movement + Low Stock Alert */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        <div className="xl:col-span-5 flex flex-col">
          <RecentProductsTable />
        </div>

        <div className="xl:col-span-4 flex flex-col">
          <ProductMarketMovement />
        </div>

        <div className="xl:col-span-3 flex flex-col">
          <LowStockAlert />
        </div>
      </div>
    </div>
  );
};
