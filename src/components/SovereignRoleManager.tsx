import React, { useState, useEffect } from 'react';
import { UserRole, Flat, SecurityAlert } from '../types';
import {
  DemoAccount,
  getRegisteredUsers,
  updateUserRole,
  updateUserApprovalStatus,
  deleteRegisteredUser,
  getSuperAdminCount,
  saveActiveSessionUser,
  getActiveSessionUser,
} from '../data/demoAccounts';
import {
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  UserX,
  Clock,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Trash2,
  Crown,
  Key,
  Home,
  Building,
  UserCog,
  Eye,
  Sliders,
  Sparkles,
  Lock,
  Mail,
  Phone,
  Users,
} from 'lucide-react';

interface SovereignRoleManagerProps {
  currentRole?: UserRole;
  flats?: Flat[];
  onAlertGenerated?: (alert: Partial<SecurityAlert>) => void;
  onRefreshData?: () => void;
}

export const SovereignRoleManager: React.FC<SovereignRoleManagerProps> = ({
  currentRole = 'SUPER_ADMIN',
  flats = [],
  onAlertGenerated,
  onRefreshData,
}) => {
  const [users, setUsers] = useState<DemoAccount[]>(() => getRegisteredUsers());
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [selectedNewRole, setSelectedNewRole] = useState<UserRole>('RESIDENT');
  const [selectedNewFlat, setSelectedNewFlat] = useState<string>('A-101');
  const [actionSuccessMsg, setActionSuccessMsg] = useState<string | null>(null);
  const [actionErrorMsg, setActionErrorMsg] = useState<string | null>(null);

  const superAdminCount = getSuperAdminCount();

  const refreshUserList = () => {
    setUsers(getRegisteredUsers());
    if (onRefreshData) onRefreshData();
  };

  const showNotification = (msg: string, isError = false) => {
    if (isError) {
      setActionErrorMsg(msg);
      setActionSuccessMsg(null);
    } else {
      setActionSuccessMsg(msg);
      setActionErrorMsg(null);
    }
    setTimeout(() => {
      setActionSuccessMsg(null);
      setActionErrorMsg(null);
    }, 4500);
  };

  const handleRoleUpdateSubmit = (user: DemoAccount) => {
    const isPromotingToSuperAdmin = selectedNewRole === 'SUPER_ADMIN';

    const updated = updateUserRole(
      user.id,
      selectedNewRole,
      selectedNewRole === 'SUPER_ADMIN'
        ? 'Nexus AI Central Multi-Tower Director'
        : selectedNewRole === 'RESIDENT'
        ? `Resident (Flat ${selectedNewFlat})`
        : undefined,
      selectedNewRole === 'RESIDENT' ? selectedNewFlat : undefined
    );

    if (updated) {
      refreshUserList();
      setEditingUserId(null);

      if (isPromotingToSuperAdmin) {
        showNotification(
          `👑 Root Sovereignty Transferred: "${user.name}" is now designated as the Super Administrator for Nexus AI.`
        );
      } else {
        showNotification(
          `Role for "${user.name}" successfully updated to ${selectedNewRole.replace('_', ' ')}${selectedNewRole === 'RESIDENT' ? ` (Flat ${selectedNewFlat})` : ''}.`
        );
      }

      if (onAlertGenerated) {
        onAlertGenerated({
          title: isPromotingToSuperAdmin
            ? `👑 Sovereign Transfer: ${user.name} Appointed Super Administrator`
            : `Role Updated by Super Admin: ${user.name}`,
          severity: isPromotingToSuperAdmin ? 'HIGH' : 'LOW',
          type: 'ROLE_CHANGE',
          location: 'Sovereign Admin Panel',
          timestamp: 'Just now',
          details: `Role for ${user.email} was updated from ${user.role} to ${selectedNewRole} by central administration. Permissions and access privileges adjusted.`,
        });
      }
    } else {
      showNotification('Failed to update role. Please try again.', true);
    }
  };

  const handleApprovalChange = (user: DemoAccount, newStatus: 'APPROVED' | 'PENDING' | 'REJECTED') => {
    const updated = updateUserApprovalStatus(user.id, newStatus);
    if (updated) {
      refreshUserList();
      const statusLabel =
        newStatus === 'APPROVED'
          ? 'Approved & Verified'
          : newStatus === 'REJECTED'
          ? 'Rejected / Suspended'
          : 'Placed Under Review';
      showNotification(`User account for "${user.name}" is now ${statusLabel}.`);

      if (onAlertGenerated) {
        onAlertGenerated({
          title: `Account ${newStatus === 'APPROVED' ? 'Approved' : 'Status Changed'}: ${user.name}`,
          severity: newStatus === 'APPROVED' ? 'LOW' : 'HIGH',
          type: 'NEW_ACCOUNT_APPROVAL',
          location: 'Central Identity Gateway',
          timestamp: 'Just now',
          details: `Account for ${user.email} (${user.role}) was marked ${newStatus} by Super Administrator.`,
        });
      }
    }
  };

  const handleDeleteUser = (user: DemoAccount) => {
    if (user.role === 'SUPER_ADMIN') {
      showNotification('Cannot delete the root Super Administrator account.', true);
      return;
    }

    if (confirm(`Are you sure you want to remove account for ${user.name} (${user.email})? This action cannot be undone.`)) {
      const ok = deleteRegisteredUser(user.id);
      if (ok) {
        refreshUserList();
        showNotification(`Account for "${user.name}" has been permanently purged.`);
      }
    }
  };

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (u.flatNumber && u.flatNumber.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (u.designation && u.designation.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesRole = roleFilter === 'ALL' || u.role === roleFilter;
    const matchesStatus =
      statusFilter === 'ALL' ||
      (statusFilter === 'PENDING' && u.approvalStatus === 'PENDING') ||
      (statusFilter === 'APPROVED' && (u.approvalStatus === 'APPROVED' || !u.approvalStatus)) ||
      (statusFilter === 'REJECTED' && u.approvalStatus === 'REJECTED');

    return matchesSearch && matchesRole && matchesStatus;
  });

  const pendingCount = users.filter((u) => u.approvalStatus === 'PENDING').length;
  const approvedCount = users.filter((u) => u.approvalStatus === 'APPROVED' || !u.approvalStatus).length;

  return (
    <div className="space-y-6 text-slate-200">
      {/* Header Banner with Single Super Admin Policy Guarantee */}
      <div className="bg-gradient-to-r from-purple-950/60 via-slate-900 to-indigo-950/50 border border-purple-800/40 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute -right-8 -bottom-8 w-44 h-44 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-purple-950 text-purple-300 border border-purple-700/60 text-[10px] font-mono font-bold uppercase flex items-center gap-1">
                <Crown className="w-3 h-3 text-purple-400" />
                Root Authority
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-950/80 text-amber-300 border border-amber-700/60 text-[10px] font-mono font-bold flex items-center gap-1">
                <Lock className="w-3 h-3 text-amber-400" />
                1/1 Single Super Administrator Enforced
              </span>
            </div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <UserCog className="w-5 h-5 text-purple-400" />
              <span>Sovereign User & Community Role Administration</span>
            </h2>
            <p className="text-xs text-slate-400 max-w-3xl leading-relaxed">
              Nexus AI strictly enforces a <strong>Single Super Administrator Policy</strong> to prevent unauthorized privileges. As the Super Administrator, you hold sovereign authority to review every newly logged-in account, approve or reject memberships, reassign apartment allocations, and dynamically promote or demote any resident’s role.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              id="btn-refresh-user-directory"
              onClick={refreshUserList}
              className="px-3.5 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-white flex items-center gap-1.5 transition"
            >
              <RefreshCw className="w-3.5 h-3.5 text-cyan-400" />
              <span>Refresh Directory</span>
            </button>
          </div>
        </div>

        {/* Success / Error Notification Pills */}
        {actionSuccessMsg && (
          <div className="mt-4 p-3 rounded-xl bg-emerald-950/80 border border-emerald-600/80 text-emerald-200 text-xs flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{actionSuccessMsg}</span>
          </div>
        )}
        {actionErrorMsg && (
          <div className="mt-4 p-3 rounded-xl bg-rose-950/80 border border-rose-600/80 text-rose-200 text-xs flex items-center gap-2 animate-in fade-in">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{actionErrorMsg}</span>
          </div>
        )}
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-1 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-400 font-mono uppercase">Total Community Accounts</span>
            <Users className="w-4 h-4 text-slate-400" />
          </div>
          <span className="text-2xl font-bold text-white font-mono">{users.length}</span>
          <span className="text-[10px] text-slate-500 font-mono block">Registered Users & Staff</span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-1 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-400 font-mono uppercase">Super Admin Seats</span>
            <Crown className="w-4 h-4 text-purple-400" />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-2xl font-bold text-purple-400 font-mono">1 / 1</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-800 font-mono font-bold">
              LOCKED
            </span>
          </div>
          <span className="text-[10px] text-purple-300/80 font-mono block">Single Root Policy Active</span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-1 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-400 font-mono uppercase">Pending Super Admin Approvals</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="flex items-center gap-2">
            <span className={`text-2xl font-bold font-mono ${pendingCount > 0 ? 'text-amber-400 animate-pulse' : 'text-slate-400'}`}>
              {pendingCount}
            </span>
            {pendingCount > 0 && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-950 text-amber-300 border border-amber-800 font-bold">
                Action Required
              </span>
            )}
          </div>
          <span className="text-[10px] text-slate-500 font-mono block">Fraud Prevention Filter</span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-1 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-400 font-mono uppercase">Active Verified Residents</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <span className="text-2xl font-bold text-emerald-400 font-mono">{approvedCount}</span>
          <span className="text-[10px] text-emerald-400/80 font-mono block">Authorized Access</span>
        </div>
      </div>

      {/* Filter and Search Controls */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
          <input
            id="input-user-search"
            type="text"
            placeholder="Search by name, email, flat, role..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          {/* Role Filter */}
          <select
            id="select-filter-role"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-purple-500"
          >
            <option value="ALL">All Roles ({users.length})</option>
            <option value="SUPER_ADMIN">Super Administrator (1)</option>
            <option value="SOCIETY_ADMIN">Society Admin</option>
            <option value="RESIDENT">Residents</option>
            <option value="SECURITY_GUARD">Security Guards</option>
            <option value="FACILITY_MANAGER">Facility Managers</option>
            <option value="ACCOUNTANT">Accountants</option>
            <option value="MAINTENANCE_STAFF">Maintenance Staff</option>
            <option value="VISITOR">Visitors</option>
          </select>

          {/* Status Filter */}
          <select
            id="select-filter-status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-purple-500"
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING">Pending Approval ({pendingCount})</option>
            <option value="APPROVED">Approved / Active ({approvedCount})</option>
            <option value="REJECTED">Rejected / Suspended</option>
          </select>
        </div>
      </div>

      {/* Users Table / Directory */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="p-4 border-b border-slate-800 bg-slate-950/40 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-purple-400" />
            <h3 className="font-bold text-sm text-white">Community Accounts Directory ({filteredUsers.length})</h3>
          </div>
          <span className="text-[11px] text-slate-400 font-mono">
            Super Administrator Sovereign Authority Enabled
          </span>
        </div>

        <div className="divide-y divide-slate-800/80">
          {filteredUsers.length === 0 ? (
            <div className="p-12 text-center text-slate-500 space-y-2">
              <UserX className="w-8 h-8 mx-auto text-slate-600" />
              <p className="text-sm">No accounts found matching your filter criteria.</p>
            </div>
          ) : (
            filteredUsers.map((user) => {
              const isSuperAdmin = user.role === 'SUPER_ADMIN';
              const isPending = user.approvalStatus === 'PENDING';
              const isRejected = user.approvalStatus === 'REJECTED';
              const isEditing = editingUserId === user.id;

              return (
                <div
                  key={user.id}
                  className={`p-4 transition-colors ${
                    isPending
                      ? 'bg-amber-950/20 hover:bg-amber-950/30'
                      : isSuperAdmin
                      ? 'bg-purple-950/20 hover:bg-purple-950/30'
                      : 'hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    {/* User Profile Info */}
                    <div className="flex items-start sm:items-center gap-3.5">
                      <img
                        src={user.avatarUrl}
                        alt={user.name}
                        className="w-11 h-11 rounded-xl border border-slate-700 object-cover shrink-0 bg-slate-800"
                      />
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-sm text-white">{user.name}</span>
                          
                          {/* Role Badge */}
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${
                              isSuperAdmin
                                ? 'bg-purple-950 text-purple-300 border-purple-700 flex items-center gap-1'
                                : user.role === 'SOCIETY_ADMIN'
                                ? 'bg-cyan-950 text-cyan-300 border-cyan-800'
                                : user.role === 'RESIDENT'
                                ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                                : user.role === 'SECURITY_GUARD'
                                ? 'bg-amber-950 text-amber-300 border-amber-800'
                                : 'bg-slate-800 text-slate-300 border-slate-700'
                            }`}
                          >
                            {isSuperAdmin && <Crown className="w-2.5 h-2.5 text-purple-400" />}
                            {user.role.replace('_', ' ')}
                          </span>

                          {/* Approval Status Badge */}
                          {isPending ? (
                            <span className="px-2 py-0.5 rounded-full bg-amber-950 text-amber-300 border border-amber-700 text-[10px] font-bold flex items-center gap-1 animate-pulse">
                              <Clock className="w-3 h-3 text-amber-400" />
                              Pending Approval
                            </span>
                          ) : isRejected ? (
                            <span className="px-2 py-0.5 rounded-full bg-rose-950 text-rose-300 border border-rose-700 text-[10px] font-bold flex items-center gap-1">
                              <UserX className="w-3 h-3 text-rose-400" />
                              Suspended / Rejected
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-950/60 text-emerald-400 border border-emerald-800/60 text-[10px] font-bold flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                              Approved
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 font-mono">
                          <span className="flex items-center gap-1">
                            <Mail className="w-3 h-3 text-slate-500" /> {user.email}
                          </span>
                          {user.phone && (
                            <span className="flex items-center gap-1">
                              <Phone className="w-3 h-3 text-slate-500" /> {user.phone}
                            </span>
                          )}
                          {user.flatNumber && (
                            <span className="flex items-center gap-1 text-emerald-400 font-bold">
                              <Home className="w-3 h-3" /> Flat {user.flatNumber}
                            </span>
                          )}
                          {user.station && (
                            <span className="flex items-center gap-1 text-amber-400">
                              <Building className="w-3 h-3" /> {user.station}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Actions & Role Changer Controls */}
                    <div className="flex flex-wrap items-center gap-2 self-end lg:self-center">
                      {/* Approval Quick Actions for Pending Users */}
                      {isPending && (
                        <>
                          <button
                            id={`btn-approve-${user.id}`}
                            onClick={() => handleApprovalChange(user, 'APPROVED')}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold text-xs flex items-center gap-1 shadow-lg shadow-emerald-950/40 transition"
                          >
                            <UserCheck className="w-3.5 h-3.5" />
                            <span>Approve Account</span>
                          </button>
                          <button
                            id={`btn-reject-${user.id}`}
                            onClick={() => handleApprovalChange(user, 'REJECTED')}
                            className="px-3 py-1.5 rounded-lg bg-rose-900/80 hover:bg-rose-800 border border-rose-700 text-rose-200 font-bold text-xs flex items-center gap-1 transition"
                          >
                            <UserX className="w-3.5 h-3.5" />
                            <span>Reject / Block</span>
                          </button>
                        </>
                      )}

                      {/* Role Modifier Button */}
                      {!isSuperAdmin && (
                        <button
                          id={`btn-toggle-edit-role-${user.id}`}
                          onClick={() => {
                            if (isEditing) {
                              setEditingUserId(null);
                            } else {
                              setEditingUserId(user.id);
                              setSelectedNewRole(user.role);
                              setSelectedNewFlat(user.flatNumber || 'A-101');
                            }
                          }}
                          className={`px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1 transition ${
                            isEditing
                              ? 'bg-purple-600 text-white border-purple-500'
                              : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200'
                          }`}
                        >
                          <UserCog className="w-3.5 h-3.5 text-purple-400" />
                          <span>{isEditing ? 'Cancel Edit' : 'Change Role / Flat'}</span>
                        </button>
                      )}

                      {/* Delete Account (Only for Non-Super Admin) */}
                      {!isSuperAdmin && (
                        <button
                          id={`btn-delete-user-${user.id}`}
                          onClick={() => handleDeleteUser(user)}
                          title="Purge User Account"
                          className="p-2 rounded-lg bg-slate-900 hover:bg-rose-950/80 border border-slate-800 hover:border-rose-700 text-slate-500 hover:text-rose-300 transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}

                      {isSuperAdmin && (
                        <span className="px-3 py-1 rounded-lg bg-purple-950/60 border border-purple-800 text-[11px] text-purple-300 font-mono">
                          Root Sovereign
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Inline Role & Flat Modifier Dropdown Form */}
                  {isEditing && (
                    <div className="mt-4 p-4 rounded-xl bg-slate-950 border border-purple-800/80 space-y-3 animate-in fade-in">
                      <div className="text-xs font-bold text-purple-300 flex items-center gap-1.5">
                        <Key className="w-4 h-4 text-purple-400" />
                        <span>Reassign Sovereign Role for {user.name}</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                            New Role Assignment
                          </label>
                          <select
                            id={`select-new-role-${user.id}`}
                            value={selectedNewRole}
                            onChange={(e) => setSelectedNewRole(e.target.value as UserRole)}
                            className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-purple-500"
                          >
                            <option value="RESIDENT">Resident (Flat Owner/Tenant)</option>
                            <option value="SOCIETY_ADMIN">Society Admin / RWA Board</option>
                            <option value="SECURITY_GUARD">Security Guard / Gate Officer</option>
                            <option value="FACILITY_MANAGER">Facility & Utilities Manager</option>
                            <option value="ACCOUNTANT">Accountant / Treasurer</option>
                            <option value="MAINTENANCE_STAFF">Maintenance & IoT Tech</option>
                            <option value="SUPER_ADMIN">👑 Super Administrator (Transfer Sovereignty)</option>
                            <option value="VISITOR">Visitor / Guest</option>
                          </select>
                        </div>

                        {selectedNewRole === 'SUPER_ADMIN' && (
                          <div className="sm:col-span-2 p-2.5 rounded-lg bg-purple-950/60 border border-purple-800 text-[11px] space-y-1">
                            <div className="flex items-center gap-1.5 text-purple-300 font-bold">
                              <Crown className="w-3.5 h-3.5 text-purple-400" />
                              <span>Master Root Sovereignty Transfer</span>
                            </div>
                            <p className="text-slate-300 leading-relaxed text-[10px]">
                              Reassigning <strong>{user.name}</strong> as Super Administrator will grant them full master governance over all towers, hardware overrides, and role management.
                            </p>
                          </div>
                        )}

                        {selectedNewRole === 'RESIDENT' && (
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                              Assigned Apartment / Flat
                            </label>
                            <input
                              id={`input-new-flat-${user.id}`}
                              type="text"
                              placeholder="e.g. A-101 or B-402"
                              value={selectedNewFlat}
                              onChange={(e) => setSelectedNewFlat(e.target.value.toUpperCase())}
                              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-purple-500"
                            />
                          </div>
                        )}

                        <div className="flex items-end gap-2">
                          <button
                            id={`btn-save-role-change-${user.id}`}
                            onClick={() => handleRoleUpdateSubmit(user)}
                            className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-lg text-xs flex items-center gap-1 shadow-lg shadow-purple-950/50"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Apply Changes</span>
                          </button>
                          <button
                            onClick={() => setEditingUserId(null)}
                            className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-400 rounded-lg text-xs"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
