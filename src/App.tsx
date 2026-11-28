import { useEffect, useMemo, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import {
  Activity, ArrowUpRight, Bell, CalendarDays, Check, CheckCircle2,
  ChevronRight, Clock3, Command, FileText, Flag, FolderKanban,
  LayoutDashboard, ListTodo, Menu, Plus, Search, Settings2, Sparkles, Target,
  Trash2, Users, X, Zap
} from "lucide-react";

type Section = "Home" | "Tasks" | "Projects" | "Calendar" | "Pages" | "Habits" | "Goals" | "Analytics";
type Task = { id: number; title: string; done: boolean; priority: "High" | "Medium" | "Low"; };
type Habit = { id: number; name: string; days: boolean[]; };

const initialTasks: Task[] = [
  { id: 1, title: "Review today's priorities", done: true, priority: "High" },
  { id: 2, title: "Complete focused study block", done: false, priority: "High" },
  { id: 3, title: "Work on APEX OS foundation", done: false, priority: "Medium" },
  { id: 4, title: "Plan tomorrow", done: false, priority: "Low" }
];
const initialHabits: Habit[] = [
  { id: 1, name: "Read for 30 minutes", days: [true, true, false, true, false, false, false] },
  { id: 2, name: "Exercise", days: [true, false, true, false, false, false, false] },
  { id: 3, name: "Daily reflection", days: [true, true, true, false, false, false, false] }
];
const nav: { label: Section; icon: typeof LayoutDashboard }[] = [
  { label: "Home", icon: LayoutDashboard }, { label: "Tasks", icon: ListTodo },
  { label: "Projects", icon: FolderKanban }, { label: "Calendar", icon: CalendarDays },
  { label: "Pages", icon: FileText }, { label: "Habits", icon: Activity },
  { label: "Goals", icon: Target }, { label: "Analytics", icon: Flag }
];

function App() {
  const [section, setSection] = useState<Section>("Home");
  const [tasks, setTasks] = useState<Task[]>(() => {
    try {
      const saved = localStorage.getItem("apex-os:tasks");
      return saved ? JSON.parse(saved) as Task[] : initialTasks;
    } catch {
      return initialTasks;
    }
  });
  const [habits, setHabits] = useState<Habit[]>(() => {
    try {
      const saved = localStorage.getItem("apex-os:habits");
      return saved ? JSON.parse(saved) as Habit[] : initialHabits;
    } catch {
      return initialHabits;
    }
  });
  useEffect(() => {
    localStorage.setItem("apex-os:tasks", JSON.stringify(tasks));
  }, [tasks]);
  useEffect(() => {
    localStorage.setItem("apex-os:habits", JSON.stringify(habits));
  }, [habits]);
  const [newTask, setNewTask] = useState("");
  const [showTaskInput, setShowTaskInput] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const completed = tasks.filter(t => t.done).length;
  const progress = Math.round((completed / tasks.length) * 100);
  const today = new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric" }).format(new Date());
  const habitRate = useMemo(() => {
    const total = habits.reduce((sum, h) => sum + h.days.filter(Boolean).length, 0);
    return habits.length ? Math.round((total / (habits.length * 7)) * 100) : 0;
  }, [habits]);

  function addTask() {
    const title = newTask.trim();
    if (!title) return;
    setTasks(current => [...current, { id: Date.now(), title, done: false, priority: "Medium" }]);
    setNewTask("");
    setShowTaskInput(false);
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
        <div className="brand"><div className="brand-mark"><Zap size={19} fill="currentColor" /></div><span>APEX <b>OS</b></span><button className="icon-btn mobile-close" onClick={() => setMobileNav(false)} aria-label="Close menu"><X size={18}/></button></div>
        <button className="workspace"><div className="workspace-avatar">A</div><span><b>Personal workspace</b><small>Free workspace</small></span><ChevronRight size={15}/></button>
        <div className="nav-label">WORKSPACE</div>
        <nav>{nav.map(item => { const Icon = item.icon; return <button key={item.label} className={`nav-item ${section === item.label ? "active" : ""}`} onClick={() => { setSection(item.label); setMobileNav(false); }}><Icon size={18}/><span>{item.label}</span>{item.label === "Tasks" && <em>{tasks.filter(t => !t.done).length}</em>}</button>; })}</nav>
        <div className="sidebar-bottom"><button className="nav-item"><Users size={18}/><span>Team</span><span className="soon">Soon</span></button><button className="nav-item"><Settings2 size={18}/><span>Settings</span></button><div className="profile"><div className="profile-avatar">U</div><span><b>Your workspace</b><small>Personal account</small></span><ChevronRight size={15}/></div></div>
      </aside>
      {mobileNav && <button className="mobile-scrim" onClick={() => setMobileNav(false)} aria-label="Close navigation"/>}
      <main className="main-area">
        <header className="topbar"><button className="icon-btn mobile-menu" onClick={() => setMobileNav(true)} aria-label="Open menu"><Menu size={20}/></button><div className="breadcrumbs">Workspace <ChevronRight size={14}/> <b>{section}</b></div><div className="top-actions"><button className="search-trigger" onClick={() => setSection("Tasks")}><Search size={16}/><span>Search anything</span><kbd><Command size={11}/> K</kbd></button><button className="icon-btn" aria-label="Notifications"><Bell size={18}/></button><div className="top-avatar">U</div></div></header>
        <div className="page-content">
          {section === "Home" ? <Home today={today} tasks={tasks} completed={completed} progress={progress} habits={habits} habitRate={habitRate} onToggle={id => setTasks(current => current.map(t => t.id === id ? {...t, done: !t.done} : t))} onAdd={() => setShowTaskInput(true)} onNavigate={setSection}/> :
          section === "Tasks" ? <section><PageHeading title="Tasks" subtitle="Keep your next actions clear and moving." action={<button className="primary-btn" onClick={() => setShowTaskInput(true)}><Plus size={16}/> New task</button>}/>{showTaskInput && <form className="new-task" onSubmit={e => {e.preventDefault(); addTask();}}><input autoFocus value={newTask} onChange={e => setNewTask(e.target.value)} placeholder="What needs to get done?"/><button className="primary-btn" type="submit">Add task</button><button className="icon-btn" type="button" onClick={() => setShowTaskInput(false)}><X size={17}/></button></form>}<div className="panel task-panel">{tasks.map(task => <TaskRow key={task.id} task={task} onToggle={() => setTasks(current => current.map(t => t.id === task.id ? {...t, done: !t.done} : t))}/>)}</div></section> :
          section === "Habits" ? <section><PageHeading title="Habits" subtitle="Small actions, repeated consistently."/><Habits habits={habits} onToggle={(id, day) => setHabits(current => current.map(h => h.id === id ? {...h, days: h.days.map((v, i) => i === day ? !v : v)} : h))} onAdd={name => setHabits(current => [...current, {id: Date.now(), name, days: [false,false,false,false,false,false,false]}])} onDelete={id => setHabits(current => current.filter(h => h.id !== id))}/></section> :
          <section><PageHeading title={section} subtitle={section === "Projects" ? "Organize outcomes and the work behind them." : section === "Calendar" ? "A clear view of what's coming up." : section === "Pages" ? "Your notes and knowledge, in one place." : section === "Goals" ? "Turn long-term direction into measurable progress." : "Understand your progress over time."}/><div className="empty-state"><div className="empty-icon"><Sparkles size={22}/></div><h3>{section} workspace is being prepared</h3><p>This section is in the APEX OS build plan. The foundation is being added first so future features share one reliable data model.</p><span className="status-pill"><span/> Planned module</span></div></section>}
        </div>
      </main>
    </div>
  );
}

function PageHeading({title, subtitle, action}: {title: string; subtitle: string; action?: ReactNode}) {
  return <div className="page-heading"><div><div className="eyebrow">APEX WORKSPACE</div><h1>{title}</h1><p>{subtitle}</p></div>{action}</div>;
}
function TaskRow({task, onToggle}: {task: Task; onToggle: () => void}) {
  return <div className={`task-row ${task.done ? "task-done" : ""}`}><button className={`task-check ${task.done ? "checked" : ""}`} onClick={onToggle} aria-label={task.done ? "Mark incomplete" : "Mark complete"}>{task.done && <Check size={14}/>}</button><span className="task-title">{task.title}</span><span className={`priority priority-${task.priority.toLowerCase()}`}>{task.priority}</span></div>;
}
function Home({today, tasks, completed, progress, habits, habitRate, onToggle, onAdd, onNavigate}: {today: string; tasks: Task[]; completed: number; progress: number; habits: Habit[]; habitRate: number; onToggle: (id:number)=>void; onAdd:()=>void; onNavigate:(s:Section)=>void}) {
  return <section><div className="welcome-row"><div><div className="eyebrow">{today.toUpperCase()}</div><h1>Good day. <span>Make it count.</span></h1><p>Your workspace, focused on what matters next.</p></div><button className="primary-btn" onClick={onAdd}><Plus size={16}/> Quick task</button></div>
    <div className="stat-grid"><Stat label="Tasks completed" value={`${completed}/${tasks.length}`} change={`${progress}% complete`} icon={<CheckCircle2 size={18}/>} /><Stat label="Habit consistency" value={`${habitRate}%`} change="Last 7 days" icon={<Activity size={18}/>} /><Stat label="Active projects" value="—" change="Project module planned" icon={<FolderKanban size={18}/>} /><Stat label="Focus time" value="—" change="Time tracking planned" icon={<Clock3 size={18}/>} /></div>
    <div className="dashboard-grid"><div className="panel"><div className="panel-heading"><div><h2>Today's tasks</h2><p>{completed} of {tasks.length} completed</p></div><button className="text-btn" onClick={() => onNavigate("Tasks")}>View all <ArrowUpRight size={14}/></button></div><div className="progress-track"><div style={{width: progress + "%"}}/></div>{tasks.slice(0,5).map(task => <TaskRow key={task.id} task={task} onToggle={() => onToggle(task.id)}/>)}</div>
    <div className="panel"><div className="panel-heading"><div><h2>Habit overview</h2><p>Your last 7 days</p></div><button className="text-btn" onClick={() => onNavigate("Habits")}>Open habits <ArrowUpRight size={14}/></button></div><div className="habit-summary"><div className="habit-ring" style={{"--progress": habitRate} as CSSProperties}><span>{habitRate}%</span></div><div><b>Consistency</b><p>Keep showing up. Small wins compound.</p></div></div>{habits.slice(0,3).map(h => <div className="mini-habit" key={h.id}><span>{h.name}</span><span>{h.days.filter(Boolean).length}/7</span></div>)}</div></div>
    <div className="bottom-note"><Sparkles size={16}/><span>APEX OS is your personal command center. More modules are being built in phases.</span><button onClick={() => onNavigate("Projects")}>Explore roadmap <ArrowUpRight size={14}/></button></div>
  </section>;
}
function Stat({label,value,change,icon}: {label:string;value:string;change:string;icon:React.ReactNode}) {
  return <div className="stat-card"><div className="stat-top"><span>{label}</span><i>{icon}</i></div><strong>{value}</strong><small>{change}</small></div>;
}
function Habits({habits,onToggle,onAdd,onDelete}: {habits:Habit[];onToggle:(id:number,day:number)=>void;onAdd:(name:string)=>void;onDelete:(id:number)=>void}) {
  const [name,setName] = useState("");
  const [adding,setAdding] = useState(false);
  const days = ["M","T","W","T","F","S","S"];
  return <><div className="habit-toolbar"><div><b>Weekly tracker</b><p>Track the actions you want to make consistent.</p></div><button className="primary-btn" onClick={() => setAdding(true)}><Plus size={16}/> Add habit</button></div>{adding && <form className="new-task" onSubmit={e=>{e.preventDefault();if(name.trim()){onAdd(name.trim());setName("");setAdding(false);}}}><input autoFocus value={name} onChange={e=>setName(e.target.value)} placeholder="Name your habit"/><button className="primary-btn">Save habit</button><button type="button" className="icon-btn" onClick={()=>setAdding(false)}><X size={17}/></button></form>}<div className="panel habit-panel"><div className="habit-grid habit-grid-head"><span>HABIT</span>{days.map((d,i)=><span key={i}>{d}</span>)}<span>DONE</span><span></span></div>{habits.map(h=><div className="habit-grid" key={h.id}><b>{h.name}</b>{h.days.map((v,i)=><button key={i} className={`habit-check ${v?"is-checked":""}`} onClick={()=>onToggle(h.id,i)} aria-label={`${h.name}, day ${i+1}`}>{v?<Check size={14}/>:null}</button>)}<span className="habit-count">{h.days.filter(Boolean).length}/7</span><button className="habit-delete" onClick={()=>onDelete(h.id)} aria-label={`Delete ${h.name}`}><Trash2 size={14}/></button></div>)}</div><p className="helper-text">Changes currently stay in this browser session. Account sync and long-term history will be added with the database phase.</p></>;
}
export default App;