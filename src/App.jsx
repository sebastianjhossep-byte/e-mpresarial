import { useState, useEffect, createContext, useContext } from "react";
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  'https://urvtpuphvvqastuhewyc.supabase.co',
  'sb_publishable_YX0WOAPrxZqvyimrKLK_9Q_nf6eytz-'
)

// ── GLOBAL STYLES ──────────────────────────────────────────────────────────────
const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,wght@0,300;0,400;0,500;0,600;1,300&family=DM+Mono:wght@300;400&display=swap');

    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    :root {
      --bg: #f5f4f0;
      --surface: #ffffff;
      --surface2: #f0efe9;
      --border: #e2e0d8;
      --text: #1a1a18;
      --muted: #8a8880;
      --accent: #1a1a18;
      --accent2: #4a5568;
      --green: #2d6a4f;
      --green-light: #d8f3dc;
      --red: #c1121f;
      --red-light: #ffe5e5;
      --yellow: #b5451b;
      --yellow-light: #fef3e2;
      --blue: #1d4e89;
      --blue-light: #e8f0fe;
      --radius: 6px;
      --shadow: 0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04);
      --shadow-md: 0 4px 12px rgba(0,0,0,0.08);
    }

    body { font-family: 'DM Sans', sans-serif; background: var(--bg); color: var(--text); font-size: 14px; line-height: 1.5; }

    button { font-family: inherit; cursor: pointer; border: none; outline: none; }
    input, textarea, select { font-family: inherit; outline: none; }

    ::-webkit-scrollbar { width: 4px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: var(--border); border-radius: 2px; }

    .fade-in { animation: fadeIn 0.25s ease; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }

    .slide-in { animation: slideIn 0.2s ease; }
    @keyframes slideIn { from { opacity: 0; transform: translateX(-8px); } to { opacity: 1; transform: translateX(0); } }
  `}</style>
);

// ── AUTH CONTEXT ───────────────────────────────────────────────────────────────
const AuthContext = createContext(null);
const useAuth = () => useContext(AuthContext);

const USERS_DB = [
  { id: 1, name: "Ana García", email: "admin@taskflow.com", password: "admin123", role: "admin", avatar: "AG" },
  { id: 2, name: "Carlos López", email: "user@taskflow.com", password: "user123", role: "user", avatar: "CL" },
  { id: 3, name: "María Ruiz", email: "maria@taskflow.com", password: "maria123", role: "user", avatar: "MR" },
];

const INITIAL_PROJECTS = [
  { id: 1, name: "Rediseño Web Corporativa", description: "Actualización completa del sitio web", status: "active", priority: "high", ownerId: 1, createdAt: "2024-01-15", deadline: "2024-03-30", members: [1, 2] },
  { id: 2, name: "App Móvil v2.0", description: "Nueva versión de la aplicación móvil", status: "active", priority: "high", ownerId: 1, createdAt: "2024-01-20", deadline: "2024-04-15", members: [1, 2, 3] },
  { id: 3, name: "Integración SAP", description: "Conexión con módulos SAP S/4HANA", status: "paused", priority: "medium", ownerId: 2, createdAt: "2024-02-01", deadline: "2024-05-01", members: [2, 3] },
  { id: 4, name: "Migración Base de Datos", description: "Migración a PostgreSQL", status: "completed", priority: "low", ownerId: 1, createdAt: "2024-01-01", deadline: "2024-02-28", members: [1] },
];

const INITIAL_TASKS = [
  { id: 1, projectId: 1, title: "Diseño de wireframes", description: "Crear wireframes para todas las páginas", status: "done", priority: "high", assigneeId: 2, createdAt: "2024-01-16", dueDate: "2024-02-01" },
  { id: 2, projectId: 1, title: "Desarrollo frontend", description: "Implementar diseño en React", status: "in-progress", priority: "high", assigneeId: 2, createdAt: "2024-01-17", dueDate: "2024-03-01" },
  { id: 3, projectId: 1, title: "Testing y QA", description: "Pruebas de usabilidad", status: "todo", priority: "medium", assigneeId: 3, createdAt: "2024-01-18", dueDate: "2024-03-20" },
  { id: 4, projectId: 2, title: "Arquitectura de la app", description: "Definir estructura técnica", status: "done", priority: "high", assigneeId: 1, createdAt: "2024-01-21", dueDate: "2024-02-05" },
  { id: 5, projectId: 2, title: "Módulo de autenticación", description: "Login y gestión de sesiones", status: "in-progress", priority: "high", assigneeId: 2, createdAt: "2024-01-22", dueDate: "2024-03-01" },
  { id: 6, projectId: 2, title: "Pantallas principales", description: "Desarrollo de vistas core", status: "todo", priority: "medium", assigneeId: 3, createdAt: "2024-01-23", dueDate: "2024-03-20" },
  { id: 7, projectId: 3, title: "Análisis de requisitos SAP", description: "Documentar módulos a integrar", status: "done", priority: "high", assigneeId: 2, createdAt: "2024-02-02", dueDate: "2024-02-15" },
  { id: 8, projectId: 3, title: "Desarrollo de conectores", description: "APIs de conexión SAP", status: "todo", priority: "high", assigneeId: 3, createdAt: "2024-02-03", dueDate: "2024-04-01" },
];

// ── HELPERS ────────────────────────────────────────────────────────────────────
const statusConfig = {
  todo: { label: "Pendiente", color: "#8a8880", bg: "#f0efe9" },
  "in-progress": { label: "En progreso", color: "#1d4e89", bg: "#e8f0fe" },
  done: { label: "Completado", color: "#2d6a4f", bg: "#d8f3dc" },
  active: { label: "Activo", color: "#2d6a4f", bg: "#d8f3dc" },
  paused: { label: "Pausado", color: "#b5451b", bg: "#fef3e2" },
  completed: { label: "Completado", color: "#2d6a4f", bg: "#d8f3dc" },
};

const priorityConfig = {
  high: { label: "Alta", color: "#c1121f" },
  medium: { label: "Media", color: "#b5451b" },
  low: { label: "Baja", color: "#2d6a4f" },
};

const Badge = ({ type, value, style = {} }) => {
  const config = type === "status" ? statusConfig[value] : priorityConfig[value];
  if (!config) return null;
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 4,
      padding: "2px 8px", borderRadius: 4, fontSize: 11, fontWeight: 500,
      color: config.color, background: config.bg || "transparent",
      border: config.bg ? "none" : `1px solid ${config.color}30`,
      whiteSpace: "nowrap", ...style
    }}>{config.label}</span>
  );
};

const Avatar = ({ user, size = 32 }) => (
  <div style={{
    width: size, height: size, borderRadius: "50%",
    background: "var(--accent)", color: "white",
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: size * 0.35, fontWeight: 600, flexShrink: 0,
    fontFamily: "'DM Mono', monospace"
  }}>{user?.avatar || "?"}</div>
);

const Button = ({ children, variant = "primary", size = "md", onClick, disabled, style = {} }) => {
  const styles = {
    primary: { background: "var(--accent)", color: "white", border: "none" },
    secondary: { background: "transparent", color: "var(--text)", border: "1px solid var(--border)" },
    ghost: { background: "transparent", color: "var(--muted)", border: "none" },
    danger: { background: "var(--red)", color: "white", border: "none" },
  };
  const sizes = {
    sm: { padding: "5px 10px", fontSize: 12 },
    md: { padding: "8px 16px", fontSize: 13 },
    lg: { padding: "11px 22px", fontSize: 14 },
  };
  return (
    <button onClick={onClick} disabled={disabled} style={{
      ...styles[variant], ...sizes[size],
      borderRadius: "var(--radius)", fontWeight: 500, transition: "all 0.15s ease",
      opacity: disabled ? 0.5 : 1, cursor: disabled ? "not-allowed" : "pointer",
      display: "inline-flex", alignItems: "center", gap: 6, ...style
    }}
      onMouseEnter={e => { if (!disabled) e.currentTarget.style.opacity = "0.85"; }}
      onMouseLeave={e => { e.currentTarget.style.opacity = "1"; }}
    >{children}</button>
  );
};

const Input = ({ label, error, ...props }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
    {label && <label style={{ fontSize: 12, fontWeight: 500, color: "var(--muted)" }}>{label}</label>}
    <input {...props} style={{
      padding: "9px 12px", borderRadius: "var(--radius)",
      border: `1px solid ${error ? "var(--red)" : "var(--border)"}`,
      background: "var(--surface)", fontSize: 13, color: "var(--text)",
      transition: "border-color 0.15s",
      ...props.style
    }}
      onFocus={e => e.target.style.borderColor = "var(--accent)"}
      onBlur={e => e.target.style.borderColor = error ? "var(--red)" : "var(--border)"}
    />
    {error && <span style={{ fontSize: 11, color: "var(--red)" }}>{error}</span>}
  </div>
);

const Select = ({ label, children, ...props }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
    {label && <label style={{ fontSize: 12, fontWeight: 500, color: "var(--muted)" }}>{label}</label>}
    <select {...props} style={{
      padding: "9px 12px", borderRadius: "var(--radius)",
      border: "1px solid var(--border)", background: "var(--surface)",
      fontSize: 13, color: "var(--text)", appearance: "none",
      backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%238a8880' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`,
      backgroundRepeat: "no-repeat", backgroundPosition: "right 10px center",
      paddingRight: 30, ...props.style
    }}>{children}</select>
  </div>
);

const Modal = ({ title, onClose, children }) => (
  <div style={{
    position: "fixed", inset: 0, background: "rgba(0,0,0,0.3)",
    display: "flex", alignItems: "center", justifyContent: "center",
    zIndex: 1000, padding: 20
  }} onClick={e => e.target === e.currentTarget && onClose()}>
    <div className="fade-in" style={{
      background: "var(--surface)", borderRadius: 10,
      width: "100%", maxWidth: 520, boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
      overflow: "hidden"
    }}>
      <div style={{ padding: "20px 24px", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h3 style={{ fontSize: 15, fontWeight: 600 }}>{title}</h3>
        <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--muted)", fontSize: 18, lineHeight: 1 }}>×</button>
      </div>
      <div style={{ padding: 24 }}>{children}</div>
    </div>
  </div>
);

// ── LOGIN ──────────────────────────────────────────────────────────────────────
const LoginPage = ({ onLogin }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });
    if (data.user) {
      onLogin({
        ...data.user,
        name: data.user.email.split('@')[0],
        role: data.user.email.includes('admin') ? 'admin' : 'user',
        avatar: data.user.email.slice(0, 2).toUpperCase()
      });
    } else {
      setError("Email o contraseña incorrectos");
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div className="fade-in" style={{ width: "100%", maxWidth: 380 }}>
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
            <div style={{ width: 32, height: 32, background: "var(--accent)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ color: "white", fontSize: 16 }}>◈</span>
            </div>
            <span style={{ fontSize: 20, fontWeight: 600, letterSpacing: "-0.02em" }}>E-mpresarial</span>
          </div>
          <p style={{ color: "var(--muted)", fontSize: 13 }}>Gestión de proyectos empresarial</p>
        </div>

        <div style={{ background: "var(--surface)", borderRadius: 12, padding: 32, boxShadow: "var(--shadow-md)", border: "1px solid var(--border)" }}>
          <h2 style={{ fontSize: 17, fontWeight: 600, marginBottom: 6 }}>Iniciar sesión</h2>
          <p style={{ color: "var(--muted)", fontSize: 12, marginBottom: 24 }}>Accede a tu cuenta para continuar</p>

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <Input label="Email" type="email" placeholder="tu@empresa.com" value={email} onChange={e => setEmail(e.target.value)} required />
            <Input label="Contraseña" type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} required />
            {error && <div style={{ fontSize: 12, color: "var(--red)", padding: "8px 12px", background: "var(--red-light)", borderRadius: 6 }}>{error}</div>}
            <Button size="lg" disabled={loading} style={{ width: "100%", justifyContent: "center", marginTop: 4 }}>
              {loading ? "Entrando..." : "Entrar"}
            </Button>
          </form>

          <div style={{ marginTop: 20, padding: "14px", background: "var(--surface2)", borderRadius: 8 }}>
            <p style={{ fontSize: 11, color: "var(--muted)", marginBottom: 6, fontWeight: 500 }}>Cuentas de prueba:</p>
            {USERS_DB.map(u => (
              <div key={u.id} style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--muted)", marginBottom: 2 }}>
                <span style={{ fontFamily: "'DM Mono', monospace" }}>{u.email}</span>
                <span style={{ fontFamily: "'DM Mono', monospace" }}>{u.password}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// ── SIDEBAR ────────────────────────────────────────────────────────────────────
const Sidebar = ({ currentView, setView, user, onLogout }) => {
  const navItems = [
    { id: "dashboard", icon: "⊞", label: "Dashboard" },
    { id: "projects", icon: "◫", label: "Proyectos" },
    { id: "tasks", icon: "◻", label: "Mis Tareas" },
    ...(user.role === "admin" ? [{ id: "users", icon: "◯", label: "Usuarios" }] : []),
  ];

  return (
    <div style={{
      width: 220, background: "var(--surface)", borderRight: "1px solid var(--border)",
      display: "flex", flexDirection: "column", height: "100vh", position: "sticky", top: 0
    }}>
      {/* Logo */}
      <div style={{ padding: "20px 18px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ width: 28, height: 28, background: "var(--accent)", borderRadius: 7, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <span style={{ color: "white", fontSize: 14 }}>◈</span>
        </div>
        <span style={{ fontSize: 15, fontWeight: 600, letterSpacing: "-0.02em" }}>E-mpresarial</span>
      </div>

      {/* Nav */}
      <nav style={{ padding: "12px 10px", flex: 1 }}>
        {navItems.map(item => (
          <button key={item.id} onClick={() => setView(item.id)} style={{
            width: "100%", display: "flex", alignItems: "center", gap: 10,
            padding: "9px 10px", borderRadius: "var(--radius)", border: "none",
            background: currentView === item.id ? "var(--surface2)" : "transparent",
            color: currentView === item.id ? "var(--text)" : "var(--muted)",
            fontWeight: currentView === item.id ? 500 : 400,
            fontSize: 13, cursor: "pointer", textAlign: "left",
            transition: "all 0.15s", marginBottom: 2
          }}>
            <span style={{ fontSize: 15, opacity: 0.7 }}>{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>

      {/* User */}
      <div style={{ padding: "14px", borderTop: "1px solid var(--border)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
          <Avatar user={user} size={32} />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 12, fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{user.name}</div>
            <div style={{ fontSize: 10, color: "var(--muted)", display: "flex", alignItems: "center", gap: 4 }}>
              <span style={{ color: user.role === "admin" ? "var(--blue)" : "var(--muted)" }}>
                {user.role === "admin" ? "Administrador" : "Usuario"}
              </span>
            </div>
          </div>
        </div>
        <Button variant="ghost" size="sm" onClick={onLogout} style={{ width: "100%", justifyContent: "center", fontSize: 11, color: "var(--muted)" }}>
          Cerrar sesión
        </Button>
      </div>
    </div>
  );
};

// ── DASHBOARD ──────────────────────────────────────────────────────────────────
const Dashboard = ({ projects, tasks, users, user }) => {
  const myTasks = tasks.filter(t => t.assigneeId === user.id);
  const activePjs = projects.filter(p => p.status === "active").length;
  const doneTasks = tasks.filter(t => t.status === "done").length;
  const pendingTasks = tasks.filter(t => t.status === "todo").length;

  const StatCard = ({ label, value, sub, color = "var(--text)" }) => (
    <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, padding: "20px 22px" }}>
      <div style={{ fontSize: 28, fontWeight: 300, color, fontFamily: "'DM Mono', monospace", letterSpacing: "-0.04em", lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 13, fontWeight: 500, marginTop: 8 }}>{label}</div>
      {sub && <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 3 }}>{sub}</div>}
    </div>
  );

  return (
    <div className="fade-in" style={{ padding: 32, maxWidth: 1100 }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.02em" }}>Buenos días, {user.name.split(" ")[0]} 👋</h1>
        <p style={{ color: "var(--muted)", fontSize: 13, marginTop: 4 }}>Aquí tienes el resumen de hoy</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 28 }}>
        <StatCard label="Proyectos activos" value={activePjs} sub={`${projects.length} en total`} color="var(--blue)" />
        <StatCard label="Tareas completadas" value={doneTasks} sub="de todos los proyectos" color="var(--green)" />
        <StatCard label="Tareas pendientes" value={pendingTasks} sub="por asignar o iniciar" color="var(--yellow)" />
        <StatCard label="Mis tareas" value={myTasks.length} sub={`${myTasks.filter(t => t.status === "done").length} completadas`} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        {/* Recent Projects */}
        <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, overflow: "hidden" }}>
          <div style={{ padding: "16px 20px", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3 style={{ fontSize: 13, fontWeight: 600 }}>Proyectos recientes</h3>
          </div>
          {projects.slice(0, 4).map(p => (
            <div key={p.id} style={{ padding: "12px 20px", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{p.name}</div>
                <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 2 }}>Vence: {p.deadline}</div>
              </div>
              <Badge type="status" value={p.status} />
            </div>
          ))}
        </div>

        {/* My Tasks */}
        <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, overflow: "hidden" }}>
          <div style={{ padding: "16px 20px", borderBottom: "1px solid var(--border)" }}>
            <h3 style={{ fontSize: 13, fontWeight: 600 }}>Mis tareas recientes</h3>
          </div>
          {myTasks.length === 0 ? (
            <div style={{ padding: 24, textAlign: "center", color: "var(--muted)", fontSize: 12 }}>No tienes tareas asignadas</div>
          ) : myTasks.slice(0, 4).map(t => (
            <div key={t.id} style={{ padding: "12px 20px", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{t.title}</div>
                <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 2 }}>Vence: {t.dueDate}</div>
              </div>
              <Badge type="status" value={t.status} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ── PROJECTS ───────────────────────────────────────────────────────────────────
const Projects = ({ projects, setProjects, tasks, users, user }) => {
  const [showModal, setShowModal] = useState(false);
  const [editProject, setEditProject] = useState(null);
  const [form, setForm] = useState({ name: "", description: "", status: "active", priority: "medium", deadline: "" });
  const [filter, setFilter] = useState("all");

  const filtered = filter === "all" ? projects : projects.filter(p => p.status === filter);

  const openCreate = () => { setForm({ name: "", description: "", status: "active", priority: "medium", deadline: "" }); setEditProject(null); setShowModal(true); };
  const openEdit = (p) => { setForm({ name: p.name, description: p.description, status: p.status, priority: p.priority, deadline: p.deadline }); setEditProject(p); setShowModal(true); };

  const handleSave = () => {
    if (!form.name.trim()) return;
    if (editProject) {
      setProjects(prev => prev.map(p => p.id === editProject.id ? { ...p, ...form } : p));
    } else {
      setProjects(prev => [...prev, { ...form, id: Date.now(), ownerId: user.id, createdAt: new Date().toISOString().split("T")[0], members: [user.id] }]);
    }
    setShowModal(false);
  };

  const handleDelete = (id) => {
    if (window.confirm("¿Eliminar este proyecto?")) setProjects(prev => prev.filter(p => p.id !== id));
  };

  const getProjectTasks = (pid) => tasks.filter(t => t.projectId === pid);

  return (
    <div className="fade-in" style={{ padding: 32, maxWidth: 1100 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.02em" }}>Proyectos</h1>
          <p style={{ color: "var(--muted)", fontSize: 13, marginTop: 4 }}>{projects.length} proyectos en total</p>
        </div>
        {user.role === "admin" && <Button onClick={openCreate}>+ Nuevo proyecto</Button>}
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: 6, marginBottom: 20 }}>
        {["all", "active", "paused", "completed"].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            padding: "5px 12px", borderRadius: 20, fontSize: 12, fontWeight: 500, cursor: "pointer", border: "1px solid var(--border)",
            background: filter === f ? "var(--accent)" : "transparent", color: filter === f ? "white" : "var(--muted)"
          }}>
            {f === "all" ? "Todos" : statusConfig[f]?.label}
          </button>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 16 }}>
        {filtered.map(p => {
          const ptasks = getProjectTasks(p.id);
          const done = ptasks.filter(t => t.status === "done").length;
          const pct = ptasks.length ? Math.round(done / ptasks.length * 100) : 0;
          const owner = users.find(u => u.id === p.ownerId);
          return (
            <div key={p.id} style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, padding: 20, display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 4, lineHeight: 1.3 }}>{p.name}</h3>
                  <p style={{ fontSize: 12, color: "var(--muted)", lineHeight: 1.4 }}>{p.description}</p>
                </div>
              </div>

              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                <Badge type="status" value={p.status} />
                <Badge type="priority" value={p.priority} />
              </div>

              {/* Progress */}
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5, fontSize: 11, color: "var(--muted)" }}>
                  <span>{done}/{ptasks.length} tareas</span>
                  <span>{pct}%</span>
                </div>
                <div style={{ height: 4, background: "var(--surface2)", borderRadius: 2, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${pct}%`, background: pct === 100 ? "var(--green)" : "var(--accent)", borderRadius: 2, transition: "width 0.4s" }} />
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 11, color: "var(--muted)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                  <Avatar user={owner} size={20} />
                  <span>{owner?.name}</span>
                </div>
                <span>Vence: {p.deadline}</span>
              </div>

              {user.role === "admin" && (
                <div style={{ display: "flex", gap: 6, borderTop: "1px solid var(--border)", paddingTop: 12 }}>
                  <Button variant="secondary" size="sm" onClick={() => openEdit(p)} style={{ flex: 1, justifyContent: "center" }}>Editar</Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(p.id)} style={{ color: "var(--red)" }}>Eliminar</Button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {showModal && (
        <Modal title={editProject ? "Editar proyecto" : "Nuevo proyecto"} onClose={() => setShowModal(false)}>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <Input label="Nombre del proyecto" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Ej: Rediseño web corporativa" />
            <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
              <label style={{ fontSize: 12, fontWeight: 500, color: "var(--muted)" }}>Descripción</label>
              <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={3}
                style={{ padding: "9px 12px", borderRadius: 6, border: "1px solid var(--border)", fontSize: 13, resize: "vertical", fontFamily: "inherit" }} />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <Select label="Estado" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                <option value="active">Activo</option>
                <option value="paused">Pausado</option>
                <option value="completed">Completado</option>
              </Select>
              <Select label="Prioridad" value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}>
                <option value="high">Alta</option>
                <option value="medium">Media</option>
                <option value="low">Baja</option>
              </Select>
            </div>
            <Input label="Fecha límite" type="date" value={form.deadline} onChange={e => setForm(f => ({ ...f, deadline: e.target.value }))} />
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 6 }}>
              <Button variant="secondary" onClick={() => setShowModal(false)}>Cancelar</Button>
              <Button onClick={handleSave}>{editProject ? "Guardar cambios" : "Crear proyecto"}</Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

// ── TASKS ──────────────────────────────────────────────────────────────────────
const Tasks = ({ tasks, setTasks, projects, users, user }) => {
  const [showModal, setShowModal] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [form, setForm] = useState({ title: "", description: "", status: "todo", priority: "medium", projectId: "", assigneeId: "", dueDate: "" });
  const [filterStatus, setFilterStatus] = useState("all");

  const myTasks = user.role === "admin" ? tasks : tasks.filter(t => t.assigneeId === user.id);
  const filtered = filterStatus === "all" ? myTasks : myTasks.filter(t => t.status === filterStatus);

  const openCreate = () => {
    setForm({ title: "", description: "", status: "todo", priority: "medium", projectId: projects[0]?.id || "", assigneeId: user.id, dueDate: "" });
    setEditTask(null); setShowModal(true);
  };
  const openEdit = (t) => {
    setForm({ title: t.title, description: t.description, status: t.status, priority: t.priority, projectId: t.projectId, assigneeId: t.assigneeId, dueDate: t.dueDate });
    setEditTask(t); setShowModal(true);
  };

  const handleSave = () => {
    if (!form.title.trim()) return;
    const data = { ...form, projectId: Number(form.projectId), assigneeId: Number(form.assigneeId) };
    if (editTask) {
      setTasks(prev => prev.map(t => t.id === editTask.id ? { ...t, ...data } : t));
    } else {
      setTasks(prev => [...prev, { ...data, id: Date.now(), createdAt: new Date().toISOString().split("T")[0] }]);
    }
    setShowModal(false);
  };

  const handleDelete = (id) => {
    if (window.confirm("¿Eliminar esta tarea?")) setTasks(prev => prev.filter(t => t.id !== id));
  };

  const cycleStatus = (task) => {
    const cycle = { "todo": "in-progress", "in-progress": "done", "done": "todo" };
    setTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: cycle[t.status] } : t));
  };

  return (
    <div className="fade-in" style={{ padding: 32, maxWidth: 1100 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.02em" }}>Tareas</h1>
          <p style={{ color: "var(--muted)", fontSize: 13, marginTop: 4 }}>{user.role === "admin" ? "Todas las tareas" : "Mis tareas asignadas"}</p>
        </div>
        <Button onClick={openCreate}>+ Nueva tarea</Button>
      </div>

      <div style={{ display: "flex", gap: 6, marginBottom: 20 }}>
        {["all", "todo", "in-progress", "done"].map(f => (
          <button key={f} onClick={() => setFilterStatus(f)} style={{
            padding: "5px 12px", borderRadius: 20, fontSize: 12, fontWeight: 500, cursor: "pointer", border: "1px solid var(--border)",
            background: filterStatus === f ? "var(--accent)" : "transparent", color: filterStatus === f ? "white" : "var(--muted)"
          }}>
            {f === "all" ? "Todas" : statusConfig[f]?.label}
          </button>
        ))}
      </div>

      <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, overflow: "hidden" }}>
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr auto", padding: "10px 20px", borderBottom: "1px solid var(--border)", background: "var(--surface2)" }}>
          {["Tarea", "Proyecto", "Asignado a", "Estado", "Prioridad", ""].map((h, i) => (
            <div key={i} style={{ fontSize: 11, fontWeight: 600, color: "var(--muted)", letterSpacing: "0.04em", textTransform: "uppercase" }}>{h}</div>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div style={{ padding: 40, textAlign: "center", color: "var(--muted)", fontSize: 13 }}>No hay tareas en esta vista</div>
        ) : filtered.map(t => {
          const project = projects.find(p => p.id === t.projectId);
          const assignee = users.find(u => u.id === t.assigneeId);
          return (
            <div key={t.id} className="slide-in" style={{
              display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr auto",
              padding: "13px 20px", borderBottom: "1px solid var(--border)",
              alignItems: "center", transition: "background 0.1s"
            }}
              onMouseEnter={e => e.currentTarget.style.background = "var(--surface2)"}
              onMouseLeave={e => e.currentTarget.style.background = "transparent"}
            >
              <div>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{t.title}</div>
                {t.dueDate && <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 2 }}>Vence: {t.dueDate}</div>}
              </div>
              <div style={{ fontSize: 12, color: "var(--muted)" }}>{project?.name || "—"}</div>
              <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                <Avatar user={assignee} size={24} />
                <span style={{ fontSize: 12 }}>{assignee?.name?.split(" ")[0] || "—"}</span>
              </div>
              <div>
                <button onClick={() => cycleStatus(t)} title="Clic para cambiar estado" style={{ background: "none", border: "none", cursor: "pointer", padding: 0 }}>
                  <Badge type="status" value={t.status} />
                </button>
              </div>
              <div><Badge type="priority" value={t.priority} /></div>
              <div style={{ display: "flex", gap: 4 }}>
                <Button variant="ghost" size="sm" onClick={() => openEdit(t)} style={{ padding: "4px 8px", fontSize: 11 }}>Editar</Button>
                {user.role === "admin" && <Button variant="ghost" size="sm" onClick={() => handleDelete(t.id)} style={{ padding: "4px 8px", fontSize: 11, color: "var(--red)" }}>✕</Button>}
              </div>
            </div>
          );
        })}
      </div>

      {showModal && (
        <Modal title={editTask ? "Editar tarea" : "Nueva tarea"} onClose={() => setShowModal(false)}>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <Input label="Título de la tarea" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Ej: Desarrollar módulo de login" />
            <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
              <label style={{ fontSize: 12, fontWeight: 500, color: "var(--muted)" }}>Descripción</label>
              <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={2}
                style={{ padding: "9px 12px", borderRadius: 6, border: "1px solid var(--border)", fontSize: 13, resize: "vertical", fontFamily: "inherit" }} />
            </div>
            <Select label="Proyecto" value={form.projectId} onChange={e => setForm(f => ({ ...f, projectId: e.target.value }))}>
              {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </Select>
            <Select label="Asignado a" value={form.assigneeId} onChange={e => setForm(f => ({ ...f, assigneeId: e.target.value }))}>
              {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
            </Select>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <Select label="Estado" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                <option value="todo">Pendiente</option>
                <option value="in-progress">En progreso</option>
                <option value="done">Completado</option>
              </Select>
              <Select label="Prioridad" value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}>
                <option value="high">Alta</option>
                <option value="medium">Media</option>
                <option value="low">Baja</option>
              </Select>
            </div>
            <Input label="Fecha límite" type="date" value={form.dueDate} onChange={e => setForm(f => ({ ...f, dueDate: e.target.value }))} />
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 6 }}>
              <Button variant="secondary" onClick={() => setShowModal(false)}>Cancelar</Button>
              <Button onClick={handleSave}>{editTask ? "Guardar cambios" : "Crear tarea"}</Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

// ── USERS (Admin only) ─────────────────────────────────────────────────────────
const Users = ({ users, setUsers, tasks, projects }) => {
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "user" });

  const handleSave = () => {
    if (!form.name.trim() || !form.email.trim()) return;
    const initials = form.name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);
    setUsers(prev => [...prev, { ...form, id: Date.now(), avatar: initials }]);
    setShowModal(false);
    setForm({ name: "", email: "", password: "", role: "user" });
  };

  return (
    <div className="fade-in" style={{ padding: 32, maxWidth: 900 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.02em" }}>Usuarios</h1>
          <p style={{ color: "var(--muted)", fontSize: 13, marginTop: 4 }}>{users.length} usuarios registrados</p>
        </div>
        <Button onClick={() => setShowModal(true)}>+ Nuevo usuario</Button>
      </div>

      <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, overflow: "hidden" }}>
        <div style={{ display: "grid", gridTemplateColumns: "2fr 2fr 1fr 1fr 1fr", padding: "10px 20px", borderBottom: "1px solid var(--border)", background: "var(--surface2)" }}>
          {["Usuario", "Email", "Rol", "Proyectos", "Tareas"].map((h, i) => (
            <div key={i} style={{ fontSize: 11, fontWeight: 600, color: "var(--muted)", letterSpacing: "0.04em", textTransform: "uppercase" }}>{h}</div>
          ))}
        </div>

        {users.map(u => {
          const uProjects = projects.filter(p => p.members?.includes(u.id)).length;
          const uTasks = tasks.filter(t => t.assigneeId === u.id).length;
          return (
            <div key={u.id} style={{ display: "grid", gridTemplateColumns: "2fr 2fr 1fr 1fr 1fr", padding: "14px 20px", borderBottom: "1px solid var(--border)", alignItems: "center" }}
              onMouseEnter={e => e.currentTarget.style.background = "var(--surface2)"}
              onMouseLeave={e => e.currentTarget.style.background = "transparent"}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <Avatar user={u} size={34} />
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{u.name}</div>
                </div>
              </div>
              <div style={{ fontSize: 12, color: "var(--muted)", fontFamily: "'DM Mono', monospace" }}>{u.email}</div>
              <div>
                <span style={{
                  fontSize: 11, fontWeight: 500, padding: "3px 8px", borderRadius: 4,
                  background: u.role === "admin" ? "var(--blue-light)" : "var(--surface2)",
                  color: u.role === "admin" ? "var(--blue)" : "var(--muted)"
                }}>{u.role === "admin" ? "Admin" : "Usuario"}</span>
              </div>
              <div style={{ fontSize: 13, fontFamily: "'DM Mono', monospace" }}>{uProjects}</div>
              <div style={{ fontSize: 13, fontFamily: "'DM Mono', monospace" }}>{uTasks}</div>
            </div>
          );
        })}
      </div>

      {showModal && (
        <Modal title="Nuevo usuario" onClose={() => setShowModal(false)}>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <Input label="Nombre completo" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Ana García" />
            <Input label="Email" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="ana@empresa.com" />
            <Input label="Contraseña" type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="••••••••" />
            <Select label="Rol" value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}>
              <option value="user">Usuario</option>
              <option value="admin">Administrador</option>
            </Select>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 6 }}>
              <Button variant="secondary" onClick={() => setShowModal(false)}>Cancelar</Button>
              <Button onClick={handleSave}>Crear usuario</Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

// ── APP ROOT ───────────────────────────────────────────────────────────────────
export default function App() {
  const [authUser, setAuthUser] = useState(null);
  const [view, setView] = useState("dashboard");
  const [projects, setProjects] = useState([]);
  //este effect trae todos los proyectos y los guarda en la app
  useEffect(() => {
    supabase.from('projects').select('*').then(({ data }) => {
      if (data) setProjects(data);
    });
  }, []);
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  useEffect(() => {
    supabase.from('projects').select('*').then(({ data }) => {
      if (data) setProjects(data);
    });
    supabase.from('tasks').select('*').then(({ data }) => {
      if (data) setTasks(data);
    });
    supabase.from('users').select('*').then(({ data }) => {
      if (data) setUsers(data);
    });
  }, []);
  const handleLogin = (user) => setAuthUser(user);
  const handleLogout = () => { setAuthUser(null); setView("dashboard"); };

  return (
    <AuthContext.Provider value={authUser}>
      <GlobalStyles />
      {!authUser ? (
        <LoginPage onLogin={handleLogin} />
      ) : (
        <div style={{ display: "flex", minHeight: "100vh" }}>
          <Sidebar currentView={view} setView={setView} user={authUser} onLogout={handleLogout} />
          <main style={{ flex: 1, overflowY: "auto" }}>
            {view === "dashboard" && <Dashboard projects={projects} tasks={tasks} users={users} user={authUser} />}
            {view === "projects" && <Projects projects={projects} setProjects={setProjects} tasks={tasks} users={users} user={authUser} />}
            {view === "tasks" && <Tasks tasks={tasks} setTasks={setTasks} projects={projects} users={users} user={authUser} />}
            {view === "users" && authUser.role === "admin" && <Users users={users} setUsers={setUsers} tasks={tasks} projects={projects} />}
          </main>
        </div>
      )}
    </AuthContext.Provider>
  );
}
