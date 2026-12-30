import { Role } from '../types';

export interface VerticalViewOption {
  id: string;
  name: string;
  description: string;
  iconName?: string;
}

export interface VerticalMetadata {
  role: Role;
  verticalName: string;
  color: string;
  accentBg: string;
  borderColor: string;
  badgeClass: string;
  views: VerticalViewOption[];
}

export const VERTICAL_CONFIGS: Record<Role, VerticalMetadata> = {
  'Government Tenders': {
    role: 'Government Tenders',
    verticalName: 'Government Tender Module',
    color: 'indigo',
    accentBg: 'bg-indigo-500/10',
    borderColor: 'border-indigo-500/30',
    badgeClass: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
    views: [
      { id: 'master', name: 'Tender Master Screen', description: 'Central, State, PSU and Municipal tender registry' },
      { id: 'lifecycle', name: '28-Stage Lifecycle', description: 'Visual pipeline and stage advancement stepper' },
      { id: 'eligibility', name: 'Eligibility Checker', description: 'Pre-qualification checklist scoring readiness %' },
      { id: 'documents', name: 'Document Checklist', description: 'Mandatory annexures, technical and financial BOQ' },
      { id: 'portal', name: 'Portal Tracking & DSC', description: 'GeM/CPPP portal logins, Class-3 DSC and upload receipts' },
      { id: 'corrigendums', name: 'Corrigendum Register', description: 'Addendums and management review clearance flags' },
      { id: 'evaluation', name: 'Evaluation Tracker', description: 'Technical results, financial opening and L1 rankings' },
      { id: 'statutory', name: 'Statutory Cost Check', description: 'Minimum wage, PF, ESI, and bonus validation panel' }
    ]
  },
  'Private Tenders': {
    role: 'Private Tenders',
    verticalName: 'Private Tender Management',
    color: 'emerald',
    accentBg: 'bg-emerald-500/10',
    borderColor: 'border-emerald-500/30',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    views: [
      { id: 'pipeline', name: 'Private Tender Pipeline', description: 'Enquiries, proposals, negotiations and client outcomes' },
      { id: 'master', name: 'Private Tender Master', description: 'Client, commercial, ownership and lifecycle details' },
      { id: 'credit', name: 'Credit Risk Review', description: 'Finance clearance and client payment history' }
    ]
  },
  'Finance Head': {
    role: 'Finance Head',
    verticalName: 'Finance & Accounts',
    color: 'emerald',
    accentBg: 'bg-emerald-500/10',
    borderColor: 'border-emerald-500/30',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    views: [
      { id: 'invoices', name: 'Client Invoices & Receivables', description: 'Raise and track client invoices, payments, and outstanding' },
      { id: 'expenses', name: 'Operational Expenses & Budget', description: 'Log expense heads, monthly budgets, and actual burn' },
      { id: 'tasks', name: 'Action Items & Compliance Tasks', description: 'Internal team action logs and deadline trackers' }
    ]
  },
  'Procurement Head': {
    role: 'Procurement Head',
    verticalName: 'Procurement & Vendor SLA',
    color: 'cyan',
    accentBg: 'bg-cyan-500/10',
    borderColor: 'border-cyan-500/30',
    badgeClass: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
    views: [
      { id: 'requests', name: 'Purchase Requests (PR & PO)', description: 'Create and authorize procurement orders and PO numbers' },
      { id: 'vendors', name: 'Vendor Directory & AMC Tracker', description: 'Manage vendor performance scores and annual contracts' },
      { id: 'tasks', name: 'Procurement Action Tasks', description: 'Vendor follow-ups, item deliveries, and material receipts' }
    ]
  },
  'HR Head': {
    role: 'HR Head',
    verticalName: 'Human Resources & Talent',
    color: 'amber',
    accentBg: 'bg-amber-500/10',
    borderColor: 'border-amber-500/30',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    views: [
      { id: 'employees', name: 'Employee Roster & Headcount', description: 'Staff directory, site deployments, and vacancy status' },
      { id: 'attendance', name: 'Daily Biometric & Punch Log', description: 'Attendance records, overtime tracking, and leave adjustments' },
      { id: 'leaves', name: 'Leave Application Approvals', description: 'Privilege leaves, sick leaves, and approvals' },
      { id: 'disciplinary', name: 'Disciplinary & Grievance Cases', description: 'Infraction logs, warnings, and resolutions' },
      { id: 'tasks', name: 'HR Action Tasks', description: 'Onboarding milestones and policy rollouts' }
    ]
  },
  'BD Head': {
    role: 'BD Head',
    verticalName: 'Business Development & Tenders',
    color: 'indigo',
    accentBg: 'bg-indigo-500/10',
    borderColor: 'border-indigo-500/30',
    badgeClass: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
    views: [
      { id: 'crm-dashboard', name: 'President CRM Dashboard', description: 'Executive CRM overview, pipeline metrics, and diary summary' },
      { id: 'crm-calendar', name: 'Executive Diary & Calendar', description: 'President & BD diary coordination, meeting schedule, and task reminders' },
      { id: 'crm-leads', name: 'Lead Manager', description: 'Corporate leads, 360° client view, and opportunity tracking' },
      { id: 'crm-requirements', name: 'Manpower Demands', description: 'Client manpower requirements and deployment requests' },
      { id: 'crm-followups', name: 'Follow-ups & Actions', description: 'Scheduled client follow-ups, calls, and pending actions' },
      { id: 'crm-visits-meetings', name: 'Visits & Meetings', description: 'Client site visits, pitch meetings, and visit logs' },
      { id: 'crm-quotations', name: 'Quotations', description: 'Commercial quotations, pricing proposals, and approvals' },
      { id: 'crm-dar', name: 'Daily Activity (DAR)', description: 'Daily activity reports and BD team field logs' }
    ]
  },
  'Operations Head': {
    role: 'Operations Head',
    verticalName: 'Facility & Security Operations',
    color: 'sky',
    accentBg: 'bg-sky-500/10',
    borderColor: 'border-sky-500/30',
    badgeClass: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
    views: [
      { id: 'sites', name: 'Facility Sites & Manpower Health', description: 'Site deployment strength, audit scores, and SLA health' },
      { id: 'complaints', name: 'Client Complaints & Feedback', description: 'Escalations, turnaround time, and corrective actions' },
      { id: 'incidents', name: 'Security & Safety Incident Desk', description: 'Breaches, fire safety triggers, and resolution logs' },
      { id: 'tasks', name: 'Site Ops Action Tasks', description: 'Site inspections, roster reallocations, and drills' }
    ]
  },
  'Chief Learning & IT Infrastructure': {
    role: 'Chief Learning & IT Infrastructure',
    verticalName: 'Training & Skill Development',
    color: 'fuchsia',
    accentBg: 'bg-fuchsia-500/10',
    borderColor: 'border-fuchsia-500/30',
    badgeClass: 'bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-500/30',
    views: [
      { id: 'programs', name: 'Training Programs & Scores', description: 'Fire drills, compliance scores, and certifications' },
      { id: 'tasks', name: 'Training Action Tasks', description: 'Schedule batch training sessions and materials' }
    ]
  },
  'IT Head': {
    role: 'IT Head',
    verticalName: 'IT Management & Application Health',
    color: 'cyan',
    accentBg: 'bg-cyan-500/10',
    borderColor: 'border-cyan-500/30',
    badgeClass: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
    views: [
      { id: 'overview', name: 'IT Executive Overview', description: 'Portfolio health, escalations, decisions and support posture' },
      { id: 'portfolio', name: 'Project Portfolio', description: 'Projects, stages, ownership, timelines and delivery health' },
      { id: 'delivery', name: 'Milestones & Task Delivery', description: 'Module-level work, planned versus actual dates and updates' },
      { id: 'bottlenecks', name: 'Bottlenecks & Decisions', description: 'Risks, overdue dependencies, escalations and CEO actions' },
      { id: 'vendors', name: 'Technology Vendor Commitments', description: 'Committed deliverables, dates, support posture and interventions' },
      { id: 'weekly', name: 'Weekly IT Review', description: 'Live-data weekly reports for IT Head validation and finalisation' },
      { id: 'applications', name: 'Application Health & Uptime', description: 'Web apps, biometric endpoints, and response latencies' },
      { id: 'servers', name: 'VPS Nodes & Database Clusters', description: 'Hostinger VPS nodes, CPU, RAM, and NVMe telemetry' },
      { id: 'tickets', name: 'IT Support & Helpdesk Tickets', description: 'Hardware repair, VPN access, and account requests' },
      { id: 'security', name: 'Security Checks & SSL', description: 'SSL expiration, MongoDB backups, and firewall status' }
    ]
  },
  'CEO': {
    role: 'CEO',
    verticalName: 'Executive Cockpit',
    color: 'rose',
    accentBg: 'bg-rose-500/10',
    borderColor: 'border-rose-500/30',
    badgeClass: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    views: [
      { id: 'overview', name: 'Master Enterprise Metrics', description: 'Full revenue, headcount, SLA health, and pipeline metrics' }
    ]
  },
  'Admin': {
    role: 'Admin',
    verticalName: 'System Administration',
    color: 'violet',
    accentBg: 'bg-violet-500/10',
    borderColor: 'border-violet-500/30',
    badgeClass: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
    views: [
      { id: 'users', name: 'User Role Mappings', description: 'Assign access roles and emails' },
      { id: 'subroles', name: 'Custom Sub-Roles & Scopes', description: 'Create granular sub-roles per vertical' },
      { id: 'database', name: 'Database Maintenance', description: 'Database seeding and system controls' }
    ]
  }
};



