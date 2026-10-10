import React, { useState, useEffect } from 'react';
import { 
  dashboardApi, 
  seedApi 
} from '../api/client';
import { useToast } from '../context/ToastContext';
import { formatCurrency, formatDate } from '../utils/formatters';
import StatsCard from '../components/StatsCard';
import Modal from '../components/Modal';
import { 
  TrendingUp, 
  CreditCard, 
  AlertCircle, 
  Wallet, 
  Home, 
  Users, 
  DoorOpen, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Sparkles, 
  Receipt,
  PlusCircle,
  FileSpreadsheet,
  ChevronRight,
  Printer,
  HelpCircle,
  Mail,
  ExternalLink
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const Dashboard = ({ 
  currentMonth, 
  setActiveTab, 
  onSelectHouse, 
  onSelectRoom, 
  onSelectMember, 
  onOpenCreateBill, 
  onOpenRecordPayment, 
  onOpenRecordExpense,
  onOpenHelp 
}) => {
  const [stats, setStats] = useState(null);
  const [charts, setCharts] = useState(null);
  const [recent, setRecent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const { success, error } = useToast();

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [statsRes, chartsRes, recentRes] = await Promise.all([
        dashboardApi.getStats(currentMonth),
        dashboardApi.getCharts(6),
        dashboardApi.getRecentActivity(),
      ]);
      setStats(statsRes.data);
      setCharts(chartsRes.data);
      setRecent(recentRes.data);
    } catch (err) {
      error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [currentMonth]);

  const handleSeedDemo = async () => {
    try {
      setSeeding(true);
      const res = await seedApi.seedSampleData();
      success(res.data.message || 'Sample demo dataset loaded successfully!');
      fetchDashboardData();
    } catch (err) {
      error('Failed to load sample dataset');
    } finally {
      setSeeding(false);
    }
  };

  // Bar chart options and data
  const barChartData = {
    labels: charts?.months || [],
    datasets: [
      {
        label: 'Billed (₹)',
        data: charts?.billedSeries || [],
        backgroundColor: 'rgba(59, 130, 246, 0.8)',
        borderRadius: 8,
      },
      {
        label: 'Collected (₹)',
        data: charts?.collectedSeries || [],
        backgroundColor: 'rgba(16, 185, 129, 0.85)',
        borderRadius: 8,
      },
      {
        label: 'Expenses (₹)',
        data: charts?.expenseSeries || [],
        backgroundColor: 'rgba(239, 68, 68, 0.75)',
        borderRadius: 8,
      },
    ],
  };

  const barChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: { color: '#94a3b8', font: { size: 12 } },
      },
      tooltip: {
        callbacks: {
          label: (context) => ` ${context.dataset.label}: ₹${context.parsed.y.toLocaleString('en-IN')}`,
        },
      },
    },
    scales: {
      x: {
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { color: '#94a3b8' },
      },
      y: {
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { color: '#94a3b8' },
      },
    },
  };

  // Doughnut chart data
  const doughnutData = {
    labels: stats?.categoryBreakdown?.map((c) => c.categoryName) || [],
    datasets: [
      {
        data: stats?.categoryBreakdown?.map((c) => c.amount) || [],
        backgroundColor: stats?.categoryBreakdown?.map((c) => c.categoryColor) || [
          '#F59E0B', '#06B6D4', '#3B82F6', '#10B981', '#8B5CF6', '#EC4899', '#6366F1'
        ],
        borderWidth: 0,
      },
    ],
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
        labels: { color: '#94a3b8', font: { size: 11 }, boxWidth: 12 },
      },
    },
    cutout: '70%',
  };

  if (loading && !stats) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-400" />
      </div>
    );
  }

  const isEmptyState = stats?.totalHouses === 0 && stats?.totalActiveMembers === 0;

  return (
    <div className="space-y-6">
      {/* Top Banner / Empty State Helper */}
      {isEmptyState ? (
        <div className="glass-card rounded-2xl p-6 border border-emerald-500/30 bg-gradient-to-r from-emerald-950/40 to-slate-900/90 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-emerald-500/20 text-emerald-400">
              <Sparkles className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-100">Welcome to VS Expense Manager!</h3>
              <p className="text-sm text-slate-400">
                Your database is fresh and ready. You can load our realistic sample demo dataset or start creating houses and members.
              </p>
            </div>
          </div>
          <button
            onClick={handleSeedDemo}
            disabled={seeding}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold text-sm shadow-lg shadow-emerald-950/40 flex items-center gap-2 whitespace-nowrap transition-all"
          >
            <Sparkles className="w-4 h-4" />
            {seeding ? 'Seeding...' : 'Load Sample Demo Data'}
          </button>
        </div>
      ) : null}

      {/* Overdue Alert Banner if present */}
      {stats?.overdueBillsCount > 0 && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
            <p className="text-sm font-medium text-rose-200">
              Attention: You have <strong className="text-rose-400">{stats.overdueBillsCount}</strong> overdue bills requiring payment collection.
            </p>
          </div>
          <button
            onClick={() => setActiveTab('bills')}
            className="text-xs font-bold text-rose-300 hover:text-white underline whitespace-nowrap ml-4"
          >
            Review Bills &rarr;
          </button>
        </div>
      )}

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <StatsCard
          title="Current Month Billed"
          value={formatCurrency(stats?.currentMonthBilled)}
          subText={`${stats?.unpaidBillsCount || 0} unpaid allocations`}
          icon={Receipt}
          color="blue"
          onClick={() => setActiveTab('bills')}
        />
        <StatsCard
          title="Current Month Collected"
          value={formatCurrency(stats?.currentMonthCollected)}
          subText="Received in bank/cash"
          icon={TrendingUp}
          color="emerald"
          onClick={() => setActiveTab('payments')}
        />
        <StatsCard
          title="Total Outstanding"
          value={formatCurrency(stats?.totalOutstandingReceivables)}
          subText="Receivable from members"
          icon={CreditCard}
          color="amber"
          onClick={() => setActiveTab('bills')}
        />
        <StatsCard
          title="Recorded Expenses"
          value={formatCurrency(stats?.currentMonthExpenses)}
          subText="Incurred during period"
          icon={Wallet}
          color="rose"
          onClick={() => setActiveTab('expenses')}
        />
      </div>

      {/* Secondary Quick Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => setActiveTab('houses')}
          className="glass-panel p-4 rounded-xl border border-slate-800/80 hover:border-indigo-500/50 hover:bg-slate-900/90 text-left flex items-center justify-between group transition-all transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-indigo-500/10 text-indigo-400 group-hover:scale-110 transition-transform">
              <Home className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-medium">Houses</p>
              <p className="text-lg font-bold text-slate-100">{stats?.totalHouses || 0}</p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-indigo-400 transition-colors" />
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('rooms')}
          className="glass-panel p-4 rounded-xl border border-slate-800/80 hover:border-teal-500/50 hover:bg-slate-900/90 text-left flex items-center justify-between group transition-all transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-teal-500/10 text-teal-400 group-hover:scale-110 transition-transform">
              <DoorOpen className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-medium">Rooms</p>
              <p className="text-lg font-bold text-slate-100">{stats?.totalRooms || 0}</p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-teal-400 transition-colors" />
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('members')}
          className="glass-panel p-4 rounded-xl border border-slate-800/80 hover:border-emerald-500/50 hover:bg-slate-900/90 text-left flex items-center justify-between group transition-all transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-400 group-hover:scale-110 transition-transform">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-medium">Active Members</p>
              <p className="text-lg font-bold text-slate-100">{stats?.totalActiveMembers || 0}</p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-emerald-400 transition-colors" />
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('bills')}
          className="glass-panel p-4 rounded-xl border border-slate-800/80 hover:border-purple-500/50 hover:bg-slate-900/90 text-left flex items-center justify-between group transition-all transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-purple-500/10 text-purple-400 group-hover:scale-110 transition-transform">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-medium">Unpaid Bills</p>
              <p className="text-lg font-bold text-slate-100">{stats?.unpaidBillsCount || 0}</p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-purple-400 transition-colors" />
        </button>
      </div>

      {/* Quick Actions Row */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={onOpenCreateBill}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-semibold text-sm shadow-md flex items-center gap-2 transition-all"
        >
          <PlusCircle className="w-4 h-4" />
          Create Shared Bill
        </button>
        <button
          onClick={onOpenRecordPayment}
          className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-emerald-500/30 font-semibold text-sm shadow-md flex items-center gap-2 transition-all"
        >
          <CreditCard className="w-4 h-4" />
          Collect Payment
        </button>
        <button
          onClick={onOpenRecordExpense}
          className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-sm shadow-md flex items-center gap-2 transition-all"
        >
          <Wallet className="w-4 h-4" />
          Record Expense
        </button>
        <button
          onClick={() => setActiveTab('reports')}
          className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-sm shadow-md flex items-center gap-2 transition-all ml-auto"
        >
          <FileSpreadsheet className="w-4 h-4 text-teal-400" />
          Monthly Report
        </button>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Comparison Bar Chart */}
        <div className="lg:col-span-2 glass-card rounded-2xl p-6 border border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-100">Financial Trends (Last 6 Months)</h3>
              <p className="text-xs text-slate-400">Billed vs Collected vs Incurred Expenses</p>
            </div>
            <button
              onClick={() => setActiveTab('reports')}
              className="text-xs font-semibold text-emerald-400 hover:text-emerald-300"
            >
              Detailed Report &rarr;
            </button>
          </div>
          <div className="h-72">
            <Bar data={barChartData} options={barChartOptions} />
          </div>
        </div>

        {/* Category Breakdown Donut */}
        <div className="glass-card rounded-2xl p-6 border border-slate-800 flex flex-col">
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-base font-bold text-slate-100">Expense Breakdown</h3>
            <button
              onClick={() => setActiveTab('categories')}
              className="text-xs font-semibold text-teal-400 hover:text-teal-300"
            >
              Manage &rarr;
            </button>
          </div>
          <p className="text-xs text-slate-400 mb-4">Category distribution for this period</p>
          
          <div className="h-48 relative flex items-center justify-center">
            {stats?.categoryBreakdown && stats.categoryBreakdown.length > 0 ? (
              <Doughnut data={doughnutData} options={doughnutOptions} />
            ) : (
              <p className="text-xs text-slate-500">No recorded expenses for this month</p>
            )}
          </div>

          <div className="mt-4 space-y-1.5 max-h-36 overflow-y-auto pr-1">
            {stats?.categoryBreakdown?.map((cat, idx) => (
              <div 
                key={idx} 
                onClick={() => setActiveTab('expenses')}
                title="Click to view category expenses"
                className="flex items-center justify-between text-xs py-1 px-1.5 rounded-lg hover:bg-slate-800/60 cursor-pointer border-b border-slate-800/40 last:border-0 transition-colors"
              >
                <div className="flex items-center gap-2 truncate">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: cat.categoryColor }} />
                  <span className="text-slate-300 truncate max-w-[120px]">{cat.categoryName}</span>
                </div>
                <div className="font-semibold text-slate-200 shrink-0">
                  {formatCurrency(cat.amount)} <span className="text-slate-400 text-[10px]">({cat.percentage}%)</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* House Financial Summaries with Detailed Page Link */}
      {stats?.houseSummaries && stats.houseSummaries.length > 0 && (
        <div className="glass-card rounded-2xl p-6 border border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-100">House-wise Financial Summaries</h3>
              <p className="text-xs text-slate-400">Click any house card to view rooms, members, and property details</p>
            </div>
            <button
              onClick={() => setActiveTab('houses')}
              className="text-xs font-semibold text-emerald-400 hover:text-emerald-300"
            >
              View All Houses &rarr;
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {stats.houseSummaries.map((house) => (
              <div 
                key={house.houseId} 
                onClick={() => onSelectHouse ? onSelectHouse(house.houseId) : setActiveTab('houses')}
                className="p-4 rounded-xl glass-panel border border-slate-800 hover:border-emerald-500/50 hover:bg-slate-900/90 transition-all cursor-pointer group transform hover:translate-y-[-2px] hover:shadow-lg"
              >
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-bold text-slate-100 text-sm group-hover:text-emerald-300 transition-colors flex items-center gap-1.5">
                    <Home className="w-4 h-4 text-emerald-400 shrink-0" />
                    {house.houseName}
                  </h4>
                  <span className="text-xs px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 group-hover:bg-emerald-950/40 group-hover:text-emerald-300 transition-colors">
                    {house.totalRooms} Rooms &bull; {house.totalMembers} Members
                  </span>
                </div>
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-400">
                    <span>Total Billed:</span>
                    <span className="font-semibold text-slate-200">{formatCurrency(house.totalBilled)}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Total Collected:</span>
                    <span className="font-semibold text-emerald-400">{formatCurrency(house.totalCollected)}</span>
                  </div>
                  <div className="flex justify-between text-slate-400 pt-1 border-t border-slate-800">
                    <span>Outstanding:</span>
                    <span className={`font-bold ${house.totalOutstanding > 0 ? 'text-amber-400' : 'text-slate-300'}`}>
                      {formatCurrency(house.totalOutstanding)}
                    </span>
                  </div>
                </div>
                <div className="mt-3 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-emerald-400 font-semibold group-hover:text-emerald-300">
                  <span>Open House Details</span>
                  <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Activity Feeds */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Payments Feed */}
        <div className="glass-card rounded-2xl p-6 border border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <ArrowDownLeft className="w-4 h-4 text-emerald-400" /> Recent Collections
              </h3>
              <p className="text-xs text-slate-400">Click any receipt to view and print official voucher</p>
            </div>
            <button
              onClick={() => setActiveTab('payments')}
              className="text-xs font-semibold text-emerald-400 hover:text-emerald-300"
            >
              View All &rarr;
            </button>
          </div>

          <div className="divide-y divide-slate-800/80">
            {recent?.recentPayments && recent.recentPayments.length > 0 ? (
              recent.recentPayments.slice(0, 5).map((p) => (
                <div 
                  key={p.id} 
                  onClick={() => setSelectedReceipt(p)}
                  className="py-3 px-2 rounded-xl hover:bg-slate-800/50 flex items-center justify-between text-xs cursor-pointer group transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 group-hover:bg-emerald-500/20 transition-colors">
                      <Receipt className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-200 group-hover:text-emerald-300 transition-colors flex items-center gap-1.5">
                        {p.memberName}
                        <span className="text-[10px] text-emerald-400 font-normal">#{p.receiptNumber}</span>
                      </p>
                      <p className="text-slate-400 text-[11px]">{p.billTitle} &bull; {p.paymentMethod}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-emerald-400">{formatCurrency(p.amountPaid)}</p>
                    <p className="text-slate-500 text-[10px]">{formatDate(p.paymentDate)}</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="py-4 text-center text-xs text-slate-500">No payment transactions recorded yet.</p>
            )}
          </div>
        </div>

        {/* Recent Expenses Feed */}
        <div className="glass-card rounded-2xl p-6 border border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <ArrowUpRight className="w-4 h-4 text-rose-400" /> Recent Expenses
              </h3>
              <p className="text-xs text-slate-400">Click any expense entry to view full ledger</p>
            </div>
            <button
              onClick={() => setActiveTab('expenses')}
              className="text-xs font-semibold text-emerald-400 hover:text-emerald-300"
            >
              View All &rarr;
            </button>
          </div>

          <div className="divide-y divide-slate-800/80">
            {recent?.recentExpenses && recent.recentExpenses.length > 0 ? (
              recent.recentExpenses.slice(0, 5).map((e) => (
                <div 
                  key={e.id} 
                  onClick={() => setActiveTab('expenses')}
                  className="py-3 px-2 rounded-xl hover:bg-slate-800/50 flex items-center justify-between text-xs cursor-pointer group transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-rose-500/10 text-rose-400 group-hover:bg-rose-500/20 transition-colors">
                      <Wallet className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-200 group-hover:text-rose-300 transition-colors">{e.title}</p>
                      <p className="text-slate-400 text-[11px]">
                        {e.categoryName} &bull; {e.houseName || 'General Admin'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-slate-200">{formatCurrency(e.amount)}</p>
                    <p className="text-slate-500 text-[10px]">{formatDate(e.expenseDate)}</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="py-4 text-center text-xs text-slate-500">No expenses recorded yet.</p>
            )}
          </div>
        </div>
      </div>

      {/* Support & Universal Platform Info Banner */}
      <div className="p-4 rounded-2xl glass-card border border-slate-800 bg-slate-900/60 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
            <Mail className="w-4 h-4" />
          </div>
          <div>
            <p className="font-bold text-slate-200">Need Help or System Assistance?</p>
            <p className="text-slate-400 text-[11px]">
              Customer Support & Technical Inquiries: <a href="mailto:vsfreedomsolution@gmail.com" className="text-emerald-400 hover:underline font-semibold">vsfreedomsolution@gmail.com</a>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {onOpenHelp && (
            <button
              onClick={onOpenHelp}
              className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs flex items-center gap-1.5 transition-all"
            >
              <HelpCircle className="w-3.5 h-3.5 text-emerald-400" />
              Help & Guide
            </button>
          )}
          <a
            href="mailto:vsfreedomsolution@gmail.com?subject=VS%20Expense%20Support%20Request"
            className="px-3.5 py-1.5 rounded-xl bg-emerald-600/90 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center gap-1.5 shadow transition-all"
          >
            <Mail className="w-3.5 h-3.5" />
            Email Support
          </a>
        </div>
      </div>

      {/* Payment Receipt Voucher Modal */}
      <Modal
        isOpen={Boolean(selectedReceipt)}
        onClose={() => setSelectedReceipt(null)}
        title="Payment Receipt Voucher"
        maxWidth="max-w-lg"
      >
        {selectedReceipt && (
          <div className="space-y-4">
            <div id="dashboard-printable-voucher" className="p-6 rounded-2xl bg-white text-slate-900 font-sans shadow-md border border-slate-200">
              {/* Header */}
              <div className="flex items-start justify-between border-b pb-4 border-slate-200">
                <div>
                  <h3 className="text-lg font-black text-emerald-800 tracking-tight">VS EXPENSE MANAGER</h3>
                  <p className="text-[11px] text-slate-600 font-medium">A product of VSFreedomSolutions &bull; All Rights Reserved</p>
                  <p className="text-[10px] text-slate-500">Official Payment Acknowledgement</p>
                </div>
                <div className="text-right">
                  <span className="inline-block text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded">
                    PAID VOUCHER
                  </span>
                  <p className="font-mono text-xs font-bold text-slate-800 mt-1">#{selectedReceipt.receiptNumber}</p>
                </div>
              </div>

              {/* Receipt Details */}
              <div className="grid grid-cols-2 gap-3 py-4 text-xs border-b border-slate-200">
                <div>
                  <span className="text-slate-500 text-[10px] uppercase font-semibold">Received From</span>
                  <p className="font-bold text-slate-900 text-sm">{selectedReceipt.memberName}</p>
                </div>
                <div>
                  <span className="text-slate-500 text-[10px] uppercase font-semibold">Payment Date</span>
                  <p className="font-semibold text-slate-800">{formatDate(selectedReceipt.paymentDate)}</p>
                </div>
                <div>
                  <span className="text-slate-500 text-[10px] uppercase font-semibold">For Expense Bill</span>
                  <p className="font-semibold text-slate-800">{selectedReceipt.billTitle}</p>
                </div>
                <div>
                  <span className="text-slate-500 text-[10px] uppercase font-semibold">Payment Mode</span>
                  <p className="font-semibold text-slate-800 uppercase">{selectedReceipt.paymentMethod}</p>
                </div>
                {selectedReceipt.transactionReference && (
                  <div className="col-span-2">
                    <span className="text-slate-500 text-[10px] uppercase font-semibold">Transaction / UTR Ref</span>
                    <p className="font-mono text-xs text-slate-700">{selectedReceipt.transactionReference}</p>
                  </div>
                )}
              </div>

              {/* Total Amount Paid */}
              <div className="py-4 flex items-center justify-between border-b border-slate-200 bg-slate-50 px-3 rounded-xl my-2">
                <span className="font-bold text-xs uppercase tracking-wider text-slate-700">Amount Received</span>
                <span className="text-xl font-black text-emerald-700">{formatCurrency(selectedReceipt.amountPaid)}</span>
              </div>

              {/* Authorized Sign */}
              <div className="pt-4 flex items-center justify-between text-[11px] text-slate-500">
                <div>
                  <p className="font-medium">System Verified & Reconciled</p>
                  <p className="text-[10px]">Currency: INR (₹) • Timezone: Asia/Kolkata</p>
                </div>
                <div className="text-right">
                  <div className="h-6 w-24 border-b border-slate-400 ml-auto mb-1" />
                  <p className="font-bold text-slate-700">Administrator</p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setSelectedReceipt(null)}
                className="px-4 py-2 text-xs text-slate-400 hover:text-white rounded-xl"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold text-xs shadow-md flex items-center gap-1.5"
              >
                <Printer className="w-4 h-4" />
                Print Voucher
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Dashboard;
