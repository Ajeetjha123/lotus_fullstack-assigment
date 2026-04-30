import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { UsersIcon, BuildingOfficeIcon, BanknotesIcon, ChartBarIcon } from '@heroicons/react/24/outline';
import { employeeAPI, departmentAPI } from '../api';
// highestPaid is computed client-side from the employee list to avoid 404 on empty DB
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';

const fmt = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);

function StatCard({ icon: Icon, label, value, sub, color, to }) {
  const colors = {
    indigo: 'bg-indigo-50 text-indigo-600',
    violet: 'bg-violet-50 text-violet-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    amber:  'bg-amber-50 text-amber-600',
  };
  const card = (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex items-start gap-4 hover:shadow-md transition-shadow">
      <div className={`p-3 rounded-xl ${colors[color]}`}>
        <Icon className="w-6 h-6" />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{label}</p>
        <p className="text-2xl font-bold text-gray-900 mt-0.5">{value}</p>
        {sub && <p className="text-xs text-gray-400 mt-0.5 truncate">{sub}</p>}
      </div>
    </div>
  );
  return to ? <Link to={to} className="block">{card}</Link> : card;
}

export default function Dashboard() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading]  = useState(true);
  const [stats, setStats]      = useState({ totalEmp: 0, totalDept: 0, topPaid: null });
  const [deptRows, setDeptRows] = useState([]);

  useEffect(() => {
    async function load() {
      try {
        const [empRes, deptRes, cntRes, avgRes] = await Promise.all([
          employeeAPI.getAll(),
          departmentAPI.getAll(),
          departmentAPI.employeeCount(),
          departmentAPI.avgSalary(),
        ]);

        const employees = empRes.data;
        const topPaid = employees.length
          ? [...employees].sort((a, b) => Number(b.salary) - Number(a.salary))[0]
          : null;

        setStats({
          totalEmp:  employees.length,
          totalDept: deptRes.data.length,
          topPaid,
        });

        const merged = cntRes.data.map((d) => {
          const avg = avgRes.data.find((a) => a.id === d.id);
          return { ...d, avg_salary: avg?.avg_salary || 0 };
        });
        setDeptRows(merged);
      } catch {
        showToast('Could not load dashboard data', 'error');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full text-gray-400">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm">Loading dashboard…</span>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          Good day, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-gray-500 text-sm mt-1">Here's what's happening with your organisation.</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        <StatCard icon={UsersIcon}        label="Total Employees"  value={stats.totalEmp}  color="indigo" to="/employees" />
        <StatCard icon={BuildingOfficeIcon} label="Departments"    value={stats.totalDept} color="violet" to="/departments" />
        <StatCard
          icon={BanknotesIcon}
          label="Highest Salary"
          value={fmt(stats.topPaid?.salary)}
          sub={stats.topPaid?.name}
          color="emerald"
        />
        <StatCard
          icon={ChartBarIcon}
          label="Departments"
          value={`${deptRows.length} active`}
          sub="View breakdown below"
          color="amber"
        />
      </div>

      {/* Department breakdown */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-base font-semibold text-gray-900">Department Overview</h2>
          <Link to="/departments" className="text-xs text-indigo-600 font-medium hover:underline">
            Manage →
          </Link>
        </div>
        {deptRows.length === 0 ? (
          <div className="py-16 text-center text-gray-400">
            <BuildingOfficeIcon className="w-10 h-10 mx-auto mb-2 opacity-40" />
            <p className="text-sm">No departments yet</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                <th className="px-6 py-3 text-left font-semibold">Department</th>
                <th className="px-6 py-3 text-right font-semibold">Employees</th>
                <th className="px-6 py-3 text-right font-semibold">Avg Salary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {deptRows.map((d) => (
                <tr key={d.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-3.5 font-medium text-gray-800">{d.name}</td>
                  <td className="px-6 py-3.5 text-right">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700">
                      {d.employee_count ?? 0}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 text-right text-gray-700 font-medium">
                    {d.avg_salary ? fmt(d.avg_salary) : <span className="text-gray-400">—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
