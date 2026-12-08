import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  Car,
  Check,
  Edit3,
  ExternalLink,
  FileText,
  LogOut,
  Menu,
  MessageSquare,
  Plus,
  Search,
  Settings,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AdminAuthGate } from '../components/admin/AdminAuthGate';
import { VehicleFormModal } from '../components/admin/VehicleFormModal';
import { useAuth } from '../context/AuthContext';
import { useSite } from '../context/SiteContext';
import {
  createTestimonial,
  deleteEnquiry,
  deleteTestimonial,
  deleteVehicle,
  fetchAdminActivity,
  fetchAdminEnquiries,
  fetchAdminStats,
  fetchAdminTestimonials,
  fetchVehicles,
  formatCurrency,
  formatNumber,
  getResendStatus,
  sendResendTestEmail,
  updateAdminCredentials,
  updateEnquiry,
  updateService,
  updateSiteContent,
  updateTestimonial,
  updateVehicle,
} from '../lib/api';
import {
  ActivityLog,
  AdminStats,
  DealershipService,
  Enquiry,
  SiteContent,
  Testimonial,
  Vehicle,
  VehicleStatus,
} from '../types';

type AdminTab = 'overview' | 'vehicles' | 'enquiries' | 'content' | 'settings';

export function AdminDashboardPage() {
  const { isAuthenticated, token, user, logout, setSession } = useAuth();
  const { content, services, refreshSite } = useSite();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');

  // Vehicles tab state
  const [vehicleSearch, setVehicleSearch] = useState('');
  const [vehicleStatusFilter, setVehicleStatusFilter] = useState('All');
  const [modalVehicle, setModalVehicle] = useState<Vehicle | null | undefined>(undefined);

  // Enquiries tab state
  const [enquiryFilter, setEnquiryFilter] = useState<'all' | 'pending' | 'contacted' | 'completed'>(
    'all'
  );
  const [notesDraft, setNotesDraft] = useState<Record<number, string>>({});

  // CMS state
  const [cmsForm, setCmsForm] = useState<SiteContent>(content);
  const [savingCms, setSavingCms] = useState(false);
  const [newTestimonial, setNewTestimonial] = useState({
    client_name: '',
    client_role: '',
    vehicle_purchased: '',
    quote: '',
  });
  const [editingService, setEditingService] = useState<DealershipService | null>(null);

  // Credentials & Resend state
  const [credForm, setCredForm] = useState({
    currentPassword: '',
    newUsername: user?.username || '',
    newEmail: user?.email || '',
    newPassword: '',
  });
  const [credError, setCredError] = useState('');
  const [resendInfo, setResendInfo] = useState<{
    configured: boolean;
    fromEmail: string;
    toEmail: string;
  } | null>(null);
  const [testingResend, setTestingResend] = useState(false);
  const [resendError, setResendError] = useState('');

  useEffect(() => {
    setCmsForm(content);
  }, [content]);

  useEffect(() => {
    if (user) {
      setCredForm((prev) => ({
        ...prev,
        newUsername: user.username,
        newEmail: user.email,
      }));
    }
  }, [user]);

  function notify(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast(''), 3500);
  }

  const loadAll = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const [statsRes, vehiclesRes, enquiriesRes, testimonialsRes, logsRes, resendRes] =
        await Promise.all([
          fetchAdminStats(token),
          fetchVehicles(),
          fetchAdminEnquiries(token),
          fetchAdminTestimonials(token),
          fetchAdminActivity(token),
          getResendStatus(token).catch(() => null),
        ]);
      setStats(statsRes);
      setVehicles(vehiclesRes);
      setEnquiries(enquiriesRes);
      setTestimonials(testimonialsRes);
      setActivityLogs(logsRes);
      if (resendRes) setResendInfo(resendRes);
      const draftMap: Record<number, string> = {};
      enquiriesRes.forEach((e) => {
        draftMap[e.id] = e.admin_notes || '';
      });
      setNotesDraft(draftMap);
    } catch {
      // handled cleanly
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (isAuthenticated && token) {
      loadAll();
    }
  }, [isAuthenticated, token, loadAll]);

  if (!isAuthenticated || !token) {
    return <AdminAuthGate />;
  }

  const filteredVehicles = vehicles.filter((v) => {
    const matchesStatus = vehicleStatusFilter === 'All' || v.status === vehicleStatusFilter;
    const q = vehicleSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      v.name.toLowerCase().includes(q) ||
      v.brand.toLowerCase().includes(q) ||
      v.vin.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const filteredEnquiries = enquiries.filter(
    (e) => enquiryFilter === 'all' || e.status === enquiryFilter
  );

  async function handleQuickVehiclePatch(id: number, patch: Partial<Vehicle>, msg: string) {
    if (!token) return;
    await updateVehicle(token, id, patch);
    await loadAll();
    notify(msg);
  }

  async function handleDeleteVehicle(v: Vehicle) {
    if (!token) return;
    await deleteVehicle(token, v.id);
    await loadAll();
    notify(`Deleted ${v.name}`);
  }

  async function handleEnquiryUpdate(id: number, status: string) {
    if (!token) return;
    await updateEnquiry(token, id, { status, admin_notes: notesDraft[id] ?? '' });
    await loadAll();
    notify('Enquiry updated');
  }

  async function handleDeleteEnquiry(id: number) {
    if (!token) return;
    await deleteEnquiry(token, id);
    await loadAll();
    notify('Enquiry removed');
  }

  async function handleSaveCms(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    setSavingCms(true);
    try {
      await updateSiteContent(token, cmsForm);
      await refreshSite();
      await loadAll();
      notify('Website content updated live');
    } finally {
      setSavingCms(false);
    }
  }

  async function handleAddTestimonial(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    await createTestimonial(token, newTestimonial);
    setNewTestimonial({ client_name: '', client_role: '', vehicle_purchased: '', quote: '' });
    await refreshSite();
    await loadAll();
    notify('Testimonial added');
  }

  async function handleSaveService(e: React.FormEvent) {
    e.preventDefault();
    if (!token || !editingService) return;
    await updateService(token, editingService.id, editingService);
    setEditingService(null);
    await refreshSite();
    await loadAll();
    notify('Service updated');
  }

  async function handleCredentialsUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    setCredError('');
    try {
      const res = await updateAdminCredentials(token, credForm);
      setSession(res.token, res.user);
      setCredForm((prev) => ({ ...prev, currentPassword: '', newPassword: '' }));
      await loadAll();
      notify(res.message);
    } catch (err: any) {
      setCredError(err.message || 'Unable to update credentials.');
    }
  }

  const navLinks: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    { id: 'overview', label: 'Overview', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'vehicles', label: 'Vehicles', icon: <Car className="w-4 h-4" /> },
    { id: 'enquiries', label: 'Enquiries', icon: <MessageSquare className="w-4 h-4" /> },
    { id: 'content', label: 'Website Content', icon: <FileText className="w-4 h-4" /> },
    { id: 'settings', label: 'Settings & Logs', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#F8F8F7] text-[#09090B] flex">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#09090B] text-white flex flex-col justify-between transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="h-16 px-6 flex items-center justify-between border-b border-white/10">
            <Link
              to="/"
              className="font-display text-xl font-semibold tracking-[0.14em] uppercase text-white"
            >
              RAJI AUTOS
            </Link>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-zinc-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="p-4 space-y-1">
            {navLinks.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center justify-between px-4 py-3 text-xs font-semibold transition-colors ${
                  activeTab === item.id
                    ? 'bg-[#B6FF2E] text-[#09090B]'
                    : 'text-zinc-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <span className="flex items-center gap-3">
                  {item.icon}
                  {item.label}
                </span>
                {item.id === 'enquiries' && stats && stats.pendingEnquiries > 0 && (
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      activeTab === item.id ? 'text-[#09090B]' : 'text-[#B6FF2E]'
                    }`}
                  >
                    {stats.pendingEnquiries}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-4 border-t border-white/10 space-y-2">
          <div className="px-3 py-2 text-xs text-zinc-400">
            <p className="text-white font-semibold truncate">{user?.username}</p>
            <p className="truncate text-[11px]">{user?.email}</p>
          </div>
          <Link
            to="/"
            className="w-full px-3 py-2.5 text-xs font-medium text-zinc-300 hover:text-white hover:bg-white/5 flex items-center gap-2"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            View Public Showroom
          </Link>
          <button
            type="button"
            onClick={logout}
            className="w-full px-3 py-2.5 text-xs font-medium text-zinc-400 hover:text-red-400 hover:bg-white/5 flex items-center gap-2"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="h-16 bg-white border-b border-zinc-200 px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="lg:hidden p-2 -ml-2 text-zinc-700"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-xs text-zinc-500">
              Admin Console <span aria-hidden="true">/</span>{' '}
              <span className="font-semibold text-[#09090B] capitalize">{activeTab}</span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            {toast && (
              <span className="text-xs font-medium text-[#3F6212] bg-[#B6FF2E]/30 px-3 py-1.5 inline-flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5" />
                {toast}
              </span>
            )}
            <button
              type="button"
              onClick={() => setModalVehicle(null)}
              className="px-4 py-2 bg-[#09090B] text-white text-xs font-semibold hover:bg-zinc-800 inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5 text-[#B6FF2E]" />
              Add Vehicle
            </button>
          </div>
        </header>

        <main className="p-6 md:p-8 space-y-8 flex-1">
          {loading && !stats ? (
            <div className="py-20 text-center text-sm text-zinc-500">
              Loading live dealership metrics...
            </div>
          ) : (
            <>
              {/* ==================== OVERVIEW TAB ==================== */}
              {activeTab === 'overview' && stats && (
                <div className="space-y-8">
                  {/* KPI Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
                    <div className="bg-white border border-zinc-200 p-5">
                      <p className="text-xs text-zinc-500">Total Vehicles Listed</p>
                      <p className="font-mono text-3xl font-semibold text-[#09090B] tabular-nums mt-2">
                        {stats.totalVehicles}
                      </p>
                    </div>
                    <div className="bg-white border border-zinc-200 p-5">
                      <p className="text-xs text-zinc-500">Available Now</p>
                      <p className="font-mono text-3xl font-semibold text-[#3F6212] tabular-nums mt-2">
                        {stats.availableVehicles}
                      </p>
                    </div>
                    <div className="bg-white border border-zinc-200 p-5">
                      <p className="text-xs text-zinc-500">Sold Vehicles</p>
                      <p className="font-mono text-3xl font-semibold text-[#09090B] tabular-nums mt-2">
                        {stats.soldVehicles}
                      </p>
                    </div>
                    <div className="bg-white border border-zinc-200 p-5">
                      <p className="text-xs text-zinc-500">Pending Enquiries</p>
                      <p className="font-mono text-3xl font-semibold text-amber-700 tabular-nums mt-2">
                        {stats.pendingEnquiries}
                      </p>
                    </div>
                    <div className="bg-[#09090B] text-white p-5">
                      <p className="text-xs text-zinc-400">Active Portfolio Value</p>
                      <p className="font-mono text-2xl font-semibold text-[#B6FF2E] tabular-nums mt-2">
                        {formatCurrency(stats.portfolioValue)}
                      </p>
                    </div>
                  </div>

                  {/* Charts Row */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white border border-zinc-200 p-6">
                      <h2 className="text-sm font-semibold text-[#09090B] mb-1">
                        Inventory by Body Category
                      </h2>
                      <p className="text-xs text-zinc-500 mb-6">
                        Live distribution across active and archived stock
                      </p>
                      <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={stats.byBodyType}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#E4E4E7" vertical={false} />
                            <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#52525B' }} />
                            <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#52525B' }} />
                            <Tooltip
                              contentStyle={{
                                backgroundColor: '#09090B',
                                border: 'none',
                                color: '#FFFFFF',
                                fontSize: '12px',
                              }}
                            />
                            <Bar dataKey="count" name="Vehicles" radius={[2, 2, 0, 0]}>
                              {stats.byBodyType.map((_, idx) => (
                                <Cell
                                  key={idx}
                                  fill={idx % 2 === 0 ? '#09090B' : '#B6FF2E'}
                                />
                              ))}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    <div className="bg-white border border-zinc-200 p-6">
                      <h2 className="text-sm font-semibold text-[#09090B] mb-1">
                        Enquiry Pipeline Status
                      </h2>
                      <p className="text-xs text-zinc-500 mb-6">
                        Client consultation requests by fulfillment stage
                      </p>
                      <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={stats.enquiriesByStatus}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#E4E4E7" vertical={false} />
                            <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#52525B' }} />
                            <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#52525B' }} />
                            <Tooltip
                              contentStyle={{
                                backgroundColor: '#09090B',
                                border: 'none',
                                color: '#FFFFFF',
                                fontSize: '12px',
                              }}
                            />
                            <Bar dataKey="count" name="Enquiries" fill="#09090B" radius={[2, 2, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </div>

                  {/* Recent Activities */}
                  <div className="bg-white border border-zinc-200">
                    <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between">
                      <h2 className="text-sm font-semibold text-[#09090B]">Recent Activities</h2>
                      <button
                        type="button"
                        onClick={() => setActiveTab('settings')}
                        className="text-xs font-medium text-zinc-600 hover:text-[#09090B]"
                      >
                        Full Audit Log
                      </button>
                    </div>
                    <div className="divide-y divide-zinc-100">
                      {stats.recentActivity.map((log) => (
                        <div
                          key={log.id}
                          className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                        >
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-[#09090B]">{log.actor}</span>
                            <span className="text-zinc-600">{log.action}</span>
                            <span className="font-medium text-[#3F6212]">{log.entity_label}</span>
                          </div>
                          <span className="font-mono text-zinc-400 tabular-nums">
                            {new Date(log.created_at).toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* ==================== VEHICLES TAB ==================== */}
              {activeTab === 'vehicles' && (
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="relative flex-1 max-w-sm">
                      <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={vehicleSearch}
                        onChange={(e) => setVehicleSearch(e.target.value)}
                        placeholder="Filter by vehicle, brand, or VIN..."
                        className="w-full bg-white border border-zinc-300 pl-9 pr-3 py-2 text-xs"
                      />
                    </div>
                    <div className="flex items-center gap-1.5">
                      {['All', 'available', 'reserved', 'sold'].map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setVehicleStatusFilter(st)}
                          className={`px-3 py-1.5 text-xs font-medium capitalize ${
                            vehicleStatusFilter === st
                              ? 'bg-[#09090B] text-[#B6FF2E]'
                              : 'bg-white border border-zinc-200 text-zinc-600'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white border border-zinc-200 overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-zinc-200 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 bg-[#F8F8F7]">
                          <th className="py-3 px-4">Vehicle</th>
                          <th className="py-3 px-4">Price</th>
                          <th className="py-3 px-4">Mileage</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4">Featured</th>
                          <th className="py-3 px-4">Arrival</th>
                          <th className="py-3 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-100 text-xs">
                        {filteredVehicles.map((v) => (
                          <tr key={v.id} className="hover:bg-zinc-50">
                            <td className="py-3.5 px-4">
                              <div className="flex items-center gap-3">
                                <div className="w-16 h-11 bg-zinc-900 overflow-hidden shrink-0">
                                  {v.images[0] && (
                                    <img
                                      src={v.images[0]}
                                      alt={v.name}
                                      referrerPolicy="no-referrer"
                                      className="w-full h-full object-cover"
                                    />
                                  )}
                                </div>
                                <div>
                                  <p className="font-semibold text-[#09090B]">{v.name}</p>
                                  <p className="text-zinc-500">
                                    {v.year} · {v.brand} · {v.body_type}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="py-3.5 px-4 font-mono font-medium tabular-nums">
                              {formatCurrency(v.price)}
                            </td>
                            <td className="py-3.5 px-4 font-mono text-zinc-600 tabular-nums">
                              {formatNumber(v.mileage)} km
                            </td>
                            <td className="py-3.5 px-4">
                              <select
                                value={v.status}
                                onChange={(e) =>
                                  handleQuickVehiclePatch(
                                    v.id,
                                    { status: e.target.value as VehicleStatus },
                                    `Marked ${v.name} as ${e.target.value}`
                                  )
                                }
                                aria-label={`Status for ${v.name}`}
                                className="border border-zinc-300 bg-white px-2.5 py-1 text-xs font-medium capitalize"
                              >
                                <option value="available">Available</option>
                                <option value="reserved">Reserved</option>
                                <option value="sold">Sold</option>
                              </select>
                            </td>
                            <td className="py-3.5 px-4">
                              <button
                                type="button"
                                onClick={() =>
                                  handleQuickVehiclePatch(
                                    v.id,
                                    { is_featured: !v.is_featured },
                                    v.is_featured ? 'Removed from Featured' : 'Added to Featured'
                                  )
                                }
                                className={`px-2.5 py-1 text-[11px] font-semibold inline-flex items-center gap-1 ${
                                  v.is_featured
                                    ? 'bg-[#B6FF2E] text-[#09090B]'
                                    : 'bg-zinc-100 text-zinc-500'
                                }`}
                              >
                                <Star className="w-3 h-3" />
                                {v.is_featured ? 'Featured' : 'Standard'}
                              </button>
                            </td>
                            <td className="py-3.5 px-4">
                              <button
                                type="button"
                                onClick={() =>
                                  handleQuickVehiclePatch(
                                    v.id,
                                    { is_new_arrival: !v.is_new_arrival },
                                    'Updated new arrival flag'
                                  )
                                }
                                className={`px-2.5 py-1 text-[11px] font-semibold ${
                                  v.is_new_arrival
                                    ? 'bg-[#09090B] text-white'
                                    : 'bg-zinc-100 text-zinc-500'
                                }`}
                              >
                                {v.is_new_arrival ? 'New Arrival' : 'Regular'}
                              </button>
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => setModalVehicle(v)}
                                  className="p-1.5 text-zinc-600 hover:text-[#09090B]"
                                  title="Edit vehicle"
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteVehicle(v)}
                                  className="p-1.5 text-red-600 hover:text-red-800"
                                  title="Delete vehicle"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* ==================== ENQUIRIES TAB ==================== */}
              {activeTab === 'enquiries' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center gap-2">
                    {(['all', 'pending', 'contacted', 'completed'] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setEnquiryFilter(st)}
                        className={`px-4 py-2 text-xs font-semibold capitalize ${
                          enquiryFilter === st
                            ? 'bg-[#09090B] text-[#B6FF2E]'
                            : 'bg-white border border-zinc-200 text-zinc-700'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>

                  {filteredEnquiries.length === 0 ? (
                    <div className="bg-white border border-zinc-200 p-12 text-center text-sm text-zinc-500">
                      No customer enquiries in this queue.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {filteredEnquiries.map((enq) => (
                        <div
                          key={enq.id}
                          className="bg-white border border-zinc-200 p-6 space-y-4"
                        >
                          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                                <span className="font-semibold uppercase tracking-wider text-[#3F6212]">
                                  {enq.enquiry_type}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono tabular-nums">
                                  {new Date(enq.created_at).toLocaleString()}
                                </span>
                                {enq.vehicle_name && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="font-semibold text-[#09090B]">
                                      Vehicle: {enq.vehicle_name}
                                    </span>
                                  </>
                                )}
                              </div>
                              <h3 className="text-lg font-semibold text-[#09090B]">
                                {enq.customer_name}
                              </h3>
                              <p className="text-xs text-zinc-600">
                                {enq.customer_email} ·{' '}
                                <span className="font-mono tabular-nums">{enq.customer_phone}</span>
                              </p>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <select
                                value={enq.status}
                                onChange={(e) => handleEnquiryUpdate(enq.id, e.target.value)}
                                className="border border-zinc-300 bg-[#F8F8F7] px-3 py-1.5 text-xs font-semibold capitalize"
                              >
                                <option value="pending">Pending</option>
                                <option value="contacted">Contacted</option>
                                <option value="completed">Completed</option>
                              </select>
                              <button
                                type="button"
                                onClick={() => handleDeleteEnquiry(enq.id)}
                                className="p-2 text-red-600 hover:bg-red-50"
                                title="Delete enquiry"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          <p className="text-sm text-zinc-700 bg-[#F8F8F7] p-4 border border-zinc-100">
                            {enq.message}
                          </p>

                          <div className="flex flex-col sm:flex-row gap-2">
                            <input
                              type="text"
                              value={notesDraft[enq.id] ?? ''}
                              onChange={(e) =>
                                setNotesDraft((prev) => ({ ...prev, [enq.id]: e.target.value }))
                              }
                              placeholder="Internal advisor notes..."
                              className="flex-1 border border-zinc-300 px-3 py-2 text-xs"
                            />
                            <button
                              type="button"
                              onClick={() => handleEnquiryUpdate(enq.id, enq.status)}
                              className="px-4 py-2 bg-[#09090B] text-white text-xs font-semibold whitespace-nowrap"
                            >
                              Save Notes
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ==================== WEBSITE CONTENT CMS TAB ==================== */}
              {activeTab === 'content' && (
                <div className="space-y-10">
                  <form
                    onSubmit={handleSaveCms}
                    className="bg-white border border-zinc-200 p-6 md:p-8 space-y-8"
                  >
                    <div className="flex items-center justify-between border-b border-zinc-200 pb-4">
                      <div>
                        <h2 className="font-display text-2xl font-semibold text-[#09090B]">
                          Homepage, Banner &amp; Contact Details
                        </h2>
                        <p className="text-xs text-zinc-500">
                          Changes publish immediately to the live public showroom.
                        </p>
                      </div>
                      <button
                        type="submit"
                        disabled={savingCms}
                        className="px-5 py-2.5 bg-[#B6FF2E] text-[#09090B] text-xs font-semibold uppercase tracking-wider hover:bg-[#A3EB1C]"
                      >
                        {savingCms ? 'Publishing...' : 'Publish Changes'}
                      </button>
                    </div>

                    {/* Promotional Banner */}
                    <div className="space-y-4">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                        Top Promotional Banner
                      </h3>
                      <label className="inline-flex items-center gap-2 text-sm font-medium">
                        <input
                          type="checkbox"
                          checked={cmsForm.promo_active}
                          onChange={(e) =>
                            setCmsForm((p) => ({ ...p, promo_active: e.target.checked }))
                          }
                          className="w-4 h-4 accent-[#09090B]"
                        />
                        Display Promotional Banner Above Header
                      </label>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <input
                          type="text"
                          value={cmsForm.promo_text}
                          onChange={(e) =>
                            setCmsForm((p) => ({ ...p, promo_text: e.target.value }))
                          }
                          placeholder="Banner announcement text"
                          className="md:col-span-2 border border-zinc-300 px-3 py-2 text-sm"
                        />
                        <input
                          type="text"
                          value={cmsForm.promo_link_label}
                          onChange={(e) =>
                            setCmsForm((p) => ({ ...p, promo_link_label: e.target.value }))
                          }
                          placeholder="CTA Link Label"
                          className="border border-zinc-300 px-3 py-2 text-sm"
                        />
                      </div>
                    </div>

                    {/* Hero & Intro Copy */}
                    <div className="space-y-4 pt-4 border-t border-zinc-100">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                        Hero &amp; Editorial Copy
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-medium mb-1">Hero Headline</label>
                          <input
                            type="text"
                            value={cmsForm.hero_headline}
                            onChange={(e) =>
                              setCmsForm((p) => ({ ...p, hero_headline: e.target.value }))
                            }
                            className="w-full border border-zinc-300 px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium mb-1">
                            Dealership Intro Title
                          </label>
                          <input
                            type="text"
                            value={cmsForm.intro_title}
                            onChange={(e) =>
                              setCmsForm((p) => ({ ...p, intro_title: e.target.value }))
                            }
                            className="w-full border border-zinc-300 px-3 py-2 text-sm"
                          />
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-xs font-medium mb-1">
                            Hero Supporting Text
                          </label>
                          <input
                            type="text"
                            value={cmsForm.hero_subheadline}
                            onChange={(e) =>
                              setCmsForm((p) => ({ ...p, hero_subheadline: e.target.value }))
                            }
                            className="w-full border border-zinc-300 px-3 py-2 text-sm"
                          />
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-xs font-medium mb-1">
                            Dealership Intro Description
                          </label>
                          <textarea
                            rows={3}
                            value={cmsForm.intro_body}
                            onChange={(e) =>
                              setCmsForm((p) => ({ ...p, intro_body: e.target.value }))
                            }
                            className="w-full border border-zinc-300 px-3 py-2 text-sm"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Contact Info */}
                    <div className="space-y-4 pt-4 border-t border-zinc-100">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                        Showroom Contact &amp; WhatsApp
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-xs font-medium mb-1">Street Address</label>
                          <input
                            type="text"
                            value={cmsForm.contact_address}
                            onChange={(e) =>
                              setCmsForm((p) => ({ ...p, contact_address: e.target.value }))
                            }
                            className="w-full border border-zinc-300 px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium mb-1">City / Postal</label>
                          <input
                            type="text"
                            value={cmsForm.contact_city}
                            onChange={(e) =>
                              setCmsForm((p) => ({ ...p, contact_city: e.target.value }))
                            }
                            className="w-full border border-zinc-300 px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium mb-1">Phone Number</label>
                          <input
                            type="text"
                            value={cmsForm.contact_phone}
                            onChange={(e) =>
                              setCmsForm((p) => ({ ...p, contact_phone: e.target.value }))
                            }
                            className="w-full border border-zinc-300 px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium mb-1">
                            WhatsApp Digits (Intl)
                          </label>
                          <input
                            type="text"
                            value={cmsForm.contact_whatsapp}
                            onChange={(e) =>
                              setCmsForm((p) => ({ ...p, contact_whatsapp: e.target.value }))
                            }
                            className="w-full border border-zinc-300 px-3 py-2 text-sm font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium mb-1">Concierge Email</label>
                          <input
                            type="email"
                            value={cmsForm.contact_email}
                            onChange={(e) =>
                              setCmsForm((p) => ({ ...p, contact_email: e.target.value }))
                            }
                            className="w-full border border-zinc-300 px-3 py-2 text-sm"
                          />
                        </div>
                      </div>
                    </div>
                  </form>

                  {/* Testimonials Manager */}
                  <div className="bg-white border border-zinc-200 p-6 md:p-8 space-y-6">
                    <h2 className="font-display text-2xl font-semibold text-[#09090B]">
                      Manage Customer Testimonials
                    </h2>

                    <form onSubmit={handleAddTestimonial} className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-[#F8F8F7] p-4 border border-zinc-200">
                      <input
                        type="text"
                        required
                        value={newTestimonial.client_name}
                        onChange={(e) =>
                          setNewTestimonial((p) => ({ ...p, client_name: e.target.value }))
                        }
                        placeholder="Client Full Name"
                        className="bg-white border border-zinc-300 px-3 py-2 text-xs"
                      />
                      <input
                        type="text"
                        required
                        value={newTestimonial.client_role}
                        onChange={(e) =>
                          setNewTestimonial((p) => ({ ...p, client_role: e.target.value }))
                        }
                        placeholder="Role / Company"
                        className="bg-white border border-zinc-300 px-3 py-2 text-xs"
                      />
                      <input
                        type="text"
                        value={newTestimonial.vehicle_purchased}
                        onChange={(e) =>
                          setNewTestimonial((p) => ({ ...p, vehicle_purchased: e.target.value }))
                        }
                        placeholder="Vehicle Acquired"
                        className="bg-white border border-zinc-300 px-3 py-2 text-xs"
                      />
                      <textarea
                        rows={2}
                        required
                        value={newTestimonial.quote}
                        onChange={(e) =>
                          setNewTestimonial((p) => ({ ...p, quote: e.target.value }))
                        }
                        placeholder="Client quote..."
                        className="md:col-span-2 bg-white border border-zinc-300 px-3 py-2 text-xs"
                      />
                      <button
                        type="submit"
                        className="bg-[#09090B] text-white text-xs font-semibold uppercase tracking-wider px-4 py-2 hover:bg-zinc-800"
                      >
                        Add Testimonial
                      </button>
                    </form>

                    <div className="divide-y divide-zinc-100">
                      {testimonials.map((t) => (
                        <div key={t.id} className="py-4 flex items-start justify-between gap-4">
                          <div className="space-y-1">
                            <p className="text-sm font-semibold text-[#09090B]">
                              {t.client_name}{' '}
                              <span className="font-normal text-xs text-zinc-500">
                                · {t.client_role}
                              </span>
                            </p>
                            <p className="text-xs text-zinc-600">“{t.quote}”</p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={async () => {
                                await updateTestimonial(token, t.id, {
                                  is_published: !t.is_published,
                                });
                                await refreshSite();
                                await loadAll();
                              }}
                              className={`px-3 py-1 text-[11px] font-semibold ${
                                t.is_published
                                  ? 'bg-[#B6FF2E] text-[#09090B]'
                                  : 'bg-zinc-100 text-zinc-500'
                              }`}
                            >
                              {t.is_published ? 'Published' : 'Hidden'}
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await deleteTestimonial(token, t.id);
                                await refreshSite();
                                await loadAll();
                              }}
                              className="p-1.5 text-red-600"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Dealership Services Manager */}
                  <div className="bg-white border border-zinc-200 p-6 md:p-8 space-y-4">
                    <h2 className="font-display text-2xl font-semibold text-[#09090B]">
                      Manage Dealership Services
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {services.map((srv) => (
                        <div key={srv.id} className="border border-zinc-200 p-4 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-xs text-[#3F6212]">{srv.number}.</span>
                            <button
                              type="button"
                              onClick={() => setEditingService(srv)}
                              className="text-xs font-semibold underline text-[#09090B]"
                            >
                              Edit Service
                            </button>
                          </div>
                          <p className="text-sm font-semibold text-[#09090B]">{srv.title}</p>
                          <p className="text-xs text-zinc-600 line-clamp-2">{srv.description}</p>
                        </div>
                      ))}
                    </div>

                    {editingService && (
                      <form
                        onSubmit={handleSaveService}
                        className="mt-4 bg-[#F8F8F7] border border-zinc-300 p-5 space-y-3"
                      >
                        <p className="text-xs font-semibold uppercase tracking-wider">
                          Editing: {editingService.title}
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <input
                            type="text"
                            value={editingService.title}
                            onChange={(e) =>
                              setEditingService((p) => (p ? { ...p, title: e.target.value } : p))
                            }
                            className="bg-white border border-zinc-300 px-3 py-2 text-sm"
                          />
                          <input
                            type="text"
                            value={editingService.subtitle}
                            onChange={(e) =>
                              setEditingService((p) => (p ? { ...p, subtitle: e.target.value } : p))
                            }
                            className="bg-white border border-zinc-300 px-3 py-2 text-sm"
                          />
                        </div>
                        <textarea
                          rows={3}
                          value={editingService.description}
                          onChange={(e) =>
                            setEditingService((p) =>
                              p ? { ...p, description: e.target.value } : p
                            )
                          }
                          className="w-full bg-white border border-zinc-300 px-3 py-2 text-sm"
                        />
                        <div className="flex gap-2 justify-end">
                          <button
                            type="button"
                            onClick={() => setEditingService(null)}
                            className="px-4 py-2 border border-zinc-300 text-xs"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="px-5 py-2 bg-[#09090B] text-white text-xs font-semibold"
                          >
                            Save Service
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                </div>
              )}

              {/* ==================== SETTINGS & ACTIVITY LOGS TAB ==================== */}
              {activeTab === 'settings' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  <div className="lg:col-span-5 bg-white border border-zinc-200 p-6 space-y-5 self-start">
                    <div>
                      <h2 className="font-display text-2xl font-semibold text-[#09090B]">
                        Administrator Credentials
                      </h2>
                      <p className="text-xs text-zinc-500 mt-1">
                        Update your username, email, or rotate your dashboard password.
                      </p>
                    </div>

                    <form onSubmit={handleCredentialsUpdate} className="space-y-4">
                      <div>
                        <label className="block text-xs font-medium mb-1">Username</label>
                        <input
                          type="text"
                          value={credForm.newUsername}
                          onChange={(e) =>
                            setCredForm((p) => ({ ...p, newUsername: e.target.value }))
                          }
                          className="w-full border border-zinc-300 px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1">Email</label>
                        <input
                          type="email"
                          value={credForm.newEmail}
                          onChange={(e) =>
                            setCredForm((p) => ({ ...p, newEmail: e.target.value }))
                          }
                          className="w-full border border-zinc-300 px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1">
                          New Password (leave blank to keep current)
                        </label>
                        <input
                          type="password"
                          value={credForm.newPassword}
                          onChange={(e) =>
                            setCredForm((p) => ({ ...p, newPassword: e.target.value }))
                          }
                          className="w-full border border-zinc-300 px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1">
                          Current Password (required) *
                        </label>
                        <input
                          type="password"
                          required
                          value={credForm.currentPassword}
                          onChange={(e) =>
                            setCredForm((p) => ({ ...p, currentPassword: e.target.value }))
                          }
                          className="w-full border border-zinc-300 px-3 py-2 text-sm"
                        />
                      </div>

                      {credError && (
                        <p className="text-xs text-red-700 bg-red-50 border border-red-200 p-3">
                          {credError}
                        </p>
                      )}

                      <button
                        type="submit"
                        className="w-full py-3 bg-[#09090B] text-white text-xs font-semibold uppercase tracking-wider hover:bg-zinc-800"
                      >
                        Update Credentials
                      </button>
                    </form>

                    {/* Resend Email Connector Status */}
                    <div className="pt-6 border-t border-zinc-200 space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-semibold text-[#09090B]">
                          Resend Email Connector
                        </h3>
                        <span
                          className={`text-[11px] font-semibold uppercase tracking-wider ${
                            resendInfo?.configured ? 'text-[#3F6212]' : 'text-amber-700'
                          }`}
                        >
                          {resendInfo?.configured ? 'Connected' : 'Key Required'}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-600 leading-relaxed">
                        {resendInfo?.configured
                          ? `Customer enquiries dispatch automatically to ${resendInfo.toEmail} from ${resendInfo.fromEmail}.`
                          : 'Add RESEND_API_KEY in Settings → Secrets to dispatch live customer enquiries and newsletter alerts through Resend.'}
                      </p>
                      {resendError && (
                        <p className="text-xs text-red-700 bg-red-50 border border-red-200 p-2.5">
                          {resendError}
                        </p>
                      )}
                      <button
                        type="button"
                        disabled={!resendInfo?.configured || testingResend}
                        onClick={async () => {
                          if (!token) return;
                          setTestingResend(true);
                          setResendError('');
                          try {
                            const res = await sendResendTestEmail(token);
                            await loadAll();
                            notify(res.message);
                          } catch (err: any) {
                            setResendError(err.message || 'Resend test failed.');
                          } finally {
                            setTestingResend(false);
                          }
                        }}
                        className="w-full py-2.5 border border-zinc-300 text-xs font-semibold text-[#09090B] hover:border-[#09090B] disabled:opacity-50"
                      >
                        {testingResend ? 'Sending Test Email...' : 'Send Test Resend Email'}
                      </button>
                    </div>
                  </div>

                  <div className="lg:col-span-7 bg-white border border-zinc-200">
                    <div className="px-6 py-4 border-b border-zinc-200">
                      <h2 className="font-display text-2xl font-semibold text-[#09090B]">
                        Dashboard Activity Logs
                      </h2>
                    </div>
                    <div className="divide-y divide-zinc-100 max-h-[540px] overflow-y-auto">
                      {activityLogs.map((log) => (
                        <div
                          key={log.id}
                          className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                        >
                          <div>
                            <span className="font-semibold text-[#09090B]">{log.actor}</span>{' '}
                            <span className="text-zinc-600">{log.action}</span>{' '}
                            <span className="font-medium text-[#3F6212]">{log.entity_label}</span>
                          </div>
                          <span className="font-mono text-zinc-400 tabular-nums shrink-0">
                            {new Date(log.created_at).toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* Add / Edit Vehicle Modal */}
      {modalVehicle !== undefined && (
        <VehicleFormModal
          token={token}
          initialVehicle={modalVehicle}
          onClose={() => setModalVehicle(undefined)}
          onSaved={async () => {
            setModalVehicle(undefined);
            await loadAll();
            notify(modalVehicle ? 'Vehicle updated' : 'New vehicle published');
          }}
        />
      )}
    </div>
  );
}
