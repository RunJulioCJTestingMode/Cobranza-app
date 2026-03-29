import { useState, useEffect } from "react";

const uid = () => Math.random().toString(36).slice(2, 10);
const SKEY = "cobros_app_v1";

const fmt = (n) =>
  new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(n);

const fmtDate = (d) =>
  new Date(d).toLocaleDateString("es-MX", { day: "2-digit", month: "short", year: "numeric" });

const clientBalance = (c) =>
  c.transactions.reduce((s, t) => (t.type === "charge" ? s + t.amount : s - t.amount), 0);

const EMPTY_DATA = { password: null, clients: [] };

/* ─── Dark theme tokens ───────────────────────────────────────────── */
const D = {
  bg0: "#0d0f17",       // deepest bg
  bg1: "#13161f",       // page bg
  bg2: "#1c1f2e",       // card bg
  bg3: "#252840",       // elevated / hover
  border: "#2e3150",    // subtle border
  borderHi: "#3f4470",  // highlighted border
  text: "#e8eaf6",      // primary text
  textMuted: "#8b8fa8", // secondary text
  textDim: "#555878",   // tertiary
  accent: "#7c6ff7",    // violet accent (primary)
  accentHi: "#9d97ff",  // lighter violet
  accentDim: "#3d3880", // dark violet
  green: "#2dd4a0",
  greenDim: "#0d3b2b",
  red: "#f47474",
  redDim: "#3b1515",
  amber: "#f9b94a",
  amberDim: "#3b2a08",
};

/* ─── tiny style helpers ──────────────────────────────────────────── */
const s = {
  page: {
    minHeight: "100vh",
    background: D.bg1,
    fontFamily: "var(--font-sans)",
    color: D.text,
  },
  card: {
    background: D.bg2,
    border: `0.5px solid ${D.border}`,
    borderRadius: 16,
    padding: "1.5rem",
  },
  input: {
    width: "100%",
    padding: "0.6rem 0.85rem",
    border: `0.5px solid ${D.border}`,
    borderRadius: 8,
    fontSize: 15,
    background: D.bg3,
    color: D.text,
    outline: "none",
    boxSizing: "border-box",
  },
  btn: (variant = "primary") => ({
    padding: "0.6rem 1.2rem",
    borderRadius: 8,
    border: variant === "ghost" ? `0.5px solid ${D.borderHi}` : "none",
    cursor: "pointer",
    fontSize: 14,
    fontWeight: 500,
    background:
      variant === "primary"
        ? D.accent
        : variant === "danger"
        ? "#a83030"
        : "transparent",
    color: variant === "primary" || variant === "danger" ? "#fff" : D.textMuted,
  }),
  label: {
    fontSize: 12,
    color: D.textMuted,
    marginBottom: 4,
    display: "block",
    fontWeight: 500,
    textTransform: "uppercase",
    letterSpacing: "0.04em",
  },
  row: (extra = {}) => ({
    display: "flex",
    alignItems: "center",
    gap: 12,
    ...extra,
  }),
  badge: (color) => ({
    padding: "2px 10px",
    borderRadius: 20,
    fontSize: 12,
    fontWeight: 500,
    background:
      color === "green"
        ? D.greenDim
        : color === "red"
        ? D.redDim
        : color === "amber"
        ? D.amberDim
        : D.bg3,
    color:
      color === "green"
        ? D.green
        : color === "red"
        ? D.red
        : color === "amber"
        ? D.amber
        : D.textMuted,
  }),
};

/* ─── Modal wrapper ───────────────────────────────────────────────── */
function Modal({ title, onClose, children }) {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.72)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 999,
        padding: "1rem",
      }}
    >
      <div style={{ ...s.card, width: "100%", maxWidth: 460, position: "relative", background: D.bg2, border: `0.5px solid ${D.border}` }}>
        <div style={s.row({ marginBottom: "1.25rem", justifyContent: "space-between" })}>
          <span style={{ fontWeight: 500, fontSize: 16 }}>{title}</span>
          <button onClick={onClose} style={{ ...s.btn("ghost"), padding: "4px 10px", fontSize: 18, lineHeight: 1 }}>
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ─── Field helper ───────────────────────────────────────────────── */
function Field({ label, children }) {
  return (
    <div style={{ marginBottom: "1rem" }}>
      <label style={s.label}>{label}</label>
      {children}
    </div>
  );
}

/* ─── Auth screens ────────────────────────────────────────────────── */
function AuthScreen({ mode, onSubmit }) {
  const [pwd, setPwd] = useState("");
  const [confirm, setConfirm] = useState("");
  const [err, setErr] = useState("");

  const handle = () => {
    if (mode === "setup") {
      if (pwd.length < 4) return setErr("Mínimo 4 caracteres.");
      if (pwd !== confirm) return setErr("Las contraseñas no coinciden.");
    }
    if (!pwd) return setErr("Ingresa tu contraseña.");
    setErr("");
    onSubmit(pwd);
  };

  return (
    <div style={{ ...s.page, display: "flex", alignItems: "center", justifyContent: "center", background: D.bg0 }}>
      <div style={{ ...s.card, width: "100%", maxWidth: 360, background: D.bg2, border: `0.5px solid ${D.border}` }}>
        {/* Logo mark */}
        <div style={{ textAlign: "center", marginBottom: "1.5rem" }}>
          <div
            style={{
              width: 48,
              height: 48,
              background: D.accent,
              borderRadius: 12,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 12,
            }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17.93V18h-2v1.93C7.06 19.44 4.56 16.94 4.07 14H6v-2H4.07C4.56 9.06 7.06 6.56 10 6.07V8h2V6.07c2.94.49 5.44 2.99 5.93 5.93H16v2h1.93c-.49 2.94-2.99 5.44-5.93 5.93z" fill="#fff"/>
              <path d="M11 10h2v4h-2zm0-4h2v2h-2z" fill="#fff"/>
            </svg>
          </div>
          <p style={{ fontSize: 20, fontWeight: 600, margin: 0 }}>Cobranza Personal</p>
          <p style={{ fontSize: 13, color: D.textMuted, margin: "4px 0 0" }}>
            {mode === "setup" ? "Crea tu contraseña de acceso" : "Ingresa tu contraseña"}
          </p>
        </div>

        <Field label="Contraseña">
          <input
            type="password"
            style={s.input}
            value={pwd}
            onChange={(e) => setPwd(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handle()}
            placeholder="••••••••"
            autoFocus
          />
        </Field>

        {mode === "setup" && (
          <Field label="Confirmar contraseña">
            <input
              type="password"
              style={s.input}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handle()}
              placeholder="••••••••"
            />
          </Field>
        )}

        {err && (
          <p style={{ color: D.red, fontSize: 13, margin: "-0.5rem 0 0.75rem" }}>{err}</p>
        )}

        <button onClick={handle} style={{ ...s.btn("primary"), width: "100%", padding: "0.75rem" }}>
          {mode === "setup" ? "Crear acceso" : "Entrar"}
        </button>
      </div>
    </div>
  );
}

/* ─── Metric card ─────────────────────────────────────────────────── */
function Metric({ label, value, color }) {
  return (
    <div style={{ background: D.bg3, borderRadius: 10, padding: "1rem" }}>
      <p style={{ fontSize: 12, color: D.textMuted, margin: "0 0 4px", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.04em" }}>
        {label}
      </p>
      <p style={{ fontSize: 22, fontWeight: 500, margin: 0, color: color || D.text }}>
        {value}
      </p>
    </div>
  );
}

/* ─── Add / Edit Client Modal ─────────────────────────────────────── */
function ClientModal({ client, onSave, onClose }) {
  const [form, setForm] = useState(
    client || { name: "", phone: "", email: "", notes: "" }
  );
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const valid = form.name.trim().length > 0;

  return (
    <Modal title={client ? "Editar cliente" : "Nuevo cliente"} onClose={onClose}>
      <Field label="Nombre *">
        <input style={s.input} value={form.name} onChange={set("name")} placeholder="Nombre completo" autoFocus />
      </Field>
      <Field label="Teléfono">
        <input style={s.input} value={form.phone} onChange={set("phone")} placeholder="+52 123 456 7890" />
      </Field>
      <Field label="Correo">
        <input style={s.input} value={form.email} onChange={set("email")} placeholder="correo@ejemplo.com" type="email" />
      </Field>
      <Field label="Notas">
        <textarea
          style={{ ...s.input, resize: "vertical", minHeight: 68 }}
          value={form.notes}
          onChange={set("notes")}
          placeholder="Notas adicionales…"
        />
      </Field>
      <div style={s.row({ justifyContent: "flex-end" })}>
        <button style={s.btn("ghost")} onClick={onClose}>Cancelar</button>
        <button style={s.btn("primary")} disabled={!valid} onClick={() => onSave(form)}>
          {client ? "Guardar cambios" : "Agregar cliente"}
        </button>
      </div>
    </Modal>
  );
}

/* ─── Transaction Modal (charge or payment) ───────────────────────── */
function TxModal({ type, onSave, onClose }) {
  const [amount, setAmount] = useState("");
  const [desc, setDesc] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const valid = parseFloat(amount) > 0;

  return (
    <Modal title={type === "charge" ? "Agregar cargo" : "Registrar pago"} onClose={onClose}>
      <Field label="Monto (MXN) *">
        <input
          style={s.input}
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="0.00"
          min="0"
          step="0.01"
          autoFocus
        />
      </Field>
      <Field label="Descripción">
        <input
          style={s.input}
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          placeholder={type === "charge" ? "Concepto del cargo…" : "Referencia del pago…"}
        />
      </Field>
      <Field label="Fecha">
        <input style={s.input} type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </Field>
      <div style={s.row({ justifyContent: "flex-end" })}>
        <button style={s.btn("ghost")} onClick={onClose}>Cancelar</button>
        <button
          style={s.btn(type === "charge" ? "primary" : "primary")}
          disabled={!valid}
          onClick={() =>
            onSave({ id: uid(), type, amount: parseFloat(amount), description: desc, date })
          }
        >
          {type === "charge" ? "Agregar cargo" : "Registrar pago"}
        </button>
      </div>
    </Modal>
  );
}

/* ─── Client Detail ───────────────────────────────────────────────── */
function ClientDetail({ client, onBack, onAddTx, onDeleteTx, onEdit, onDelete }) {
  const balance = clientBalance(client);
  const charged = client.transactions.filter((t) => t.type === "charge").reduce((s, t) => s + t.amount, 0);
  const paid = client.transactions.filter((t) => t.type === "payment").reduce((s, t) => s + t.amount, 0);
  const sorted = [...client.transactions].sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <div>
      {/* Header */}
      <div style={s.row({ marginBottom: "1.25rem", justifyContent: "space-between", flexWrap: "wrap", gap: 8 })}>
        <div style={s.row()}>
          <button onClick={onBack} style={{ ...s.btn("ghost"), padding: "6px 12px", fontSize: 13 }}>
            ← Volver
          </button>
          <span style={{ fontWeight: 600, fontSize: 18 }}>{client.name}</span>
          {balance > 0 && <span style={s.badge("red")}>Debe {fmt(balance)}</span>}
          {balance === 0 && <span style={s.badge("green")}>Al corriente</span>}
          {balance < 0 && <span style={s.badge("amber")}>Saldo a favor {fmt(Math.abs(balance))}</span>}
        </div>
        <div style={s.row()}>
          <button onClick={onEdit} style={s.btn("ghost")}>Editar</button>
          <button onClick={onDelete} style={s.btn("danger")}>Eliminar</button>
        </div>
      </div>

      {/* Info card */}
      <div style={{ ...s.card, marginBottom: "1rem" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 12, marginBottom: "1rem" }}>
          <Metric label="Total cargado" value={fmt(charged)} />
          <Metric label="Total pagado" value={fmt(paid)} color={D.green} />
          <Metric label="Saldo pendiente" value={fmt(balance)} color={balance > 0 ? D.red : balance < 0 ? D.amber : D.green} />
        </div>
        {(client.phone || client.email || client.notes) && (
          <div style={{ borderTop: `0.5px solid ${D.border}`, paddingTop: 12, fontSize: 13, color: D.textMuted, display: "flex", gap: 24, flexWrap: "wrap" }}>
            {client.phone && <span>📞 {client.phone}</span>}
            {client.email && <span>✉️ {client.email}</span>}
            {client.notes && <span>📝 {client.notes}</span>}
          </div>
        )}
      </div>

      {/* Actions */}
      <div style={s.row({ marginBottom: "1rem" })}>
        <button style={s.btn("ghost")} onClick={() => onAddTx("charge")}>+ Agregar cargo</button>
        <button style={{ ...s.btn("primary") }} onClick={() => onAddTx("payment")}>+ Registrar pago</button>
      </div>

      {/* Transactions */}
      <div style={s.card}>
        <p style={{ fontWeight: 500, marginBottom: "1rem", marginTop: 0 }}>Historial de movimientos</p>
        {sorted.length === 0 ? (
          <p style={{ color: D.textMuted, fontSize: 14, textAlign: "center", padding: "1.5rem 0" }}>
            Sin movimientos aún
          </p>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead>
              <tr style={{ borderBottom: `0.5px solid ${D.border}` }}>
                {["Fecha", "Tipo", "Descripción", "Monto", ""].map((h) => (
                  <th key={h} style={{ textAlign: "left", padding: "6px 8px", color: D.textMuted, fontWeight: 500, fontSize: 12 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sorted.map((t) => (
                <tr key={t.id} style={{ borderBottom: `0.5px solid ${D.border}` }}>
                  <td style={{ padding: "10px 8px", color: D.textMuted }}>{fmtDate(t.date)}</td>
                  <td style={{ padding: "10px 8px" }}>
                    <span style={s.badge(t.type === "charge" ? "red" : "green")}>
                      {t.type === "charge" ? "Cargo" : "Pago"}
                    </span>
                  </td>
                  <td style={{ padding: "10px 8px", color: D.textMuted }}>{t.description || "—"}</td>
                  <td style={{ padding: "10px 8px", fontWeight: 500, color: t.type === "charge" ? D.red : D.green }}>
                    {t.type === "charge" ? "+" : "-"}{fmt(t.amount)}
                  </td>
                  <td style={{ padding: "10px 8px" }}>
                    <button
                      onClick={() => onDeleteTx(t.id)}
                      style={{ background: "none", border: "none", cursor: "pointer", color: D.textDim, fontSize: 16, padding: 0 }}
                      title="Eliminar"
                    >
                      ×
                    </button>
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

/* ─── Main App ────────────────────────────────────────────────────── */
function AppShell({ data, onSave, onLogout }) {
  const [view, setView] = useState("dashboard");
  const [selectedId, setSelectedId] = useState(null);
  const [modal, setModal] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const clients = data.clients;
  const selected = clients.find((c) => c.id === selectedId);

  /* ── Filtered client list ── */
  const filtered = clients.filter((c) => {
    const bal = clientBalance(c);
    const matchSearch = c.name.toLowerCase().includes(search.toLowerCase()) ||
      (c.phone || "").includes(search) || (c.email || "").toLowerCase().includes(search.toLowerCase());
    const matchFilter =
      filter === "all" ||
      (filter === "owing" && bal > 0) ||
      (filter === "clear" && bal <= 0);
    return matchSearch && matchFilter;
  });

  /* ── Dashboard stats ── */
  const totalOwed = clients.reduce((s, c) => s + Math.max(0, clientBalance(c)), 0);
  const totalPaid = clients.reduce((s, c) => {
    return s + c.transactions.filter((t) => t.type === "payment").reduce((a, t) => a + t.amount, 0);
  }, 0);
  const owingCount = clients.filter((c) => clientBalance(c) > 0).length;

  /* ── Handlers ── */
  const addClient = async (form) => {
    const nc = { id: uid(), ...form, createdAt: new Date().toISOString(), transactions: [] };
    await onSave({ ...data, clients: [...clients, nc] });
    setModal(null);
  };

  const editClient = async (form) => {
    await onSave({ ...data, clients: clients.map((c) => (c.id === selectedId ? { ...c, ...form } : c)) });
    setModal(null);
  };

  const deleteClient = async () => {
    if (!confirm(`¿Eliminar a ${selected.name}? Esta acción no se puede deshacer.`)) return;
    await onSave({ ...data, clients: clients.filter((c) => c.id !== selectedId) });
    setView("clients");
    setSelectedId(null);
  };

  const addTx = async (tx) => {
    await onSave({
      ...data,
      clients: clients.map((c) =>
        c.id === selectedId ? { ...c, transactions: [...c.transactions, tx] } : c
      ),
    });
    setModal(null);
  };

  const deleteTx = async (txId) => {
    if (!confirm("¿Eliminar este movimiento?")) return;
    await onSave({
      ...data,
      clients: clients.map((c) =>
        c.id === selectedId
          ? { ...c, transactions: c.transactions.filter((t) => t.id !== txId) }
          : c
      ),
    });
  };

  const openClient = (id) => { setSelectedId(id); setView("detail"); };

  /* ── Top nav ── */
  const Nav = () => (
    <div
      style={{
        background: D.bg2,
        borderBottom: `0.5px solid ${D.border}`,
        padding: "0 1.5rem",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        height: 56,
        position: "sticky",
        top: 0,
        zIndex: 100,
      }}
    >
      <div style={s.row()}>
        <div style={{ width: 28, height: 28, background: D.accent, borderRadius: 7, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="#fff">
            <path d="M11 17h2v-6h-2v6zm1-15C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zM11 9h2V7h-2v2z" />
          </svg>
        </div>
        <span style={{ fontWeight: 600, fontSize: 15 }}>Cobranza Personal</span>
        <div style={s.row({ gap: 4, marginLeft: 8 })}>
          {["dashboard", "clients"].map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              style={{
                ...s.btn("ghost"),
                padding: "5px 14px",
                fontSize: 13,
                background: view === v ? D.bg3 : "transparent",
                fontWeight: view === v ? 500 : 400,
              }}
            >
              {v === "dashboard" ? "Inicio" : "Clientes"}
            </button>
          ))}
        </div>
      </div>
      <button onClick={onLogout} style={{ ...s.btn("ghost"), fontSize: 13, padding: "5px 12px" }}>
        Salir
      </button>
    </div>
  );

  /* ── Dashboard view ── */
  const Dashboard = () => {
    const recentTx = clients
      .flatMap((c) => c.transactions.map((t) => ({ ...t, clientName: c.name, clientId: c.id })))
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 8);

    return (
      <div>
        <div style={{ marginBottom: "1.5rem" }}>
          <h2 style={{ margin: "0 0 4px", fontSize: 22, fontWeight: 600 }}>Resumen</h2>
          <p style={{ margin: 0, color: D.textMuted, fontSize: 14 }}>
            {new Date().toLocaleDateString("es-MX", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
          </p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12, marginBottom: "1.5rem" }}>
          <Metric label="Por cobrar" value={fmt(totalOwed)} color={D.red} />
          <Metric label="Total cobrado" value={fmt(totalPaid)} color={D.green} />
          <Metric label="Clientes activos" value={clients.length} />
          <Metric label="Con deuda" value={owingCount} color={owingCount > 0 ? D.red : D.text} />
        </div>

        {/* Clients with balance */}
        {owingCount > 0 && (
          <div style={{ ...s.card, marginBottom: "1.5rem" }}>
            <p style={{ fontWeight: 500, margin: "0 0 1rem", fontSize: 15 }}>Clientes con saldo pendiente</p>
            {clients
              .filter((c) => clientBalance(c) > 0)
              .sort((a, b) => clientBalance(b) - clientBalance(a))
              .map((c) => (
                <div
                  key={c.id}
                  onClick={() => openClient(c.id)}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "10px 0",
                    borderBottom: `0.5px solid ${D.border}`,
                    cursor: "pointer",
                  }}
                >
                  <div>
                    <p style={{ margin: 0, fontWeight: 500, fontSize: 14 }}>{c.name}</p>
                    {c.phone && <p style={{ margin: 0, fontSize: 12, color: D.textMuted }}>{c.phone}</p>}
                  </div>
                  <span style={{ fontWeight: 600, color: D.red, fontSize: 15 }}>{fmt(clientBalance(c))}</span>
                </div>
              ))}
          </div>
        )}

        {/* Recent activity */}
        {recentTx.length > 0 && (
          <div style={s.card}>
            <p style={{ fontWeight: 500, margin: "0 0 1rem", fontSize: 15 }}>Actividad reciente</p>
            {recentTx.map((t) => (
              <div
                key={t.id}
                onClick={() => openClient(t.clientId)}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "9px 0",
                  borderBottom: `0.5px solid ${D.border}`,
                  cursor: "pointer",
                }}
              >
                <div style={s.row({ gap: 10 })}>
                  <span style={s.badge(t.type === "charge" ? "red" : "green")}>{t.type === "charge" ? "Cargo" : "Pago"}</span>
                  <div>
                    <p style={{ margin: 0, fontSize: 13, fontWeight: 500 }}>{t.clientName}</p>
                    {t.description && <p style={{ margin: 0, fontSize: 12, color: D.textMuted }}>{t.description}</p>}
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <p style={{ margin: 0, fontWeight: 500, fontSize: 13, color: t.type === "charge" ? D.red : D.green }}>
                    {t.type === "charge" ? "+" : "-"}{fmt(t.amount)}
                  </p>
                  <p style={{ margin: 0, fontSize: 11, color: D.textMuted }}>{fmtDate(t.date)}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {clients.length === 0 && (
          <div style={{ textAlign: "center", padding: "3rem 0", color: D.textMuted }}>
            <p style={{ fontSize: 32, margin: "0 0 8px" }}>📋</p>
            <p style={{ margin: "0 0 1rem", fontWeight: 500 }}>Sin clientes registrados</p>
            <button onClick={() => { setView("clients"); setModal("add-client"); }} style={s.btn("primary")}>
              + Agregar primer cliente
            </button>
          </div>
        )}
      </div>
    );
  };

  /* ── Client list view ── */
  const ClientList = () => (
    <div>
      <div style={s.row({ justifyContent: "space-between", marginBottom: "1.25rem", flexWrap: "wrap", gap: 8 })}>
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>Clientes</h2>
        <button style={s.btn("primary")} onClick={() => setModal("add-client")}>+ Nuevo cliente</button>
      </div>

      <div style={s.row({ marginBottom: "1rem", flexWrap: "wrap", gap: 8 })}>
        <input
          style={{ ...s.input, maxWidth: 280 }}
          placeholder="Buscar por nombre, teléfono…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div style={s.row({ gap: 4 })}>
          {[["all", "Todos"], ["owing", "Con deuda"], ["clear", "Al corriente"]].map(([val, lbl]) => (
            <button
              key={val}
              onClick={() => setFilter(val)}
              style={{
                ...s.btn("ghost"),
                padding: "5px 12px",
                fontSize: 13,
                background: filter === val ? D.bg3 : "transparent",
              }}
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>

      <div style={s.card}>
        {filtered.length === 0 ? (
          <p style={{ textAlign: "center", color: D.textMuted, padding: "2rem 0" }}>
            {clients.length === 0 ? "Sin clientes registrados" : "Sin resultados"}
          </p>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead>
              <tr style={{ borderBottom: `0.5px solid ${D.border}` }}>
                {["Cliente", "Contacto", "Cargos", "Pagos", "Saldo"].map((h) => (
                  <th key={h} style={{ textAlign: "left", padding: "6px 10px", color: D.textMuted, fontWeight: 500, fontSize: 12 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => {
                const bal = clientBalance(c);
                const charged = c.transactions.filter((t) => t.type === "charge").reduce((s, t) => s + t.amount, 0);
                const paid = c.transactions.filter((t) => t.type === "payment").reduce((s, t) => s + t.amount, 0);
                return (
                  <tr
                    key={c.id}
                    onClick={() => openClient(c.id)}
                    style={{ borderBottom: `0.5px solid ${D.border}`, cursor: "pointer" }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = D.bg3)}
                    onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                  >
                    <td style={{ padding: "12px 10px" }}>
                      <p style={{ margin: 0, fontWeight: 500 }}>{c.name}</p>
                      <p style={{ margin: 0, fontSize: 12, color: D.textMuted }}>{fmtDate(c.createdAt)}</p>
                    </td>
                    <td style={{ padding: "12px 10px", color: D.textMuted }}>
                      {c.phone || c.email || "—"}
                    </td>
                    <td style={{ padding: "12px 10px" }}>{fmt(charged)}</td>
                    <td style={{ padding: "12px 10px", color: D.green }}>{fmt(paid)}</td>
                    <td style={{ padding: "12px 10px" }}>
                      <span style={{ fontWeight: 600, color: bal > 0 ? D.red : D.green }}>{fmt(bal)}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );

  return (
    <div style={s.page}>
      <Nav />
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "1.5rem 1rem" }}>
        {view === "dashboard" && <Dashboard />}
        {view === "clients" && <ClientList />}
        {view === "detail" && selected && (
          <ClientDetail
            client={selected}
            onBack={() => setView("clients")}
            onAddTx={(type) => setModal(`tx-${type}`)}
            onDeleteTx={deleteTx}
            onEdit={() => setModal("edit-client")}
            onDelete={deleteClient}
          />
        )}
      </div>

      {modal === "add-client" && <ClientModal onSave={addClient} onClose={() => setModal(null)} />}
      {modal === "edit-client" && selected && (
        <ClientModal client={selected} onSave={editClient} onClose={() => setModal(null)} />
      )}
      {modal === "tx-charge" && <TxModal type="charge" onSave={addTx} onClose={() => setModal(null)} />}
      {modal === "tx-payment" && <TxModal type="payment" onSave={addTx} onClose={() => setModal(null)} />}
    </div>
  );
}

/* ─── Root ────────────────────────────────────────────────────────── */
export default function Root() {
  const [screen, setScreen] = useState("loading");
  const [data, setData] = useState(EMPTY_DATA);

  useEffect(() => {
    (async () => {
      try {
        const res = localStorage.getItem(SKEY);
        if (res) {
          const stored = JSON.parse(res);
          setData(stored);
          setScreen(stored.password ? "login" : "setup");
        } else {
          setScreen("setup");
        }
      } catch {
        setScreen("setup");
      }
    })();
  }, []);

  const persist = async (newData) => {
    setData(newData);
    localStorage.setItem(SKEY, JSON.stringify(newData));
  };

  const handleSetup = async (pwd) => {
    const nd = { ...data, password: pwd };
    await persist(nd);
    setScreen("app");
  };

  const handleLogin = (pwd) => {
    if (pwd === data.password) {
      setScreen("app");
    } else {
      alert("Contraseña incorrecta");
    }
  };

  if (screen === "loading") {
    return (
      <div style={{ ...s.page, display: "flex", alignItems: "center", justifyContent: "center", background: D.bg0 }}>
        <p style={{ color: D.textMuted }}>Cargando…</p>
      </div>
    );
  }

  if (screen === "setup") return <AuthScreen mode="setup" onSubmit={handleSetup} />;
  if (screen === "login") return <AuthScreen mode="login" onSubmit={handleLogin} />;

  return (
    <AppShell
      data={data}
      onSave={persist}
      onLogout={() => setScreen("login")}
    />
  );
}
