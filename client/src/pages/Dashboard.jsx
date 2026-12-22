import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import {
  Briefcase, TrendingUp, Clock, CheckCircle,
  XCircle, PlusCircle, ArrowRight
} from 'lucide-react';
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { StatusBadge } from '../components/StatusBadge';

const STATUS_COLORS = {
  applied: '#6366f1',
  screening: '#eab308',
  interview: '#a855f7',
  offer: '#22c55e',
  rejected: '#ef4444',
  withdrawn: '#6b7280',
};

const StatCard = ({ icon: Icon, label, value, color }) => (
  <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 flex items-center gap-4">
    <div className={`p-3 rounded-lg ${color}`}>
      <Icon size={22} className="text-white" />
    </div>
    <div>
      <p className="text-gray-400 text-sm">{label}</p>
      <p className="text-white text-2xl font-bold">{value}</p>
    </div>
  </div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, appsRes] = await Promise.all([
          api.get('/applications/stats'),
          api.get('/applications?limit=5&sort=newest'),
        ]);
        setStats(statsRes.data.stats);
        setRecent(appsRes.data.applications);
      } catch (err) {
        console.error('Dashboard fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const pieData = stats
    ? Object.entries(stats.byStatus).map(([name, value]) => ({ name, value }))
    : [];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-white text-2xl font-bold">
            Welcome back, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            Here&apos;s your job search overview
          </p>
        </div>
        <Link
          to="/applications/new"
          className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          <PlusCircle size={16} />
          Add Application
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          icon={Briefcase}
          label="Total Applications"
          value={stats?.total ?? 0}
          color="bg-indigo-600"
        />
        <StatCard
          icon={TrendingUp}
          label="Response Rate"
          value={`${stats?.responseRate ?? 0}%`}
          color="bg-purple-600"
        />
        <StatCard
          icon={Clock}
          label="In Interview"
          value={stats?.upcomingInterviews ?? 0}
          color="bg-yellow-600"
        />
        <StatCard
          icon={CheckCircle}
          label="Offers Received"
          value={stats?.byStatus?.offer ?? 0}
          color="bg-green-600"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie Chart */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <h2 className="text-white font-semibold mb-4">Applications by Status</h2>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={STATUS_COLORS[entry.name] || '#6366f1'} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px', color: '#fff' }}
                />
                <Legend
                  formatter={(value) => (
                    <span style={{ color: '#9ca3af', textTransform: 'capitalize' }}>{value}</span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 text-gray-500">
              <Briefcase size={40} className="mb-3 opacity-30" />
              <p className="text-sm">No applications yet</p>
            </div>
          )}
        </div>

        {/* Recent Applications */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-semibold">Recent Applications</h2>
            <Link
              to="/applications"
              className="text-indigo-400 hover:text-indigo-300 text-sm flex items-center gap-1"
            >
              View all <ArrowRight size={14} />
            </Link>
          </div>

          {recent.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-gray-500">
              <XCircle size={36} className="mb-3 opacity-30" />
              <p className="text-sm">No applications yet</p>
              <Link
                to="/applications/new"
                className="text-indigo-400 hover:text-indigo-300 text-sm mt-2"
              >
                Add your first one →
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recent.map((app) => (
                <Link
                  key={app._id}
                  to={`/applications/${app._id}`}
                  className="flex items-center justify-between p-3 rounded-lg bg-gray-800/50 hover:bg-gray-800 transition-colors group"
                >
                  <div>
                    <p className="text-white text-sm font-medium group-hover:text-indigo-300 transition-colors">
                      {app.company}
                    </p>
                    <p className="text-gray-400 text-xs mt-0.5">{app.role}</p>
                  </div>
                  <StatusBadge status={app.status} />
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Stats Row */}
      {stats && (
        <div className="mt-6 bg-gray-900 border border-gray-800 rounded-xl p-6">
          <h2 className="text-white font-semibold mb-4">Status Breakdown</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {Object.entries(STATUS_COLORS).map(([status, color]) => (
              <div key={status} className="text-center p-3 bg-gray-800/50 rounded-lg">
                <div
                  className="text-2xl font-bold"
                  style={{ color }}
                >
                  {stats.byStatus[status] ?? 0}
                </div>
                <div className="text-gray-400 text-xs mt-1 capitalize">{status}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
