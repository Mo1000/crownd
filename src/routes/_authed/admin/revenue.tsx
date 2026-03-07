import { createFileRoute } from "@tanstack/react-router";
import {
  DollarSign,
  CreditCard,
  Percent,
  TrendingUp,
  Wallet,
  Calendar,
} from "lucide-react";
import { useMemo } from "react";
import ReactECharts from "echarts-for-react";
import type { EChartsOption } from "echarts";
import { useAdminRevenue } from "#/services/hook/queries/admin.service";
import { ErrorState, LoadingState } from "#/components/states";

export const Route = createFileRoute("/_authed/admin/revenue")({
  component: RevenuePage,
});

function RevenuePage() {
  const { data, isLoading, error } = useAdminRevenue();

  // Default stats for when data is not yet loaded
  const stats = data || {
    total: 0,
    creditsSales: 0,
    commissions: 0,
    commissionRate: "0%",
    paidVotes: 0,
  };

  // Chart configurations - must be called before any early returns
  const revenuePieChart: EChartsOption = useMemo(
    () => ({
      tooltip: {
        trigger: "item",
        formatter: "{b}: {c} FCFA ({d}%)",
      },
      legend: {
        bottom: "0%",
        left: "center",
      },
      series: [
        {
          name: "Revenus",
          type: "pie",
          radius: ["40%", "70%"],
          center: ["50%", "45%"],
          avoidLabelOverlap: false,
          itemStyle: {
            borderRadius: 10,
            borderColor: "#fff",
            borderWidth: 2,
          },
          label: {
            show: false,
            position: "center",
          },
          emphasis: {
            label: {
              show: true,
              fontSize: 16,
              fontWeight: "bold",
            },
          },
          labelLine: {
            show: false,
          },
          data: [
            {
              value: stats.total - stats.creditsSales,
              name: "Votes payants",
              itemStyle: { color: "#22c55e" },
            },
            {
              value: stats.creditsSales,
              name: "Ventes crédits",
              itemStyle: { color: "#3b82f6" },
            },
          ],
        },
      ],
    }),
    [stats]
  );

  const commissionsBarChart: EChartsOption = useMemo(
    () => ({
      tooltip: {
        trigger: "axis",
        axisPointer: {
          type: "shadow",
        },
        formatter: "{b}: {c} FCFA",
      },
      grid: {
        left: "3%",
        right: "4%",
        bottom: "3%",
        containLabel: true,
      },
      xAxis: {
        type: "category",
        data: ["Revenus bruts", "Commissions", "Revenus nets"],
        axisTick: {
          alignWithLabel: true,
        },
      },
      yAxis: {
        type: "value",
      },
      series: [
        {
          name: "Montant",
          type: "bar",
          barWidth: "60%",
          data: [
            {
              value: stats.total,
              itemStyle: { color: "#8b5cf6" },
            },
            {
              value: stats.commissions,
              itemStyle: { color: "#f59e0b" },
            },
            {
              value: stats.total - stats.commissions,
              itemStyle: { color: "#22c55e" },
            },
          ],
        },
      ],
    }),
    [stats]
  );

  // Early returns after all hooks are called
  if (isLoading) {
    return <LoadingState />;
  }

  if (error) {
    return <ErrorState />;
  }

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat("fr-FR").format(num);
  };

  const formatCurrency = (num: number) => {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "XOF",
      minimumFractionDigits: 0,
    }).format(num);
  };

  return (
    <div className='flex flex-col h-full'>
      {/* Topbar */}
      <div className='shrink-0 flex items-center justify-between px-4 md:px-7 py-4 border-b border-divider bg-surface'>
        <div className='flex flex-col gap-0.5'>
          <h1 className='text-sm md:text-base font-bold text-content'>
            Revenus
          </h1>
          <p className='text-[10px] md:text-[11px] text-content-subtle hidden sm:block'>
            Suivi des revenus et commissions de la plateforme
          </p>
        </div>
        <div className='flex items-center gap-2'>
          <button
            type='button'
            className='px-3 md:px-4 py-2 rounded-lg bg-crownd-blue hover:bg-crownd-blue-light text-white text-[10px] md:text-xs font-bold transition-colors'
          >
            Exporter
          </button>
        </div>
      </div>

      {/* Content */}
      <div className='flex-1 overflow-y-auto p-4 md:p-7 bg-app pb-20 md:pb-7'>
        {/* Stats Cards */}
        <div className='grid grid-cols-2 md:grid-cols-4 gap-3 mb-6'>
          {/* Total Revenue */}
          <div className='rounded-[10px] border border-divider bg-surface p-4 shadow-sm'>
            <div className='flex items-start justify-between mb-2'>
              <span className='text-[11px] font-medium text-content-secondary'>
                Revenus Totaux
              </span>
              <DollarSign className='w-4 h-4 text-crownd-purple' />
            </div>
            <div className='text-xl md:text-2xl font-extrabold text-crownd-purple'>
              {formatCurrency(stats.total)}
            </div>
            <div className='text-[10px] text-content-subtle mt-1'>
              Toutes sources confondues
            </div>
          </div>

          {/* Vote Revenue */}
          <div className='rounded-[10px] border border-divider bg-surface p-4 shadow-sm'>
            <div className='flex items-start justify-between mb-2'>
              <span className='text-[11px] font-medium text-content-secondary'>
                Votes Payants
              </span>
              <CreditCard className='w-4 h-4 text-crownd-green' />
            </div>
            <div className='text-xl md:text-2xl font-extrabold text-crownd-green'>
              {formatNumber(stats.paidVotes)}
            </div>
            <div className='text-[10px] text-content-subtle mt-1'>
              Votes générant des revenus
            </div>
          </div>

          {/* Credits Sales */}
          <div className='rounded-[10px] border border-divider bg-surface p-4 shadow-sm'>
            <div className='flex items-start justify-between mb-2'>
              <span className='text-[11px] font-medium text-content-secondary'>
                Ventes Crédits
              </span>
              <Wallet className='w-4 h-4 text-crownd-blue' />
            </div>
            <div className='text-xl md:text-2xl font-extrabold text-crownd-blue'>
              {formatCurrency(stats.creditsSales)}
            </div>
            <div className='text-[10px] text-content-subtle mt-1'>
              Crédits achetés par les organisateurs
            </div>
          </div>

          {/* Commissions */}
          <div className='rounded-[10px] border border-divider bg-surface p-4 shadow-sm'>
            <div className='flex items-start justify-between mb-2'>
              <span className='text-[11px] font-medium text-content-secondary'>
                Commissions
              </span>
              <Percent className='w-4 h-4 text-crownd-amber' />
            </div>
            <div className='text-xl md:text-2xl font-extrabold text-crownd-amber'>
              {formatCurrency(stats.commissions)}
            </div>
            <div className='text-[10px] text-content-subtle mt-1'>
              Taux: {stats.commissionRate}
            </div>
          </div>
        </div>

        {/* Revenue Charts Section */}
        <div className='grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6'>
          {/* Revenue Pie Chart */}
          <div className='rounded-[10px] border border-divider bg-surface p-5 shadow-sm'>
            <div className='flex items-center gap-2 mb-4'>
              <TrendingUp className='w-4 h-4 text-crownd-purple' />
              <h2 className='text-sm font-bold text-content'>
                Répartition des Revenus
              </h2>
            </div>
            <ReactECharts
              option={revenuePieChart}
              style={{ height: "300px", width: "100%" }}
              opts={{ renderer: "svg" }}
            />
          </div>

          {/* Commissions Bar Chart */}
          <div className='rounded-[10px] border border-divider bg-surface p-5 shadow-sm'>
            <div className='flex items-center gap-2 mb-4'>
              <Percent className='w-4 h-4 text-crownd-amber' />
              <h2 className='text-sm font-bold text-content'>
                Analyse des Commissions
              </h2>
            </div>
            <ReactECharts
              option={commissionsBarChart}
              style={{ height: "300px", width: "100%" }}
              opts={{ renderer: "svg" }}
            />
          </div>
        </div>

        {/* Revenue Breakdown Cards */}
        <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
          {/* Revenue by Source */}
          <div className='rounded-[10px] border border-divider bg-surface p-5 shadow-sm'>
            <div className='flex items-center gap-2 mb-4'>
              <TrendingUp className='w-4 h-4 text-crownd-purple' />
              <h2 className='text-sm font-bold text-content'>
                Répartition des Revenus
              </h2>
            </div>
            <div className='space-y-4'>
              <div className='flex items-center justify-between p-3 rounded-lg bg-surface-alt'>
                <div className='flex items-center gap-3'>
                  <div className='w-8 h-8 rounded-lg bg-crownd-green-dim flex items-center justify-center'>
                    <CreditCard className='w-4 h-4 text-crownd-green' />
                  </div>
                  <div>
                    <div className='text-sm font-medium text-content'>
                      Votes payants
                    </div>
                    <div className='text-[11px] text-content-secondary'>
                      Transactions de votes
                    </div>
                  </div>
                </div>
                <div className='text-right'>
                  <div className='text-sm font-bold text-crownd-green'>
                    {formatCurrency(stats.total - stats.creditsSales)}
                  </div>
                  <div className='text-[10px] text-content-subtle'>
                    {stats.total > 0
                      ? Math.round(
                          ((stats.total - stats.creditsSales) / stats.total) *
                            100
                        )
                      : 0}
                    %
                  </div>
                </div>
              </div>

              <div className='flex items-center justify-between p-3 rounded-lg bg-surface-alt'>
                <div className='flex items-center gap-3'>
                  <div className='w-8 h-8 rounded-lg bg-crownd-blue-dim flex items-center justify-center'>
                    <Wallet className='w-4 h-4 text-crownd-blue' />
                  </div>
                  <div>
                    <div className='text-sm font-medium text-content'>
                      Ventes de crédits
                    </div>
                    <div className='text-[11px] text-content-secondary'>
                      Crédits pour organisateurs
                    </div>
                  </div>
                </div>
                <div className='text-right'>
                  <div className='text-sm font-bold text-crownd-blue'>
                    {formatCurrency(stats.creditsSales)}
                  </div>
                  <div className='text-[10px] text-content-subtle'>
                    {stats.total > 0
                      ? Math.round((stats.creditsSales / stats.total) * 100)
                      : 0}
                    %
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className='rounded-[10px] border border-divider bg-surface p-5 shadow-sm'>
            <div className='flex items-center gap-2 mb-4'>
              <Calendar className='w-4 h-4 text-crownd-purple' />
              <h2 className='text-sm font-bold text-content'>
                Vue d&apos;ensemble
              </h2>
            </div>
            <div className='grid grid-cols-2 gap-4'>
              <div className='p-3 rounded-lg bg-surface-alt text-center'>
                <div className='text-2xl font-extrabold text-crownd-purple'>
                  {formatNumber(stats.paidVotes)}
                </div>
                <div className='text-[11px] text-content-secondary mt-1'>
                  Votes payants
                </div>
              </div>
              <div className='p-3 rounded-lg bg-surface-alt text-center'>
                <div className='text-2xl font-extrabold text-crownd-amber'>
                  {stats.commissionRate}
                </div>
                <div className='text-[11px] text-content-secondary mt-1'>
                  Commission moyenne
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
