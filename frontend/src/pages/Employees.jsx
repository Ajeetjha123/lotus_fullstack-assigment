import { useState, useEffect, useCallback } from 'react';
import { PlusIcon, MagnifyingGlassIcon, PencilSquareIcon, TrashIcon, UsersIcon } from '@heroicons/react/24/outline';
import { employeeAPI, departmentAPI } from '../api';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';

const fmt = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);
const fmtDate = (d) => new Date(d).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });

function Avatar({ name }) {
  const colors = ['bg-indigo-100 text-indigo-700','bg-violet-100 text-violet-700','bg-emerald-100 text-emerald-700','bg-amber-100 text-amber-700','bg-rose-100 text-rose-700'];
  const idx = (name?.charCodeAt(0) || 0) % colors.length;
  return (
    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${colors[idx]}`}>
      {name?.[0]?.toUpperCase() ?? '?'}
    </div>
  );
}

const EMPTY = { name: '', email: '', department_id: '', salary: '' };

function EmployeeForm({ initial, departments, onSubmit, onClose }) {
  const [form, setForm]     = useState(initial ? { name: initial.name, email: initial.email, department_id: initial.department_id ?? '', salary: initial.salary } : EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  function set(f) { return (e) => setForm((p) => ({ ...p, [f]: e.target.value })); }

  function validate() {
    const e = {};
    if (!form.name.trim())                      e.name   = 'Name is required';
    if (!/\S+@\S+\.\S+/.test(form.email))       e.email  = 'Valid email required';
    if (!form.salary || +form.salary <= 0)       e.salary = 'Must be greater than 0';
    return e;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSaving(true);
    try {
      await onSubmit({ ...form, salary: +form.salary, department_id: form.department_id || null });
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.errors?.[0] || 'Save failed';
      setErrors({ general: msg });
    } finally {
      setSaving(false);
    }
  }

  const inputCls = (field) =>
    `w-full px-3.5 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-shadow ${errors[field] ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-gray-50'}`;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {errors.general && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl">{errors.general}</div>
      )}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
        <input value={form.name} onChange={set('name')} placeholder="Jane Doe" className={inputCls('name')} />
        {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
        <input type="email" value={form.email} onChange={set('email')} placeholder="jane@company.com" className={inputCls('email')} />
        {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email}</p>}
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">Department</label>
        <select value={form.department_id} onChange={set('department_id')} className="w-full px-3.5 py-2.5 border border-gray-200 bg-gray-50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
          <option value="">— Unassigned —</option>
          {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">Salary (₹)</label>
        <input type="number" min="1" step="1" value={form.salary} onChange={set('salary')} placeholder="e.g. 500000" className={inputCls('salary')} />
        {errors.salary && <p className="mt-1 text-xs text-red-500">{errors.salary}</p>}
      </div>
      <div className="flex gap-3 pt-2">
        <button type="submit" disabled={saving}
          className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white py-2.5 rounded-xl text-sm font-semibold transition-colors">
          {saving ? 'Saving…' : initial ? 'Update Employee' : 'Add Employee'}
        </button>
        <button type="button" onClick={onClose}
          className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2.5 rounded-xl text-sm font-medium transition-colors">
          Cancel
        </button>
      </div>
    </form>
  );
}

export default function Employees() {
  const { showToast }        = useToast();
  const [employees, setEmployees]     = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading]         = useState(true);
  const [search, setSearch]           = useState('');
  const [modalOpen, setModalOpen]     = useState(false);
  const [editing, setEditing]         = useState(null);
  const [deleteId, setDeleteId]       = useState(null);

  const filtered = employees.filter((e) => {
    const q = search.toLowerCase();
    return e.name.toLowerCase().includes(q) || e.email.toLowerCase().includes(q) || (e.department?.name || '').toLowerCase().includes(q);
  });

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await employeeAPI.getAll();
      setEmployees(data);
    } catch { showToast('Failed to load employees', 'error'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    fetchEmployees();
    departmentAPI.getAll().then((r) => setDepartments(r.data)).catch(() => {});
  }, []);

  function openCreate() { setEditing(null); setModalOpen(true); }
  function openEdit(emp) { setEditing(emp); setModalOpen(true); }
  function closeModal() { setModalOpen(false); setEditing(null); }

  async function handleSubmit(payload) {
    if (editing) {
      await employeeAPI.update(editing.id, payload);
      showToast('Employee updated successfully');
    } else {
      await employeeAPI.create(payload);
      showToast('Employee added successfully');
    }
    closeModal();
    fetchEmployees();
  }

  async function handleDelete(id) {
    try {
      await employeeAPI.delete(id);
      showToast('Employee removed');
      setDeleteId(null);
      fetchEmployees();
    } catch (err) {
      showToast(err.response?.data?.message || 'Delete failed', 'error');
    }
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Employees</h1>
          <p className="text-gray-500 text-sm mt-1">
            {loading ? 'Loading…' : `${employees.length} total · ${filtered.length} shown`}
          </p>
        </div>
        <button onClick={openCreate}
          className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors shadow-sm">
          <PlusIcon className="w-4 h-4" />
          Add Employee
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-5">
        <MagnifyingGlassIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, email or department…"
          className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm"
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Employee</th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Department</th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Salary</th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Joined</th>
              <th className="px-6 py-3.5 text-right text-xs font-semibold text-gray-500 uppercase tracking-wide">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              <tr><td colSpan={5} className="py-20 text-center">
                <div className="inline-block w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
              </td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={5} className="py-20 text-center">
                <UsersIcon className="w-10 h-10 mx-auto mb-2 text-gray-300" />
                <p className="text-gray-400 text-sm">{search ? 'No employees match your search' : 'No employees yet'}</p>
                {!search && <button onClick={openCreate} className="mt-3 text-indigo-600 text-sm font-medium hover:underline">Add your first employee</button>}
              </td></tr>
            ) : filtered.map((emp) => (
              <tr key={emp.id} className="hover:bg-slate-50/60 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <Avatar name={emp.name} />
                    <div>
                      <p className="font-medium text-gray-900">{emp.name}</p>
                      <p className="text-xs text-gray-500">{emp.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  {emp.department
                    ? <span className="inline-flex px-2.5 py-1 rounded-lg text-xs font-medium bg-indigo-50 text-indigo-700">{emp.department.name}</span>
                    : <span className="text-gray-400">—</span>
                  }
                </td>
                <td className="px-6 py-4 font-semibold text-gray-900">{fmt(emp.salary)}</td>
                <td className="px-6 py-4 text-gray-500 text-xs">{fmtDate(emp.created_at)}</td>
                <td className="px-6 py-4">
                  <div className="flex items-center justify-end gap-1">
                    {deleteId === emp.id ? (
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-500 mr-1">Are you sure?</span>
                        <button onClick={() => handleDelete(emp.id)}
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
                        <button onClick={() => openEdit(emp)}
                          className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="Edit">
                          <PencilSquareIcon className="w-4 h-4" />
                        </button>
                        <button onClick={() => setDeleteId(emp.id)}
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

      <Modal open={modalOpen} onClose={closeModal} title={editing ? 'Edit Employee' : 'Add New Employee'}>
        <EmployeeForm initial={editing} departments={departments} onSubmit={handleSubmit} onClose={closeModal} />
      </Modal>
    </div>
  );
}
