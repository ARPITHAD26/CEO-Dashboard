import React, { useState } from 'react';
import { 
  Shield, Lock, User, Eye, EyeOff, ArrowRight, CheckCircle2, 
  AlertTriangle, KeyRound, Sparkles, Database, Laptop, Users,
  GraduationCap, MapPin, Globe, Clock, Cpu, ShieldCheck
} from 'lucide-react';
import { STANDARD_USERS, authenticateUser, StandardUserCredentials } from '../data/authConfig';
import { UserAccount, Role } from '../types';

interface LoginPageProps {
  onLoginSuccess: (user: UserAccount) => void;
}

export default function LoginPage({ onLoginSuccess }: LoginPageProps) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedPreset, setSelectedPreset] = useState<string | null>(null);

  const handleLogin = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMsg(null);

    if (!identifier.trim()) {
      setErrorMsg('Please enter your standard username or email address.');
      return;
    }
    if (!password.trim()) {
      setErrorMsg('Please enter your account password.');
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      const user = authenticateUser(identifier, password);
      if (user) {
        setIsLoading(false);
        onLoginSuccess(user);
      } else {
        setIsLoading(false);
        setErrorMsg('Invalid credentials. Please verify standard username and password.');
      }
    }, 350);
  };

  const handlePresetSelect = (preset: StandardUserCredentials) => {
    setIdentifier(preset.username);
    setPassword(preset.password);
    setSelectedPreset(preset.role);
    setErrorMsg(null);
  };

  const getRoleIcon = (role: Role) => {
    switch (role) {
      case 'CEO': return Database;
      case 'Admin': return Shield;
      case 'Procurement Head': return Cpu;
      case 'Finance Head': return Clock;
      case 'BD Head': return Globe;
      case 'HR Head': return Users;
      case 'Operations Head': return MapPin;
      case 'Training Head': return GraduationCap;
      case 'IT Head': return Laptop;
      default: return ShieldCheck;
    }
  };

  const fullAccessUsers = STANDARD_USERS.filter(u => u.fullAccess);
  const restrictedUsers = STANDARD_USERS.filter(u => !u.fullAccess);

  return (
    <div className="min-h-screen bg-[#05070A] text-slate-200 flex flex-col justify-between relative overflow-x-hidden">
      {/* Background ambient decorative grid and glows */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0B0F19_1px,transparent_1px),linear-gradient(to_bottom,#0B0F19_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-40 pointer-events-none" />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-cyan-500/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-1/3 left-1/4 w-[400px] h-[300px] bg-rose-500/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Top Header Bar */}
      <header className="relative z-10 border-b border-slate-800/80 bg-[#0B0F19]/60 backdrop-blur-md px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-tr from-cyan-500 to-rose-600 rounded-xl shadow-[0_0_15px_rgba(6,182,212,0.3)] shrink-0">
            <Shield className="w-5 h-5 text-slate-950 font-bold" />
          </div>
          <div>
            <span className="text-[10px] font-mono font-bold tracking-widest text-cyan-400 uppercase block">
              SPOORTHY INTEGRATED COMMAND
            </span>
            <span className="text-sm font-black font-display tracking-tight text-slate-100">
              EXECUTIVE DSS COCKPIT
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900/80 border border-slate-800 text-[11px] font-mono text-slate-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>RBAC ACCESS ENFORCED</span>
          </div>
          <div className="text-xs font-mono text-slate-500">
            v2.4 Enterprise
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="relative z-10 max-w-7xl w-full mx-auto px-4 py-8 flex-1 flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Login Form */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="bg-[#0B0F19]/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.6)] backdrop-blur-xl relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-500 via-indigo-500 to-rose-500" />
              
              <div className="mb-6">
                <div className="flex items-center gap-2 mb-2">
                  <div className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                    <KeyRound className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-bold">
                    Secure Session Portal
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold font-display text-slate-100 tracking-tight">
                  Sign In to Dashboard
                </h2>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  Authenticate using standard role credentials. Access privileges are strictly isolated per role assignment.
                </p>
              </div>

              {/* Error Message */}
              {errorMsg && (
                <div className="mb-5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2.5 animate-fadeIn">
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <span className="leading-snug">{errorMsg}</span>
                </div>
              )}

              {/* Login Form */}
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                    Standard Username or Email
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                      <User className="w-4 h-4" />
                    </div>
                    <input
                      id="login-username"
                      type="text"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="e.g. admin, ceo, finance, hr"
                      className="w-full bg-[#161B2A]/90 border border-slate-700/80 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/50 transition font-mono"
                      autoComplete="username"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter standard password"
                      className="w-full bg-[#161B2A]/90 border border-slate-700/80 rounded-xl pl-10 pr-11 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/50 transition font-mono"
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-500 hover:text-slate-300 transition"
                      tabIndex={-1}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {selectedPreset && (
                  <div className="text-[11px] font-mono text-cyan-400 flex items-center gap-1.5 pt-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Selected preset: <strong>{selectedPreset}</strong></span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  id="login-submit-btn"
                  className="w-full mt-2 py-3 px-4 rounded-xl bg-gradient-to-r from-cyan-500 via-sky-500 to-indigo-600 hover:from-cyan-400 hover:via-sky-400 hover:to-indigo-500 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 transition duration-200 shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:shadow-[0_0_25px_rgba(6,182,212,0.4)] active:scale-[0.99] disabled:opacity-50 cursor-pointer font-sans"
                >
                  {isLoading ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                      <span>Authenticating Credentials...</span>
                    </span>
                  ) : (
                    <>
                      <span>Enter Executive Cockpit</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              {/* Security Rule Card */}
              <div className="mt-6 pt-5 border-t border-slate-800 text-[11px] text-slate-400 space-y-2">
                <div className="flex items-center gap-2 text-slate-300 font-mono text-[10px] font-bold uppercase tracking-wider">
                  <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Access Matrix Notice</span>
                </div>
                <p className="leading-relaxed text-slate-400 text-[11px]">
                  <strong>Admin &amp; CEO:</strong> Granted full unrestricted privileges to view all 9 operational pages and sub-modules.
                </p>
                <p className="leading-relaxed text-slate-500 text-[10.5px]">
                  <strong>Department Heads:</strong> Restricted to view and operate exclusively within their designated operational radar.
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Standard Roles & Quick Credentials Selector */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            
            {/* Header info */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-cyan-400" />
                  <h3 className="text-base font-bold text-slate-100 font-display">
                    Standard Role Credentials
                  </h3>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Click any standard persona below to auto-fill the login form instantly.
                </p>
              </div>
              <span className="text-[11px] font-mono text-slate-500 bg-slate-900 border border-slate-800 px-3 py-1 rounded-full self-start">
                9 Standard Personas
              </span>
            </div>

            {/* Section 1: Full Access Roles */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-emerald-400">
                  Tier 1: Full Unrestricted Access (All Pages &amp; Modules)
                </span>
                <div className="h-px flex-1 bg-gradient-to-r from-emerald-500/30 to-transparent" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {fullAccessUsers.map((user) => {
                  const Icon = getRoleIcon(user.role);
                  const isSelected = selectedPreset === user.role;
                  return (
                    <div
                      key={user.role}
                      onClick={() => handlePresetSelect(user)}
                      className={`group p-4 rounded-2xl border transition duration-200 cursor-pointer relative overflow-hidden ${
                        isSelected 
                          ? 'bg-[#161B2A] border-cyan-400/80 shadow-[0_0_20px_rgba(6,182,212,0.2)]' 
                          : 'bg-[#0B0F19]/80 border-slate-800/90 hover:border-slate-700 hover:bg-[#161B2A]/60'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2.5">
                          <div className={`p-2 rounded-xl bg-gradient-to-tr ${user.color} text-white shadow-md`}>
                            <Icon className="w-4 h-4" />
                          </div>
                          <div>
                            <h4 className="text-xs font-bold text-slate-100 group-hover:text-cyan-300 transition">
                              {user.role}
                            </h4>
                            <span className="text-[10px] text-slate-400 block truncate max-w-[150px]">
                              {user.name}
                            </span>
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shrink-0">
                          ALL PAGES
                        </span>
                      </div>

                      <p className="text-[10.5px] text-slate-400 leading-snug line-clamp-1 mb-2.5">
                        {user.description}
                      </p>

                      <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-[10px] font-mono">
                        <div className="flex items-center gap-2 text-slate-400">
                          <span>User: <strong className="text-slate-200">{user.username}</strong></span>
                          <span>•</span>
                          <span>Pass: <strong className="text-slate-200">{user.password}</strong></span>
                        </div>
                        <span className="text-cyan-400 group-hover:translate-x-0.5 transition font-semibold text-[10px]">
                          Select →
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Section 2: Restricted Departmental Heads */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-amber-400">
                  Tier 2: Role-Restricted Access (Assigned Vertical Only)
                </span>
                <div className="h-px flex-1 bg-gradient-to-r from-amber-500/30 to-transparent" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {restrictedUsers.map((user) => {
                  const Icon = getRoleIcon(user.role);
                  const isSelected = selectedPreset === user.role;
                  return (
                    <div
                      key={user.role}
                      onClick={() => handlePresetSelect(user)}
                      className={`group p-3.5 rounded-2xl border transition duration-200 cursor-pointer flex flex-col justify-between ${
                        isSelected 
                          ? 'bg-[#161B2A] border-amber-400/80 shadow-[0_0_20px_rgba(245,158,11,0.15)]' 
                          : 'bg-[#0B0F19]/70 border-slate-800/80 hover:border-slate-700 hover:bg-[#161B2A]/50'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-1 mb-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <div className={`p-1.5 rounded-lg bg-gradient-to-tr ${user.color} text-white shrink-0`}>
                              <Icon className="w-3.5 h-3.5" />
                            </div>
                            <h4 className="text-xs font-bold text-slate-200 truncate group-hover:text-amber-300 transition">
                              {user.role}
                            </h4>
                          </div>
                        </div>

                        <span className="inline-block px-1.5 py-0.5 rounded text-[8.5px] font-mono font-bold uppercase bg-amber-500/10 text-amber-300 border border-amber-500/20 mb-2 truncate max-w-full">
                          Restricted: {user.role.replace(' Head', '')} Only
                        </span>

                        <p className="text-[10px] text-slate-400 line-clamp-2 leading-relaxed mb-3">
                          {user.description}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-slate-800/70 text-[9.5px] font-mono flex items-center justify-between">
                        <span className="text-slate-400">
                          <strong className="text-slate-200">{user.username}</strong> / {user.password}
                        </span>
                        <span className="text-amber-400 group-hover:translate-x-0.5 transition font-semibold text-[9px]">
                          Fill →
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-slate-800/80 bg-[#0B0F19]/80 backdrop-blur-md px-6 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] font-mono text-slate-500">
        <div>
          Spoorthy Integrated Executive DSS · Strict Multi-Tenant RBAC Security System
        </div>
        <div className="flex items-center gap-4">
          <span>Enterprise Confidential</span>
          <span>•</span>
          <span>Security Protocol 800-53</span>
        </div>
      </footer>
    </div>
  );
}
