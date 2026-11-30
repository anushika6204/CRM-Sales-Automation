"use client";

import { FormEvent, useMemo, useState } from "react";
import {
  Activity,
  Bell,
  BriefcaseBusiness,
  ChevronDown,
  CircleHelp,
  ClipboardCheck,
  Columns3,
  FileDown,
  LayoutDashboard,
  Mail,
  Menu,
  Plus,
  Search,
  Settings,
  Users,
  Zap,
} from "lucide-react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const navItems = [
  { label: "Dashboard", icon: LayoutDashboard, active: true },
  { label: "Leads", icon: Users, count: "24" },
  { label: "Contacts", icon: Users },
  { label: "Companies", icon: BriefcaseBusiness },
  { label: "Opportunities", icon: Activity },
  { label: "Activities", icon: ClipboardCheck },
  { label: "Automations", icon: Zap },
];

const pipeline = [
  { title: "Qualified", count: 8, value: "$182k", color: "#8b5cf6", cards: [
    { company: "Northstar Labs", person: "Olivia Martin", value: "$48,000", initials: "OM", color: "#dbeafe" },
    { company: "Acme Inc.", person: "Phoenix Baker", value: "$36,500", initials: "PB", color: "#dcfce7" },
  ]},
  { title: "Proposal", count: 5, value: "$146k", color: "#3b82f6", cards: [
    { company: "Vertex Systems", person: "Ethan Cole", value: "$52,000", initials: "EC", color: "#ede9fe" },
    { company: "Lumon Industries", person: "Mia Chen", value: "$44,000", initials: "MC", color: "#fee2e2" },
  ]},
  { title: "Negotiation", count: 4, value: "$218k", color: "#f59e0b", cards: [
    { company: "Orbital Finance", person: "Liam Wilson", value: "$86,000", initials: "LW", color: "#ffedd5" },
    { company: "Cedar Works", person: "Ava Brooks", value: "$62,500", initials: "AB", color: "#cffafe" },
  ]},
  { title: "Closed won", count: 12, value: "$324k", color: "#10b981", cards: [
    { company: "Atlas Health", person: "Noah Kim", value: "$94,000", initials: "NK", color: "#dcfce7" },
    { company: "Kinetic AI", person: "Sofia Lee", value: "$78,000", initials: "SL", color: "#e0e7ff" },
  ]},
];

const chartData = [
  { name: "Apr 01", value: 38 }, { name: "Apr 05", value: 44 },
  { name: "Apr 09", value: 41 }, { name: "Apr 13", value: 58 },
  { name: "Apr 17", value: 53 }, { name: "Apr 21", value: 67 },
  { name: "Apr 25", value: 63 }, { name: "Apr 29", value: 76 },
];

const opportunities = [
  ["Northstar Labs", "Olivia Martin", "Enterprise", "$48,000", "Qualified", "OM"],
  ["Vertex Systems", "Ethan Cole", "Platform", "$52,000", "Proposal", "EC"],
  ["Orbital Finance", "Liam Wilson", "Expansion", "$86,000", "Negotiation", "LW"],
  ["Atlas Health", "Noah Kim", "Enterprise", "$94,000", "Closed won", "NK"],
];

export default function Home() {
  const [activeNav, setActiveNav] = useState("Dashboard");
  const [search, setSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [notice, setNotice] = useState("");

  const filteredOpportunities = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return opportunities;
    return opportunities.filter((row) => row.some((value) => value.toLowerCase().includes(term)));
  }, [search]);

  async function createLead(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setCreating(true);
    setNotice("");
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"}/api/v1/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          email: form.get("email"),
          status: "new",
        }),
      });
      if (!response.ok) {
        const body = await response.json();
        throw new Error(body.error?.message || "Unable to create lead");
      }
      setNotice("Lead created successfully.");
      setShowCreate(false);
      event.currentTarget.reset();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Unable to create lead");
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">C</div>
          <span>ClientSphere</span>
        </div>
        <nav className="nav-list" aria-label="Primary navigation">
          {navItems.map((item) => (
            <button
              className={`nav-item ${activeNav === item.label ? "active" : ""}`}
              key={item.label}
              onClick={() => setActiveNav(item.label)}
            >
              <item.icon size={18} strokeWidth={1.9} />
              <span>{item.label}</span>
              {item.count && <span className="nav-count">{item.count}</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <button className="nav-item"><Settings size={18} /><span>Settings</span></button>
          <button className="nav-item"><CircleHelp size={18} /><span>Help center</span></button>
          <div className="profile">
            <div className="avatar">AR</div>
            <div><strong>Alex Rivera</strong><small>Sales Manager</small></div>
            <ChevronDown size={16} />
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button className="mobile-menu" aria-label="Open menu"><Menu size={20} /></button>
          <div className="search"><Search size={17} /><input aria-label="Search" placeholder="Search leads, contacts, companies..." value={search} onChange={(event) => setSearch(event.target.value)} /><kbd>⌘ K</kbd></div>
          <div className="top-actions">
            <button className="icon-button" aria-label="Notifications"><Bell size={18} /><i /></button>
            <button className="primary-button" onClick={() => setShowCreate(true)}><Plus size={17} />Create</button>
          </div>
        </header>

        <div className="content">
          <div className="page-heading">
            <div><p className="eyebrow">MONDAY, APRIL 29</p><h1>Good morning, Alex</h1></div>
            <div className="heading-actions">
              <button className="secondary-button"><FileDown size={16} />Export</button>
              <button className="secondary-button">This month <ChevronDown size={15} /></button>
            </div>
          </div>

          <section className="metrics" aria-label="Sales metrics">
            <article><div className="metric-label"><span>Pipeline value</span><span className="trend up">+12.5%</span></div><strong>$872,000</strong><small>Across 29 opportunities</small></article>
            <article><div className="metric-label"><span>Revenue won</span><span className="trend up">+8.2%</span></div><strong>$324,500</strong><small>12 deals closed</small></article>
            <article><div className="metric-label"><span>Win rate</span><span className="trend up">+3.1%</span></div><strong>68.4%</strong><small>From 41 qualified deals</small></article>
            <article><div className="metric-label"><span>Avg. sales cycle</span><span className="trend down">-2.4d</span></div><strong>18 days</strong><small>4 days faster</small></article>
          </section>

          <section className="dashboard-grid">
            <article className="panel chart-panel">
              <div className="panel-heading"><div><h2>Revenue forecast</h2><p>Weighted pipeline over time</p></div><button className="text-button">View forecast</button></div>
              <div className="chart-wrap">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 10, right: 8, left: -20, bottom: 0 }}>
                    <defs><linearGradient id="forecast" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#6d5dfc" stopOpacity={0.22}/><stop offset="100%" stopColor="#6d5dfc" stopOpacity={0}/></linearGradient></defs>
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "#94a3b8", fontSize: 11 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: "#94a3b8", fontSize: 11 }} tickFormatter={(v) => `$${v}k`} />
                    <Tooltip />
                    <Area type="monotone" dataKey="value" stroke="#6d5dfc" strokeWidth={2.5} fill="url(#forecast)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </article>

            <article className="panel activity-panel">
              <div className="panel-heading"><div><h2>Recent activity</h2><p>Team updates</p></div><button className="text-button">View all</button></div>
              <div className="activity-list">
                <div className="activity-item"><div className="activity-icon blue"><Mail size={16}/></div><div><strong>Email sent</strong><p>Proposal sent to <b>Vertex Systems</b></p><small>12 minutes ago</small></div></div>
                <div className="activity-item"><div className="activity-icon purple"><Activity size={16}/></div><div><strong>Deal moved</strong><p>Orbital Finance moved to negotiation</p><small>38 minutes ago</small></div></div>
                <div className="activity-item"><div className="activity-icon green"><Users size={16}/></div><div><strong>Lead assigned</strong><p>Noah Kim assigned Northstar Labs</p><small>1 hour ago</small></div></div>
              </div>
            </article>
          </section>

          <section className="panel pipeline-section">
            <div className="panel-heading"><div><h2>Sales pipeline</h2><p>Current opportunities by stage</p></div><button className="secondary-button"><Columns3 size={15}/>Board view</button></div>
            <div className="pipeline-board">
              {pipeline.map((stage) => (
                <div className="pipeline-column" key={stage.title}>
                  <div className="stage-heading"><div><i style={{background: stage.color}}/><strong>{stage.title}</strong><span>{stage.count}</span></div><small>{stage.value}</small></div>
                  {stage.cards.map((card) => (
                    <button className="deal-card" key={card.company}>
                      <div className="deal-person"><div className="mini-avatar" style={{background: card.color}}>{card.initials}</div><div><strong>{card.company}</strong><small>{card.person}</small></div></div>
                      <div className="deal-value"><strong>{card.value}</strong><span>•••</span></div>
                    </button>
                  ))}
                  <button className="add-deal"><Plus size={14}/>Add opportunity</button>
                </div>
              ))}
            </div>
          </section>

          <section className="panel table-section">
            <div className="panel-heading"><div><h2>Opportunities</h2><p>Recently updated deals</p></div><button className="text-button">View all opportunities</button></div>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Opportunity</th><th>Contact</th><th>Type</th><th>Value</th><th>Stage</th><th /></tr></thead>
                <tbody>{filteredOpportunities.map((row) => (
                  <tr key={row[0]}>
                    <td><div className="table-company"><div className="mini-avatar">{row[5]}</div><strong>{row[0]}</strong></div></td>
                    <td>{row[1]}</td><td>{row[2]}</td><td><strong>{row[3]}</strong></td>
                    <td><span className={`stage-badge ${row[4].toLowerCase().replace(" ", "-")}`}>{row[4]}</span></td><td>•••</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          </section>
        </div>
      </main>
      {showCreate && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setShowCreate(false);
        }}>
          <form className="create-modal" onSubmit={createLead}>
            <div className="modal-heading"><div><p className="eyebrow">NEW RECORD</p><h2>Create lead</h2></div><button type="button" aria-label="Close" onClick={() => setShowCreate(false)}>×</button></div>
            <label>Name<input name="name" required minLength={2} maxLength={120} placeholder="Company or contact name" /></label>
            <label>Email<input name="email" type="email" required placeholder="name@company.com" /></label>
            {notice && <p className="form-error" role="alert">{notice}</p>}
            <div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setShowCreate(false)}>Cancel</button><button type="submit" className="primary-button" disabled={creating}>{creating ? "Creating..." : "Create lead"}</button></div>
          </form>
        </div>
      )}
      {notice && !showCreate && <div className="toast" role="status">{notice}<button aria-label="Dismiss" onClick={() => setNotice("")}>×</button></div>}
    </div>
  );
}
