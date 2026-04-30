import { useState, useEffect, useCallback } from 'react';
import { PlusIcon, PencilSquareIcon, TrashIcon, BuildingOfficeIcon } from '@heroicons/react/24/outline';
import { departmentAPI } from '../api';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';

const fmt = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);

function DepartmentForm({ initial, onSubmit, onClose }) {
  const [name, setName]     = useState(initial?.name || '');
  const [error, setError]   = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim()) { setError('Department name is required'); return; }
    setSaving(true);
    try {
      await onSubmit({ name: name.trim() });
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.errors?.[0] || 'Save failed');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl">{error}</div>
      )}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">Department Name</label>
        <input
          value={name} onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Engineering"
          autoFocus
          className={`w-full px-3.5 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-shadow ${error ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-gray-50'}`}
        />
      </div>
      <div className="flex gap-3 pt-2">
        <button type="submit" disabled={saving}
          className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white py-2.5 rounded-xl text-sm font-semibold transition-colors">
          {saving ? 'Saving…' : initial ? 'Update Department' : 'Add Department'}
        </button>
        <button type="button" onClick={onClose}
          className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2.5 rounded-xl text-sm font-medium transition-colors">
          Cancel
        </button>
      </div>
    </form>
  );
}

const COLORS = ['bg-indigo-500','bg-violet-500','bg-emerald-500','bg-amber-500','bg-rose-500','bg-cyan-500','bg-pink-500','bg-teal-500'];

export default function Departments() {
  const { showToast } = useToast();
  const [rows, setRows]           = useState([]);
  const [loading, setLoading]     = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing]     = useState(null);
  const [deleteId, setDeleteId]   = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [cntRes, avgRes] = await Promise.all([
        departmentAPI.employeeCount(),
        departmentAPI.avgSalary(),
      ]);
      const merged = cntRes.data.map((d) => {
        const avg = avgRes.data.find((a) => a.id === d.id);
        return { ...d, avg_salary: avg?.avg_salary || 0 };
      });
      setRows(merged);
    } catch { showToast('Failed to load departments', 'error'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, []);

  function openCreate() { setEditing(null); setModalOpen(true); }
  function openEdit(d)  { setEditing(d);    setModalOpen(true); }
  function closeModal() { setModalOpen(false); setEditing(null); }

  async function handleSubmit(payload) {
    if (editing) {
      await departmentAPI.update(editing.id, payload);
      showToast('Department updated');
    } else {
      await departmentAPI.create(payload);
      showToast('Department added');
    }
    closeModal();
    fetchData();
  }

  async function handleDelete(id) {
    try {
      await departmentAPI.delete(id);
      showToast('Department deleted');
      setDeleteId(null);
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Delete failed', 'error');
    }
  }

  const totalEmployees = rows.reduce((s, d) => s + Number(d.employee_count || 0), 0);

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Departments</h1>
          <p className="text-gray-500 text-sm mt-1">
            {loading ? 'Loading…' : `${rows.length} departments · ${totalEmployees} employees total`}
          </p>
        </div>
        <button onClick={openCreate}
          className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors shadow-sm">
          <PlusIcon className="w-4 h-4" />
          Add Department
        </button>
      </div>

      {/* Cards grid */}
      {!loading && rows.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 mb-8">
          {rows.map((d, i) => (
            <div key={d.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center gap-4">
              <div className={`w-11 h-11 rounded-xl ${COLORS[i % COLORS.length]} flex items-center justify-center shrink-0`}>
                <BuildingOfficeIcon className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900 truncate">{d.name}</p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {d.employee_count ?? 0} employees · {d.avg_salary ? fmt(d.avg_salary) + ' avg' : 'no salary data'}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">#</th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Name</th>
              <th className="px-6 py-3.5 text-center text-xs font-semibold text-gray-500 uppercase tracking-wide">Employees</th>
              <th className="px-6 py-3.5 text-right text-xs font-semibold text-gray-500 uppercase tracking-wide">Avg Salary</th>
              <th className="px-6 py-3.5 text-right text-xs font-semibold text-gray-500 uppercase tracking-wide">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              <tr><td colSpan={5} className="py-20 text-center">
                <div className="inline-block w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
              </td></tr>
            ) : rows.length === 0 ? (
              <tr><td colSpan={5} className="py-20 text-center">
                <BuildingOfficeIcon className="w-10 h-10 mx-auto mb-2 text-gray-300" />
                <p className="text-gray-400 text-sm">No departments yet</p>
                <button onClick={openCreate} className="mt-3 text-indigo-600 text-sm font-medium hover:underline">Add your first department</button>
              </td></tr>
            ) : rows.map((d, i) => (
              <tr key={d.id} className="hover:bg-slate-50/60 transition-colors">
                <td className="px-6 py-4">
                  <span className={`inline-flex w-7 h-7 rounded-lg ${COLORS[i % COLORS.length]} items-center justify-center text-white text-xs font-bold`}>
                    {i + 1}
                  </span>
                </td>
                <td className="px-6 py-4 font-medium text-gray-900">{d.name}</td>
                <td className="px-6 py-4 text-center">
                  <span className="inline-flex px-2.5 py-1 rounded-lg text-xs font-semibold bg-indigo-50 text-indigo-700">
                    {d.employee_count ?? 0}
                  </span>
                </td>
                <td className="px-6 py-4 text-right font-medium text-gray-900">
                  {d.avg_salary ? fmt(d.avg_salary) : <span className="text-gray-400">—</span>}
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center justify-end gap-1">
                    {deleteId === d.id ? (
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-500 mr-1">Are you sure?</span>
                        <button onClick={() => handleDelete(d.id)}
                          className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-medium rounded-lg transition-colors">
                          Delete
                        </button>
                        <button onClick={() => setDeleteId(null)}
                          className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-medium rounded-lg transition-colors">
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <>
                        <button onClick={() => openEdit(d)}
                          className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="Edit">
                          <PencilSquareIcon className="w-4 h-4" />
                        </button>
                        <button onClick={() => setDeleteId(d.id)}
                          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Delete">
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={modalOpen} onClose={closeModal} size="sm" title={editing ? 'Edit Department' : 'Add Department'}>
        <DepartmentForm initial={editing} onSubmit={handleSubmit} onClose={closeModal} />
      </Modal>
    </div>
  );
}
