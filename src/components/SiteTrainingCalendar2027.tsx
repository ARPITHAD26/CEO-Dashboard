import { useMemo, useState } from 'react';
import {
  Calendar,
  Search,
  Building2,
  ShieldCheck,
  Sparkles,
  Download,
  X,
  UserCheck,
  Users,
  Filter,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import {
  SITE_TRAINING_CALENDAR_2027,
  MONTHS_2027,
  MonthKey,
  SiteTrainingCalendarRow,
} from '../data/siteTrainingCalendar2027';

export function SiteTrainingCalendar2027() {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | 'HC' | 'NHC'>('ALL');
  const [serviceFilter, setServiceFilter] = useState<'ALL' | 'Security' | 'HK'>('ALL');
  const [officerFilter, setOfficerFilter] = useState<string>('ALL');
  const [selectedMonth, setSelectedMonth] = useState<'ALL' | MonthKey>('ALL');
  const [selectedRow, setSelectedRow] = useState<SiteTrainingCalendarRow | null>(null);

  const fieldOfficers = useMemo(() => {
    const set = new Set<string>();
    SITE_TRAINING_CALENDAR_2027.forEach((r) => {
      if (r.fieldOfficer.trim()) set.add(r.fieldOfficer.trim());
    });
    return Array.from(set).sort();
  }, []);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SITE_TRAINING_CALENDAR_2027.filter((row) => {
      if (categoryFilter !== 'ALL' && row.category !== categoryFilter) return false;
      if (serviceFilter !== 'ALL' && row.serviceType !== serviceFilter) return false;
      if (officerFilter !== 'ALL' && row.fieldOfficer.trim() !== officerFilter) return false;
      if (selectedMonth !== 'ALL' && !row.months[selectedMonth].date) return false;

      if (q) {
        const inMeta =
          row.siteName.toLowerCase().includes(q) ||
          row.trainerName.toLowerCase().includes(q) ||
          row.fieldOfficer.toLowerCase().includes(q) ||
          row.serviceType.toLowerCase().includes(q) ||
          row.category.toLowerCase().includes(q);
        const inMonths = MONTHS_2027.some(
          (m) =>
            row.months[m.key].date.toLowerCase().includes(q) ||
            row.months[m.key].topic.toLowerCase().includes(q)
        );
        if (!inMeta && !inMonths) return false;
      }
      return true;
    });
  }, [searchQuery, categoryFilter, serviceFilter, officerFilter, selectedMonth]);

  const stats = useMemo(() => {
    const totalSites = SITE_TRAINING_CALENDAR_2027.length;
    const hcCount = SITE_TRAINING_CALENDAR_2027.filter((r) => r.category === 'HC').length;
    const nhcCount = SITE_TRAINING_CALENDAR_2027.filter((r) => r.category === 'NHC').length;
    const securityCount = SITE_TRAINING_CALENDAR_2027.filter((r) => r.serviceType === 'Security').length;
    const hkCount = SITE_TRAINING_CALENDAR_2027.filter((r) => r.serviceType === 'HK').length;
    const totalScheduledSessions = SITE_TRAINING_CALENDAR_2027.reduce((acc, row) => {
      return acc + MONTHS_2027.filter((m) => Boolean(row.months[m.key].date)).length;
    }, 0);
    return { totalSites, hcCount, nhcCount, securityCount, hkCount, totalScheduledSessions };
  }, []);

  const visibleMonths = useMemo(() => {
    if (selectedMonth === 'ALL') return MONTHS_2027;
    return MONTHS_2027.filter((m) => m.key === selectedMonth);
  }, [selectedMonth]);

  const handleExportExcel = () => {
    const exportData = filteredRows.map((row) => {
      const record: Record<string, string | number> = {
        'SL NO': row.slNo,
        'Name Of The Site': row.siteName,
        Category: row.category,
        'Trainer Name': row.trainerName || '-',
        'Field Officer': row.fieldOfficer,
        'Type Of Service': row.serviceType,
      };
      for (const m of MONTHS_2027) {
        record[m.label] = row.months[m.key].date || '-';
        record[`${m.label} Topics`] = row.months[m.key].topic || '-';
      }
      record['Complete'] = row.complete || '-';
      record['Remarks'] = row.remarks || '-';
      return record;
    });

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Training Calendar 2027');
    XLSX.writeFile(wb, 'Spoorthy_Site_Specific_Training_Calendar_2027.xlsx');
  };

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-sky-900 via-sky-800 to-indigo-900 rounded-2xl p-5 text-white shadow-lg border border-sky-700/40">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-sky-200 text-xs font-semibold uppercase tracking-wider mb-1">
              <Calendar className="w-4 h-4" />
              <span>SPOORTHY INTEGRATED SOLUTIONS (I) PVT LTD</span>
            </div>
            <h2 className="text-xl md:text-2xl font-bold tracking-tight">
              Site Specific Training Calendar — Year of 2027
            </h2>
            <p className="text-xs text-sky-200 mt-1">
              Complete 12-month site-wise training schedule, assigned trainers, field officers, service types, and syllabus topics.
            </p>
          </div>
          <button
            onClick={handleExportExcel}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-sky-900 font-bold text-xs shadow hover:bg-sky-50 transition cursor-pointer self-start md:self-auto"
          >
            <Download className="w-4 h-4" />
            <span>Export Filtered Excel</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Total Site Schedules</span>
            <Building2 className="w-4 h-4 text-sky-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-1">{stats.totalSites}</div>
          <div className="text-[11px] text-slate-500 mt-1">
            Showing {filteredRows.length} matching sites
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Category Split (HC / NHC)</span>
            <Sparkles className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-1">
            {stats.hcCount} <span className="text-sm font-normal text-slate-400">/</span> {stats.nhcCount}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Healthcare vs Non-Healthcare
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Service Type (Sec / HK)</span>
            <ShieldCheck className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-1">
            {stats.securityCount} <span className="text-sm font-normal text-slate-400">/</span> {stats.hkCount}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Security vs Housekeeping
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Scheduled Monthly Slots</span>
            <Calendar className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-1">{stats.totalScheduledSessions}</div>
          <div className="text-[11px] text-slate-500 mt-1">
            Across Jan – Dec 2027
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-700 uppercase tracking-wider">
          <Filter className="w-3.5 h-3.5 text-sky-600" />
          <span>Filter & Search 2027 Calendar</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search site, trainer, field officer, date, or topic..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as 'ALL' | 'HC' | 'NHC')}
            className="px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
          >
            <option value="ALL">All Categories (HC & NHC)</option>
            <option value="HC">HC (Healthcare)</option>
            <option value="NHC">NHC (Non-Healthcare)</option>
          </select>

          <select
            value={serviceFilter}
            onChange={(e) => setServiceFilter(e.target.value as 'ALL' | 'Security' | 'HK')}
            className="px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
          >
            <option value="ALL">All Services (Security & HK)</option>
            <option value="Security">Security</option>
            <option value="HK">HK (Housekeeping)</option>
          </select>

          <select
            value={officerFilter}
            onChange={(e) => setOfficerFilter(e.target.value)}
            className="px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
          >
            <option value="ALL">All Field Officers</option>
            {fieldOfficers.map((officer) => (
              <option key={officer} value={officer}>
                {officer}
              </option>
            ))}
          </select>
        </div>

        {/* Month Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-1 pb-1">
          <button
            onClick={() => setSelectedMonth('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
              selectedMonth === 'ALL'
                ? 'bg-sky-700 text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All 12 Months
          </button>
          {MONTHS_2027.map((m) => (
            <button
              key={m.key}
              onClick={() => setSelectedMonth(m.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                selectedMonth === m.key
                  ? 'bg-sky-700 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {m.short}
            </button>
          ))}
        </div>
      </div>

      {/* Full Matrix Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="text-xs font-bold text-slate-700">
            Showing {filteredRows.length} of {SITE_TRAINING_CALENDAR_2027.length} Site Schedules
          </div>
          <div className="text-[11px] text-slate-500">
            Click any row to view full 12-month syllabus details
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100 text-slate-700 border-b border-slate-200">
                <th className="p-3 font-bold whitespace-nowrap sticky left-0 bg-slate-100 z-10 border-r border-slate-200">
                  SL NO
                </th>
                <th className="p-3 font-bold whitespace-nowrap sticky left-14 bg-slate-100 z-10 border-r border-slate-200 min-w-[200px]">
                  Name Of The Site
                </th>
                <th className="p-3 font-bold whitespace-nowrap">Category</th>
                <th className="p-3 font-bold whitespace-nowrap">Trainer Name</th>
                <th className="p-3 font-bold whitespace-nowrap">Field Officer</th>
                <th className="p-3 font-bold whitespace-nowrap">Type Of Service</th>
                {visibleMonths.map((m) => (
                  <th
                    key={m.key}
                    className="p-3 font-bold whitespace-nowrap border-l border-slate-200 min-w-[220px]"
                  >
                    {m.label} 2027 (Date & Topic)
                  </th>
                ))}
                <th className="p-3 font-bold whitespace-nowrap border-l border-slate-200">Complete</th>
                <th className="p-3 font-bold whitespace-nowrap">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={8 + visibleMonths.length}
                    className="p-8 text-center text-slate-500"
                  >
                    No site training schedules match your current filters.
                  </td>
                </tr>
              ) : (
                filteredRows.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => setSelectedRow(row)}
                    className="hover:bg-sky-50/70 transition cursor-pointer group"
                  >
                    <td className="p-3 font-mono font-semibold text-slate-600 sticky left-0 bg-white group-hover:bg-sky-50/70 z-10 border-r border-slate-200">
                      {row.slNo}
                    </td>
                    <td className="p-3 font-bold text-slate-900 sticky left-14 bg-white group-hover:bg-sky-50/70 z-10 border-r border-slate-200">
                      {row.siteName}
                    </td>
                    <td className="p-3 whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          row.category === 'HC'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-sky-100 text-sky-800'
                        }`}
                      >
                        {row.category}
                      </span>
                    </td>
                    <td className="p-3 whitespace-nowrap text-slate-700">
                      {row.trainerName || <span className="text-slate-400 italic">—</span>}
                    </td>
                    <td className="p-3 whitespace-nowrap text-slate-700 font-medium">
                      {row.fieldOfficer}
                    </td>
                    <td className="p-3 whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          row.serviceType === 'Security'
                            ? 'bg-indigo-100 text-indigo-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {row.serviceType}
                      </span>
                    </td>
                    {visibleMonths.map((m) => {
                      const entry = row.months[m.key];
                      return (
                        <td
                          key={m.key}
                          className="p-3 border-l border-slate-200 align-top max-w-[260px]"
                        >
                          {entry.date ? (
                            <div className="space-y-1">
                              <div className="font-mono text-[11px] font-bold text-sky-700">
                                {entry.date}
                              </div>
                              {entry.topic ? (
                                <div className="text-[11px] text-slate-600 line-clamp-2 leading-snug">
                                  {entry.topic}
                                </div>
                              ) : (
                                <div className="text-[10px] text-slate-400 italic">
                                  Topic not specified
                                </div>
                              )}
                            </div>
                          ) : (
                            <span className="text-slate-300">—</span>
                          )}
                        </td>
                      );
                    })}
                    <td className="p-3 border-l border-slate-200 text-slate-500">
                      {row.complete || '—'}
                    </td>
                    <td className="p-3 text-slate-500">{row.remarks || '—'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Site Detail Modal */}
      {selectedRow && (
        <div
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedRow(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-4xl w-full max-h-[88vh] overflow-hidden shadow-2xl border border-slate-200 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-gradient-to-r from-sky-900 to-indigo-900 p-5 text-white flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs text-sky-200 font-semibold">
                  <span>SL NO #{selectedRow.slNo}</span>
                  <span>•</span>
                  <span>{selectedRow.category}</span>
                  <span>•</span>
                  <span>{selectedRow.serviceType}</span>
                </div>
                <h3 className="text-xl font-bold mt-1">{selectedRow.siteName}</h3>
                <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-sky-100">
                  <span className="inline-flex items-center gap-1.5">
                    <UserCheck className="w-3.5 h-3.5" />
                    Trainer: {selectedRow.trainerName || 'Unassigned'}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" />
                    Field Officer: {selectedRow.fieldOfficer}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setSelectedRow(null)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-3">
              {MONTHS_2027.map((m) => {
                const entry = selectedRow.months[m.key];
                return (
                  <div
                    key={m.key}
                    className={`p-3.5 rounded-xl border ${
                      entry.date
                        ? 'bg-sky-50/50 border-sky-200'
                        : 'bg-slate-50 border-slate-200 opacity-60'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-bold text-slate-800">{m.label} 2027</span>
                      <span className="font-mono text-[11px] font-bold text-sky-700">
                        {entry.date || 'Not Scheduled'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {entry.topic || (entry.date ? 'Topic not specified in calendar.' : '—')}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
