import { type FormEvent, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  CalendarDays,
  ChevronRight,
  ClipboardList,
  FileCode2,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import './admin.css';

const apiUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:3001/api';
const tokenKey = 'drs_admin_token';

type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: 'superadmin' | 'admin';
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
};

type Appointment = {
  id: string;
  name: string;
  phone: string;
  service: string;
  preferred_date: string | null;
  status: 'new' | 'confirmed' | 'contacted' | 'completed' | 'cancelled';
  admin_notes: string | null;
  created_at: string;
};

type SeoPage = {
  route: string;
  title: string;
  description: string;
  keywords: string;
  og_image: string;
  schema_type: 'WebPage' | 'ProfilePage' | 'CollectionPage' | 'MedicalProcedure';
  is_indexed: boolean;
};

type ContentBlock = {
  key: string;
  title: string;
  content: Record<string, unknown>;
};

type AuditEntry = {
  id: string;
  actor_email: string;
  action: string;
  entity_type: string;
  entity_id: string;
  created_at: string;
};

type Tab = 'overview' | 'appointments' | 'seo' | 'content' | 'users' | 'audit';

const navItems: { id: Tab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'appointments', label: 'Appointments', icon: CalendarDays },
  { id: 'seo', label: 'SEO management', icon: Search },
  { id: 'content', label: 'Content', icon: FileCode2 },
  { id: 'users', label: 'Administrators', icon: Users },
  { id: 'audit', label: 'Audit log', icon: Activity },
];

const emptySeo: SeoPage = {
  route: '/',
  title: '',
  description: '',
  keywords: '',
  og_image: '/images/about/dr-rahul-sinha.jpg',
  schema_type: 'WebPage',
  is_indexed: true,
};

function formatDate(value: string | null) {
  if (!value) return 'Never';
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

async function apiRequest<T>(
  path: string,
  token: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${apiUrl}/admin${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(result.message || 'The request could not be completed.');
  }
  return result as T;
}

export default function AdminApp() {
  const [token, setToken] = useState(() => localStorage.getItem(tokenKey) ?? '');
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [checkingSession, setCheckingSession] = useState(Boolean(token));
  const [loginError, setLoginError] = useState('');
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    document.title = 'Admin Dashboard | Dr. Rahul Sinha';
    document.querySelector('meta[name="robots"]')?.setAttribute('content', 'noindex,nofollow');
  }, []);

  useEffect(() => {
    if (!token) {
      setCheckingSession(false);
      return;
    }
    apiRequest<AdminUser>('/auth/me', token)
      .then(setAdmin)
      .catch(() => {
        localStorage.removeItem(tokenKey);
        setToken('');
      })
      .finally(() => setCheckingSession(false));
  }, [token]);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoginError('');
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch(`${apiUrl}/admin/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: form.get('email'),
          password: form.get('password'),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'Sign-in failed.');
      localStorage.setItem(tokenKey, result.accessToken);
      setToken(result.accessToken);
      setAdmin(result.user);
    } catch (error) {
      setLoginError(error instanceof Error ? error.message : 'Sign-in failed.');
    }
  }

  async function logout() {
    try {
      await apiRequest('/auth/logout', token, { method: 'POST' });
    } finally {
      localStorage.removeItem(tokenKey);
      setToken('');
      setAdmin(null);
    }
  }

  if (checkingSession) {
    return <div className="admin-loading">Loading secure dashboard...</div>;
  }

  if (!admin) {
    return (
      <main className="admin-login-page">
        <section className="admin-login-card">
          <div className="admin-login-brand"><ShieldCheck size={28} /><span>DRS</span></div>
          <p className="admin-eyebrow">SECURE ADMINISTRATION</p>
          <h1>Welcome back</h1>
          <p>Sign in to manage the Dr. Rahul Sinha website.</p>
          <form onSubmit={login}>
            <label>Email address<input name="email" type="email" autoComplete="username" required /></label>
            <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
            {loginError && <div className="admin-error">{loginError}</div>}
            <button type="submit">Sign in securely <ChevronRight size={17} /></button>
          </form>
          <small>Protected by encrypted sessions and audit logging.</small>
        </section>
      </main>
    );
  }

  return (
    <div className="admin-shell">
      <aside className={sidebarOpen ? 'admin-sidebar admin-sidebar-open' : 'admin-sidebar'}>
        <div className="admin-brand">
          <span><ShieldCheck size={21} /></span>
          <div><strong>Dr. Rahul Sinha</strong><small>Administration</small></div>
          <button aria-label="Close menu" onClick={() => setSidebarOpen(false)}><X /></button>
        </div>
        <nav>
          <small>WORKSPACE</small>
          {navItems.map(({ id, label, icon: Icon }) => (
            <button
              className={activeTab === id ? 'active' : ''}
              key={id}
              onClick={() => {
                setActiveTab(id);
                setSidebarOpen(false);
              }}
            >
              <Icon size={18} /> {label}
            </button>
          ))}
        </nav>
        <div className="admin-sidebar-profile">
          <span>{admin.name.slice(0, 1).toUpperCase()}</span>
          <div><strong>{admin.name}</strong><small>{admin.role}</small></div>
          <button aria-label="Sign out" onClick={logout}><LogOut size={17} /></button>
        </div>
      </aside>
      {sidebarOpen && <button className="admin-sidebar-backdrop" aria-label="Close menu" onClick={() => setSidebarOpen(false)} />}
      <main className="admin-main">
        <header className="admin-topbar">
          <button className="admin-menu-button" aria-label="Open menu" onClick={() => setSidebarOpen(true)}><Menu /></button>
          <div><small>CONTROL CENTER</small><strong>{navItems.find((item) => item.id === activeTab)?.label}</strong></div>
          <span className="admin-status"><i /> Secure session</span>
        </header>
        <div className="admin-content">
          {notice && <div className="admin-notice">{notice}<button onClick={() => setNotice('')}>Dismiss</button></div>}
          {activeTab === 'overview' && <Overview token={token} />}
          {activeTab === 'appointments' && <Appointments token={token} notify={setNotice} />}
          {activeTab === 'seo' && <SeoManager token={token} notify={setNotice} />}
          {activeTab === 'content' && <ContentManager token={token} notify={setNotice} />}
          {activeTab === 'users' && <UsersManager token={token} notify={setNotice} />}
          {activeTab === 'audit' && <AuditLog token={token} />}
        </div>
      </main>
    </div>
  );
}

function Overview({ token }: { token: string }) {
  const [data, setData] = useState<{
    metrics: { appointments: number; newRequests: number; seoPages: number; activeAdmins: number };
    recentActivity: AuditEntry[];
  } | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest<typeof data>('/dashboard', token).then(setData).catch((issue) => setError(issue.message));
  }, [token]);

  if (error) return <AdminError message={error} />;
  if (!data) return <AdminLoading />;

  const cards = [
    ['Appointments', data.metrics.appointments, 'Total requests', CalendarDays],
    ['New requests', data.metrics.newRequests, 'Awaiting follow-up', ClipboardList],
    ['SEO pages', data.metrics.seoPages, 'Managed routes', Search],
    ['Administrators', data.metrics.activeAdmins, 'Active accounts', Users],
  ] as const;

  return (
    <>
      <PageHeading eyebrow="TODAY" title="Website overview" description="Monitor enquiries, publishing controls and recent administrative activity." />
      <div className="admin-stat-grid">
        {cards.map(([label, value, detail, Icon]) => (
          <article key={label}><span><Icon /></span><div><small>{label}</small><strong>{value}</strong><p>{detail}</p></div></article>
        ))}
      </div>
      <section className="admin-panel">
        <PanelHeading title="Recent activity" description="Latest changes recorded in the audit trail." />
        <ActivityTable rows={data.recentActivity} />
      </section>
    </>
  );
}

function Appointments({ token, notify }: { token: string; notify: (message: string) => void }) {
  const [rows, setRows] = useState<Appointment[]>([]);
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');

  const load = () => apiRequest<Appointment[]>('/appointments', token).then(setRows).catch((issue) => setError(issue.message));
  useEffect(() => { void load(); }, [token]);

  const filtered = useMemo(() => rows.filter((row) =>
    `${row.name} ${row.phone} ${row.service}`.toLowerCase().includes(query.toLowerCase()),
  ), [rows, query]);

  async function save(row: Appointment) {
    try {
      await apiRequest(`/appointments/${row.id}`, token, {
        method: 'PATCH',
        body: JSON.stringify({ status: row.status, adminNotes: row.admin_notes ?? '' }),
      });
      notify('Appointment updated and recorded in the audit log.');
      await load();
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : 'Could not update appointment.');
    }
  }

  if (error) return <AdminError message={error} />;

  return (
    <>
      <PageHeading eyebrow="PATIENT ENQUIRIES" title="Appointments" description="Review requests, update follow-up status and keep internal notes." />
      <section className="admin-panel">
        <div className="admin-toolbar"><div className="admin-search"><Search size={17} /><input placeholder="Search requests..." value={query} onChange={(event) => setQuery(event.target.value)} /></div><span>{filtered.length} requests</span></div>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead><tr><th>Patient</th><th>Service</th><th>Preferred date</th><th>Status</th><th>Internal notes</th><th /></tr></thead>
            <tbody>
              {filtered.map((row) => (
                <tr key={row.id}>
                  <td><strong>{row.name}</strong><small>{row.phone}<br />{formatDate(row.created_at)}</small></td>
                  <td>{row.service}</td>
                  <td>{row.preferred_date || 'Not specified'}</td>
                  <td><select value={row.status} onChange={(event) => setRows((current) => current.map((item) => item.id === row.id ? { ...item, status: event.target.value as Appointment['status'] } : item))}><option value="new">New</option><option value="confirmed">Confirmed</option><option value="contacted">Contacted</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select></td>
                  <td><textarea value={row.admin_notes ?? ''} onChange={(event) => setRows((current) => current.map((item) => item.id === row.id ? { ...item, admin_notes: event.target.value } : item))} /></td>
                  <td><button className="admin-save-button" onClick={() => save(row)}>Save</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

function SeoManager({ token, notify }: { token: string; notify: (message: string) => void }) {
  const [rows, setRows] = useState<SeoPage[]>([]);
  const [form, setForm] = useState<SeoPage>(emptySeo);
  const [error, setError] = useState('');

  const load = () => apiRequest<SeoPage[]>('/seo', token).then(setRows).catch((issue) => setError(issue.message));
  useEffect(() => { void load(); }, [token]);

  async function save(event: FormEvent) {
    event.preventDefault();
    try {
      await apiRequest('/seo', token, {
        method: 'POST',
        body: JSON.stringify({
          route: form.route,
          title: form.title,
          description: form.description,
          keywords: form.keywords,
          ogImage: form.og_image,
          schemaType: form.schema_type,
          isIndexed: form.is_indexed,
        }),
      });
      notify('SEO metadata saved.');
      setForm(emptySeo);
      await load();
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : 'Could not save SEO metadata.');
    }
  }

  return (
    <>
      <PageHeading eyebrow="SEARCH VISIBILITY" title="SEO management" description="Manage route titles, descriptions, social images and indexing controls." />
      {error && <AdminError message={error} />}
      <section className="admin-panel">
        <PanelHeading title="Add or update a route" description="Changes are audited and can be published by the deployment process." />
        <form className="admin-form-grid" onSubmit={save}>
          <label>Route<input value={form.route} onChange={(event) => setForm({ ...form, route: event.target.value })} required /></label>
          <label>Schema type<select value={form.schema_type} onChange={(event) => setForm({ ...form, schema_type: event.target.value as SeoPage['schema_type'] })}><option>WebPage</option><option>ProfilePage</option><option>CollectionPage</option><option>MedicalProcedure</option></select></label>
          <label className="admin-span-two">Title<input value={form.title} minLength={10} maxLength={70} onChange={(event) => setForm({ ...form, title: event.target.value })} required /></label>
          <label className="admin-span-two">Description<textarea value={form.description} minLength={50} maxLength={170} onChange={(event) => setForm({ ...form, description: event.target.value })} required /></label>
          <label className="admin-span-two">Keywords<input value={form.keywords} onChange={(event) => setForm({ ...form, keywords: event.target.value })} required /></label>
          <label>Social image<input value={form.og_image} onChange={(event) => setForm({ ...form, og_image: event.target.value })} required /></label>
          <label className="admin-checkbox"><input type="checkbox" checked={form.is_indexed} onChange={(event) => setForm({ ...form, is_indexed: event.target.checked })} /> Allow search indexing</label>
          <button className="admin-primary-button" type="submit">Save SEO metadata</button>
        </form>
      </section>
      <section className="admin-panel"><PanelHeading title="Managed pages" description={`${rows.length} routes in the database.`} /><div className="admin-card-list">{rows.map((row) => <button key={row.route} onClick={() => setForm(row)}><div><strong>{row.route}</strong><small>{row.title}</small></div><ChevronRight /></button>)}</div></section>
    </>
  );
}

function ContentManager({ token, notify }: { token: string; notify: (message: string) => void }) {
  const [rows, setRows] = useState<ContentBlock[]>([]);
  const [form, setForm] = useState({ key: '', title: '', content: '{}' });
  const [error, setError] = useState('');

  const load = () => apiRequest<ContentBlock[]>('/content', token).then(setRows).catch((issue) => setError(issue.message));
  useEffect(() => { void load(); }, [token]);

  async function save(event: FormEvent) {
    event.preventDefault();
    try {
      const content = JSON.parse(form.content);
      await apiRequest('/content', token, { method: 'POST', body: JSON.stringify({ key: form.key, title: form.title, content }) });
      notify('Content block saved.');
      setForm({ key: '', title: '', content: '{}' });
      await load();
    } catch (issue) {
      setError(issue instanceof SyntaxError ? 'Content must be valid JSON.' : issue instanceof Error ? issue.message : 'Could not save content.');
    }
  }

  return (
    <>
      <PageHeading eyebrow="PUBLISHING" title="Content blocks" description="Manage structured content for future page integrations." />
      {error && <AdminError message={error} />}
      <section className="admin-panel">
        <PanelHeading title="Create or update content" description="Store content as valid JSON for controlled frontend rendering." />
        <form className="admin-form-grid" onSubmit={save}>
          <label>Block key<input value={form.key} pattern="[a-z0-9._-]+" onChange={(event) => setForm({ ...form, key: event.target.value })} required /></label>
          <label>Title<input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required /></label>
          <label className="admin-span-two">JSON content<textarea className="admin-code-area" value={form.content} onChange={(event) => setForm({ ...form, content: event.target.value })} required /></label>
          <button className="admin-primary-button" type="submit">Save content</button>
        </form>
      </section>
      <section className="admin-panel"><PanelHeading title="Saved blocks" description={`${rows.length} content blocks.`} /><div className="admin-card-list">{rows.map((row) => <button key={row.key} onClick={() => setForm({ key: row.key, title: row.title, content: JSON.stringify(row.content, null, 2) })}><div><strong>{row.key}</strong><small>{row.title}</small></div><ChevronRight /></button>)}</div></section>
    </>
  );
}

function UsersManager({ token, notify }: { token: string; notify: (message: string) => void }) {
  const [rows, setRows] = useState<AdminUser[]>([]);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'admin' as 'admin' | 'superadmin' });
  const [error, setError] = useState('');

  const load = () => apiRequest<AdminUser[]>('/users', token).then(setRows).catch((issue) => setError(issue.message));
  useEffect(() => { void load(); }, [token]);

  async function create(event: FormEvent) {
    event.preventDefault();
    try {
      await apiRequest('/users', token, { method: 'POST', body: JSON.stringify(form) });
      notify('Administrator account created.');
      setForm({ name: '', email: '', password: '', role: 'admin' });
      await load();
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : 'Could not create administrator.');
    }
  }

  async function toggle(row: AdminUser) {
    try {
      await apiRequest(`/users/${row.id}`, token, { method: 'PATCH', body: JSON.stringify({ isActive: !row.isActive }) });
      notify('Administrator status updated.');
      await load();
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : 'Could not update administrator.');
    }
  }

  return (
    <>
      <PageHeading eyebrow="ACCESS CONTROL" title="Administrators" description="Create and manage secure dashboard accounts." />
      {error && <AdminError message={error} />}
      <section className="admin-panel">
        <PanelHeading title="Create administrator" description="Passwords must contain 12 characters, uppercase, lowercase, number and symbol." />
        <form className="admin-form-grid" onSubmit={create}>
          <label>Name<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required /></label>
          <label>Email<input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required /></label>
          <label>Password<input type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required /></label>
          <label>Role<select value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value as 'admin' | 'superadmin' })}><option value="admin">Admin</option><option value="superadmin">Superadmin</option></select></label>
          <button className="admin-primary-button" type="submit"><UserPlus size={16} /> Create account</button>
        </form>
      </section>
      <section className="admin-panel"><PanelHeading title="Administrator accounts" description={`${rows.length} accounts`} /><div className="admin-user-list">{rows.map((row) => <article key={row.id}><span>{row.name.slice(0, 1)}</span><div><strong>{row.name}</strong><small>{row.email} · {row.role}</small><small>Last login: {formatDate(row.lastLoginAt)}</small></div><button onClick={() => toggle(row)}>{row.isActive ? 'Deactivate' : 'Activate'}</button></article>)}</div></section>
    </>
  );
}

function AuditLog({ token }: { token: string }) {
  const [rows, setRows] = useState<AuditEntry[]>([]);
  const [error, setError] = useState('');
  useEffect(() => { apiRequest<AuditEntry[]>('/audit', token).then(setRows).catch((issue) => setError(issue.message)); }, [token]);
  if (error) return <AdminError message={error} />;
  return <><PageHeading eyebrow="SECURITY" title="Audit log" description="A timestamped record of administrative actions." /><section className="admin-panel"><ActivityTable rows={rows} /></section></>;
}

function PageHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return <div className="admin-page-heading"><p>{eyebrow}</p><h1>{title}</h1><span>{description}</span></div>;
}

function PanelHeading({ title, description }: { title: string; description: string }) {
  return <div className="admin-panel-heading"><div><h2>{title}</h2><p>{description}</p></div></div>;
}

function ActivityTable({ rows }: { rows: AuditEntry[] }) {
  return <div className="admin-table-wrap"><table className="admin-table admin-audit-table"><thead><tr><th>Actor</th><th>Action</th><th>Entity</th><th>When</th></tr></thead><tbody>{rows.map((row) => <tr key={row.id}><td>{row.actor_email || 'System'}</td><td><span className="admin-action-pill">{row.action}</span></td><td>{row.entity_type}<small>{row.entity_id}</small></td><td>{formatDate(row.created_at)}</td></tr>)}</tbody></table></div>;
}

function AdminLoading() {
  return <div className="admin-inline-loading">Loading dashboard data...</div>;
}

function AdminError({ message }: { message: string }) {
  return <div className="admin-error admin-error-panel">{message}</div>;
}
