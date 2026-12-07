import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  DollarSign,
  PieChart,
  BarChart3,
  Filter,
  Download,
  Calendar,
  Users,
  Target,
  Award,
  ArrowUpRight,
  ArrowDownRight,
  TrendingDown,
  Shield,
  Zap,
  Activity,
  FileText,
  ChevronDown,
  ExternalLink,
} from 'lucide-react';

// ─────────────────────────────────────────────
// DUMMY DATA
// ─────────────────────────────────────────────

const PORTFOLIO_VALUE_TIMELINE = [
  { month: 'Jun 24', value: 1.2 },
  { month: 'Jul 24', value: 1.35 },
  { month: 'Aug 24', value: 1.5 },
  { month: 'Sep 24', value: 1.55 },
  { month: 'Oct 24', value: 1.75 },
  { month: 'Nov 24', value: 1.9 },
  { month: 'Dec 24', value: 1.95 },
  { month: 'Jan 25', value: 2.1 },
  { month: 'Feb 25', value: 2.2 },
  { month: 'Mar 25', value: 2.25 },
  { month: 'Apr 25', value: 2.35 },
  { month: 'May 25', value: 2.45 },
];

const SECTOR_ALLOCATION = [
  { sector: 'AI / ML', amount: 850, percentage: 35, color: '#e87315', count: 3 },
  { sector: 'FinTech', amount: 612, percentage: 25, color: '#3b82f6', count: 2 },
  { sector: 'HealthTech', amount: 367, percentage: 15, color: '#10b981', count: 2 },
  { sector: 'DeepTech', amount: 367, percentage: 15, color: '#8b5cf6', count: 1 },
  { sector: 'EdTech', amount: 245, percentage: 10, color: '#f59e0b', count: 1 },
];

const STAGE_DISTRIBUTION = [
  { stage: 'Pre-Seed', count: 3, amount: 450, avgTicket: 150 },
  { stage: 'Seed', count: 4, amount: 1200, avgTicket: 300 },
  { stage: 'Series A', count: 2, amount: 1200, avgTicket: 600 },
];

const DEAL_FLOW_FUNNEL = [
  { stage: 'Discovered', count: 150, percentage: 100, color: 'bg-white/10' },
  { stage: 'Watchlisted', count: 25, percentage: 16.7, color: 'bg-blue-500/20' },
  { stage: 'Expressed Interest', count: 12, percentage: 8, color: 'bg-yellow-500/20' },
  { stage: 'Due Diligence', count: 6, percentage: 4, color: 'bg-orange-500/20' },
  { stage: 'Closed Deal', count: 3, percentage: 2, color: 'bg-emerald-500/20' },
];

const TOP_PERFORMERS = [
  {
    id: 1,
    name: 'FinFlow',
    metric: 'Revenue Growth',
    value: '+450%',
    detail: '$85k MRR',
    trend: 'up',
    category: 'FinTech',
  },
  {
    id: 2,
    name: 'NeuroSync',
    metric: 'User Growth',
    value: '+1,200',
    detail: '8.5k total users',
    trend: 'up',
    category: 'AI / ML',
  },
  {
    id: 3,
    name: 'EcoGrid',
    metric: 'Fundraising',
    value: 'Series A',
    detail: 'Closed in 8 months',
    trend: 'up',
    category: 'Cleantech',
  },
  {
    id: 4,
    name: 'LearnOS',
    metric: 'Customer Retention',
    value: '94%',
    detail: 'NPS Score: 72',
    trend: 'up',
    category: 'EdTech',
  },
];

const READINESS_TRENDS = [
  { month: 'Jun', avgScore: 82 },
  { month: 'Jul', avgScore: 83 },
  { month: 'Aug', avgScore: 84 },
  { month: 'Sep', avgScore: 85 },
  { month: 'Oct', avgScore: 87 },
  { month: 'Nov', avgScore: 88 },
  { month: 'Dec', avgScore: 89 },
  { month: 'Jan', avgScore: 89 },
  { month: 'Feb', avgScore: 90 },
  { month: 'Mar', avgScore: 91 },
  { month: 'Apr', avgScore: 91 },
  { month: 'May', avgScore: 92 },
];

const MENTOR_VALIDATION_IMPACT = {
  validated: {
    count: 6,
    successRate: 83,
    avgTimeToNextRound: 6,
    avgReadiness: 94,
  },
  nonValidated: {
    count: 3,
    successRate: 45,
    avgTimeToNextRound: 14,
    avgReadiness: 78,
  },
};

const GEOGRAPHIC_DISTRIBUTION = [
  { college: 'IIT Delhi', founders: 3, totalInvested: 750 },
  { college: 'BITS Pilani', founders: 2, totalInvested: 820 },
  { college: 'IISc Bangalore', founders: 1, totalInvested: 500 },
  { college: 'NIT Trichy', founders: 1, totalInvested: 300 },
  { college: 'VIT Vellore', founders: 1, totalInvested: 300 },
  { college: 'AIIMS Delhi', founders: 1, totalInvested: 400 },
];

const INVESTMENT_VELOCITY = [
  { quarter: 'Q2 2024', deals: 2 },
  { quarter: 'Q3 2024', deals: 3 },
  { quarter: 'Q4 2024', deals: 2 },
  { quarter: 'Q1 2025', deals: 2 },
];

// ─────────────────────────────────────────────
// COMPONENTS
// ─────────────────────────────────────────────

const StatCard = ({ icon: Icon, label, value, change, changeLabel, accent }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    className="bg-[#0c0c0c] border border-white/10 p-6 relative overflow-hidden group hover:border-[#e87315]/40 transition-all duration-300 shadow-lg"
  >
    <div className="absolute bottom-0 left-0 h-[2px] w-0 group-hover:w-full bg-[#e87315] transition-all duration-500" />
    
    <div className="flex items-start justify-between mb-4">
      <div className={`w-12 h-12 flex items-center justify-center border ${accent ? 'border-[#e87315]/30 bg-[#e87315]/10' : 'border-white/20 bg-white/5'}`}>
        <Icon size={20} className={accent ? 'text-[#e87315]' : 'text-white/60'} />
      </div>
      {change && (
        <div className={`flex items-center gap-1 px-2.5 py-1 border ${
          change > 0 
            ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400' 
            : 'border-red-500/30 bg-red-500/10 text-red-400'
        }`}>
          {change > 0 ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
          <span className="text-[10px] font-black">{Math.abs(change)}%</span>
        </div>
      )}
    </div>

    <p className="text-[10px] font-black text-white/50 uppercase tracking-[0.25em] mb-2">{label}</p>
    <p className={`text-3xl font-black tracking-tighter ${accent ? 'text-[#e87315]' : 'text-white/90'} mb-1`}>
      {value}
    </p>
    {changeLabel && (
      <p className="text-[10px] text-white/40 font-bold uppercase tracking-wider">{changeLabel}</p>
    )}
  </motion.div>
);

const SectionHeader = ({ icon: Icon, title, subtitle, action }) => (
  <div className="flex items-center justify-between mb-6">
    <div>
      <div className="flex items-center gap-3 mb-2">
        <Icon size={18} className="text-[#e87315]" />
        <h2 className="text-xl font-black text-white/90 tracking-tight uppercase">{title}</h2>
      </div>
      {subtitle && (
        <p className="text-[11px] text-white/50 font-medium tracking-wide">{subtitle}</p>
      )}
    </div>
    {action && action}
  </div>
);

const PortfolioChart = () => (
  <div className="bg-[#0c0c0c] border border-white/10 p-8 shadow-xl">
    <SectionHeader
      icon={TrendingUp}
      title="Portfolio Value"
      subtitle="Total value of active investments over the last 12 months"
      action={
        <button className="flex items-center gap-2 px-4 py-2 border border-white/20 text-[10px] font-black text-white/60 hover:text-white hover:border-white/40 uppercase tracking-widest transition-all">
          <Calendar size={12} />
          12 Months
          <ChevronDown size={12} />
        </button>
      }
    />

    <div className="relative h-80">
      {/* Y-axis labels */}
      <div className="absolute left-0 top-0 bottom-0 w-16 flex flex-col justify-between text-right pr-4">
        {[3.0, 2.5, 2.0, 1.5, 1.0, 0.5, 0].map(val => (
          <span key={val} className="text-[10px] font-bold text-white/40">${val.toFixed(1)}M</span>
        ))}
      </div>

      {/* Chart area */}
      <div className="absolute left-16 right-0 top-0 bottom-10 border-l border-b border-white/10">
        {/* Horizontal grid lines */}
        {[0, 1, 2, 3, 4, 5, 6].map(i => (
          <div
            key={i}
            className="absolute left-0 right-0 border-t border-white/5"
            style={{ top: `${(i / 6) * 100}%` }}
          />
        ))}

        {/* Line chart */}
        <svg className="absolute inset-0 w-full h-full" style={{ overflow: 'visible' }}>
          <defs>
            <linearGradient id="portfolioGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#e87315" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#e87315" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Area fill */}
          <path
            d={`
              M 0,${100 - (PORTFOLIO_VALUE_TIMELINE[0].value / 3) * 100}
              ${PORTFOLIO_VALUE_TIMELINE.map((d, i) => 
                `L ${(i / (PORTFOLIO_VALUE_TIMELINE.length - 1)) * 100},${100 - (d.value / 3) * 100}`
              ).join(' ')}
              L 100,100
              L 0,100
              Z
            `}
            fill="url(#portfolioGradient)"
            vectorEffect="non-scaling-stroke"
            className="transition-all duration-500"
          />

          {/* Line */}
          <path
            d={`
              M 0,${100 - (PORTFOLIO_VALUE_TIMELINE[0].value / 3) * 100}
              ${PORTFOLIO_VALUE_TIMELINE.map((d, i) => 
                `L ${(i / (PORTFOLIO_VALUE_TIMELINE.length - 1)) * 100},${100 - (d.value / 3) * 100}`
              ).join(' ')}
            `}
            fill="none"
            stroke="#e87315"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
            className="transition-all duration-500"
          />

          {/* Data points */}
          {PORTFOLIO_VALUE_TIMELINE.map((d, i) => (
            <g key={i}>
              <circle
                cx={`${(i / (PORTFOLIO_VALUE_TIMELINE.length - 1)) * 100}%`}
                cy={`${100 - (d.value / 3) * 100}%`}
                r="4"
                fill="#0c0c0c"
                stroke="#e87315"
                strokeWidth="2"
                className="transition-all duration-300 hover:r-6 cursor-pointer"
              />
            </g>
          ))}
        </svg>
      </div>

      {/* X-axis labels */}
      <div className="absolute left-16 right-0 bottom-0 flex justify-between">
        {PORTFOLIO_VALUE_TIMELINE.map((d, i) => (
          <span key={i} className="text-[9px] font-bold text-white/40 -rotate-45 origin-top-left">
            {d.month}
          </span>
        ))}
      </div>
    </div>

    {/* Key metrics */}
    <div className="grid grid-cols-4 gap-4 mt-8 pt-6 border-t border-white/10">
      <div>
        <p className="text-[9px] font-black text-white/50 uppercase tracking-wider mb-1">Current Value</p>
        <p className="text-2xl font-black text-[#e87315]">$2.45M</p>
      </div>
      <div>
        <p className="text-[9px] font-black text-white/50 uppercase tracking-wider mb-1">Total Invested</p>
        <p className="text-2xl font-black text-white/90">$2.00M</p>
      </div>
      <div>
        <p className="text-[9px] font-black text-white/50 uppercase tracking-wider mb-1">Unrealized Gain</p>
        <p className="text-2xl font-black text-emerald-400">+$450k</p>
      </div>
      <div>
        <p className="text-[9px] font-black text-white/50 uppercase tracking-wider mb-1">MOIC</p>
        <p className="text-2xl font-black text-white/90">1.23x</p>
      </div>
    </div>
  </div>
);

const SectorPieChart = () => {
  const total = SECTOR_ALLOCATION.reduce((sum, s) => sum + s.amount, 0);
  let cumulativePercent = 0;

  return (
    <div className="bg-[#0c0c0c] border border-white/10 p-8 shadow-xl">
      <SectionHeader
        icon={PieChart}
        title="Sector Allocation"
        subtitle="Distribution of capital across different sectors"
      />

      <div className="flex items-center gap-12">
        {/* Pie chart */}
        <div className="relative w-64 h-64 flex-shrink-0">
          <svg viewBox="0 0 100 100" className="transform -rotate-90">
            {SECTOR_ALLOCATION.map((sector, i) => {
              const startPercent = cumulativePercent;
              cumulativePercent += sector.percentage;
              const startAngle = (startPercent / 100) * 360;
              const endAngle = (cumulativePercent / 100) * 360;
              const largeArc = sector.percentage > 50 ? 1 : 0;

              const startX = 50 + 40 * Math.cos((startAngle - 90) * Math.PI / 180);
              const startY = 50 + 40 * Math.sin((startAngle - 90) * Math.PI / 180);
              const endX = 50 + 40 * Math.cos((endAngle - 90) * Math.PI / 180);
              const endY = 50 + 40 * Math.sin((endAngle - 90) * Math.PI / 180);

              return (
                <path
                  key={i}
                  d={`M 50 50 L ${startX} ${startY} A 40 40 0 ${largeArc} 1 ${endX} ${endY} Z`}
                  fill={sector.color}
                  opacity="0.9"
                  className="hover:opacity-100 transition-opacity cursor-pointer"
                  stroke="#0c0c0c"
                  strokeWidth="0.5"
                />
              );
            })}
            {/* Center circle */}
            <circle cx="50" cy="50" r="22" fill="#0c0c0c" />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <p className="text-[10px] font-black text-white/50 uppercase tracking-wider">Total</p>
            <p className="text-2xl font-black text-white/90">${(total / 1000).toFixed(2)}M</p>
          </div>
        </div>

        {/* Legend */}
        <div className="flex-1 space-y-4">
          {SECTOR_ALLOCATION.map((sector, i) => (
            <div key={i} className="flex items-center justify-between group cursor-pointer">
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 flex-shrink-0" style={{ backgroundColor: sector.color }} />
                <div>
                  <p className="text-sm font-black text-white/90 group-hover:text-[#e87315] transition-colors">
                    {sector.sector}
                  </p>
                  <p className="text-[10px] text-white/50 font-bold">{sector.count} {sector.count === 1 ? 'company' : 'companies'}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-base font-black text-white/90">${sector.amount}k</p>
                <p className="text-[10px] text-white/50 font-bold">{sector.percentage}%</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const StageDistribution = () => (
  <div className="bg-[#0c0c0c] border border-white/10 p-8 shadow-xl">
    <SectionHeader
      icon={BarChart3}
      title="Stage Distribution"
      subtitle="Portfolio breakdown by funding stage"
    />

    <div className="space-y-6">
      {STAGE_DISTRIBUTION.map((stage, i) => {
        const maxAmount = Math.max(...STAGE_DISTRIBUTION.map(s => s.amount));
        const widthPercent = (stage.amount / maxAmount) * 100;

        return (
          <div key={i}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <span className="text-sm font-black text-white/90 w-24">{stage.stage}</span>
                <span className="text-[10px] font-bold text-white/50">
                  {stage.count} {stage.count === 1 ? 'company' : 'companies'}
                </span>
              </div>
              <div className="text-right">
                <p className="text-base font-black text-white/90">${(stage.amount / 1000).toFixed(1)}M</p>
                <p className="text-[10px] text-white/50 font-bold">Avg: ${stage.avgTicket}k</p>
              </div>
            </div>
            <div className="h-8 bg-white/5 border border-white/10 relative overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${widthPercent}%` }}
                transition={{ duration: 0.8, delay: i * 0.1 }}
                className="h-full bg-gradient-to-r from-[#e87315] to-[#f97316]"
              />
            </div>
          </div>
        );
      })}
    </div>
  </div>
);

const DealFlowFunnel = () => (
  <div className="bg-[#0c0c0c] border border-white/10 p-8 shadow-xl">
    <SectionHeader
      icon={Filter}
      title="Deal Flow Funnel"
      subtitle="Conversion rates from discovery to closed deals"
    />

    <div className="space-y-3">
      {DEAL_FLOW_FUNNEL.map((stage, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.1 }}
          className="relative"
        >
          <div
            className={`${stage.color} border border-white/20 p-4 transition-all hover:border-[#e87315]/40`}
            style={{ width: `${stage.percentage}%`, minWidth: '200px' }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-black text-white/90">{stage.stage}</p>
                <p className="text-[10px] text-white/50 font-bold uppercase tracking-wider mt-0.5">
                  {stage.percentage.toFixed(1)}% conversion
                </p>
              </div>
              <p className="text-2xl font-black text-white/90">{stage.count}</p>
            </div>
          </div>
          {i < DEAL_FLOW_FUNNEL.length - 1 && (
            <div className="absolute left-full top-1/2 -translate-y-1/2 ml-2 text-white/30">→</div>
          )}
        </motion.div>
      ))}
    </div>

    <div className="mt-8 pt-6 border-t border-white/10 grid grid-cols-3 gap-6">
      <div>
        <p className="text-[9px] font-black text-white/50 uppercase tracking-wider mb-1">Avg Time to Close</p>
        <p className="text-xl font-black text-white/90">45 days</p>
      </div>
      <div>
        <p className="text-[9px] font-black text-white/50 uppercase tracking-wider mb-1">Win Rate</p>
        <p className="text-xl font-black text-emerald-400">50%</p>
        <p className="text-[9px] text-white/40 font-bold">of DD deals close</p>
      </div>
      <div>
        <p className="text-[9px] font-black text-white/50 uppercase tracking-wider mb-1">Pipeline Health</p>
        <p className="text-xl font-black text-[#e87315]">Strong</p>
        <p className="text-[9px] text-white/40 font-bold">6 in diligence</p>
      </div>
    </div>
  </div>
);

const TopPerformers = () => (
  <div className="bg-[#0c0c0c] border border-white/10 p-8 shadow-xl">
    <SectionHeader
      icon={Award}
      title="Top Performers"
      subtitle="Best performing portfolio companies this quarter"
    />

    <div className="space-y-4">
      {TOP_PERFORMERS.map((company, i) => (
        <motion.div
          key={company.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1 }}
          className="bg-white/[0.02] border border-white/10 p-5 hover:border-[#e87315]/40 transition-all group cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-[#0c0c0c] border border-white/20 flex items-center justify-center">
                <span className="text-sm font-black text-white/60">{company.name[0]}</span>
              </div>
              <div>
                <h3 className="text-base font-black text-white/90 group-hover:text-[#e87315] transition-colors">
                  {company.name}
                </h3>
                <p className="text-[10px] text-white/50 font-bold uppercase tracking-wider">
                  {company.category} • {company.metric}
                </p>
              </div>
            </div>
            <div className="text-right">
              <div className="flex items-center gap-2 justify-end mb-1">
                <p className="text-xl font-black text-emerald-400">{company.value}</p>
                {company.trend === 'up' && <ArrowUpRight size={16} className="text-emerald-400" />}
              </div>
              <p className="text-[10px] text-white/50 font-bold">{company.detail}</p>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  </div>
);

const ReadinessTrends = () => (
  <div className="bg-[#0c0c0c] border border-white/10 p-8 shadow-xl">
    <SectionHeader
      icon={Activity}
      title="Readiness Score Trends"
      subtitle="Average portfolio readiness over time"
    />

    <div className="relative h-64 mt-6">
      {/* Y-axis */}
      <div className="absolute left-0 top-0 bottom-0 w-12 flex flex-col justify-between text-right pr-3">
        {[100, 95, 90, 85, 80, 75, 70].map(val => (
          <span key={val} className="text-[9px] font-bold text-white/40">{val}%</span>
        ))}
      </div>

      {/* Chart area */}
      <div className="absolute left-12 right-0 top-0 bottom-8 border-l border-b border-white/10">
        <svg className="w-full h-full">
          <defs>
            <linearGradient id="readinessGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Area */}
          <path
            d={`
              M 0,${((100 - READINESS_TRENDS[0].avgScore) / 30) * 100}
              ${READINESS_TRENDS.map((d, i) => 
                `L ${(i / (READINESS_TRENDS.length - 1)) * 100},${((100 - d.avgScore) / 30) * 100}`
              ).join(' ')}
              L 100,100
              L 0,100
              Z
            `}
            fill="url(#readinessGradient)"
            vectorEffect="non-scaling-stroke"
          />

          {/* Line */}
          <path
            d={`
              M 0,${((100 - READINESS_TRENDS[0].avgScore) / 30) * 100}
              ${READINESS_TRENDS.map((d, i) => 
                `L ${(i / (READINESS_TRENDS.length - 1)) * 100},${((100 - d.avgScore) / 30) * 100}`
              ).join(' ')}
            `}
            fill="none"
            stroke="#10b981"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />

          {/* Points */}
          {READINESS_TRENDS.map((d, i) => (
            <circle
              key={i}
              cx={`${(i / (READINESS_TRENDS.length - 1)) * 100}%`}
              cy={`${((100 - d.avgScore) / 30) * 100}%`}
              r="3"
              fill="#0c0c0c"
              stroke="#10b981"
              strokeWidth="2"
            />
          ))}
        </svg>
      </div>

      {/* X-axis */}
      <div className="absolute left-12 right-0 bottom-0 flex justify-between">
        {READINESS_TRENDS.map((d, i) => (
          <span key={i} className="text-[9px] font-bold text-white/40">{d.month}</span>
        ))}
      </div>
    </div>

    <div className="grid grid-cols-3 gap-6 mt-8 pt-6 border-t border-white/10">
      <div>
        <p className="text-[9px] font-black text-white/50 uppercase tracking-wider mb-1">Current Avg</p>
        <p className="text-2xl font-black text-emerald-400">92%</p>
      </div>
      <div>
        <p className="text-[9px] font-black text-white/50 uppercase tracking-wider mb-1">At Investment</p>
        <p className="text-2xl font-black text-white/90">85%</p>
      </div>
      <div>
        <p className="text-[9px] font-black text-white/50 uppercase tracking-wider mb-1">Improvement</p>
        <p className="text-2xl font-black text-[#e87315]">+7%</p>
      </div>
    </div>
  </div>
);

const MentorValidationImpact = () => {
  const { validated, nonValidated } = MENTOR_VALIDATION_IMPACT;

  return (
    <div className="bg-[#0c0c0c] border border-white/10 p-8 shadow-xl">
      <SectionHeader
        icon={Shield}
        title="Mentor Validation Impact"
        subtitle="Performance comparison: validated vs non-validated startups"
      />

      <div className="grid grid-cols-2 gap-6 mt-6">
        {/* Validated */}
        <div className="bg-indigo-500/5 border border-indigo-500/20 p-6">
          <div className="flex items-center gap-2 mb-6">
            <Shield size={16} className="text-indigo-400" />
            <h3 className="text-sm font-black text-indigo-400 uppercase tracking-wider">Mentor Validated</h3>
          </div>

          <div className="space-y-5">
            <div>
              <p className="text-[9px] font-black text-white/50 uppercase tracking-wider mb-2">Success Rate</p>
              <div className="flex items-end gap-2">
                <p className="text-4xl font-black text-emerald-400">{validated.successRate}%</p>
                <div className="pb-2">
                  <div className="flex items-center gap-1 px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/30">
                    <ArrowUpRight size={10} className="text-emerald-400" />
                    <span className="text-[9px] font-black text-emerald-400">+38%</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="h-px bg-white/10" />

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-[9px] font-black text-white/50 uppercase tracking-wider mb-1">Companies</p>
                <p className="text-xl font-black text-white/90">{validated.count}</p>
              </div>
              <div>
                <p className="text-[9px] font-black text-white/50 uppercase tracking-wider mb-1">Avg Readiness</p>
                <p className="text-xl font-black text-white/90">{validated.avgReadiness}%</p>
              </div>
            </div>

            <div>
              <p className="text-[9px] font-black text-white/50 uppercase tracking-wider mb-1">Time to Next Round</p>
              <p className="text-xl font-black text-white/90">{validated.avgTimeToNextRound} months</p>
            </div>
          </div>
        </div>

        {/* Non-Validated */}
        <div className="bg-white/[0.02] border border-white/10 p-6 opacity-60">
          <div className="flex items-center gap-2 mb-6">
            <Shield size={16} className="text-white/40" />
            <h3 className="text-sm font-black text-white/50 uppercase tracking-wider">Not Validated</h3>
          </div>

          <div className="space-y-5">
            <div>
              <p className="text-[9px] font-black text-white/50 uppercase tracking-wider mb-2">Success Rate</p>
              <div className="flex items-end gap-2">
                <p className="text-4xl font-black text-white/70">{nonValidated.successRate}%</p>
                <div className="pb-2">
                  <div className="flex items-center gap-1 px-2 py-0.5 bg-red-500/10 border border-red-500/30">
                    <ArrowDownRight size={10} className="text-red-400" />
                    <span className="text-[9px] font-black text-red-400">-38%</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="h-px bg-white/10" />

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-[9px] font-black text-white/50 uppercase tracking-wider mb-1">Companies</p>
                <p className="text-xl font-black text-white/70">{nonValidated.count}</p>
              </div>
              <div>
                <p className="text-[9px] font-black text-white/50 uppercase tracking-wider mb-1">Avg Readiness</p>
                <p className="text-xl font-black text-white/70">{nonValidated.avgReadiness}%</p>
              </div>
            </div>

            <div>
              <p className="text-[9px] font-black text-white/50 uppercase tracking-wider mb-1">Time to Next Round</p>
              <p className="text-xl font-black text-white/70">{nonValidated.avgTimeToNextRound} months</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 p-4 bg-indigo-500/5 border border-indigo-500/20">
        <p className="text-[11px] text-indigo-400 font-bold leading-relaxed">
          💡 <span className="font-black">Key Insight:</span> Mentor-validated startups show 83% better success rates and reach next funding round 8 months faster on average.
        </p>
      </div>
    </div>
  );
};

const GeographicDistribution = () => (
  <div className="bg-[#0c0c0c] border border-white/10 p-8 shadow-xl">
    <SectionHeader
      icon={Users}
      title="Geographic Distribution"
      subtitle="Portfolio founders by institution"
    />

    <div className="space-y-3 mt-6">
      {GEOGRAPHIC_DISTRIBUTION.map((item, i) => {
        const maxInvested = Math.max(...GEOGRAPHIC_DISTRIBUTION.map(g => g.totalInvested));
        const widthPercent = (item.totalInvested / maxInvested) * 100;

        return (
          <div key={i} className="group cursor-pointer">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <span className="text-sm font-black text-white/90 group-hover:text-[#e87315] transition-colors">
                  {item.college}
                </span>
                <span className="text-[10px] font-bold text-white/50">
                  {item.founders} {item.founders === 1 ? 'founder' : 'founders'}
                </span>
              </div>
              <p className="text-base font-black text-white/90">${item.totalInvested}k</p>
            </div>
            <div className="h-6 bg-white/5 border border-white/10 relative overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${widthPercent}%` }}
                transition={{ duration: 0.7, delay: i * 0.08 }}
                className="h-full bg-[#e87315]/60 group-hover:bg-[#e87315] transition-colors"
              />
            </div>
          </div>
        );
      })}
    </div>
  </div>
);

const InvestmentVelocity = () => (
  <div className="bg-[#0c0c0c] border border-white/10 p-8 shadow-xl">
    <SectionHeader
      icon={Zap}
      title="Investment Velocity"
      subtitle="Deals closed per quarter"
    />

    <div className="flex items-end justify-between gap-4 h-64 mt-8">
      {INVESTMENT_VELOCITY.map((q, i) => {
        const maxDeals = Math.max(...INVESTMENT_VELOCITY.map(v => v.deals));
        const heightPercent = (q.deals / maxDeals) * 100;

        return (
          <div key={i} className="flex-1 flex flex-col items-center gap-3">
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: `${heightPercent}%` }}
              transition={{ duration: 0.6, delay: i * 0.1 }}
              className="w-full bg-gradient-to-t from-[#e87315] to-[#f97316] border border-[#e87315]/30 relative group cursor-pointer hover:from-[#f97316] hover:to-[#e87315] transition-all"
            >
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-2xl font-black text-white/90">{q.deals}</span>
              </div>
            </motion.div>
            <p className="text-[10px] font-black text-white/60 uppercase tracking-wider">{q.quarter}</p>
          </div>
        );
      })}
    </div>

    <div className="grid grid-cols-3 gap-6 mt-8 pt-6 border-t border-white/10">
      <div>
        <p className="text-[9px] font-black text-white/50 uppercase tracking-wider mb-1">Total Deals</p>
        <p className="text-2xl font-black text-white/90">9</p>
      </div>
      <div>
        <p className="text-[9px] font-black text-white/50 uppercase tracking-wider mb-1">Avg per Quarter</p>
        <p className="text-2xl font-black text-[#e87315]">2.25</p>
      </div>
      <div>
        <p className="text-[9px] font-black text-white/50 uppercase tracking-wider mb-1">Pipeline</p>
        <p className="text-2xl font-black text-white/90">6 active</p>
      </div>
    </div>
  </div>
);

const CustomReports = () => (
  <div className="bg-[#0c0c0c] border border-white/10 p-8 shadow-xl">
    <SectionHeader
      icon={FileText}
      title="Custom Reports"
      subtitle="Export portfolio data and generate reports"
    />

    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
      {[
        { label: 'Portfolio Summary', desc: 'Full overview with all metrics', icon: PieChart },
        { label: 'LP Update Deck', desc: 'Quarterly investor presentation', icon: FileText },
        { label: 'Tax Documents', desc: 'K-1s and investment records', icon: DollarSign },
        { label: 'Performance Report', desc: 'Detailed ROI analysis', icon: TrendingUp },
      ].map((report, i) => (
        <button
          key={i}
          className="flex items-center gap-4 p-5 bg-white/[0.02] border border-white/10 hover:border-[#e87315]/40 hover:bg-[#e87315]/5 transition-all text-left group"
        >
          <div className="w-12 h-12 bg-[#0c0c0c] border border-white/20 flex items-center justify-center group-hover:border-[#e87315]/40 transition-colors">
            <report.icon size={20} className="text-white/60 group-hover:text-[#e87315] transition-colors" />
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-black text-white/90 group-hover:text-[#e87315] transition-colors">
              {report.label}
            </h3>
            <p className="text-[10px] text-white/50 font-medium mt-0.5">{report.desc}</p>
          </div>
          <Download size={16} className="text-white/40 group-hover:text-[#e87315] transition-colors" />
        </button>
      ))}
    </div>

    <div className="mt-6 p-4 bg-white/[0.02] border border-white/10 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <Calendar size={16} className="text-white/50" />
        <div>
          <p className="text-[11px] font-black text-white/90">Last Report Generated</p>
          <p className="text-[10px] text-white/50 font-medium">April 30, 2025 • Q1 2025 Summary</p>
        </div>
      </div>
      <button className="flex items-center gap-2 px-4 py-2 border border-white/20 text-[10px] font-black text-white/60 hover:text-white hover:border-white/40 uppercase tracking-widest transition-all">
        <ExternalLink size={12} />
        View
      </button>
    </div>
  </div>
);

// ─────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────

const InvestorAnalytics = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full space-y-8 pb-16 px-4 md:px-8 pt-8"
    >
      {/* HEADER */}
      <div className="relative overflow-hidden bg-[#0c0c0c] border border-white/20 p-8 sm:p-10 shadow-2xl">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-[0.05] pointer-events-none" />
        <div className="absolute -left-20 -top-20 w-64 h-64 bg-[#e87315]/10 blur-[100px] rounded-full pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-full h-[2px] bg-gradient-to-r from-[#e87315]/50 via-transparent to-transparent" />

        <div className="relative z-10">
          <div className="flex items-center gap-2.5 mb-3">
            <span className="w-1.5 h-1.5 bg-[#e87315] animate-pulse" />
            <span className="text-[10px] sm:text-[11px] font-black text-white/60 uppercase tracking-[0.35em]">
              Investor Dashboard
            </span>
          </div>
          <h1 className="text-5xl md:text-6xl font-black text-white/90 italic tracking-tighter uppercase leading-none">
            Portfolio <span className="text-[#e87315]">Analytics</span>
          </h1>
          <p className="text-[11px] sm:text-[12px] text-white/50 font-bold uppercase tracking-[0.2em] mt-3">
            Performance insights · Trends · Deep analysis
          </p>
        </div>
      </div>

      {/* QUICK STATS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={DollarSign}
          label="Portfolio Value"
          value="$2.45M"
          change={22.5}
          changeLabel="vs last quarter"
          accent
        />
        <StatCard
          icon={Target}
          label="Active Investments"
          value="9"
          changeLabel="across 5 sectors"
        />
        <StatCard
          icon={TrendingUp}
          label="Average IRR"
          value="34%"
          change={8.2}
          changeLabel="annualized"
        />
        <StatCard
          icon={Activity}
          label="Avg Readiness"
          value="92%"
          change={7}
          changeLabel="portfolio health"
        />
      </div>

      {/* PORTFOLIO VALUE CHART */}
      <PortfolioChart />

      {/* SECTOR & STAGE */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <SectorPieChart />
        <StageDistribution />
      </div>

      {/* DEAL FLOW FUNNEL */}
      <DealFlowFunnel />

      {/* TOP PERFORMERS & READINESS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <TopPerformers />
        <ReadinessTrends />
      </div>

      {/* MENTOR VALIDATION IMPACT */}
      <MentorValidationImpact />

      {/* GEOGRAPHIC & VELOCITY */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <GeographicDistribution />
        <InvestmentVelocity />
      </div>

      {/* CUSTOM REPORTS */}
      <CustomReports />
    </motion.div>
  );
};

export default InvestorAnalytics;