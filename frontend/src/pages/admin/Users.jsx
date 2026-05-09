import { useEffect, useState } from 'react';
import { usersAPI } from '../../api';
import PageWrapper from '../../components/PageWrapper';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import AdminLayout from '../../components/admin/AdminLayout';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { mockUsers } from '../../mock/users';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', role: 'intern', department: '' });
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [pendingApprovals, setPendingApprovals] = useState([
    { name: 'Marcus Thorne', role: 'intern', department: 'Engineering', time: '2 hours ago', email: 'marcus.thorne@movicloudlabs.com' },
    { name: 'Elena Vance', role: 'intern', department: 'Design', time: '5 hours ago', email: 'elena.vance@movicloudlabs.com' },
  ]);

  useEffect(() => {
    // In a real app, we'd fetch from API. For now, seeding with our rich mock data.
    const load = async () => {
      setLoading(true);
      try {
        const r = await usersAPI.getAll();
        // Merge real users with our rich mock users for a better UI experience
        const apiUsers = r.data.data || [];
        const merged = [...mockUsers, ...apiUsers.filter(u => !mockUsers.find(m => m.email === u.email))];
        setUsers(merged);
      } catch (err) {
        setUsers(mockUsers);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filteredUsers = users.filter(u => {
    const matchesSearch = u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.department?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const openCreate = () => { setEditUser(null); setForm({ name: '', email: '', role: 'intern', department: '' }); setModal(true); };
  const openEdit = (u) => { setEditUser(u); setForm({ name: u.name, email: u.email, role: u.role, department: u.department || '' }); setModal(true); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editUser) {
        const res = await usersAPI.update(editUser._id, form);
        setUsers(p => p.map(u => u._id === editUser._id ? { ...u, ...res.data.data } : u));
        toast.success('User synchronized');
      } else {
        const res = await usersAPI.create({ ...form, password: 'Password@123' });
        setUsers(p => [res.data.data, ...p]);
        toast.success('Identity created');
      }
      setModal(false);
    } catch (err) { toast.error(err.response?.data?.message || 'Transaction failed'); }
  };
  const deleteUser = async (id) => {
    if (!confirm('Are you sure you want to terminate this user session?')) return;
    try {
      await usersAPI.delete(id);
      setUsers(p => p.filter(u => u._id !== id));
      toast.success('Identity removed');
    } catch (err) {
      toast.error('Termination failed');
    }
  };

  const handleApproveProvisioning = async (req) => {
      const toastId = toast.loading(`Provisioning ${req.name}...`);
      try {
          // Simulate API call
          await new Promise(r => setTimeout(r, 1200));
          const newUser = {
              _id: `u-${Date.now()}`,
              name: req.name,
              email: req.email,
              role: req.role,
              department: req.department,
              status: 'active',
              lastActive: 'Just now',
              projects: []
          };
          setUsers(p => [newUser, ...p]);
          setPendingApprovals(p => p.filter(a => a.email !== req.email));
          toast.success(`Identity provisioned for ${req.name}`, { id: toastId });
      } catch (err) {
          toast.error('Provisioning failed', { id: toastId });
      }
  };

  const actions = (
    <button onClick={openCreate} className="btn-primary px-5 py-2.5 text-sm flex items-center gap-2">
      <span className="material-symbols-outlined text-base">person_add</span>
      Provision User
    </button>
  );

  const mainContent = (
    <div className="space-y-4">
      {/* Search & Filters Bar */}
      <div className="workspace-card theme-purple border-transparent">
        <div className="relative w-full md:w-96">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-bright-sky-700 text-lg">search</span>
          <input 
            type="text" 
            placeholder="Search by name, email, or department..." 
            className="w-full bg-bright-sky-50 border border-bright-sky-100 rounded-xl pl-10 pr-4 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/20"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2 w-full md:w-auto">
          <select 
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="flex-1 md:flex-none px-4 py-2 bg-white border border-bright-sky-100 rounded-xl text-[11px] font-bold text-bright-sky-800 outline-none focus:ring-2 focus:ring-primary/20 transition-all appearance-none cursor-pointer text-center uppercase tracking-wider"
          >
            <option value="all">ALL ROLES</option>
            <option value="intern">INTERNS</option>
            <option value="hr">HR OPS</option>
            <option value="pmo">PMO LEAD</option>
            <option value="admin">SYSTEM ADMIN</option>
          </select>
        </div>
      </div>

      {/* Dense User Table */}
      <div className="workspace-card theme-mint border-transparent">
        <div className="overflow-x-auto">
          <table className="w-full table-dense">
            <thead>
              <tr className="bg-bright-sky-50/50 border-b border-bright-sky-100">
                <th className="w-8 px-4"><input type="checkbox" className="rounded" /></th>
                <th>Identity</th>
                <th>Role & Dept</th>
                <th>Linked Projects</th>
                <th>Last Active</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-bright-sky-50">
              {filteredUsers.map(u => (
                <tr key={u._id} className="hover:bg-bright-sky-50/30 transition-colors">
                  <td className="px-4"><input type="checkbox" className="rounded" /></td>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-primary/5 flex items-center justify-center text-primary font-bold text-xs">
                        {u.name[0]}
                      </div>
                      <div>
                        <p className="font-bold text-bright-sky-900">{u.name}</p>
                        <p className="text-[10px] text-bright-sky-700 font-medium">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="flex flex-col gap-1">
                      <StatusBadge status={u.role} />
                      <span className="text-[10px] font-bold text-bright-sky-700 uppercase tracking-tight ml-1">{u.department || 'General'}</span>
                    </div>
                  </td>
                  <td>
                    <div className="flex flex-wrap gap-1">
                      {u.projects?.slice(0, 2).map((p, i) => (
                        <span key={i} className="px-1.5 py-0.5 bg-bright-sky-50 text-bright-sky-800 rounded text-[9px] font-bold">{p}</span>
                      ))}
                      {u.projects?.length > 2 && <span className="text-[9px] font-bold text-bright-sky-700">+{u.projects.length - 2} more</span>}
                      {!u.projects && <span className="text-bright-sky-200 text-[10px]">None</span>}
                    </div>
                  </td>
                  <td className="text-bright-sky-700 font-medium text-[11px]">{u.lastActive || 'N/A'}</td>
                  <td>
                    <span className={`badge ${u.status === 'active' ? 'badge-done' : 'badge-overdue'}`}>
                      {u.status || (u.isActive ? 'Active' : 'Inactive')}
                    </span>
                  </td>
                  <td className="text-right">
                    <div className="flex justify-end gap-1">
                      <button onClick={() => openEdit(u)} className="p-1.5 text-bright-sky-700 hover:text-primary hover:bg-primary/5 rounded-lg transition-all">
                        <span className="material-symbols-outlined text-lg">edit</span>
                      </button>
                      <button onClick={() => deleteUser(u._id)} className="p-1.5 text-bright-sky-700 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all">
                        <span className="material-symbols-outlined text-lg">delete</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const sidebarContent = (
    <>
      {/* User Statistics */}
      <div className="context-panel-card theme-blue border-transparent">
        <h3 className="text-[10px] font-black text-bright-sky-900 uppercase tracking-widest mb-4 flex items-center gap-2">
          <span className="material-symbols-outlined text-primary text-sm">analytics</span>
          Identity Metrics
        </h3>
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 bg-bright-sky-50 rounded-2xl border border-bright-sky-100">
            <p className="text-xl font-black text-bright-sky-900 leading-none">{users.length}</p>
            <p className="text-[9px] font-bold text-bright-sky-700 uppercase mt-1">Total Identities</p>
          </div>
          <div className="p-3 bg-bright-sky-50 rounded-2xl border border-bright-sky-100">
            <p className="text-xl font-black text-emerald-600 leading-none">{users.filter(u => u.status === 'active').length}</p>
            <p className="text-[9px] font-bold text-bright-sky-700 uppercase mt-1">Active Now</p>
          </div>
        </div>
        <div className="mt-4 space-y-3">
          {['intern', 'hr', 'pmo', 'admin'].map(role => {
            const count = users.filter(u => u.role === role).length;
            const percentage = (count / users.length) * 100;
            return (
              <div key={role} className="space-y-1">
                <div className="flex justify-between text-[9px] font-black uppercase tracking-tight">
                  <span className="text-bright-sky-700">{role}s</span>
                  <span className="text-bright-sky-900">{count}</span>
                </div>
                <div className="w-full h-1 bg-bright-sky-50 rounded-full overflow-hidden">
                  <div className={`h-full bg-primary`} style={{ width: `${percentage}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Pending Approvals */}
      <div className="context-panel-card theme-orange border-transparent">
        <h3 className="text-[10px] font-black text-amber-800 uppercase tracking-widest mb-4 flex items-center gap-2">
          <span className="material-symbols-outlined text-sm">approval</span>
          Pending Provisioning
        </h3>
        <div className="space-y-3">
          {pendingApprovals.map((req, i) => (
            <div key={i} className="p-3 bg-white border border-amber-100 rounded-xl shadow-sm">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-[11px] font-bold text-bright-sky-900">{req.name}</p>
                  <p className="text-[9px] text-bright-sky-700 font-medium">{req.department} • {req.role}</p>
                </div>
                <button 
                  onClick={() => handleApproveProvisioning(req)}
                  className="text-primary text-[10px] font-black uppercase hover:underline"
                >
                  Approve
                </button>
              </div>
              <p className="text-[8px] text-bright-sky-700 mt-2 italic">Requested {req.time}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Recently Provisioned */}
      <div className="context-panel-card theme-purple border-transparent">
        <h3 className="text-[10px] font-black text-bright-sky-900 uppercase tracking-widest mb-4 flex items-center gap-2">
          <span className="material-symbols-outlined text-emerald-500 text-sm">history</span>
          Recent Provisioning
        </h3>
        <div className="space-y-3">
          {users.slice(0, 3).map((u, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-bright-sky-50 flex items-center justify-center text-[10px] font-bold text-bright-sky-700">
                {u.name[0]}
              </div>
              <div>
                <p className="text-[11px] font-bold text-bright-sky-900">{u.name}</p>
                <p className="text-[9px] text-bright-sky-700 font-medium">{u.role} • {u.department}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );

  return (
    <PageWrapper>
      <AdminLayout
        title="User Management"
        subtitle="Manage identities, roles, and platform provisioning"
        actions={actions}
        main={mainContent}
        sidebar={sidebarContent}
      />

      <Modal isOpen={modal} onClose={() => setModal(false)} title={editUser ? 'Edit Identity' : 'Provision New Identity'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-micro text-bright-sky-700 block mb-2 ml-1">Full Name</label>
              <input className="w-full bg-bright-sky-50 border border-bright-sky-100 rounded-2xl px-4 py-3 text-sm outline-none focus:ring-4 focus:ring-primary/5" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required />
            </div>
            <div>
              <label className="text-micro text-bright-sky-700 block mb-2 ml-1">Email Endpoint</label>
              <input type="email" className="w-full bg-bright-sky-50 border border-bright-sky-100 rounded-2xl px-4 py-3 text-sm outline-none focus:ring-4 focus:ring-primary/5" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} required disabled={!!editUser} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-micro text-bright-sky-700 block mb-2 ml-1">System Role</label>
              <select className="w-full bg-bright-sky-50 border border-bright-sky-100 rounded-2xl px-4 py-3 text-sm outline-none focus:ring-4 focus:ring-primary/5" value={form.role} onChange={e => setForm(p => ({ ...p, role: e.target.value }))} disabled={!!editUser}>
                {['intern', 'hr', 'pmo', 'admin'].map(r => <option key={r} value={r}>{r.toUpperCase()}</option>)}
              </select>
            </div>
            <div>
              <label className="text-micro text-bright-sky-700 block mb-2 ml-1">Department</label>
              <input className="w-full bg-bright-sky-50 border border-bright-sky-100 rounded-2xl px-4 py-3 text-sm outline-none focus:ring-4 focus:ring-primary/5" value={form.department} onChange={e => setForm(p => ({ ...p, department: e.target.value }))} />
            </div>
          </div>
          {!editUser && (
            <div className="bg-bright-sky-50 border border-bright-sky-100 rounded-2xl p-4 text-[10px] text-bright-sky-700 font-bold uppercase tracking-wider flex items-center gap-3">
              <span className="material-symbols-outlined text-lg">info</span>
              Initialization: Password@123
            </div>
          )}
          <div className="pt-2">
            <button type="submit" className="w-full btn-primary py-4 text-[11px] uppercase tracking-widest">{editUser ? 'Synchronize Identity' : 'Execute Provisioning'}</button>
          </div>
        </form>
      </Modal>
    </PageWrapper>
  );
}
