import { useEffect, useState } from 'react';
import { paymentsAPI, usersAPI } from '../../api';
import PageWrapper from '../../components/PageWrapper';
import LoadingSpinner from '../../components/LoadingSpinner';
import Modal from '../../components/Modal';
import AdminLayout from '../../components/admin/AdminLayout';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { mockPayments } from '../../mock/payments';
import { mockRevenueStats } from '../../mock/adminData';

const STATUS_STYLES = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  rejected: 'bg-red-50 text-red-600 border-red-200',
};

const TYPE_ICONS = {
  Stipend: 'payments',
  Bonus: 'card_giftcard',
  Reimbursement: 'receipt_long',
};

export default function AdminPayments() {
  const [payments, setPayments] = useState([]);
  const [interns, setInterns] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPayment, setEditingPayment] = useState(null);
  const [form, setForm] = useState({ internId: '', amount: '', description: '', status: 'pending', type: 'Stipend' });
  const [saving, setSaving] = useState(false);
  const [filterMode, setFilterMode] = useState('all'); // all, delinquency

  const loadData = async () => {
    setLoading(true);
    try {
      const [resPayments, resUsers] = await Promise.all([
        paymentsAPI.getAll(),
        usersAPI.getAll({ role: 'intern' })
      ]);
      // Merge with mock data for density
      const apiPayments = resPayments.data?.data || [];
      const merged = [...mockPayments, ...apiPayments.filter(p => !mockPayments.find(m => m._id === p._id))];
      setPayments(merged);
      setInterns(resUsers.data?.data || []);
    } catch {
      setPayments(mockPayments);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const openModal = (payment = null) => {
    setEditingPayment(payment);
    if (payment) {
      setForm({
        internId: payment.user?._id || '',
        amount: payment.amount || '',
        description: payment.description || '',
        status: payment.status || 'pending',
        type: payment.type || 'Stipend'
      });
    } else {
      setForm({ internId: '', amount: '', description: '', status: 'pending', type: 'Stipend' });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingPayment(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingPayment) {
        await paymentsAPI.update(editingPayment._id, form);
        toast.success('Transaction synchronized');
      } else {
        await paymentsAPI.create(form);
        toast.success('Invoice provisioned');
      }
      closeModal();
      loadData();
    } catch (err) {
      toast.error('Transaction failed');
    } finally {
      setSaving(false);
    }
  };

  const actions = (
    <div className="flex gap-2">
      {filterMode === 'delinquency' && (
        <button onClick={() => setFilterMode('all')} className="bg-bright-sky-100 text-bright-sky-700 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-bright-sky-200 transition-all flex items-center gap-2">
          <span className="material-symbols-outlined text-base">list</span>
          Clear Filter
        </button>
      )}
      <button onClick={() => openModal()} className="btn-primary text-[11px] px-6 py-3 uppercase tracking-widest flex items-center gap-2">
        <span className="material-symbols-outlined text-base">add_card</span>
        Execute New Payment
      </button>
    </div>
  );

  const mainContent = (
    <div className="space-y-6">
      {/* Finance Summary Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="workspace-card bg-bright-sky-900 text-white border-none shadow-xl shadow-bright-sky-100 flex flex-col justify-between h-[140px] relative overflow-hidden group">
          <div className="relative z-10">
            <p className="text-micro opacity-60">Consolidated Disbursements</p>
            <p className="text-3xl font-black mt-1">₹{mockRevenueStats.totalPaid.toLocaleString()}</p>
          </div>
          <div className="relative z-10 flex items-end justify-between">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold bg-white/10 px-2 py-1 rounded-lg">FY 2026</span>
              <span className="text-[10px] font-bold text-emerald-400 flex items-center gap-0.5">
                <span className="material-symbols-outlined text-xs">trending_up</span>
                {mockRevenueStats.growth}
              </span>
            </div>
            <div className="flex gap-1 items-end h-8">
              {[40, 70, 45, 90, 65, 80].map((h, i) => (
                <div key={i} className="w-1.5 bg-white/20 rounded-t-sm transition-all group-hover:bg-white/40" style={{ height: `${h}%` }} />
              ))}
            </div>
          </div>
          <div className="absolute top-[-20%] right-[-10%] w-32 h-32 bg-white/5 rounded-full blur-3xl pointer-events-none" />
        </div>

        <div className="workspace-card flex flex-col justify-between h-[140px]">
          <div>
            <p className="text-micro text-bright-sky-700">Pending Authorization</p>
            <p className="text-3xl font-black text-amber-500 mt-1">₹{mockRevenueStats.pending.toLocaleString()}</p>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
              <span className="text-[10px] font-black text-bright-sky-900 uppercase tracking-tighter">
                {payments.filter(p => p.status === 'pending').length} Actions Required
              </span>
            </div>
            <span className="text-[10px] font-bold text-slate-400 tracking-tight">Avg. 2.4 days</span>
          </div>
        </div>

        <div className="workspace-card flex flex-col justify-between h-[140px]">
          <div>
            <p className="text-micro text-bright-sky-700">Overdue Liabilities</p>
            <p className="text-3xl font-black text-rose-500 mt-1">₹{mockRevenueStats.overdue.toLocaleString()}</p>
          </div>
          <div className="flex items-center justify-between">
            <button 
              onClick={() => setFilterMode('delinquency')}
              className={`text-[10px] font-black uppercase tracking-widest transition-all ${filterMode === 'delinquency' ? 'text-indigo-600 underline' : 'text-rose-600 hover:underline'}`}
            >
              {filterMode === 'delinquency' ? 'Viewing Delinquency' : 'Review Delinquency'}
            </button>
            <div className="flex gap-0.5">
              {[20, 40, 30, 50].map((h, i) => (
                <div key={i} className="w-1 bg-rose-100 rounded-full" style={{ height: `${h}%` }} />
              ))}
            </div>
          </div>
        </div>

        <div className="workspace-card flex flex-col justify-between h-[140px] border-dashed border-2 bg-bright-sky-50/30">
          <div>
            <p className="text-micro text-bright-sky-700">Operational ROI</p>
            <p className="text-3xl font-black text-indigo-600 mt-1">24.8%</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold bg-indigo-100 text-indigo-700 px-2 py-1 rounded-lg">+4.2% vs Q1</span>
            <span className="material-symbols-outlined text-indigo-300 text-base">analytics</span>
          </div>
        </div>
      </div>

      {/* Transactions Management Feed */}
      <div className="workspace-card p-0 overflow-hidden">
        <div className="px-6 py-4 border-b border-bright-sky-50 flex items-center justify-between bg-bright-sky-50/30">
          <h3 className="text-xs font-black text-bright-sky-900 uppercase tracking-widest">
            {filterMode === 'delinquency' ? 'Delinquency & High-Risk Ledger' : 'Master Transaction Ledger'}
          </h3>
          <div className="flex gap-2">
            <button className="px-3 py-1.5 bg-white border border-bright-sky-100 rounded-lg text-[10px] font-bold text-bright-sky-800">Filters</button>
            <button className="px-3 py-1.5 bg-white border border-bright-sky-100 rounded-lg text-[10px] font-bold text-bright-sky-800">Audit Trail</button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full table-dense">
            <thead>
              <tr className="bg-white">
                <th>Entity</th>
                <th>Type</th>
                <th>Description</th>
                <th>Amount</th>
                <th>Timeline</th>
                <th>Status</th>
                <th className="text-right">Ops</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-bright-sky-50">
              {payments
                .filter(p => filterMode === 'all' || p.status === 'rejected' || p.status === 'overdue')
                .map(p => (
                <tr key={p._id} className={`hover:bg-bright-sky-50/50 transition-colors ${filterMode === 'delinquency' ? 'bg-rose-50/20' : ''}`}>
                  <td>
                    <div>
                      <p className="font-bold text-bright-sky-900">{p.user?.name || 'Unknown'}</p>
                      <p className="text-[9px] text-bright-sky-700 font-medium uppercase tracking-tighter">{p.user?.email}</p>
                    </div>
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-bright-sky-700 text-sm">{TYPE_ICONS[p.type] || 'payments'}</span>
                      <span className="text-[10px] font-bold text-bright-sky-800 uppercase">{p.type || 'Stipend'}</span>
                    </div>
                  </td>
                  <td className="text-[11px] text-bright-sky-700 font-medium max-w-[150px] truncate">{p.description}</td>
                  <td>
                    <p className="font-black text-bright-sky-900">₹{p.amount?.toLocaleString()}</p>
                  </td>
                  <td className="text-[11px] text-bright-sky-700 font-medium">
                    {p.createdAt ? format(new Date(p.createdAt), 'MMM dd, HH:mm') : 'Pending'}
                  </td>
                  <td>
                    <span className={`badge ${p.status === 'paid' ? 'badge-done' : p.status === 'pending' ? 'badge-review' : 'badge-overdue'}`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="text-right">
                    <div className="flex justify-end gap-1">
                      <button onClick={() => openModal(p)} className="p-1.5 text-bright-sky-700 hover:text-primary hover:bg-primary/5 rounded-lg">
                        <span className="material-symbols-outlined text-lg">edit</span>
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
      {/* Finance Alerts */}
      <div className="context-panel-card bg-amber-50 border-amber-100">
        <h3 className="text-[10px] font-black text-amber-800 uppercase tracking-widest mb-4 flex items-center gap-2">
          <span className="material-symbols-outlined text-sm">notifications_active</span>
          Critical Finance Alerts
        </h3>
        <div className="space-y-3">
          <div className="p-3 bg-white border border-amber-100 rounded-xl shadow-sm">
            <p className="text-[11px] font-bold text-bright-sky-900 leading-tight">Batch #82 - 12 Stipends Pending Authorization</p>
            <p className="text-[9px] text-amber-600 font-black uppercase mt-2">Action Required Immediately</p>
          </div>
          <div className="p-3 bg-white border border-amber-100 rounded-xl shadow-sm">
            <p className="text-[11px] font-bold text-bright-sky-900 leading-tight">Tax documentation missing for 3 recipients</p>
            <p className="text-[9px] text-bright-sky-700 font-medium mt-1">Notification sent to HR</p>
          </div>
        </div>
      </div>

      {/* Upcoming Payouts Schedule */}
      <div className="context-panel-card">
        <h3 className="text-[10px] font-black text-bright-sky-900 uppercase tracking-widest mb-4 flex items-center gap-2">
          <span className="material-symbols-outlined text-sm text-indigo-500">event_upcoming</span>
          Upcoming Payout Cycles
        </h3>
        <div className="space-y-4">
          {[
            { date: 'May 10', label: 'Mid-Month Bonus Cycle', amount: '₹1,25,000' },
            { date: 'May 30', label: 'Regular Stipend Batch', amount: '₹8,40,000' },
            { date: 'Jun 15', label: 'Q2 Performance Payouts', amount: '₹4,50,000' },
          ].map((cycle, i) => (
            <div key={i} className="flex items-center justify-between pb-3 border-b border-bright-sky-50 last:border-0 last:pb-0">
              <div>
                <p className="text-[11px] font-black text-bright-sky-900">{cycle.date}</p>
                <p className="text-[9px] text-bright-sky-700 font-medium">{cycle.label}</p>
              </div>
              <p className="text-[10px] font-black text-indigo-600">{cycle.amount}</p>
            </div>
          ))}
        </div>
        <button className="w-full mt-4 py-2.5 bg-bright-sky-50 hover:bg-bright-sky-100 border border-bright-sky-100 rounded-xl text-[10px] font-black uppercase tracking-widest text-bright-sky-700 transition-all">
          Manage Payout Calendar
        </button>
      </div>

      {/* Quick Insights */}
      <div className="context-panel-card">
        <h3 className="text-[10px] font-black text-bright-sky-900 uppercase tracking-widest mb-4 flex items-center gap-2">
          <span className="material-symbols-outlined text-sm text-emerald-500">account_balance</span>
          Financial Snapshot
        </h3>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-[10px] font-bold">
              <span className="text-bright-sky-700 uppercase tracking-tight">Budget Utilization</span>
              <span className="text-bright-sky-900">68%</span>
            </div>
            <div className="w-full h-1.5 bg-bright-sky-50 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500" style={{ width: '68%' }} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-4">
            <div className="text-center p-2 rounded-xl bg-bright-sky-50">
              <p className="text-xs font-black text-bright-sky-900">42</p>
              <p className="text-[8px] font-bold text-bright-sky-700 uppercase">Paid Items</p>
            </div>
            <div className="text-center p-2 rounded-xl bg-bright-sky-50">
              <p className="text-xs font-black text-bright-sky-900">12</p>
              <p className="text-[8px] font-bold text-bright-sky-700 uppercase">Queued</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );

  return (
    <PageWrapper>
      <AdminLayout
        title="Financial Operations"
        subtitle="Manage disbursements, invoice cycles, and platform-wide payments"
        actions={actions}
        main={mainContent}
        sidebar={sidebarContent}
      />

      <Modal isOpen={isModalOpen} onClose={closeModal} title={editingPayment ? 'Synchronize Transaction' : 'Execute New Payment'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-micro text-bright-sky-700 block mb-2 ml-1">Identity (Recipient)</label>
            <select
              required
              disabled={editingPayment}
              className="w-full bg-bright-sky-50 border border-bright-sky-50 rounded-2xl px-4 py-3 text-sm outline-none focus:ring-4 focus:ring-primary/5 disabled:opacity-50"
              value={form.internId}
              onChange={e => setForm(p => ({ ...p, internId: e.target.value }))}
            >
              <option value="">Select Recipient Identity</option>
              {interns.map(i => <option key={i._id} value={i._id}>{i.name} ({i.email})</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-micro text-bright-sky-700 block mb-2 ml-1">Amount (INR)</label>
              <input
                type="number"
                required min="0" step="1"
                value={form.amount} onChange={e => setForm(p => ({ ...p, amount: e.target.value }))}
                className="w-full bg-bright-sky-50 border border-bright-sky-50 rounded-2xl px-4 py-3 text-sm outline-none focus:ring-4 focus:ring-primary/5"
                placeholder="0.00"
              />
            </div>
            <div>
              <label className="text-micro text-bright-sky-700 block mb-2 ml-1">Type</label>
              <select
                required
                className="w-full bg-bright-sky-50 border border-bright-sky-50 rounded-2xl px-4 py-3 text-sm outline-none focus:ring-4 focus:ring-primary/5"
                value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))}
              >
                <option value="Stipend">Stipend</option>
                <option value="Bonus">Performance Bonus</option>
                <option value="Reimbursement">Reimbursement</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-micro text-bright-sky-700 block mb-2 ml-1">Operational Description</label>
            <input
              type="text"
              value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
              className="w-full bg-bright-sky-50 border border-bright-sky-50 rounded-2xl px-4 py-3 text-sm outline-none focus:ring-4 focus:ring-primary/5"
              placeholder="Internal tracking description..."
            />
          </div>
          {editingPayment && (
            <div>
              <label className="text-micro text-bright-sky-700 block mb-2 ml-1">Transaction Status</label>
              <select
                value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value }))}
                className="w-full bg-bright-sky-50 border border-bright-sky-50 rounded-2xl px-4 py-3 text-sm outline-none focus:ring-4 focus:ring-primary/5"
              >
                <option value="pending">PENDING AUTHORIZATION</option>
                <option value="paid">DISBURSED / COMPLETED</option>
                <option value="rejected">REJECTED / TERMINATED</option>
              </select>
            </div>
          )}
          <div className="pt-2">
            <button type="submit" disabled={saving} className="w-full btn-primary py-4 text-[11px] uppercase tracking-widest">
              {saving ? 'Processing...' : editingPayment ? 'Confirm Modification' : 'Execute Disbursement'}
            </button>
          </div>
        </form>
      </Modal>
    </PageWrapper>
  );
}
