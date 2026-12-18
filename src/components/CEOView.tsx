import { useState } from 'react';
import { AppState } from '../types';
import { queryCEOMetrics } from '../data/store';
import {
  DollarSign, Users, Download, ShieldCheck,
  ShoppingBag, Briefcase, MapPin, GraduationCap,
  Eye, Clock, X, Search, Building2, Server
} from 'lucide-react';
import { OpsDrillDownModal, OpsModalTab } from './OpsDrillDownModal';

interface CEOViewProps {
  state: AppState;
  onNavigateToDataEntry: () => void;
}

export default function CEOView({ state }: CEOViewProps) {
  const metrics = queryCEOMetrics(state);

  const itApps = state.itApplications || [];
  const itServers = state.itServerNodes || [];
  const itTickets = state.itTickets || [];
  const itSecurity = state.itSecurityChecks || [];
  const healthyApps = itApps.filter(a => a.status === 'Operational').length;
  const degradedOrOutageApps = itApps.filter(a => a.status === 'Outage' || a.status === 'Degraded').length;
  const criticalServers = itServers.filter(s => s.status === 'Critical' || Math.max(s.cpu_usage_pct, s.memory_usage_pct, s.disk_usage_pct) >= 90).length;
  const openTickets = itTickets.filter(t => t.status !== 'Resolved' && t.status !== 'Closed').length;
  const passedSecurity = itSecurity.filter(c => c.status === 'Pass').length;
  const securityScorePct = itSecurity.length > 0 ? Math.round((passedSecurity / itSecurity.length) * 100) : 100;
  const [metricSearch, setMetricSearch] = useState('');
  const [isOpsModalOpen, setIsOpsModalOpen] = useState(false);
  const [opsModalTab, setOpsModalTab] = useState<OpsModalTab>('attendance');
  const [isPhotoModalOpen, setIsPhotoModalOpen] = useState(false);
  const [selectedDetail, setSelectedDetail] = useState<{
    title: string;
    subtitle: string;
    records: Record<string, unknown>[];
  } | null>(null);

  const openOpsDrillDown = (tab: OpsModalTab) => {
    setOpsModalTab(tab);
    setIsOpsModalOpen(true);
  };

  const openMetricDetail = (deptId: string, label: string) => {
    const toRecords = (items: unknown[]) => items as Record<string, unknown>[];

    if (deptId === 'procurement') {
      if (label === 'Total PRs' || label === 'Pending PRs') {
        const list = label === 'Pending PRs'
          ? state.purchaseRequests.filter(p => p.approval_status === 'Pending')
          : state.purchaseRequests;
        setSelectedDetail({ title: label, subtitle: 'Procurement Purchase Requests — Full Details', records: toRecords(list) });
        return;
      }
      if (label === 'Pending POs') {
        const list = (state.purchaseOrders || []).filter(po => po.status !== 'Fully Delivered' && po.status !== 'Closed');
        setSelectedDetail({ title: label, subtitle: 'Active Purchase Orders — Full Details', records: toRecords(list) });
        return;
      }
      if (label === 'Vendor Score' || label === 'AMC Due') {
        setSelectedDetail({ title: label, subtitle: 'Vendors & AMC Schedule — Full Details', records: toRecords(state.vendors) });
        return;
      }
      if (label === 'Stock Shortages') {
        const list = (state.stockItems || []).filter(s => s.closing_stock <= s.min_threshold);
        setSelectedDetail({ title: label, subtitle: 'Low & Zero Stock Items — Full Details', records: toRecords(list) });
        return;
      }
    }

    if (deptId === 'finance') {
      if (label === 'Monthly Revenue' || label === 'Outstanding Receivables') {
        const list = label === 'Outstanding Receivables'
          ? state.invoices.filter(i => i.outstanding > 0)
          : state.invoices;
        setSelectedDetail({ title: label, subtitle: 'Client Invoices & Receivables — Full Details', records: toRecords(list) });
        return;
      }
      setSelectedDetail({ title: label, subtitle: 'Expenses & Budget — Full Details', records: toRecords(state.expenses) });
      return;
    }

    if (deptId === 'bd') {
      setSelectedDetail({ title: label, subtitle: 'Business Development Leads — Full Details', records: toRecords(state.leads || []) });
      return;
    }

    if (deptId === 'hr') {
      if (label === 'Required Manpower' || label === 'Deployed Manpower' || label === 'Open Vacancies') {
        setSelectedDetail({ title: label, subtitle: 'Site-wise Manpower — Full Details', records: toRecords(state.sites) });
        return;
      }
      setSelectedDetail({ title: label, subtitle: 'Employee Roster — Full Details', records: toRecords(state.employees) });
      return;
    }

    if (deptId === 'training') {
      setSelectedDetail({ title: label, subtitle: 'Training & Certifications — Full Details', records: toRecords(state.trainings || []) });
      return;
    }

    if (deptId === 'it') {
      if (label === 'Critical Servers') {
        setSelectedDetail({ title: label, subtitle: 'IT Server Nodes — Full Details', records: toRecords(itServers) });
        return;
      }
      if (label === 'Open IT Tickets') {
        const list = itTickets.filter(t => t.status !== 'Resolved' && t.status !== 'Closed');
        setSelectedDetail({ title: label, subtitle: 'Active IT Support Tickets — Full Details', records: toRecords(list) });
        return;
      }
      if (label === 'Security Score') {
        setSelectedDetail({ title: label, subtitle: 'IT Security Checks — Full Details', records: toRecords(itSecurity) });
        return;
      }
      setSelectedDetail({ title: label, subtitle: 'IT Applications — Full Details', records: toRecords(itApps) });
    }
  };

  const exportAllKPIs = () => {
    const rows = [
      ['Department', 'Metric', 'Value', 'Status'],
      ['Procurement', 'Total PRs', metrics.procurement.totalPurchaseRequests, 'Live'],
      ['Procurement', 'Pending PRs', metrics.procurement.pendingPurchaseRequests, metrics.procurement.pendingPurchaseRequests > 0 ? 'Attention' : 'Normal'],
      ['Procurement', 'Pending POs', metrics.procurement.pendingPurchaseOrders, 'Live'],
      ['Procurement', 'Vendor Score', `${metrics.procurement.avgVendorPerformance}%`, 'Live'],
      ['Procurement', 'AMC Due (30d)', metrics.procurement.amcDueSoon, 'Live'],
      ['Procurement', 'Stock Shortages', metrics.procurement.criticalStockShortages, metrics.procurement.criticalStockShortages > 0 ? 'Critical' : 'Normal'],
      ['Finance', 'Monthly Revenue', metrics.finance.monthlyRevenue, 'Live'],
      ['Finance', 'Monthly Expenses', metrics.finance.monthlyExpenses, 'Live'],
      ['Finance', 'Outstanding Receivables', metrics.finance.outstandingReceivables, 'Live'],
      ['Finance', 'Cash Flow (MTD)', metrics.finance.cashFlow, 'Live'],
      ['Finance', 'Salary Status', metrics.finance.salaryStatus, 'Live'],
      ['Finance', 'Budget vs Actual', metrics.finance.budgetVsActual, 'Live'],
      ['Business Development', 'Active Leads', metrics.bd.activeLeads, 'Live'],
      ['Business Development', 'Meetings Held', metrics.bd.meetingsConducted, 'Live'],
      ['Business Development', 'Proposals Sent', metrics.bd.proposalsSubmitted, 'Live'],
      ['Business Development', 'Tenders In Progress', metrics.bd.tendersInProgress, 'Live'],
      ['Business Development', 'Contracts Won', metrics.bd.contractsWon, 'Live'],
      ['Business Development', 'Expected Revenue', metrics.bd.expectedRevenue, 'Live'],
      ['Human Resources', 'Total Employees', metrics.hr.totalEmployees, 'Live'],
      ['Human Resources', 'Required Manpower', metrics.hr.requiredManpower, 'Live'],
      ['Human Resources', 'Deployed Manpower', metrics.hr.deployedManpower, 'Live'],
      ['Human Resources', 'Open Vacancies', metrics.hr.vacancies, 'Live'],
      ['Human Resources', 'New Joinees (90d)', metrics.hr.newJoinees, 'Live'],
      ['Human Resources', 'Attendance %', `${metrics.hr.attendancePct}%`, 'Live'],
      ['Operations', 'Active Sites', metrics.operations.totalActiveSites, 'Live'],
      ['Operations', 'Site Attendance %', `${metrics.operations.siteAttendancePct}%`, 'Live'],
      ['Operations', 'Sites with Shortage', metrics.operations.sitesWithShortage, 'Live'],
      ['Operations', 'SLA Compliance %', `${metrics.operations.overallSlaPct}%`, 'Live'],
      ['Operations', 'Open Complaints', metrics.operations.complaintsOpen, 'Live'],
      ['Operations', 'Equipment Availability %', `${metrics.operations.equipmentAvailabilityPct}%`, 'Live'],
      ['Training', 'Inductions Done', metrics.training.inductionsCompleted, 'Live'],
      ['Training', 'Training Compliance %', `${metrics.training.trainingCompliancePct}%`, 'Live'],
      ['Training', 'Competency Assessments', metrics.training.competencyAssessments, 'Live'],
      ['Training', 'Upcoming Trainings', metrics.training.upcomingTrainings, 'Live'],
      ['Training', 'Expiring Certs (60d)', metrics.training.expiringCertifications, 'Live'],
      ['IT & Application Health', 'Total Applications', itApps.length, 'Live'],
      ['IT & Application Health', 'Healthy Applications', healthyApps, 'Live'],
      ['IT & Application Health', 'Degraded / Outage Apps', degradedOrOutageApps, degradedOrOutageApps > 0 ? 'Critical' : 'Normal'],
      ['IT & Application Health', 'Critical Servers', criticalServers, criticalServers > 0 ? 'Critical' : 'Normal'],
      ['IT & Application Health', 'Open IT Tickets', openTickets, openTickets > 0 ? 'Attention' : 'Normal'],
      ['IT & Application Health', 'Security Compliance %', `${securityScorePct}%`, 'Live'],
    ];

    const csvContent = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `CEO_Department_Overview_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const departments = [
    {
      id: 'procurement',
      title: '1. Procurement Operations',
      subtitle: 'Purchase requests, vendor performance, AMC renewals & stock availability',
      icon: ShoppingBag,
      accent: 'text-cyan-600 dark:text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
      cards: [
        { label: 'Total PRs', val: metrics.procurement.totalPurchaseRequests, change: 'Total Logged', s: 'Green' },
        { label: 'Pending PRs', val: metrics.procurement.pendingPurchaseRequests, change: 'Awaiting Approval', s: metrics.procurement.pendingPurchaseRequests > 0 ? 'Amber' : 'Green' },
        { label: 'Pending POs', val: metrics.procurement.pendingPurchaseOrders, change: 'With Vendors', s: 'Green' },
        { label: 'Vendor Score', val: `${metrics.procurement.avgVendorPerformance}%`, change: 'Avg Rating', s: metrics.procurement.avgVendorPerformance >= 85 ? 'Green' : 'Amber' },
        { label: 'AMC Due', val: metrics.procurement.amcDueSoon, change: 'Next 30 Days', s: metrics.procurement.amcDueSoon > 0 ? 'Amber' : 'Green' },
        { label: 'Stock Shortages', val: metrics.procurement.criticalStockShortages, change: 'Low / Zero Stock', s: metrics.procurement.criticalStockShortages > 0 ? 'Red' : 'Green' },
      ],
    },
    {
      id: 'finance',
      title: '2. Finance & Accounts',
      subtitle: 'Invoiced revenue, expenses, receivables, cash flow & budget variance',
      icon: DollarSign,
      accent: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
      cards: [
        { label: 'Monthly Revenue', val: `$${(metrics.finance.monthlyRevenue ?? 0).toLocaleString()}`, change: 'Invoiced Total', s: 'Green' },
        { label: 'Monthly Expenses', val: `$${(metrics.finance.monthlyExpenses ?? 0).toLocaleString()}`, change: 'Actual Spend', s: 'Green' },
        { label: 'Outstanding Receivables', val: `$${(metrics.finance.outstandingReceivables ?? 0).toLocaleString()}`, change: 'Pending Collection', s: (metrics.finance.outstandingReceivables ?? 0) > 150000 ? 'Red' : 'Amber' },
        { label: 'Cash Flow (MTD)', val: `$${(metrics.finance.cashFlow ?? 0).toLocaleString()}`, change: 'Net Position', s: (metrics.finance.cashFlow ?? 0) >= 0 ? 'Green' : 'Red' },
        { label: 'Salary Status', val: metrics.finance.salaryStatus || 'Pending', change: 'Payroll Cycle', s: 'Green' },
        { label: 'Budget vs Actual', val: `$${(metrics.finance.budgetVsActual ?? 0).toLocaleString()}`, change: 'Variance', s: (metrics.finance.budgetVsActual ?? 0) >= 0 ? 'Green' : 'Amber' },
      ],
    },
    {
      id: 'bd',
      title: '3. Business Development',
      subtitle: 'Active leads, client meetings, proposals, tenders & expected pipeline value',
      icon: Briefcase,
      accent: 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
      cards: [
        { label: 'Active Leads', val: metrics.bd.activeLeads, change: 'Open Pipeline', s: 'Green' },
        { label: 'Meetings Held', val: metrics.bd.meetingsConducted, change: 'Client Pitches', s: 'Green' },
        { label: 'Proposals Sent', val: metrics.bd.proposalsSubmitted, change: 'Under Review', s: 'Green' },
        { label: 'Tenders In Progress', val: metrics.bd.tendersInProgress, change: 'Active Bids', s: 'Green' },
        { label: 'Contracts Won', val: metrics.bd.contractsWon, change: 'Closed Won', s: 'Green' },
        { label: 'Expected Revenue', val: `$${(metrics.bd.expectedRevenue ?? 0).toLocaleString()}`, change: 'Weighted Value', s: 'Green' },
      ],
    },
    {
      id: 'hr',
      title: '4. Human Resources',
      subtitle: 'Workforce headcount, site manning, vacancies, onboarding & attendance',
      icon: Users,
      accent: 'text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20',
      cards: [
        { label: 'Total Employees', val: metrics.hr.totalEmployees, change: 'Active Roster', s: 'Green' },
        { label: 'Required Manpower', val: metrics.hr.requiredManpower, change: 'Site Demand', s: 'Green' },
        { label: 'Deployed Manpower', val: metrics.hr.deployedManpower, change: 'On-Site', s: metrics.hr.deployedManpower >= metrics.hr.requiredManpower ? 'Green' : 'Amber' },
        { label: 'Open Vacancies', val: metrics.hr.vacancies, change: 'Manning Gap', s: metrics.hr.vacancies > 0 ? 'Amber' : 'Green' },
        { label: 'New Joinees (90d)', val: metrics.hr.newJoinees, change: 'Recent Onboards', s: 'Green' },
        { label: 'Attendance %', val: `${metrics.hr.attendancePct}%`, change: 'Present Ratio', s: metrics.hr.attendancePct >= 90 ? 'Green' : 'Amber' },
      ],
    },
    {
      id: 'ops',
      title: '5. Operations Management',
      subtitle: 'Site attendance, SLA compliance, client complaints & equipment readiness',
      icon: MapPin,
      accent: 'text-rose-600 dark:text-rose-400 bg-rose-500/10 border-rose-500/20',
      cards: [
        { label: 'Active Sites', val: metrics.operations.totalActiveSites, change: 'Monitored Locations', s: 'Green', tab: 'attendance' as OpsModalTab },
        { label: 'Site Attendance', val: `${metrics.operations.siteAttendancePct}%`, change: 'Site Manpower Ratio', s: metrics.operations.siteAttendancePct >= 90 ? 'Green' : 'Amber', tab: 'attendance' as OpsModalTab },
        { label: 'Shortage Sites', val: metrics.operations.sitesWithShortage, change: 'Needs Reliever', s: metrics.operations.sitesWithShortage > 0 ? 'Red' : 'Green', tab: 'attendance' as OpsModalTab },
        { label: 'SLA Compliance', val: `${metrics.operations.overallSlaPct}%`, change: 'Contractual SLA', s: metrics.operations.overallSlaPct >= 95 ? 'Green' : 'Amber', tab: 'sla' as OpsModalTab },
        { label: 'Open Complaints', val: metrics.operations.complaintsOpen, change: `${metrics.operations.complaintsClosed} Closed`, s: metrics.operations.complaintsOpen > 0 ? 'Amber' : 'Green', tab: 'complaints' as OpsModalTab },
        { label: 'Equipment Ready', val: `${metrics.operations.equipmentAvailabilityPct}%`, change: `${metrics.operations.equipmentUnavailableCount} Unavailable`, s: metrics.operations.equipmentAvailabilityPct >= 90 ? 'Green' : 'Amber', tab: 'equipment' as OpsModalTab },
      ],
    },
    {
      id: 'training',
      title: '6. Training & Development',
      subtitle: 'Inductions, certification compliance, competency assessments & expiries',
      icon: GraduationCap,
      accent: 'text-violet-600 dark:text-violet-400 bg-violet-500/10 border-violet-500/20',
      cards: [
        { label: 'Inductions Done', val: metrics.training.inductionsCompleted, change: 'Completed', s: 'Green' },
        { label: 'Training Compliance', val: `${metrics.training.trainingCompliancePct}%`, change: 'Active Certs', s: metrics.training.trainingCompliancePct >= 90 ? 'Green' : 'Amber' },
        { label: 'Assessments', val: metrics.training.competencyAssessments, change: 'Graded Staff', s: 'Green' },
        { label: 'Upcoming Classes', val: metrics.training.upcomingTrainings, change: 'Scheduled', s: 'Green' },
        { label: 'Pending Certs', val: metrics.training.pendingCertifications, change: 'In Progress', s: metrics.training.pendingCertifications > 0 ? 'Amber' : 'Green' },
        { label: 'Expiring Certs', val: metrics.training.expiringCertifications, change: 'Within 60 Days', s: metrics.training.expiringCertifications > 0 ? 'Amber' : 'Green' },
      ],
    },
    {
      id: 'it',
      title: '7. IT & Application Health',
      subtitle: 'Application uptime, server nodes, open support tickets & security compliance',
      icon: Server,
      accent: 'text-sky-600 dark:text-sky-400 bg-sky-500/10 border-sky-500/20',
      cards: [
        { label: 'Total Applications', val: itApps.length, change: 'Monitored Systems', s: 'Green' },
        { label: 'Healthy Apps', val: healthyApps, change: 'Operational', s: healthyApps === itApps.length ? 'Green' : 'Amber' },
        { label: 'Degraded / Outage', val: degradedOrOutageApps, change: 'Service Impact', s: degradedOrOutageApps > 0 ? 'Red' : 'Green' },
        { label: 'Critical Servers', val: criticalServers, change: `of ${itServers.length} Nodes`, s: criticalServers > 0 ? 'Red' : 'Green' },
        { label: 'Open IT Tickets', val: openTickets, change: 'Active Queue', s: openTickets > 5 ? 'Amber' : 'Green' },
        { label: 'Security Score', val: `${securityScorePct}%`, change: `${passedSecurity}/${itSecurity.length} Checks`, s: securityScorePct >= 90 ? 'Green' : 'Amber' },
      ],
    },
  ];

  const query = metricSearch.trim().toLowerCase();

  return (
    <div className="space-y-6 pb-10">
      {/* 1. CEO Strategic Operations Cockpit Header */}
      <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-start sm:items-center gap-4">
            <button
              type="button"
              onClick={() => setIsPhotoModalOpen(true)}
              className="relative group shrink-0 cursor-pointer focus:outline-none"
              title="Enlarge CEO Portrait"
            >
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border-2 border-cyan-500/40 shadow-md bg-slate-900">
                <img
                  src="/ceo-profile.jpg"
                  alt="CEO Portrait"
                  className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500 border-2 border-card"></span>
              </span>
            </button>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-600 dark:text-cyan-400 text-[10px] font-mono font-bold uppercase tracking-wider">
                  Executive Overview
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-[10px] font-mono font-bold uppercase tracking-wider inline-flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" />
                  Chief Executive Officer
                </span>
              </div>

              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                CEO Strategic Operations Cockpit
              </h2>

              <p className="text-xs text-muted-foreground max-w-2xl">
                Live departmental overview for <strong className="text-foreground font-semibold">Spoorthy Integrated Solutions Pvt. Ltd.</strong> — automatically reflecting every department&apos;s submitted data.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] font-mono text-muted-foreground">
                <span className="inline-flex items-center gap-1.5 text-foreground font-medium">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  Live Sync Active
                </span>
                <span>•</span>
                <button
                  type="button"
                  onClick={() => setIsPhotoModalOpen(true)}
                  className="text-cyan-600 dark:text-cyan-400 hover:underline inline-flex items-center gap-1 font-semibold cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  View Portrait
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between gap-2 shrink-0 pt-3 lg:pt-0 border-t lg:border-t-0 border-border">
            <button
              type="button"
              onClick={exportAllKPIs}
              className="px-4 py-2.5 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 rounded-xl text-xs font-bold transition-colors flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Export Overview (CSV)</span>
            </button>
            <div className="text-[11px] font-mono text-muted-foreground flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-cyan-500" />
              <span>Real-time department sync</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Departmental Overviews */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-cyan-500" />
            <h3 className="text-sm font-bold tracking-tight text-foreground uppercase font-mono">
              Departmental Overviews
            </h3>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Filter department metrics..."
              value={metricSearch}
              onChange={e => setMetricSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 bg-card border border-border rounded-lg text-xs focus:outline-none focus:border-cyan-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {departments.map(dept => {
            const Icon = dept.icon;
            const filteredCards = dept.cards.filter(
              c =>
                !query ||
                c.label.toLowerCase().includes(query) ||
                dept.title.toLowerCase().includes(query)
            );

            if (filteredCards.length === 0) return null;

            return (
              <div
                key={dept.id}
                className="bg-card border border-border p-5 rounded-2xl shadow-sm space-y-4"
              >
                <div className="flex items-center gap-3 pb-3 border-b border-border">
                  <div className={`p-2 rounded-xl border ${dept.accent}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-foreground">{dept.title}</h4>
                    <p className="text-[11px] text-muted-foreground">{dept.subtitle}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                  {filteredCards.map((card, idx) => (
                    <div
                      key={idx}
                      onClick={() =>
                        'tab' in card && card.tab
                          ? openOpsDrillDown(card.tab as OpsModalTab)
                          : openMetricDetail(dept.id, card.label)
                      }
                      className="cursor-pointer"
                    >
                      <KPICard
                        label={card.label}
                        val={card.val}
                        change={card.change}
                        s={card.s}
                      />
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Metric Details Drill-Down Modal */}
      {selectedDetail && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm"
          onClick={() => setSelectedDetail(null)}
        >
          <div
            className="bg-white dark:bg-slate-900 border border-cyan-500/30 rounded-2xl max-w-4xl w-full max-h-[82vh] flex flex-col shadow-2xl overflow-hidden"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 bg-gradient-to-r from-cyan-500/15 via-indigo-500/10 to-violet-500/15 border-b border-border">
              <div>
                <h4 className="text-base font-bold text-cyan-700 dark:text-cyan-300">{selectedDetail.title}</h4>
                <p className="text-xs text-indigo-600/80 dark:text-indigo-300/80 font-medium">{selectedDetail.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDetail(null)}
                className="p-1.5 rounded-full bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-auto p-4">
              {selectedDetail.records.length === 0 ? (
                <p className="text-xs text-muted-foreground py-8 text-center">No records found.</p>
              ) : (() => {
                const keys: string[] = Array.from(
                  new Set<string>(selectedDetail.records.flatMap(r => Object.keys(r)))
                );
                const formatKey = (k: string) =>
                  k.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
                const formatVal = (v: unknown) => {
                  if (v === null || v === undefined || v === '') return '-';
                  if (typeof v === 'object') return JSON.stringify(v);
                  return String(v);
                };
                const getCellStyle = (key: string, val: string) => {
                  const lower = val.toLowerCase();
                  if (['approved', 'operational', 'pass', 'resolved', 'closed', 'won', 'active', 'disbursed', 'fully delivered'].includes(lower)) {
                    return 'inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300';
                  }
                  if (['pending', 'degraded', 'attention needed', 'in progress', 'under review', 'warning', 'rfq', 'raised'].includes(lower)) {
                    return 'inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300';
                  }
                  if (['outage', 'critical', 'critical failure', 'rejected', 'lost', 'overdue'].includes(lower)) {
                    return 'inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300';
                  }
                  if (key === 'id' || key.endsWith('_id') || key.includes('number')) {
                    return 'font-mono font-semibold text-indigo-600 dark:text-indigo-400';
                  }
                  if (key.includes('amount') || key.includes('cost') || key.includes('value') || key.includes('budget') || key.includes('actual') || key.includes('outstanding')) {
                    return 'font-semibold text-emerald-700 dark:text-emerald-400';
                  }
                  return 'text-slate-700 dark:text-slate-200';
                };
                return (
                  <table className="w-full text-left border-collapse text-xs rounded-xl overflow-hidden">
                    <thead>
                      <tr className="bg-slate-100 dark:bg-slate-800 text-indigo-700 dark:text-cyan-300 font-mono uppercase text-[10px] border-b border-border">
                        {keys.map(k => (
                          <th key={k} className="py-2.5 px-3 whitespace-nowrap">{formatKey(k)}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {selectedDetail.records.map((rec, rIdx) => (
                        <tr
                          key={rIdx}
                          className="border-b border-border/50 even:bg-slate-50/80 dark:even:bg-slate-800/40 hover:bg-cyan-50/60 dark:hover:bg-cyan-950/30 transition-colors"
                        >
                          {keys.map(k => {
                            const val = formatVal(rec[k]);
                            return (
                              <td key={k} className="py-2.5 px-3 whitespace-nowrap">
                                <span className={getCellStyle(k, val)}>{val}</span>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      {/* Operations Drill-Down Modal */}
      <OpsDrillDownModal
        isOpen={isOpsModalOpen}
        onClose={() => setIsOpsModalOpen(false)}
        initialTab={opsModalTab}
        state={state}
      />

      {/* CEO Portrait Modal */}
      {isPhotoModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm"
          onClick={() => setIsPhotoModalOpen(false)}
        >
          <div
            className="bg-card border border-border rounded-2xl p-4 max-w-md w-full shadow-2xl relative"
            onClick={e => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setIsPhotoModalOpen(false)}
              className="absolute top-3 right-3 p-1.5 rounded-full bg-muted hover:bg-muted/80 text-foreground cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="rounded-xl overflow-hidden border border-border">
              <img
                src="/ceo-profile.jpg"
                alt="Chief Executive Officer"
                className="w-full h-auto object-cover"
              />
            </div>
            <div className="mt-3 text-center">
              <h4 className="text-sm font-bold text-foreground">Chief Executive Officer</h4>
              <p className="text-xs text-muted-foreground">Spoorthy Integrated Solutions Pvt. Ltd.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function KPICard({
  label,
  val,
  change,
  s,
}: {
  label: string;
  val: string | number;
  change: string;
  s: string;
}) {
  const statusColor =
    s === 'Green'
      ? 'bg-emerald-500'
      : s === 'Amber'
      ? 'bg-amber-500'
      : 'bg-rose-500';

  return (
    <div className="bg-background/60 border border-border rounded-xl p-3.5 hover:border-cyan-500/40 transition-colors">
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <span className="text-[11px] font-medium text-muted-foreground truncate">
          {label}
        </span>
        <span className={`w-2 h-2 rounded-full shrink-0 ${statusColor}`} />
      </div>
      <div className="text-lg font-bold text-foreground tracking-tight truncate">
        {val}
      </div>
      <div className="text-[10px] text-muted-foreground mt-0.5 truncate">
        {change}
      </div>
    </div>
  );
}
