import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { StatusBadge, PriorityBadge } from '../components/StatusBadge';
import {
  ArrowLeft, Edit, Trash2, ExternalLink, MapPin,
  Calendar, DollarSign, Tag, FileText, PlusCircle, ChevronDown
} from 'lucide-react';

const InfoItem = ({ icon: Icon, label, value }) => {
  if (!value) return null;
  return (
    <div className="flex items-start gap-3">
      <div className="p-2 bg-gray-800 rounded-lg mt-0.5">
        <Icon size={14} className="text-gray-400" />
      </div>
      <div>
        <p className="text-gray-500 text-xs">{label}</p>
        <p className="text-gray-200 text-sm">{value}</p>
      </div>
    </div>
  );
};

const OUTCOMES = ['pending', 'passed', 'failed'];

const ApplicationDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [app, setApp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [showInterviewForm, setShowInterviewForm] = useState(false);
  const [interviewForm, setInterviewForm] = useState({ round: '', date: '', notes: '', outcome: 'pending' });
  const [savingInterview, setSavingInterview] = useState(false);

  const fetchApp = async () => {
    try {
      const { data } = await api.get(`/applications/${id}`);
      setApp(data.application);
    } catch {
      toast.error('Application not found');
      navigate('/applications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchApp(); }, [id]);

  const handleDelete = async () => {
    try {
      await api.delete(`/applications/${id}`);
      toast.success('Application deleted');
      navigate('/applications');
    } catch {
      toast.error('Failed to delete');
    }
  };

  const handleAddInterview = async (e) => {
    e.preventDefault();
    if (!interviewForm.round) return toast.error('Round name is required');
    setSavingInterview(true);
    try {
      await api.post(`/applications/${id}/interviews`, interviewForm);
      toast.success('Interview round added');
      setShowInterviewForm(false);
      setInterviewForm({ round: '', date: '', notes: '', outcome: 'pending' });
      fetchApp();
    } catch {
      toast.error('Failed to add interview round');
    } finally {
      setSavingInterview(false);
    }
  };

  const handleUpdateRound = async (roundId, outcome) => {
    try {
      await api.put(`/applications/${id}/interviews/${roundId}`, { outcome });
      toast.success('Round updated');
      fetchApp();
    } catch {
      toast.error('Failed to update round');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-indigo-500"></div>
      </div>
    );
  }

  if (!app) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/applications')}
            className="p-2 rounded-lg bg-gray-900 border border-gray-800 text-gray-400 hover:text-white transition-colors"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-white text-xl font-bold">{app.company}</h1>
              {app.jobUrl && (
                <a href={app.jobUrl} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-indigo-400">
                  <ExternalLink size={16} />
                </a>
              )}
            </div>
            <p className="text-gray-400 text-sm">{app.role}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to={`/applications/${id}/edit`}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-gray-900 border border-gray-800 text-gray-300 hover:text-white hover:bg-gray-800 text-sm transition-colors"
          >
            <Edit size={15} />
            Edit
          </Link>
          {deleteConfirm ? (
            <div className="flex items-center gap-2">
              <button
                onClick={handleDelete}
                className="px-3 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-sm"
              >
                Confirm Delete
              </button>
              <button
                onClick={() => setDeleteConfirm(false)}
                className="px-3 py-2 rounded-lg bg-gray-800 text-gray-300 text-sm"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => setDeleteConfirm(true)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-gray-900 border border-gray-800 text-red-400 hover:bg-gray-800 text-sm transition-colors"
            >
              <Trash2 size={15} />
              Delete
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main details */}
        <div className="lg:col-span-2 space-y-5">
          {/* Status + Priority */}
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <h2 className="text-gray-400 text-xs font-medium uppercase tracking-wider mb-3">Status</h2>
            <div className="flex items-center gap-3 flex-wrap">
              <StatusBadge status={app.status} />
              <PriorityBadge priority={app.priority} />
              {app.tags?.map((tag) => (
                <span key={tag} className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs bg-gray-800 text-gray-400 border border-gray-700">
                  <Tag size={10} />
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Notes */}
          {app.notes && (
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
              <h2 className="text-gray-400 text-xs font-medium uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <FileText size={12} /> Notes
              </h2>
              <p className="text-gray-300 text-sm whitespace-pre-wrap leading-relaxed">{app.notes}</p>
            </div>
          )}

          {/* Interview Rounds */}
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-gray-400 text-xs font-medium uppercase tracking-wider flex items-center gap-1.5">
                Interview Rounds ({app.interviewRounds?.length || 0})
              </h2>
              <button
                onClick={() => setShowInterviewForm(!showInterviewForm)}
                className="flex items-center gap-1.5 text-indigo-400 hover:text-indigo-300 text-sm"
              >
                <PlusCircle size={14} />
                Add Round
              </button>
            </div>

            {showInterviewForm && (
              <form onSubmit={handleAddInterview} className="bg-gray-800/50 rounded-lg p-4 mb-4 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Round name (e.g. Technical)"
                    value={interviewForm.round}
                    onChange={(e) => setInterviewForm({ ...interviewForm, round: e.target.value })}
                    className="col-span-2 bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <input
                    type="date"
                    value={interviewForm.date}
                    onChange={(e) => setInterviewForm({ ...interviewForm, date: e.target.value })}
                    className="bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <select
                    value={interviewForm.outcome}
                    onChange={(e) => setInterviewForm({ ...interviewForm, outcome: e.target.value })}
                    className="bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {OUTCOMES.map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                  <textarea
                    placeholder="Notes..."
                    value={interviewForm.notes}
                    onChange={(e) => setInterviewForm({ ...interviewForm, notes: e.target.value })}
                    rows={2}
                    className="col-span-2 bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowInterviewForm(false)}
                    className="flex-1 py-1.5 rounded-lg bg-gray-700 text-gray-300 text-sm"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingInterview}
                    className="flex-1 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm disabled:opacity-50"
                  >
                    {savingInterview ? 'Saving...' : 'Add Round'}
                  </button>
                </div>
              </form>
            )}

            {app.interviewRounds?.length === 0 ? (
              <p className="text-gray-500 text-sm text-center py-4">No interview rounds logged yet</p>
            ) : (
              <div className="space-y-3">
                {app.interviewRounds.map((round, idx) => (
                  <div key={round._id} className="bg-gray-800/50 rounded-lg p-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-white text-sm font-medium">
                        Round {idx + 1}: {round.round}
                      </span>
                      <select
                        value={round.outcome}
                        onChange={(e) => handleUpdateRound(round._id, e.target.value)}
                        className={`text-xs rounded-full px-2 py-0.5 border focus:outline-none ${
                          round.outcome === 'passed'
                            ? 'bg-green-500/20 text-green-400 border-green-500/30'
                            : round.outcome === 'failed'
                            ? 'bg-red-500/20 text-red-400 border-red-500/30'
                            : 'bg-gray-500/20 text-gray-400 border-gray-500/30'
                        }`}
                      >
                        {OUTCOMES.map((o) => <option key={o} value={o}>{o}</option>)}
                      </select>
                    </div>
                    {round.date && (
                      <p className="text-gray-400 text-xs">
                        {new Date(round.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </p>
                    )}
                    {round.notes && <p className="text-gray-400 text-xs mt-1">{round.notes}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 space-y-4">
            <h2 className="text-gray-400 text-xs font-medium uppercase tracking-wider">Details</h2>
            <InfoItem
              icon={Calendar}
              label="Applied Date"
              value={new Date(app.appliedDate).toLocaleDateString('en-IN', {
                day: '2-digit', month: 'long', year: 'numeric'
              })}
            />
            <InfoItem icon={MapPin} label="Location" value={app.location} />
            <InfoItem icon={DollarSign} label="Salary / Package" value={app.salary} />
            <InfoItem
              icon={Calendar}
              label="Last Updated"
              value={new Date(app.updatedAt).toLocaleDateString('en-IN', {
                day: '2-digit', month: 'short', year: 'numeric'
              })}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApplicationDetail;
