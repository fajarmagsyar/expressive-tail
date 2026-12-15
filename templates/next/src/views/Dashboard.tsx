'use client';

import { kpis } from '../data/dashboard';
import { useShell } from '../components/layout/ShellContext';
import {
  ActivityFeed, GoalCard, Hero, KpiCard, OrdersTable, RevenueChart, SystemHealth, Tasks, TeamCard, TopProducts, TrafficDonut,
} from '../components/dashboard';

export default function Dashboard() {
  const { openReport, query } = useShell();
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4">
      <Hero onNewReport={openReport} />
      <GoalCard />
      {kpis.map((k, i) => <KpiCard key={k.id} kpi={k} index={i} />)}
      <RevenueChart />
      <TrafficDonut />
      <OrdersTable query={query} />
      <TeamCard />
      <SystemHealth />
      <Tasks />
      <ActivityFeed />
      <TopProducts />
    </div>
  );
}
