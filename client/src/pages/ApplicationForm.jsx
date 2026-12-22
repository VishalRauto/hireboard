import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Save, ArrowLeft } from 'lucide-react';

const InputField = ({ label, name, type = 'text', value, onChange, placeholder, required }) => (
  <div>
    <label className="block text-sm font-medium text-gray-300 mb-1.5">
      {label} {required && <span className="text-red-400">*</span>}
    </label>
    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      required={required}
      placeholder={placeholder}
      className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-4 py-2.5 text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
    />
  </div>
);

const SelectField = ({ label, name, value, onChange, options }) => (
  <div>
    <label className="block text-sm font-medium text-gray-300 mb-1.5">{label}</label>
    <select
      name={name}
      value={value}
      onChange={onChange}
      className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  </div>
);

const defaultForm = {
  company: '',
  role: '',
  status: 'applied',
  priority: 'medium',
  appliedDate: new Date().toISOString().split('T')[0],
  jobUrl: '',
  location: '',
  salary: '',
  notes: '',
  tags: '',
};

const ApplicationForm = () => {
  const [form, setForm] = useState(defaultForm);
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(false);
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);

  useEffect(() => {
    if (isEdit) {
      setFetchLoading(true);
      api
        .get(`/applications/${id}`)
        .then(({ data }) => {
          const app = data.application;
          setForm({
            company: app.company || '',
            role: app.role || '',
            status: app.status || 'applied',
            priority: app.priority || 'medium',
            appliedDate: app.appliedDate
              ? new Date(app.appliedDate).toISOString().split('T')[0]
              : new Date().toISOString().split('T')[0],
            jobUrl: app.jobUrl || '',
            location: app.location || '',
            salary: app.salary || '',
            notes: app.notes || '',
            tags: app.tags?.join(', ') || '',
          });
        })
        .catch(() => toast.error('Failed to load application'))
        .finally(() => setFetchLoading(false));
    }
  }, [id, isEdit]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const payload = {
      ...form,
      tags: form.tags
        ? form.tags.split(',').map((t) => t.trim()).filter(Boolean)
        : [],
    };

    try {
      if (isEdit) {
        await api.put(`/applications/${id}`, payload);
        toast.success('Application updated!');
      } else {
        await api.post('/applications', payload);
        toast.success('Application added!');
      }
      navigate('/applications');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={() => navigate(-1)}
          className="p-2 rounded-lg bg-gray-900 border border-gray-800 text-gray-400 hover:text-white transition-colors"
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="text-white text-xl font-bold">
            {isEdit ? 'Edit Application' : 'Add Application'}
          </h1>
          <p className="text-gray-400 text-sm">
            {isEdit ? 'Update application details' : 'Log a new job application'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-5">
        {/* Required fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField
            label="Company"
            name="company"
            value={form.company}
            onChange={handleChange}
            placeholder="e.g. Google"
            required
          />
          <InputField
            label="Role / Position"
            name="role"
            value={form.role}
            onChange={handleChange}
            placeholder="e.g. Software Engineer Intern"
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <SelectField
            label="Status"
            name="status"
            value={form.status}
            onChange={handleChange}
            options={[
              { value: 'applied', label: 'Applied' },
              { value: 'screening', label: 'Screening' },
              { value: 'interview', label: 'Interview' },
              { value: 'offer', label: 'Offer' },
              { value: 'rejected', label: 'Rejected' },
              { value: 'withdrawn', label: 'Withdrawn' },
            ]}
          />
          <SelectField
            label="Priority"
            name="priority"
            value={form.priority}
            onChange={handleChange}
            options={[
              { value: 'high', label: 'High' },
              { value: 'medium', label: 'Medium' },
              { value: 'low', label: 'Low' },
            ]}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField
            label="Applied Date"
            name="appliedDate"
            type="date"
            value={form.appliedDate}
            onChange={handleChange}
          />
          <InputField
            label="Location"
            name="location"
            value={form.location}
            onChange={handleChange}
            placeholder="e.g. Bangalore, Remote"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField
            label="Job URL"
            name="jobUrl"
            type="url"
            value={form.jobUrl}
            onChange={handleChange}
            placeholder="https://..."
          />
          <InputField
            label="Salary / Package"
            name="salary"
            value={form.salary}
            onChange={handleChange}
            placeholder="e.g. ₹8–12 LPA"
          />
        </div>

        <InputField
          label="Tags"
          name="tags"
          value={form.tags}
          onChange={handleChange}
          placeholder="e.g. remote, full-stack, startup (comma-separated)"
        />

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1.5">Notes</label>
          <textarea
            name="notes"
            value={form.notes}
            onChange={handleChange}
            rows={4}
            placeholder="Recruiter name, contact, interview prep notes..."
            className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-4 py-2.5 text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition resize-none"
          />
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex-1 px-4 py-2.5 rounded-lg border border-gray-700 text-gray-300 hover:bg-gray-800 text-sm font-medium transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-sm font-medium transition-colors"
          >
            <Save size={16} />
            {loading ? 'Saving...' : isEdit ? 'Update Application' : 'Add Application'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ApplicationForm;
