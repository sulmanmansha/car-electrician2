import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Bell,
  BellOff,
  CalendarDays,
  CarFront,
  ChevronRight,
  Clock3,
  MessageSquareWarning,
  LogOut,
  RefreshCw,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import AdminDetailModal from '../components/AdminDetailModal';
import { getStatuses, TERMINAL_STATUSES } from '../data/statuses';
import {
  disablePush,
  enablePush,
  getPushStatus,
  isPushSupported,
  showLocalNotification,
} from '../services/pushNotifications';

const POLL_INTERVAL_MS = 20000;

const tabs = [
  { id: 'appointments', label: 'Appointments', icon: CalendarDays },
  { id: 'complaints', label: 'Complaints', icon: MessageSquareWarning },
];

const formatDate = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const displayValue = (value) => {
  if (value === undefined || value === null || value === '') return '—';
  return String(value);
};

export default function Dashboard({ onLogout, onUnauthorized }) {
  const [appointments, setAppointments] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [activeTab, setActiveTab] = useState('appointments');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [logoutError, setLogoutError] = useState('');
  const [newCounts, setNewCounts] = useState({ appointments: 0, complaints: 0 });
  const [toasts, setToasts] = useState([]);
  const [pushStatus, setPushStatus] = useState({
    supported: isPushSupported(),
    pushEnabled: false,
    emailEnabled: false,
    subscribed: false,
  });
  const [pushBusy, setPushBusy] = useState(false);
  const [pushMessage, setPushMessage] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [detailRecord, setDetailRecord] = useState(null);
  const [updatingId, setUpdatingId] = useState('');
  const [actionError, setActionError] = useState('');
  const seenIdsRef = useRef(null);
  const timersRef = useRef([]);

  const dismissToast = (id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  };

  const addToast = (toast) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((current) => [...current, { id, ...toast }].slice(-4));
    const timer = setTimeout(() => dismissToast(id), 6500);
    timersRef.current.push(timer);
  };

  useEffect(
    () => () => {
      timersRef.current.forEach(clearTimeout);
    },
    [],
  );

  const loadData = async ({ showRefresh = false, poll = false } = {}) => {
    if (poll) {
      // Silent background refresh — no loading spinners or error flashing.
    } else if (showRefresh) setRefreshing(true);
    else setLoading(true);
    if (!poll) setError('');

    try {
      const [appointmentResponse, complaintResponse] = await Promise.all([
        api.get('/appointments'),
        api.get('/complaints'),
      ]);
      const nextAppointments = appointmentResponse.data?.data || [];
      const nextComplaints = complaintResponse.data?.data || [];
      setAppointments(nextAppointments);
      setComplaints(nextComplaints);

      const currentIds = {
        appointments: new Set(nextAppointments.map((record) => String(record._id || record.createdAt))),
        complaints: new Set(nextComplaints.map((record) => String(record._id || record.createdAt))),
      };

      if (seenIdsRef.current) {
        const freshAppointments = nextAppointments.filter(
          (record) => !seenIdsRef.current.appointments.has(String(record._id || record.createdAt)),
        );
        const freshComplaints = nextComplaints.filter(
          (record) => !seenIdsRef.current.complaints.has(String(record._id || record.createdAt)),
        );

        if (freshAppointments.length || freshComplaints.length) {
          setNewCounts((previous) => ({
            appointments: previous.appointments + freshAppointments.length,
            complaints: previous.complaints + freshComplaints.length,
          }));

          const arrivals = [
            ...freshAppointments.map((record) => ({ record, type: 'appointment' })),
            ...freshComplaints.map((record) => ({ record, type: 'complaint' })),
          ].slice(-3);

          arrivals.forEach(({ record, type }) => {
            const name = record.fullName || record.name || 'Customer';
            const title = type === 'appointment' ? 'New appointment' : 'New complaint';
            const body = `${name} • ${record.carBrand || 'Car'} ${record.carModel || ''}`.trim();
            addToast({ title, body, type });
            showLocalNotification({ title: `${title} — VoltEdge Auto`, body, tag: `${type}-${record._id}` });
          });
        }
      }

      seenIdsRef.current = currentIds;
    } catch (loadError) {
      if (loadError.response?.status === 401) {
        setAppointments([]);
        setComplaints([]);
        onUnauthorized();
        return;
      }
      if (!poll) setError('Unable to load the requests. Please check the API server and try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(() => loadData({ poll: true }), POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    let active = true;
    getPushStatus()
      .then((status) => {
        if (active) setPushStatus(status);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handlePushToggle = async () => {
    setPushBusy(true);
    setPushMessage('');
    try {
      if (pushStatus.subscribed) {
        await disablePush();
        setPushStatus((previous) => ({ ...previous, subscribed: false }));
        setPushMessage('Push alerts turned off.');
      } else {
        await enablePush();
        setPushStatus((previous) => ({ ...previous, subscribed: true, permission: 'granted' }));
        setPushMessage('Push alerts are on. You will be notified even when this tab is closed.');
      }
    } catch (error) {
      setPushMessage(error.message || 'Unable to change push settings.');
    } finally {
      setPushBusy(false);
    }
  };

  const records = activeTab === 'appointments' ? appointments : complaints;
  const defaultStatus = activeTab === 'appointments' ? 'Pending' : 'Open';
  const statusOf = (record) => record.status || defaultStatus;

  const filteredRecords = useMemo(() => {
    const query = search.trim().toLowerCase();
    return records.filter((record) => {
      if (statusFilter !== 'All' && statusOf(record) !== statusFilter) return false;
      if (!query) return true;
      return Object.values(record).some((value) =>
        String(value ?? '').toLowerCase().includes(query),
      );
    });
  }, [records, search, statusFilter, defaultStatus]);

  const handleStatusUpdate = async (record, nextStatus, note) => {
    setUpdatingId(String(record._id));
    setActionError('');
    try {
      const resource = activeTab === 'appointments' ? 'appointments' : 'complaints';
      const { data } = await api.patch(`/${resource}/${record._id}/status`, {
        status: nextStatus,
        note,
      });
      const updated = data.data;
      const setter = activeTab === 'appointments' ? setAppointments : setComplaints;
      setter((current) =>
        current.map((item) => (String(item._id) === String(record._id) ? updated : item)),
      );
      addToast({
        title: 'Status updated',
        body: `${record.fullName || record.name || 'Request'} → ${nextStatus}`,
        type: activeTab === 'appointments' ? 'appointment' : 'complaint',
      });
    } catch (error) {
      setActionError(
        error.response?.data?.message || 'Unable to update the status. Please try again.',
      );
    } finally {
      setUpdatingId('');
    }
  };

  const total = appointments.length + complaints.length;
  const recentActivity = useMemo(
    () => [
      ...appointments.map((item) => ({
        type: 'appointment',
        title: `${item.fullName || item.name} requested a service`,
        detail: `${item.carBrand || 'Car'} • ${item.carModel || 'Model'}`,
        date: item.createdAt,
      })),
      ...complaints.map((item) => ({
        type: 'complaint',
        title: `${item.fullName || item.name} submitted a complaint`,
        detail: `${item.carBrand || 'Car'} • ${item.carModel || 'Model'}`,
        date: item.createdAt,
      })),
    ].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5),
    [appointments, complaints],
  );

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-brand-light px-4 py-10 text-brand-text sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <section className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-brand-border bg-white px-3 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-brand-primary-hover shadow-sm">
              <ShieldCheck className="h-4 w-4" />
              Live request center
            </div>
            <h1 className="font-display text-4xl font-extrabold tracking-tight text-slate-950 sm:text-5xl">
              Admin <span className="text-brand-primary-hover">Dashboard</span>
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
              View every appointment request and complaint submission in one place.
            </p>
            <p className="mt-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted">
              Email alerts: {pushStatus.emailEnabled ? 'On' : 'Off'} · Push alerts:{' '}
              {pushStatus.subscribed ? 'On' : 'Off'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="auto-refresh-note">Auto-refresh · 20s</span>
            <button
              type="button"
              onClick={handlePushToggle}
              disabled={pushBusy || !pushStatus.supported || !pushStatus.pushEnabled}
              title={
                !pushStatus.supported
                  ? 'Is browser push notifications support nahi karta'
                  : !pushStatus.pushEnabled
                    ? 'Push chalu karne ke liye backend .env me VAPID keys add karein'
                    : 'Browser push alerts on/off karein'
              }
              className={`btn btn-sm ${pushStatus.subscribed ? 'btn-primary' : 'btn-ghost'}`}
            >
              {pushStatus.subscribed ? <Bell className="h-4 w-4" /> : <BellOff className="h-4 w-4" />}
              {pushBusy ? 'Saving...' : pushStatus.subscribed ? 'Alerts on' : 'Enable alerts'}
            </button>
            <button
              type="button"
              onClick={() => loadData({ showRefresh: true })}
              disabled={refreshing}
              className="btn btn-ghost btn-sm"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh data
            </button>
            <button
              type="button"
              onClick={async () => {
                setLogoutError('');
                try {
                  await onLogout();
                } catch {
                  setLogoutError('Unable to log out. Please try again.');
                }
              }}
              className="btn btn-primary btn-sm"
            >
              <LogOut className="h-4 w-4" />
              Log out
            </button>
            {pushMessage && (
              <p className="w-full text-xs font-semibold text-accent" role="status">
                {pushMessage}
              </p>
            )}
          </div>
        </section>

        {logoutError && (
          <div role="alert" className="alert alert-error mb-6">
            {logoutError}
          </div>
        )}

        {error && (
          <div className="alert alert-error mb-6">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="font-bold">Dashboard unavailable</p>
              <p className="mt-1 text-muted">{error}</p>
            </div>
          </div>
        )}

        <section className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            icon={CalendarDays}
            label="Appointments"
            value={appointments.length}
            detail={newCounts.appointments ? `+${newCounts.appointments} new` : 'Live'}
          />
          <StatCard
            icon={MessageSquareWarning}
            label="Complaints"
            value={complaints.length}
            detail={newCounts.complaints ? `+${newCounts.complaints} new` : 'Live'}
          />
          <StatCard
            icon={CarFront}
            label="Total requests"
            value={total}
          />
          <StatCard
            icon={Clock3}
            label="Latest activity"
            value={recentActivity.length}
            detail={recentActivity[0] ? formatDate(recentActivity[0].date) : 'No activity'}
          />
        </section>

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
          <section className="overflow-hidden rounded-3xl border border-brand-border bg-white shadow-[0_18px_50px_rgba(11,18,32,0.08)]">
            <div className="border-b border-brand-border p-4 sm:p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex gap-2 overflow-x-auto">
                  {tabs.map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          setActiveTab(tab.id);
                          setSearch('');
                          setStatusFilter('All');
                          setActionError('');
                          setDetailRecord(null);
                          setNewCounts((previous) => ({ ...previous, [tab.id]: 0 }));
                        }}
                        className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                          activeTab === tab.id
                            ? 'bg-accent text-white shadow-md'
                            : 'bg-brand-light text-slate-700 hover:bg-cyan-50 hover:text-brand-primary-hover'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        {tab.label}
                        <span className="rounded-full bg-white/15 px-2 py-0.5 text-xs">
                          {tab.id === 'appointments' ? appointments.length : complaints.length}
                        </span>
                        {newCounts[tab.id] > 0 && (
                          <span className="notification-badge" aria-label={`${newCounts[tab.id]} new`}>
                            {newCounts[tab.id]}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
                <label className="relative flex min-w-0 flex-1 sm:max-w-xs">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder={`Search ${activeTab}...`}
                    className="field-input py-2.5 pl-10"
                  />
                </label>
              </div>

              <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
                {['All', ...getStatuses(activeTab)].map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setStatusFilter(option)}
                    className={`status-filter ${statusFilter === option ? 'is-active' : ''}`}
                  >
                    {option}
                    <span>
                      {option === 'All'
                        ? records.length
                        : records.filter((record) => statusOf(record) === option).length}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 sm:p-6">
              {actionError && (
                <p role="alert" className="alert alert-error mb-4">
                  {actionError}
                </p>
              )}
              {loading ? (
                <LoadingState />
              ) : filteredRecords.length === 0 ? (
                <EmptyState activeTab={activeTab} />
              ) : (
                <div className="space-y-3">
                  {filteredRecords.map((record, index) => (
                    <RecordCard
                      key={record._id || `${activeTab}-${index}`}
                      record={record}
                      type={activeTab}
                      onStatusUpdate={handleStatusUpdate}
                      onOpenDetail={() => setDetailRecord(record)}
                      updating={updatingId === String(record._id)}
                    />
                  ))}
                </div>
              )}
            </div>
          </section>

          <aside className="rounded-3xl border border-brand-border bg-white p-5 shadow-[0_18px_50px_rgba(11,18,32,0.08)] sm:p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-primary-hover">Activity</p>
                <h2 className="mt-1 text-xl font-extrabold text-slate-950">Recent updates</h2>
              </div>
              <ChevronRight className="h-5 w-5 text-slate-300" />
            </div>

            <div className="space-y-4">
              {recentActivity.length === 0 ? (
                <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
                  No customer requests yet.
                </p>
              ) : (
                recentActivity.map((activity, index) => (
                  <div key={`${activity.type}-${activity.date}-${index}`} className="flex gap-3">
                    <span className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-light text-brand-primary-hover">
                      {activity.type === 'appointment' ? <CalendarDays className="h-4 w-4" /> : <MessageSquareWarning className="h-4 w-4" />}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold leading-5 text-slate-800">{activity.title}</p>
                      <p className="mt-1 truncate text-xs text-slate-500">{activity.detail}</p>
                      <p className="mt-1 text-[11px] font-medium text-slate-400">{formatDate(activity.date)}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </aside>
        </div>
      </div>

      {detailRecord && (
        <AdminDetailModal
          record={detailRecord}
          type={activeTab}
          onClose={() => setDetailRecord(null)}
        />
      )}

      <div className="toast-stack" aria-live="polite" aria-atomic="false">
        {toasts.map((toast) => (
          <div key={toast.id} className={`toast-item toast-${toast.type}`} role="status">
            <span className="toast-icon">
              {toast.type === 'appointment' ? <CalendarDays /> : <MessageSquareWarning />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="toast-title">{toast.title}</span>
              <span className="toast-body">{toast.body}</span>
            </span>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="toast-close"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </main>
  );
}

function StatCard({ icon: Icon, label, value, detail }) {
  return (
    <article className="rounded-2xl border border-brand-border bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-light text-brand-primary-hover">
          <Icon className="h-5 w-5" />
        </span>
        <span className="text-xs font-semibold text-slate-400">{detail || 'Live'}</span>
      </div>
      <p className="mt-5 text-3xl font-extrabold tracking-tight text-slate-950">{value}</p>
      <p className="mt-1 text-sm font-semibold text-slate-500">{label}</p>
    </article>
  );
}

function RecordCard({ record, type, onStatusUpdate, onOpenDetail, updating }) {
  const isAppointment = type === 'appointments';
  const statuses = getStatuses(type);
  const currentStatus = record.status || (isAppointment ? 'Pending' : 'Open');
  const isTerminal = TERMINAL_STATUSES.includes(currentStatus);
  const [selectedStatus, setSelectedStatus] = useState(currentStatus);
  const [note, setNote] = useState('');

  useEffect(() => {
    setSelectedStatus(currentStatus);
  }, [currentStatus]);

  const title = record.fullName || record.name || 'Customer';
  const dateValue = isAppointment
    ? record.preferredDate || record.date || record.createdAt
    : record.complaintDate || record.date || record.createdAt;
  const description = isAppointment
    ? record.problemDescription || record.description || record.notes
    : record.complaintDescription || record.message;

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={() => onOpenDetail(record)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onOpenDetail(record);
        }
      }}
      className="group cursor-pointer rounded-2xl border border-brand-border bg-white p-4 transition hover:-translate-y-0.5 hover:border-brand-primary hover:shadow-lg sm:p-5"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-light text-brand-primary-hover">
            {isAppointment ? <CalendarDays className="h-5 w-5" /> : <MessageSquareWarning className="h-5 w-5" />}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="truncate text-base font-extrabold text-slate-900">{displayValue(title)}</h3>
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                {isAppointment ? 'Appointment' : 'Complaint'}
              </span>
              <StatusBadge status={currentStatus} />
            </div>
            <p className="mt-1 text-sm text-slate-500">
              {displayValue(record.phone)}
              {record.trackingId && (
                <span className="ml-2 font-semibold text-accent">REF {record.trackingId}</span>
              )}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2 text-xs font-semibold text-slate-400">
          <Clock3 className="h-4 w-4" />
          {formatDate(dateValue)}
          <button
            type="button"
            aria-label="View full details"
            onClick={(event) => {
              event.stopPropagation();
              onOpenDetail(record);
            }}
            className="ml-1 grid h-7 w-7 place-items-center rounded-lg border border-brand-border text-slate-400 transition hover:border-brand-primary hover:text-brand-primary"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-4 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-3">
        <Field label="Car" value={`${displayValue(record.carBrand)} ${displayValue(record.carModel)}`.trim()} />
        {isAppointment && <Field label="Service" value={displayValue(record.service)} />}
        <Field label={isAppointment ? 'Problem' : 'Details'} value={displayValue(description)} />
      </div>

      {!isTerminal && (
        <div className="record-status-row" onClick={(event) => event.stopPropagation()}>
          <select
            aria-label="New status"
            className="field-input field-select"
            value={selectedStatus}
            onChange={(event) => setSelectedStatus(event.target.value)}
          >
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
          <input
            aria-label="Status note"
            className="field-input"
            placeholder="Note (optional)"
            maxLength={500}
            value={note}
            onChange={(event) => setNote(event.target.value)}
          />
          <button
            type="button"
            disabled={updating || selectedStatus === currentStatus}
            onClick={() => {
              onStatusUpdate(record, selectedStatus, note);
              setNote('');
            }}
            className="btn btn-primary btn-sm"
          >
            {updating ? 'Saving...' : 'Update status'}
          </button>
        </div>
      )}
    </article>
  );
}

function Field({ label, value }) {
  return (
    <div className="min-w-0">
      <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">{label}</p>
      <p className="mt-1 line-clamp-2 text-xs font-medium leading-5 text-slate-600">{value}</p>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="grid gap-3">
      {[1, 2, 3].map((item) => (
        <div key={item} className="h-32 animate-pulse rounded-2xl bg-slate-100" />
      ))}
    </div>
  );
}

function EmptyState({ activeTab }) {
  return (
    <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-brand-border bg-brand-light px-6 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-brand-primary-hover shadow-sm">
        {activeTab === 'appointments' ? <CalendarDays className="h-6 w-6" /> : <MessageSquareWarning className="h-6 w-6" />}
      </span>
      <h3 className="mt-4 text-lg font-extrabold text-slate-900">No records found</h3>
      <p className="mt-1 max-w-sm text-sm leading-6 text-slate-500">
        {activeTab === 'appointments'
          ? 'New appointment requests will appear here as soon as customers book a service.'
          : 'New complaint submissions will appear here as soon as customers send them.'}
      </p>
    </div>
  );
}
