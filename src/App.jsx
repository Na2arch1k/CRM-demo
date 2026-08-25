import { AnimatePresence, motion, MotionConfig } from 'framer-motion'
import React from 'react'
import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Bell,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  ChartNoAxesCombined,
  Check,
  CheckSquare2,
  ChevronDown,
  ChevronRight,
  Circle,
  CircleCheck,
  Clock3,
  Columns3,
  Command,
  ExternalLink,
  Download,
  FolderKanban,
  GripVertical,
  Handshake,
  LayoutDashboard,
  ListFilter,
  Mail,
  Menu,
  MapPin,
  MessageCircle,
  Moon,
  MoreHorizontal,
  PanelLeftClose,
  PanelLeftOpen,
  Phone,
  Plus,
  Save,
  Search,
  Settings,
  SlidersHorizontal,
  Sparkles,
  Sun,
  TableProperties,
  Target,
  Trash2,
  TrendingUp,
  RotateCcw,
  UserPlus,
  UsersRound,
  Video,
  WandSparkles,
  X,
  Zap,
} from 'lucide-react'
import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { activities, initialDeals, initialProjects, initialTasks, people as initialContacts, revenueSeries, stages } from './data'
import { ContactModal, EmailDraftModal, HandoffCard, ImportContactsModal, ProjectDrawer, ProjectsPage } from './PortfolioFeatures'

const navItems = [
  { id: 'overview', label: 'Огляд', icon: LayoutDashboard },
  { id: 'deals', label: 'Угоди', icon: Handshake },
  { id: 'contacts', label: 'Контакти', icon: UsersRound },
  { id: 'tasks', label: 'Задачі', icon: CheckSquare2 },
  { id: 'projects', label: 'Проєкти', icon: FolderKanban },
  { id: 'analytics', label: 'Аналітика', icon: ChartNoAxesCombined },
]

const CRMContext = createContext({ contacts: initialContacts })
const useCRM = () => useContext(CRMContext)
const storageKeys = {
  deals: 'sfera-v4-deals',
  tasks: 'sfera-v4-tasks',
  contacts: 'sfera-v4-contacts',
  projects: 'sfera-v4-projects',
}

const currency = new Intl.NumberFormat('uk-UA', {
  style: 'currency',
  currency: 'UAH',
  maximumFractionDigits: 0,
})

const compactMoney = (value) => {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2)} млн ₴`
  return `${Math.round(value / 1000)} тис. ₴`
}

const pageTransition = {
  initial: { opacity: 0, y: 7 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -5 },
  transition: { duration: 0.2, ease: 'easeOut' },
}

function Avatar({ person, size = 'md', fallback }) {
  if (!person?.avatar) {
    return <span className={`avatar avatar-${size} avatar-fallback`}>{fallback || '?'}</span>
  }
  return <img className={`avatar avatar-${size}`} src={person.avatar} alt={person.name} />
}

function IconButton({ label, children, className = '', ...props }) {
  return (
    <button className={`icon-button ${className}`} title={label} aria-label={label} {...props}>
      {children}
    </button>
  )
}

function StagePill({ stageId }) {
  const stage = stages.find((item) => item.id === stageId) || stages[0]
  return (
    <span className="stage-pill" style={{ '--stage-color': stage.color }}>
      <span />
      {stage.label}
    </span>
  )
}

function Sidebar({ activePage, onNavigate, collapsed, setCollapsed, mobileOpen, setMobileOpen, openSettings, dealsCount, tasksCount, projectsCount }) {
  const { contacts } = useCRM()
  return (
    <>
      <AnimatePresence>
        {mobileOpen && (
          <motion.button
            className="sidebar-scrim"
            aria-label="Закрити меню"
            onClick={() => setMobileOpen(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
        )}
      </AnimatePresence>
      <aside className={`sidebar ${collapsed ? 'is-collapsed' : ''} ${mobileOpen ? 'is-mobile-open' : ''}`}>
        <div className="brand-row">
          <button className="brand" onClick={() => onNavigate('overview')} aria-label="Sfera CRM — на головну">
            <span className="brand-mark">S</span>
            <span className="brand-copy">
              <strong>SFERA</strong>
              <small>CRM</small>
            </span>
          </button>
          <IconButton label="Закрити меню" className="mobile-close" onClick={() => setMobileOpen(false)}>
            <X size={18} />
          </IconButton>
        </div>

        <button className="workspace-switcher">
          <span className="workspace-logo">N</span>
          <span className="workspace-copy">
            <strong>Northstar Studio</strong>
            <small>Команда продажів</small>
          </span>
          <ChevronDown size={15} />
        </button>

        <nav className="main-nav" aria-label="Головна навігація">
          <span className="nav-label">Робочий простір</span>
          {navItems.map((item) => {
            const Icon = item.icon
            const badge = item.id === 'tasks' ? String(tasksCount) : item.id === 'deals' ? String(dealsCount) : item.id === 'projects' ? String(projectsCount) : null
            return (
              <button
                key={item.id}
                className={`nav-item ${activePage === item.id ? 'active' : ''}`}
                onClick={() => {
                  onNavigate(item.id)
                  setMobileOpen(false)
                }}
                title={collapsed ? item.label : undefined}
              >
                <Icon size={18} />
                <span>{item.label}</span>
                {badge && <em>{badge}</em>}
              </button>
            )
          })}
        </nav>

        <div className="sidebar-spacer" />

        <div className="team-strip">
          <span className="nav-label">Команда</span>
          <div className="team-row">
            <div className="avatar-stack">
              <Avatar person={contacts[0]} size="sm" />
              <Avatar person={contacts[1]} size="sm" />
              <Avatar person={contacts[4]} size="sm" />
              <span className="avatar avatar-sm avatar-fallback">+2</span>
            </div>
            <button title="Запросити учасника" aria-label="Запросити учасника"><UserPlus size={16} /></button>
          </div>
        </div>

        <button
          className={`nav-item settings-item ${activePage === 'settings' ? 'active' : ''}`}
          onClick={openSettings}
          title={collapsed ? 'Налаштування' : undefined}
        >
          <Settings size={18} />
          <span>Налаштування</span>
        </button>

        <div className="user-row">
          <Avatar person={{ name: 'Марія Кравець', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&q=85' }} />
          <span>
            <strong>Марія Кравець</strong>
            <small>Sales lead</small>
          </span>
          <MoreHorizontal size={17} />
        </div>

        <IconButton
          label={collapsed ? 'Розгорнути меню' : 'Згорнути меню'}
          className="collapse-button"
          onClick={() => setCollapsed(!collapsed)}
        >
          {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
        </IconButton>
      </aside>
    </>
  )
}

function GlobalSearch({ query, setQuery, deals, onOpenDeal, onOpenContact }) {
  const { contacts } = useCRM()
  const [focused, setFocused] = useState(false)
  const inputRef = useRef(null)

  useEffect(() => {
    const handleKey = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        inputRef.current?.focus()
      }
      if (event.key === 'Escape') {
        setQuery('')
        inputRef.current?.blur()
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [setQuery])

  const normalized = query.trim().toLowerCase()
  const matchedDeals = normalized
    ? deals.filter((deal) => `${deal.name} ${deal.company}`.toLowerCase().includes(normalized)).slice(0, 3)
    : []
  const matchedPeople = normalized
    ? contacts.filter((person) => `${person.name} ${person.company}`.toLowerCase().includes(normalized)).slice(0, 3)
    : []

  return (
    <div className="global-search">
      <Search size={17} />
      <input
        ref={inputRef}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setTimeout(() => setFocused(false), 150)}
        placeholder="Пошук угод, контактів..."
        aria-label="Глобальний пошук"
      />
      {query ? (
        <button className="clear-search" aria-label="Очистити пошук" onClick={() => setQuery('')}><X size={14} /></button>
      ) : (
        <kbd><Command size={11} /> K</kbd>
      )}

      <AnimatePresence>
        {focused && normalized.length > 0 && (
          <motion.div className="search-results" initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 5 }}>
            {matchedDeals.length + matchedPeople.length === 0 && <div className="search-empty">Нічого не знайдено</div>}
            {matchedDeals.length > 0 && <span className="result-label">Угоди</span>}
            {matchedDeals.map((deal) => (
              <button key={deal.id} onMouseDown={() => onOpenDeal(deal)}>
                <span className="result-icon"><BriefcaseBusiness size={15} /></span>
                <span><strong>{deal.name}</strong><small>{deal.company}</small></span>
                <span className="result-value">{compactMoney(deal.value)}</span>
              </button>
            ))}
            {matchedPeople.length > 0 && <span className="result-label">Контакти</span>}
            {matchedPeople.map((person) => (
              <button key={person.id} onMouseDown={() => onOpenContact(person)}>
                <Avatar person={person} size="sm" />
                <span><strong>{person.name}</strong><small>{person.company}</small></span>
                <ChevronRight size={15} />
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function Topbar({ query, setQuery, deals, onOpenDeal, onOpenContact, theme, toggleTheme, notificationsOpen, setNotificationsOpen, setMobileOpen }) {
  return (
    <header className="topbar">
      <IconButton label="Відкрити меню" className="mobile-menu" onClick={() => setMobileOpen(true)}>
        <Menu size={20} />
      </IconButton>
      <GlobalSearch query={query} setQuery={setQuery} deals={deals} onOpenDeal={onOpenDeal} onOpenContact={onOpenContact} />
      <div className="topbar-actions">
        <IconButton label={theme === 'dark' ? 'Увімкнути світлу тему' : 'Увімкнути темну тему'} onClick={toggleTheme}>
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </IconButton>
        <div className="notification-wrap">
          <IconButton label="Сповіщення" className={notificationsOpen ? 'active' : ''} onClick={() => setNotificationsOpen(!notificationsOpen)}>
            <Bell size={18} />
            <span className="notification-dot" />
          </IconButton>
          <AnimatePresence>{notificationsOpen && <Notifications onClose={() => setNotificationsOpen(false)} />}</AnimatePresence>
        </div>
        <div className="topbar-divider" />
        <span className="online-label"><i /> На зв’язку</span>
      </div>
    </header>
  )
}

function Notifications({ onClose }) {
  return (
    <motion.div className="notifications-popover" initial={{ opacity: 0, y: 7, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 7, scale: 0.98 }}>
      <div className="popover-header">
        <div><strong>Сповіщення</strong><small>3 нових</small></div>
        <IconButton label="Закрити" onClick={onClose}><X size={16} /></IconButton>
      </div>
      <div className="notification-item unread">
        <span className="notification-icon success"><CircleCheck size={16} /></span>
        <div><strong>Пропозицію переглянуто</strong><p>Максим із NoviTech відкрив документ вдруге.</p><small>12 хв тому</small></div>
      </div>
      <div className="notification-item unread">
        <span className="notification-icon accent"><MessageCircle size={16} /></span>
        <div><strong>Нова відповідь</strong><p>Олена підтвердила бюджетний діапазон.</p><small>48 хв тому</small></div>
      </div>
      <div className="notification-item">
        <span className="notification-icon warning"><Clock3 size={16} /></span>
        <div><strong>Угода без активності</strong><p>MediCore потребує наступного кроку.</p><small>2 год тому</small></div>
      </div>
      <button className="popover-footer">Позначити все прочитаним <Check size={15} /></button>
    </motion.div>
  )
}

function PageHeader({ eyebrow, title, subtitle, children }) {
  return (
    <div className="page-header">
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {children && <div className="page-actions">{children}</div>}
    </div>
  )
}

function KpiCard({ label, value, change, trend = 'up', helper, icon: Icon, color, points }) {
  return (
    <motion.article className="kpi-card" whileHover={{ y: -2 }} transition={{ duration: 0.16 }}>
      <div className="kpi-top">
        <span className="kpi-icon" style={{ '--icon-color': color }}><Icon size={17} /></span>
        <span className={`trend ${trend}`}>
          {trend === 'up' ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
          {change}
        </span>
      </div>
      <span className="kpi-label">{label}</span>
      <strong className="kpi-value">{value}</strong>
      <div className="kpi-bottom">
        <small>{helper}</small>
        <MiniSparkline points={points} color={color} />
      </div>
    </motion.article>
  )
}

function MiniSparkline({ points = [2, 4, 3, 6, 5, 8, 7], color }) {
  const max = Math.max(...points)
  const min = Math.min(...points)
  const coords = points.map((point, index) => {
    const x = (index / (points.length - 1)) * 68 + 2
    const y = 24 - ((point - min) / Math.max(max - min, 1)) * 19
    return `${x},${y}`
  }).join(' ')
  return (
    <svg className="sparkline" viewBox="0 0 72 28" role="img" aria-label="Тренд показника">
      <polyline points={coords} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function RevenueChart() {
  const max = 1000
  const chartHeight = 190
  const chartWidth = 650
  const xStep = chartWidth / (revenueSeries.length - 1)
  const toPoints = (key) => revenueSeries.map((item, index) => `${index * xStep},${chartHeight - (item[key] / max) * chartHeight}`).join(' ')
  const areaPoints = `0,${chartHeight} ${toPoints('actual')} ${chartWidth},${chartHeight}`

  return (
    <div className="revenue-chart-wrap">
      <div className="chart-summary">
        <div><strong>₴940 тис.</strong><span><ArrowUpRight size={13} /> 14,6%</span></div>
        <div className="chart-legend"><span><i className="actual" /> Факт</span><span><i className="target" /> План</span></div>
      </div>
      <div className="line-chart">
        <div className="axis-labels"><span>1 млн</span><span>750 тис.</span><span>500 тис.</span><span>250 тис.</span><span>0</span></div>
        <svg viewBox={`-8 -8 ${chartWidth + 16} ${chartHeight + 16}`} preserveAspectRatio="none" role="img" aria-label="Динаміка виручки за шість місяців">
          <defs>
            <linearGradient id="revenue-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2f7d66" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#2f7d66" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0, 0.25, 0.5, 0.75, 1].map((part) => <line key={part} x1="0" x2={chartWidth} y1={chartHeight * part} y2={chartHeight * part} className="chart-gridline" />)}
          <polygon points={areaPoints} fill="url(#revenue-fill)" />
          <polyline points={toPoints('target')} className="target-line" />
          <polyline points={toPoints('actual')} className="actual-line" />
          {revenueSeries.map((item, index) => (
            <circle key={item.month} cx={index * xStep} cy={chartHeight - (item.actual / max) * chartHeight} r="4" className="actual-dot" />
          ))}
        </svg>
        <div className="x-labels">{revenueSeries.map((item) => <span key={item.month}>{item.month}</span>)}</div>
      </div>
    </div>
  )
}

function InsightsPanel({ onOpenDeal }) {
  const insights = [
    { icon: Zap, tone: 'warning', title: 'Aster Labs готові рухатись', text: 'Клієнт відповів і двічі відкрив кошторис. Заплануйте дзвінок сьогодні.', dealId: 101, action: 'Відкрити угоду' },
    { icon: TrendingUp, tone: 'success', title: 'Сильний місяць', text: 'Прогноз на 14,6% вищий за липень. Найбільший внесок — enterprise-угоди.', action: 'Переглянути аналітику' },
    { icon: Clock3, tone: 'danger', title: 'Ризик затримки', text: 'MediCore без активності 4 дні. Наступний крок заплановано на сьогодні.', dealId: 105, action: 'Створити follow-up' },
  ]
  return (
    <section className="panel insights-panel">
      <div className="panel-heading">
        <div><span className="ai-mark"><Sparkles size={15} /></span><h2>Фокус дня</h2></div>
        <span className="ai-label">Sfera AI</span>
      </div>
      <div className="insight-list">
        {insights.map((insight, index) => {
          const Icon = insight.icon
          return (
            <motion.article key={insight.title} className="insight-item" initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.08 * index }}>
              <span className={`insight-icon ${insight.tone}`}><Icon size={16} /></span>
              <div><strong>{insight.title}</strong><p>{insight.text}</p><button onClick={() => insight.dealId && onOpenDeal(initialDeals.find((deal) => deal.id === insight.dealId))}>{insight.action}<ArrowRight size={13} /></button></div>
            </motion.article>
          )
        })}
      </div>
    </section>
  )
}

function MiniPipeline({ deals, onNavigate, onOpenDeal }) {
  const { contacts } = useCRM()
  const visibleStages = stages.filter((stage) => stage.id !== 'won')
  return (
    <section className="panel pipeline-panel">
      <div className="panel-heading">
        <div><h2>Активні угоди</h2><span className="count-badge">{deals.filter((deal) => deal.stage !== 'won').length}</span></div>
        <button className="text-button" onClick={() => onNavigate('deals')}>Уся воронка <ArrowRight size={14} /></button>
      </div>
      <div className="mini-pipeline">
        {visibleStages.map((stage) => {
          const stageDeals = deals.filter((deal) => deal.stage === stage.id).slice(0, 2)
          const total = deals.filter((deal) => deal.stage === stage.id).reduce((sum, deal) => sum + deal.value, 0)
          return (
            <div className="mini-stage" key={stage.id}>
              <div className="mini-stage-heading"><span><i style={{ background: stage.color }} />{stage.label}</span><small>{compactMoney(total)}</small></div>
              {stageDeals.map((deal) => {
                const person = contacts.find((item) => item.id === deal.contactId)
                return (
                  <button className="mini-deal" key={deal.id} onClick={() => onOpenDeal(deal)}>
                    <span className="company-monogram">{deal.company.slice(0, 1)}</span>
                    <span><strong>{deal.company}</strong><small>{deal.name}</small></span>
                    <Avatar person={person} size="xs" />
                    <b>{compactMoney(deal.value)}</b>
                  </button>
                )
              })}
              {stageDeals.length === 0 && <div className="empty-mini-stage">Угод ще немає</div>}
            </div>
          )
        })}
      </div>
    </section>
  )
}

function TaskRow({ task, onToggle }) {
  const { contacts } = useCRM()
  const person = contacts.find((item) => item.id === task.contactId)
  const TypeIcon = task.type === 'Email' ? Mail : task.type === 'Дзвінок' ? Phone : task.type === 'Зустріч' ? Video : CheckSquare2
  return (
    <div className={`task-row ${task.done ? 'is-done' : ''}`}>
      <button className="task-check" onClick={() => onToggle(task.id)} aria-label={task.done ? 'Повернути задачу' : 'Завершити задачу'}>
        {task.done ? <CircleCheck size={20} /> : <Circle size={20} />}
      </button>
      <span className={`task-type-icon ${task.type.toLowerCase()}`}><TypeIcon size={15} /></span>
      <div className="task-copy"><strong>{task.title}</strong><span>{task.related} · {task.type}</span></div>
      {person && <Avatar person={person} size="sm" />}
      <span className={`task-time ${task.priority === 'high' ? 'urgent' : ''}`}><Clock3 size={13} />{task.due}</span>
      <IconButton label="Додаткові дії"><MoreHorizontal size={16} /></IconButton>
    </div>
  )
}

function ActivityFeed() {
  const { contacts } = useCRM()
  return (
    <section className="panel activity-panel">
      <div className="panel-heading"><div><h2>Остання активність</h2></div><button className="text-button">Усе <ChevronRight size={14} /></button></div>
      <div className="activity-list">
        {activities.map((item) => {
          const person = contacts.find((entry) => entry.id === item.contactId)
          return (
            <div className="activity-row" key={item.id}>
              {person ? <Avatar person={person} size="sm" /> : <span className="activity-system"><Zap size={14} /></span>}
              <div><p><strong>{item.who}</strong> {item.action}</p><span>{item.target}</span></div>
              <small>{item.time}</small>
            </div>
          )
        })}
      </div>
    </section>
  )
}

function Overview({ deals, tasks, onToggleTask, onNewDeal, onNavigate, onOpenDeal }) {
  const activeValue = deals.filter((deal) => deal.stage !== 'won').reduce((sum, deal) => sum + deal.value, 0)
  const wonValue = deals.filter((deal) => deal.stage === 'won').reduce((sum, deal) => sum + deal.value, 0)
  const weighted = deals.reduce((sum, deal) => {
    const probability = stages.find((stage) => stage.id === deal.stage)?.probability || 0
    return sum + deal.value * (probability / 100)
  }, 0)
  const today = new Intl.DateTimeFormat('uk-UA', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())

  return (
    <motion.div {...pageTransition} className="page page-overview">
      <PageHeader eyebrow={today} title="Добрий ранок, Маріє" subtitle="Ось що потребує вашої уваги сьогодні.">
        <button className="secondary-button"><CalendarDays size={16} /> План на день</button>
        <button className="primary-button" onClick={onNewDeal}><Plus size={17} /> Нова угода</button>
      </PageHeader>

      <div className="kpi-grid">
        <KpiCard label="Активний pipeline" value={compactMoney(activeValue)} change="12,4%" helper="проти минулого місяця" icon={BriefcaseBusiness} color="#2f7d66" points={[2, 4, 3, 5, 5, 8, 9]} />
        <KpiCard label="Зважений прогноз" value={compactMoney(weighted)} change="8,2%" helper="очікувано цього місяця" icon={Target} color="#b0714f" points={[3, 4, 4, 5, 4, 6, 7]} />
        <KpiCard label="Виграно у серпні" value={compactMoney(wonValue)} change="18,1%" helper="2 успішні угоди" icon={CircleCheck} color="#5572a4" points={[2, 2, 3, 4, 6, 5, 8]} />
        <KpiCard label="Конверсія" value="28,6%" change="2,1%" helper="від ліда до клієнта" icon={Activity} color="#a55e80" points={[5, 4, 6, 5, 7, 6, 8]} />
      </div>

      <div className="dashboard-grid top-grid">
        <section className="panel revenue-panel">
          <div className="panel-heading">
            <div><h2>Динаміка виручки</h2><span className="period-label">Останні 6 місяців</span></div>
            <button className="compact-select">Виручка <ChevronDown size={14} /></button>
          </div>
          <RevenueChart />
        </section>
        <InsightsPanel onOpenDeal={onOpenDeal} />
      </div>

      <MiniPipeline deals={deals} onNavigate={onNavigate} onOpenDeal={onOpenDeal} />

      <div className="dashboard-grid bottom-grid">
        <section className="panel tasks-panel">
          <div className="panel-heading"><div><h2>Задачі на сьогодні</h2><span className="count-badge">{tasks.filter((task) => !task.done && task.day === 'Сьогодні').length}</span></div><button className="text-button" onClick={() => onNavigate('tasks')}>Усі задачі <ArrowRight size={14} /></button></div>
          <div className="task-list">
            {tasks.filter((task) => task.day === 'Сьогодні').slice(0, 4).map((task) => <TaskRow key={task.id} task={task} onToggle={onToggleTask} />)}
          </div>
        </section>
        <ActivityFeed />
      </div>
    </motion.div>
  )
}

function DealCard({ deal, onOpen }) {
  const { contacts } = useCRM()
  const person = contacts.find((item) => item.id === deal.contactId)
  return (
    <motion.article
      layout
      draggable
      onDragStart={(event) => event.dataTransfer.setData('text/plain', String(deal.id))}
      className="deal-card"
      onClick={() => onOpen(deal)}
      onKeyDown={(event) => event.key === 'Enter' && onOpen(deal)}
      tabIndex="0"
      role="button"
      whileHover={{ y: -2 }}
      transition={{ duration: 0.15 }}
    >
      <div className="deal-card-top"><span className="company-monogram">{deal.company.slice(0, 1)}</span><GripVertical size={15} /></div>
      <strong>{deal.name}</strong>
      <span className="deal-company">{deal.company}</span>
      <div className="deal-meta"><b>{currency.format(deal.value)}</b><span className={deal.age > 14 ? 'stale' : ''}><Clock3 size={12} /> {deal.age} дн.</span></div>
      <div className="deal-card-bottom"><Avatar person={person} size="sm" /><span><CalendarDays size={13} />{deal.due}</span></div>
    </motion.article>
  )
}

function DealsPage({ deals, onNewDeal, onOpenDeal, moveDeal }) {
  const { contacts } = useCRM()
  const [view, setView] = useState('board')
  const [filter, setFilter] = useState('')
  const [stageFilter, setStageFilter] = useState('all')
  const [sourceFilter, setSourceFilter] = useState('all')
  const filteredDeals = deals.filter((deal) => {
    const matchesSearch = `${deal.name} ${deal.company}`.toLowerCase().includes(filter.toLowerCase())
    const matchesStage = stageFilter === 'all' || deal.stage === stageFilter
    const matchesSource = sourceFilter === 'all' || deal.source === sourceFilter
    return matchesSearch && matchesStage && matchesSource
  })
  const activeValue = deals.filter((deal) => deal.stage !== 'won').reduce((sum, deal) => sum + deal.value, 0)

  return (
    <motion.div {...pageTransition} className="page page-deals">
      <PageHeader eyebrow="Продажі" title="Воронка угод" subtitle={`${deals.length} угод на суму ${compactMoney(activeValue)}`}>
        <div className="segmented-control" aria-label="Вигляд угод">
          <button className={view === 'board' ? 'active' : ''} onClick={() => setView('board')} title="Дошка"><Columns3 size={16} /><span>Дошка</span></button>
          <button className={view === 'table' ? 'active' : ''} onClick={() => setView('table')} title="Таблиця"><TableProperties size={16} /><span>Таблиця</span></button>
        </div>
        <button className="primary-button" onClick={onNewDeal}><Plus size={17} /> Нова угода</button>
      </PageHeader>

      <div className="content-toolbar">
        <div className="local-search"><Search size={16} /><input value={filter} onChange={(event) => setFilter(event.target.value)} placeholder="Знайти угоду..." /></div>
        <label className="toolbar-select-wrap"><ListFilter size={15} /><select value={stageFilter} onChange={(event) => setStageFilter(event.target.value)} aria-label="Фільтр етапу"><option value="all">Усі етапи</option>{stages.map((stage) => <option key={stage.id} value={stage.id}>{stage.label}</option>)}</select></label>
        <label className="toolbar-select-wrap source-filter"><select value={sourceFilter} onChange={(event) => setSourceFilter(event.target.value)} aria-label="Фільтр джерела"><option value="all">Усі джерела</option>{[...new Set(deals.map((deal) => deal.source))].map((source) => <option key={source} value={source}>{source}</option>)}</select></label>
        <button className="icon-button" title="Налаштувати поля" aria-label="Налаштувати поля"><SlidersHorizontal size={17} /></button>
        <span className="toolbar-spacer" />
        <span className="save-indicator"><Check size={13} /> Зміни збережено</span>
      </div>

      {view === 'board' ? (
        <div className="kanban-board">
          {stages.map((stage) => {
            const stageDeals = filteredDeals.filter((deal) => deal.stage === stage.id)
            const total = stageDeals.reduce((sum, deal) => sum + deal.value, 0)
            return (
              <section
                className="kanban-column"
                key={stage.id}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => moveDeal(Number(event.dataTransfer.getData('text/plain')), stage.id)}
              >
                <div className="kanban-heading">
                  <div><i style={{ background: stage.color }} /><strong>{stage.label}</strong><span>{stageDeals.length}</span></div>
                  <small>{compactMoney(total)}</small>
                </div>
                <div className="kanban-cards">
                  <AnimatePresence>
                    {stageDeals.map((deal) => <DealCard key={deal.id} deal={deal} onOpen={onOpenDeal} />)}
                  </AnimatePresence>
                  <button className="add-stage-deal" onClick={onNewDeal}><Plus size={15} /> Додати угоду</button>
                </div>
              </section>
            )
          })}
        </div>
      ) : (
        <section className="panel data-table-panel">
          <div className="table-scroll">
            <table className="data-table">
              <thead><tr><th>Угода</th><th>Контакт</th><th>Етап</th><th>Вартість</th><th>Закриття</th><th></th></tr></thead>
              <tbody>{filteredDeals.map((deal) => {
                const person = contacts.find((item) => item.id === deal.contactId)
                return (
                  <tr key={deal.id} onClick={() => onOpenDeal(deal)}>
                    <td><div className="table-title"><span className="company-monogram">{deal.company.slice(0, 1)}</span><span><strong>{deal.name}</strong><small>{deal.company}</small></span></div></td>
                    <td><div className="person-cell"><Avatar person={person} size="sm" />{person?.name}</div></td>
                    <td><StagePill stageId={deal.stage} /></td>
                    <td><strong>{currency.format(deal.value)}</strong></td>
                    <td>{deal.due}</td>
                    <td><ChevronRight size={16} /></td>
                  </tr>
                )
              })}</tbody>
            </table>
          </div>
        </section>
      )}
    </motion.div>
  )
}

function ContactsPage({ deals, onOpenContact, onNewContact, onImportContacts, onExportContacts }) {
  const { contacts } = useCRM()
  const [filter, setFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const filteredPeople = contacts.filter((person) => {
    const matchesSearch = `${person.name} ${person.company} ${person.role}`.toLowerCase().includes(filter.toLowerCase())
    const matchesStatus = statusFilter === 'all' || person.status === statusFilter
    return matchesSearch && matchesStatus
  })
  return (
    <motion.div {...pageTransition} className="page">
      <PageHeader eyebrow="База клієнтів" title="Контакти" subtitle={`${contacts.length} контактів у вашій команді`}>
        <button className="secondary-button" onClick={onExportContacts}><Download size={16} /> Експорт</button>
        <button className="secondary-button" onClick={onImportContacts}><ExternalLink size={16} /> Імпорт</button>
        <button className="primary-button" onClick={onNewContact}><UserPlus size={17} /> Новий контакт</button>
      </PageHeader>
      <div className="content-toolbar">
        <div className="local-search"><Search size={16} /><input value={filter} onChange={(event) => setFilter(event.target.value)} placeholder="Ім’я, компанія або посада..." /></div>
        <label className="toolbar-select-wrap"><ListFilter size={15} /><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Фільтр статусу"><option value="all">Усі контакти</option><option value="Гаряча">Гарячі</option><option value="Активна">Активні</option><option value="Нова">Нові</option></select></label>
        <span className="toolbar-spacer" />
        <span className="muted-label">Оновлено щойно</span>
      </div>
      <section className="panel contacts-table-panel">
        <div className="table-scroll">
          <table className="data-table contacts-table">
            <thead><tr><th>Контакт</th><th>Компанія</th><th>Статус</th><th>Активні угоди</th><th>Остання активність</th><th></th></tr></thead>
            <tbody>{filteredPeople.map((person) => {
              const personDeals = deals.filter((deal) => deal.contactId === person.id && deal.stage !== 'won')
              return (
                <tr key={person.id} onClick={() => onOpenContact(person)}>
                  <td><div className="person-primary"><Avatar person={person} /><span><strong>{person.name}</strong><small>{person.email}</small></span></div></td>
                  <td><div className="company-cell"><span className="company-monogram">{person.company.slice(0, 1)}</span><span><strong>{person.company}</strong><small>{person.role}</small></span></div></td>
                  <td><span className={`contact-status ${person.status.toLowerCase()}`}>{person.status}</span></td>
                  <td>{personDeals.length ? <span className="deal-count"><BriefcaseBusiness size={14} />{personDeals.length} · {compactMoney(personDeals.reduce((sum, deal) => sum + deal.value, 0))}</span> : <span className="muted-label">Немає</span>}</td>
                  <td>{person.lastSeen}</td>
                  <td><ChevronRight size={16} /></td>
                </tr>
              )
            })}</tbody>
          </table>
        </div>
      </section>
    </motion.div>
  )
}

function TasksPage({ tasks, onToggleTask, onAddTask }) {
  const { contacts } = useCRM()
  const [tab, setTab] = useState('all')
  const [title, setTitle] = useState('')
  const visibleTasks = tasks.filter((task) => {
    if (tab === 'today') return task.day === 'Сьогодні'
    if (tab === 'done') return task.done
    return true
  })
  const groups = ['Сьогодні', 'Завтра', 'Цього тижня']

  const submitTask = (event) => {
    event.preventDefault()
    if (!title.trim()) return
    onAddTask(title.trim())
    setTitle('')
  }

  return (
    <motion.div {...pageTransition} className="page page-tasks">
      <PageHeader eyebrow="Мій день" title="Задачі" subtitle={`${tasks.filter((task) => !task.done).length} відкритих задач`}>
        <button className="secondary-button"><CalendarDays size={16} /> Календар</button>
      </PageHeader>
      <div className="tasks-layout">
        <section className="panel task-workspace">
          <div className="task-tabs">
            <button className={tab === 'all' ? 'active' : ''} onClick={() => setTab('all')}>Усі <span>{tasks.length}</span></button>
            <button className={tab === 'today' ? 'active' : ''} onClick={() => setTab('today')}>Сьогодні <span>{tasks.filter((task) => task.day === 'Сьогодні').length}</span></button>
            <button className={tab === 'done' ? 'active' : ''} onClick={() => setTab('done')}>Виконані</button>
          </div>
          <form className="quick-task" onSubmit={submitTask}>
            <Plus size={17} />
            <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Додати швидку задачу..." aria-label="Назва нової задачі" />
            <button type="submit">Додати</button>
          </form>
          <div className="grouped-tasks">
            {groups.map((group) => {
              const groupTasks = visibleTasks.filter((task) => task.day === group)
              if (!groupTasks.length) return null
              return (
                <div className="task-group" key={group}>
                  <div className="task-group-heading"><strong>{group}</strong><span>{groupTasks.length}</span></div>
                  {groupTasks.map((task) => <TaskRow key={task.id} task={task} onToggle={onToggleTask} />)}
                </div>
              )
            })}
            {!visibleTasks.length && <div className="empty-state"><CircleCheck size={28} /><strong>Усе готово</strong><p>Тут поки немає задач.</p></div>}
          </div>
        </section>

        <aside className="panel day-plan">
          <div className="panel-heading"><div><h2>План дня</h2></div><span className="date-chip">25 серпня</span></div>
          <div className="focus-ring"><div><strong>67%</strong><span>виконано</span></div></div>
          <div className="day-stats"><span><i className="done" />2 виконано</span><span><i className="open" />4 у роботі</span></div>
          <div className="calendar-strip">
            {['Пн 24', 'Вт 25', 'Ср 26', 'Чт 27', 'Пт 28'].map((day, index) => <button key={day} className={index === 1 ? 'active' : ''}><span>{day.split(' ')[0]}</span><strong>{day.split(' ')[1]}</strong></button>)}
          </div>
          <div className="next-meeting">
            <span className="meeting-time">14:30</span>
            <div><small>Наступна зустріч</small><strong>Discovery · Bloom Retail</strong><span><Avatar person={contacts[2]} size="xs" /> 45 хв · Google Meet</span></div>
            <IconButton label="Відкрити зустріч"><Video size={16} /></IconButton>
          </div>
        </aside>
      </div>
    </motion.div>
  )
}

function FunnelChart({ deals }) {
  const steps = [
    { label: 'Нові ліди', value: 42, rate: '100%' },
    { label: 'Кваліфіковані', value: 26, rate: '62%' },
    { label: 'Пропозиція', value: 17, rate: '40%' },
    { label: 'Перемовини', value: 10, rate: '24%' },
    { label: 'Виграно', value: deals.filter((deal) => deal.stage === 'won').length + 4, rate: '14%' },
  ]
  return (
    <div className="funnel-chart">
      {steps.map((step, index) => (
        <div className="funnel-step" key={step.label}>
          <span>{step.label}<small>{step.value} угод</small></span>
          <div><motion.i initial={{ width: 0 }} animate={{ width: `${100 - index * 16}%` }} transition={{ delay: index * 0.08, duration: 0.45 }} /></div>
          <strong>{step.rate}</strong>
        </div>
      ))}
    </div>
  )
}

function AnalyticsPage({ deals }) {
  const { contacts } = useCRM()
  const owners = [
    { name: 'Марія Кравець', value: 724000, quota: 82, avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&q=85' },
    { name: 'Андрій Лісний', value: 518000, quota: 68, avatar: contacts[1]?.avatar },
    { name: 'Ірина Сокол', value: 396000, quota: 54, avatar: contacts[4]?.avatar },
  ]
  return (
    <motion.div {...pageTransition} className="page">
      <PageHeader eyebrow="Результати" title="Аналітика продажів" subtitle="Прогноз, конверсія та ефективність команди">
        <button className="secondary-button"><CalendarDays size={16} /> 1–25 серпня <ChevronDown size={14} /></button>
        <button className="secondary-button"><ExternalLink size={16} /> Експорт</button>
      </PageHeader>
      <div className="analytics-kpis">
        <div><span>Загальна виручка</span><strong>₴1,42 млн</strong><em className="up"><ArrowUpRight size={13} />18,6%</em></div>
        <div><span>Середній чек</span><strong>₴173 тис.</strong><em className="up"><ArrowUpRight size={13} />7,2%</em></div>
        <div><span>Цикл продажу</span><strong>18 днів</strong><em className="down"><ArrowDownRight size={13} />3 дні</em></div>
        <div><span>Win rate</span><strong>28,6%</strong><em className="up"><ArrowUpRight size={13} />2,1%</em></div>
      </div>
      <div className="analytics-grid">
        <section className="panel revenue-panel analytics-revenue">
          <div className="panel-heading"><div><h2>Виручка проти плану</h2><span className="period-label">Кумулятивно, тис. ₴</span></div><button className="icon-button" aria-label="Додаткові дії"><MoreHorizontal size={17} /></button></div>
          <RevenueChart />
        </section>
        <section className="panel conversion-panel">
          <div className="panel-heading"><div><h2>Конверсія воронки</h2><span className="period-label">За останні 30 днів</span></div></div>
          <FunnelChart deals={deals} />
        </section>
        <section className="panel team-performance">
          <div className="panel-heading"><div><h2>Команда</h2><span className="period-label">Виконання плану</span></div><button className="text-button">Детальніше <ArrowRight size={14} /></button></div>
          <div className="owner-list">
            {owners.map((owner, index) => (
              <div className="owner-row" key={owner.name}>
                <span className="owner-rank">0{index + 1}</span><Avatar person={owner} /><span className="owner-name"><strong>{owner.name}</strong><small>{compactMoney(owner.value)}</small></span>
                <div className="quota-bar"><i style={{ width: `${owner.quota}%` }} /></div><strong className="quota-value">{owner.quota}%</strong>
              </div>
            ))}
          </div>
        </section>
        <section className="panel source-panel">
          <div className="panel-heading"><div><h2>Джерела угод</h2><span className="period-label">За сумою pipeline</span></div></div>
          <div className="source-content">
            <div className="donut-chart" aria-label="Розподіл джерел угод"><span><strong>₴1,8 млн</strong><small>pipeline</small></span></div>
            <div className="source-legend">
              <span><i className="source-a" />Рекомендації <strong>38%</strong></span>
              <span><i className="source-b" />Вебсайт <strong>27%</strong></span>
              <span><i className="source-c" />LinkedIn <strong>21%</strong></span>
              <span><i className="source-d" />Інше <strong>14%</strong></span>
            </div>
          </div>
        </section>
      </div>
    </motion.div>
  )
}

function SettingsPage({ theme, toggleTheme, onResetDemo }) {
  const [settingsState, setSettingsState] = useState({ followups: true, digest: true, sounds: false, ai: true })
  const [resetArmed, setResetArmed] = useState(false)
  const toggle = (key) => setSettingsState((current) => ({ ...current, [key]: !current[key] }))
  return (
    <motion.div {...pageTransition} className="page settings-page">
      <PageHeader eyebrow="Робочий простір" title="Налаштування" subtitle="Профіль, сповіщення та автоматизація" />
      <div className="settings-layout">
        <aside className="settings-nav">
          <button className="active">Загальні</button><button>Команда</button><button>Pipeline</button><button>Інтеграції</button><button>Безпека</button>
        </aside>
        <div className="settings-content">
          <section className="panel settings-section">
            <div className="settings-heading"><div><h2>Профіль компанії</h2><p>Базова інформація, що бачить ваша команда.</p></div></div>
            <div className="company-profile-row"><span className="workspace-logo large">N</span><div><strong>Northstar Studio</strong><small>northstar.sfera.app</small></div><button className="secondary-button">Змінити логотип</button></div>
            <div className="form-grid"><label>Назва компанії<input defaultValue="Northstar Studio" /></label><label>Часовий пояс<select defaultValue="Europe/Kyiv"><option>Europe/Kyiv</option><option>Europe/Warsaw</option></select></label></div>
          </section>
          <section className="panel settings-section">
            <div className="settings-heading"><div><h2>Робочі налаштування</h2><p>Оберіть, як Sfera допомагає команді протягом дня.</p></div></div>
            {[
              { key: 'followups', title: 'Розумні нагадування', text: 'Підказувати, коли угода потребує наступного кроку.', icon: Clock3 },
              { key: 'digest', title: 'Ранковий дайджест', text: 'Надсилати короткий план дня о 08:30.', icon: CalendarDays },
              { key: 'ai', title: 'Sfera AI', text: 'Аналізувати ризики та рекомендувати пріоритети.', icon: Sparkles },
              { key: 'sounds', title: 'Звуки сповіщень', text: 'Відтворювати звук для нових відповідей.', icon: Bell },
            ].map((item) => {
              const Icon = item.icon
              return <div className="setting-row" key={item.key}><span className="setting-icon"><Icon size={17} /></span><div><strong>{item.title}</strong><p>{item.text}</p></div><button className={`switch ${settingsState[item.key] ? 'on' : ''}`} onClick={() => toggle(item.key)} aria-label={`${item.title}: ${settingsState[item.key] ? 'увімкнено' : 'вимкнено'}`}><span /></button></div>
            })}
          </section>
          <section className="panel settings-section compact-setting">
            <div><h2>Вигляд</h2><p>Поточна тема: {theme === 'dark' ? 'темна' : 'світла'}.</p></div>
            <button className="secondary-button" onClick={toggleTheme}>{theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />} Змінити тему</button>
          </section>
          <section className="panel settings-section compact-setting reset-section">
            <div><h2>Демонстраційні дані</h2><p>Повернути початкові угоди, контакти, задачі та проєкти.</p></div>
            <button className={resetArmed ? 'danger-button' : 'secondary-button'} onClick={() => {
              if (!resetArmed) {
                setResetArmed(true)
                return
              }
              onResetDemo()
              setResetArmed(false)
            }}><RotateCcw size={16} /> {resetArmed ? 'Підтвердити скидання' : 'Скинути демо'}</button>
          </section>
        </div>
      </div>
    </motion.div>
  )
}

function DealModal({ deal, onClose, onSave }) {
  const { contacts } = useCRM()
  const [form, setForm] = useState(() => deal || { name: '', company: '', value: '', contactId: contacts[0]?.id || '', stage: 'lead', due: '5 вересня' })
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }))
  const save = () => {
    if (!form.name.trim() || !form.company.trim() || !form.value) return
    onSave({ ...form, value: Number(form.value), contactId: Number(form.contactId) })
  }
  return (
    <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={onClose}>
      <motion.div className="modal" initial={{ opacity: 0, y: 18, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 18, scale: 0.98 }} onMouseDown={(event) => event.stopPropagation()}>
        <div className="modal-header"><div><span className="modal-icon"><BriefcaseBusiness size={18} /></span><div><h2>{deal ? 'Редагувати угоду' : 'Нова угода'}</h2><p>{deal ? 'Оновіть комерційні деталі та відповідального.' : 'Додайте можливість до воронки продажів.'}</p></div></div><IconButton label="Закрити" type="button" onClick={onClose}><X size={18} /></IconButton></div>
        <div className="modal-body">
          <label>Назва угоди<input autoFocus value={form.name} onChange={(event) => update('name', event.target.value)} placeholder="Наприклад, редизайн платформи" required /></label>
          <div className="form-grid"><label>Компанія<input value={form.company} onChange={(event) => update('company', event.target.value)} placeholder="Назва компанії" required /></label><label>Вартість, ₴<input type="number" min="0" value={form.value} onChange={(event) => update('value', event.target.value)} placeholder="150000" required /></label></div>
          <div className="form-grid"><label>Контакт<select value={form.contactId} onChange={(event) => update('contactId', event.target.value)}>{contacts.map((person) => <option value={person.id} key={person.id}>{person.name} · {person.company}</option>)}</select></label><label>Етап<select value={form.stage} onChange={(event) => update('stage', event.target.value)}>{stages.map((stage) => <option value={stage.id} key={stage.id}>{stage.label}</option>)}</select></label></div>
          <label>Очікувана дата закриття<input value={form.due} onChange={(event) => update('due', event.target.value)} /></label>
        </div>
        <div className="modal-footer"><button className="secondary-button" type="button" onClick={onClose}>Скасувати</button><button className="primary-button" type="button" onClick={save}><Save size={16} /> {deal ? 'Зберегти зміни' : 'Створити угоду'}</button></div>
      </motion.div>
    </motion.div>
  )
}

function DrawerShell({ onClose, children }) {
  return (
    <motion.div className="drawer-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={onClose}>
      <motion.aside className="drawer" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 30, stiffness: 310 }} onMouseDown={(event) => event.stopPropagation()}>
        {children}
      </motion.aside>
    </motion.div>
  )
}

function DealDrawer({ deal, onClose, onUpdateStage, onDelete, onEdit, onDraft, onHandoff, projectExists }) {
  const { contacts } = useCRM()
  const person = contacts.find((item) => item.id === deal.contactId)
  const probability = stages.find((stage) => stage.id === deal.stage)?.probability || 0
  return (
    <DrawerShell onClose={onClose}>
      <div className="drawer-topbar"><StagePill stageId={deal.stage} /><div><IconButton label="Додаткові дії"><MoreHorizontal size={17} /></IconButton><IconButton label="Закрити" onClick={onClose}><X size={18} /></IconButton></div></div>
      <div className="drawer-hero"><span className="company-monogram large">{deal.company.slice(0, 1)}</span><div><span>{deal.company}</span><h2>{deal.name}</h2></div></div>
      <div className="deal-value-block"><span>Вартість угоди</span><strong>{currency.format(deal.value)}</strong><em>{probability}% ймовірність · {compactMoney(deal.value * probability / 100)} зважено</em></div>
      <div className="drawer-actions"><button onClick={() => onDraft(deal)}><Mail size={16} /> AI-лист</button><button><Phone size={16} /> Дзвінок</button><button><CheckSquare2 size={16} /> Задача</button><button><MoreHorizontal size={16} /> Ще</button></div>
      {deal.stage === 'won' && !projectExists && <div className="drawer-handoff-wrap"><HandoffCard deal={deal} onHandoff={onHandoff} /></div>}
      <div className="drawer-section">
        <div className="drawer-section-heading"><h3>Деталі</h3><button onClick={() => onEdit(deal)}>Редагувати</button></div>
        <dl className="details-list"><div><dt>Етап</dt><dd><select value={deal.stage} onChange={(event) => onUpdateStage(deal.id, event.target.value)}>{stages.map((stage) => <option key={stage.id} value={stage.id}>{stage.label}</option>)}</select></dd></div><div><dt>Дата закриття</dt><dd>{deal.due}</dd></div><div><dt>Джерело</dt><dd>{deal.source}</dd></div><div><dt>Вік угоди</dt><dd>{deal.age} днів</dd></div></dl>
      </div>
      <div className="drawer-section">
        <div className="drawer-section-heading"><h3>Основний контакт</h3></div>
        <div className="contact-card-inline"><Avatar person={person} /><div><strong>{person?.name}</strong><span>{person?.role} · {person?.company}</span></div><IconButton label="Написати лист"><Mail size={16} /></IconButton></div>
      </div>
      <div className="drawer-section">
        <div className="drawer-section-heading"><h3>Наступний крок</h3></div>
        <div className="next-step-card"><span><WandSparkles size={16} /></span><div><strong>{deal.next}</strong><p>Sfera AI рекомендує виконати дію до {deal.due}.</p></div><ChevronRight size={16} /></div>
      </div>
      <div className="drawer-section timeline-section">
        <div className="drawer-section-heading"><h3>Хронологія</h3><button>Уся активність</button></div>
        <div className="timeline-item"><span className="timeline-dot success"><Mail size={13} /></span><div><strong>Лист відкрито</strong><p>Клієнт переглянув пропозицію</p><small>Сьогодні, 10:12</small></div></div>
        <div className="timeline-item"><span className="timeline-dot"><Phone size={13} /></span><div><strong>Дзвінок завершено</strong><p>Обговорили бюджет і терміни</p><small>22 серпня, 14:30</small></div></div>
      </div>
      <button className="danger-button" onClick={() => onDelete(deal.id)}><Trash2 size={15} /> Видалити угоду</button>
    </DrawerShell>
  )
}

function ContactDrawer({ person, deals, onClose, onOpenDeal, onEdit }) {
  const personDeals = deals.filter((deal) => deal.contactId === person.id)
  return (
    <DrawerShell onClose={onClose}>
      <div className="drawer-topbar"><span className={`contact-status ${person.status.toLowerCase()}`}>{person.status}</span><IconButton label="Закрити" onClick={onClose}><X size={18} /></IconButton></div>
      <div className="contact-drawer-hero"><Avatar person={person} size="xl" /><h2>{person.name}</h2><p>{person.role} · {person.company}</p><span><MapPin size={14} />{person.city}</span></div>
      <div className="drawer-actions"><button><Mail size={16} /> Лист</button><button><Phone size={16} /> Дзвінок</button><button><CalendarDays size={16} /> Зустріч</button><button><MoreHorizontal size={16} /> Ще</button></div>
      <div className="drawer-section">
        <div className="drawer-section-heading"><h3>Контакти</h3><button onClick={() => onEdit(person)}>Редагувати</button></div>
        <dl className="details-list"><div><dt>Email</dt><dd>{person.email}</dd></div><div><dt>Телефон</dt><dd>{person.phone}</dd></div><div><dt>Компанія</dt><dd>{person.company}</dd></div><div><dt>Останній контакт</dt><dd>{person.lastSeen}</dd></div></dl>
      </div>
      <div className="drawer-section">
        <div className="drawer-section-heading"><h3>Угоди</h3><span>{personDeals.length}</span></div>
        <div className="contact-deals">{personDeals.map((deal) => <button key={deal.id} onClick={() => onOpenDeal(deal)}><span className="company-monogram">{deal.company.slice(0, 1)}</span><span><strong>{deal.name}</strong><small><StagePill stageId={deal.stage} /></small></span><b>{compactMoney(deal.value)}</b></button>)}</div>
      </div>
      <div className="drawer-section">
        <div className="drawer-section-heading"><h3>Нотатка</h3></div>
        <textarea className="notes-field" defaultValue="Цінує чіткі терміни та короткі щотижневі апдейти. Фінальне рішення погоджує з фінансовим директором." />
      </div>
    </DrawerShell>
  )
}

function Toast({ toast, onDismiss }) {
  const content = typeof toast === 'string' ? { message: toast } : toast
  return (
    <motion.div className="toast" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}>
      <CircleCheck size={17} /><span>{content.message}</span>
      {content.actionLabel && <button onClick={() => { content.onAction?.(); onDismiss() }}>{content.actionLabel}</button>}
    </motion.div>
  )
}

export default function App() {
  const [activePage, setActivePage] = useState('overview')
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [theme, setTheme] = useState(() => localStorage.getItem('sfera-theme') || 'light')
  const [deals, setDeals] = useState(() => {
    try { return JSON.parse(localStorage.getItem(storageKeys.deals)) || initialDeals } catch { return initialDeals }
  })
  const [tasks, setTasks] = useState(() => {
    try { return JSON.parse(localStorage.getItem(storageKeys.tasks)) || initialTasks } catch { return initialTasks }
  })
  const [contacts, setContacts] = useState(() => {
    try { return JSON.parse(localStorage.getItem(storageKeys.contacts)) || initialContacts } catch { return initialContacts }
  })
  const [projects, setProjects] = useState(() => {
    try { return JSON.parse(localStorage.getItem(storageKeys.projects)) || initialProjects } catch { return initialProjects }
  })
  const [selectedDealId, setSelectedDealId] = useState(null)
  const [selectedContactId, setSelectedContactId] = useState(null)
  const [selectedProjectId, setSelectedProjectId] = useState(null)
  const [newDealOpen, setNewDealOpen] = useState(false)
  const [editingDeal, setEditingDeal] = useState(null)
  const [contactEditor, setContactEditor] = useState(false)
  const [importOpen, setImportOpen] = useState(false)
  const [emailDealId, setEmailDealId] = useState(null)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [toast, setToast] = useState('')

  const selectedDeal = useMemo(() => deals.find((deal) => deal.id === selectedDealId), [deals, selectedDealId])
  const selectedContact = useMemo(() => contacts.find((contact) => contact.id === selectedContactId), [contacts, selectedContactId])
  const selectedProject = useMemo(() => projects.find((project) => project.id === selectedProjectId), [projects, selectedProjectId])
  const emailDeal = useMemo(() => deals.find((deal) => deal.id === emailDealId), [deals, emailDealId])

  useEffect(() => { localStorage.setItem(storageKeys.deals, JSON.stringify(deals)) }, [deals])
  useEffect(() => { localStorage.setItem(storageKeys.tasks, JSON.stringify(tasks)) }, [tasks])
  useEffect(() => { localStorage.setItem(storageKeys.contacts, JSON.stringify(contacts)) }, [contacts])
  useEffect(() => { localStorage.setItem(storageKeys.projects, JSON.stringify(projects)) }, [projects])
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('sfera-theme', theme)
  }, [theme])
  useEffect(() => {
    if (!toast) return undefined
    const timeout = setTimeout(() => setToast(''), typeof toast === 'string' ? 2800 : 4800)
    return () => clearTimeout(timeout)
  }, [toast])

  const navigate = (page) => {
    setActivePage(page)
    setNotificationsOpen(false)
  }

  const openDeal = (deal) => {
    if (!deal) return
    setSelectedContactId(null)
    setSelectedProjectId(null)
    setSelectedDealId(deal.id)
    setQuery('')
  }

  const openContact = (person) => {
    setSelectedDealId(null)
    setSelectedProjectId(null)
    setSelectedContactId(person.id)
    setQuery('')
  }

  const updateDealStage = (id, stage) => {
    const previousStage = deals.find((deal) => deal.id === id)?.stage
    if (!previousStage || previousStage === stage) return
    setDeals((current) => current.map((deal) => deal.id === id ? { ...deal, stage } : deal))
    setToast({
      message: `Угоду переміщено до «${stages.find((item) => item.id === stage)?.label}»`,
      actionLabel: 'Скасувати',
      onAction: () => setDeals((current) => current.map((deal) => deal.id === id ? { ...deal, stage: previousStage } : deal)),
    })
  }

  const saveDeal = (form) => {
    const existingDeal = form.id ? deals.find((deal) => deal.id === form.id) : null
    if (existingDeal) {
      const previous = existingDeal
      setDeals((current) => current.map((deal) => deal.id === previous.id ? { ...deal, ...form, id: previous.id } : deal))
      setEditingDeal(null)
      setToast({ message: 'Зміни в угоді збережено', actionLabel: 'Скасувати', onAction: () => setDeals((current) => current.map((deal) => deal.id === previous.id ? previous : deal)) })
      return
    }
    const newDeal = { id: Date.now(), ...form, age: 0, next: 'Запланувати перший контакт', source: 'Вручну' }
    setDeals((current) => [newDeal, ...current])
    setNewDealOpen(false)
    setToast({ message: 'Нову угоду створено', actionLabel: 'Скасувати', onAction: () => setDeals((current) => current.filter((deal) => deal.id !== newDeal.id)) })
    setActivePage('deals')
  }

  const deleteDeal = (id) => {
    const deletedDeal = deals.find((deal) => deal.id === id)
    setDeals((current) => current.filter((deal) => deal.id !== id))
    setSelectedDealId(null)
    setToast({ message: 'Угоду видалено', actionLabel: 'Відновити', onAction: () => deletedDeal && setDeals((current) => [deletedDeal, ...current]) })
  }

  const toggleTask = (id) => {
    setTasks((current) => current.map((task) => task.id === id ? { ...task, done: !task.done } : task))
    setToast({ message: 'Статус задачі оновлено', actionLabel: 'Скасувати', onAction: () => setTasks((current) => current.map((task) => task.id === id ? { ...task, done: !task.done } : task)) })
  }

  const addTask = (title) => {
    const task = { id: Date.now(), title, related: 'Внутрішнє', type: 'Задача', due: 'Сьогодні', day: 'Сьогодні', priority: 'medium', done: false, contactId: null }
    setTasks((current) => [task, ...current])
    setToast({ message: 'Задачу додано до плану', actionLabel: 'Скасувати', onAction: () => setTasks((current) => current.filter((item) => item.id !== task.id)) })
  }

  const saveContact = (form) => {
    const editing = form.id ? contacts.find((contact) => contact.id === form.id) : null
    if (editing) {
      const updated = { ...editing, ...form, id: editing.id }
      setContacts((current) => current.map((contact) => contact.id === editing.id ? updated : contact))
      setContactEditor(false)
      setToast({ message: 'Контакт оновлено', actionLabel: 'Скасувати', onAction: () => setContacts((current) => current.map((contact) => contact.id === editing.id ? editing : contact)) })
      return
    }
    const newContact = { ...form, id: Date.now(), lastSeen: 'Щойно' }
    setContacts((current) => [newContact, ...current])
    setContactEditor(false)
    setToast({ message: 'Новий контакт додано', actionLabel: 'Скасувати', onAction: () => setContacts((current) => current.filter((contact) => contact.id !== newContact.id)) })
  }

  const importContacts = (newContacts) => {
    const previous = contacts
    const existingEmails = new Set(contacts.map((contact) => contact.email.toLowerCase()))
    const uniqueContacts = newContacts.filter((contact) => !existingEmails.has(contact.email.toLowerCase()))
    setContacts((current) => [...uniqueContacts, ...current])
    setImportOpen(false)
    setToast({ message: `Імпортовано ${uniqueContacts.length} контактів`, actionLabel: 'Скасувати', onAction: () => setContacts(previous) })
  }

  const exportContacts = () => {
    const escapeCSV = (value) => `"${String(value || '').replaceAll('"', '""')}"`
    const header = ['name', 'role', 'company', 'email', 'phone', 'city', 'status']
    const rows = contacts.map((contact) => header.map((key) => escapeCSV(contact[key])).join(','))
    const blob = new Blob([[header.join(','), ...rows].join('\n')], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'sfera-contacts.csv'
    link.click()
    URL.revokeObjectURL(url)
    setToast('CSV-файл контактів підготовлено')
  }

  const handoffDeal = (deal) => {
    const existingProject = projects.find((project) => project.dealId === deal.id)
    if (existingProject) {
      setSelectedDealId(null)
      setActivePage('projects')
      setSelectedProjectId(existingProject.id)
      return
    }
    const newProject = {
      id: Date.now(), dealId: deal.id, name: deal.name, company: deal.company, contactId: deal.contactId,
      budget: deal.value, phase: 'onboarding', progress: 18, owner: 'Марія Кравець', due: deal.due,
      health: 'on-track', nextMilestone: 'Kick-off з клієнтом', checklist: [
        { id: 1, title: 'Підписати договір', done: true },
        { id: 2, title: 'Отримати перший платіж', done: false },
        { id: 3, title: 'Створити delivery-команду', done: false },
        { id: 4, title: 'Провести kick-off', done: false },
        { id: 5, title: 'Погодити план першого спринту', done: false },
      ],
    }
    setProjects((current) => [newProject, ...current])
    setSelectedDealId(null)
    setActivePage('projects')
    setSelectedProjectId(newProject.id)
    setToast({ message: 'Проєкт створено та передано в delivery', actionLabel: 'Скасувати', onAction: () => { setProjects((current) => current.filter((project) => project.id !== newProject.id)); setSelectedProjectId(null) } })
  }

  const updateProjectPhase = (id, phase) => {
    const previous = projects.find((project) => project.id === id)?.phase
    if (!previous || previous === phase) return
    setProjects((current) => current.map((project) => project.id === id ? { ...project, phase, progress: phase === 'completed' ? 100 : project.progress } : project))
    setToast({ message: 'Етап проєкту оновлено', actionLabel: 'Скасувати', onAction: () => setProjects((current) => current.map((project) => project.id === id ? { ...project, phase: previous } : project)) })
  }

  const toggleProjectChecklist = (projectId, itemId) => {
    setProjects((current) => current.map((project) => {
      if (project.id !== projectId) return project
      const checklist = project.checklist.map((item) => item.id === itemId ? { ...item, done: !item.done } : item)
      const completed = checklist.filter((item) => item.done).length
      return { ...project, checklist, progress: Math.max(10, Math.round((completed / checklist.length) * 100)) }
    }))
  }

  const resetDemo = () => {
    setDeals(initialDeals)
    setTasks(initialTasks)
    setContacts(initialContacts)
    setProjects(initialProjects)
    setSelectedDealId(null)
    setSelectedContactId(null)
    setSelectedProjectId(null)
    setToast('Демонстраційні дані відновлено')
  }

  const page = (() => {
    if (activePage === 'deals') return <DealsPage deals={deals} onNewDeal={() => setNewDealOpen(true)} onOpenDeal={openDeal} moveDeal={updateDealStage} />
    if (activePage === 'contacts') return <ContactsPage deals={deals} onOpenContact={openContact} onNewContact={() => setContactEditor({ contact: null })} onImportContacts={() => setImportOpen(true)} onExportContacts={exportContacts} />
    if (activePage === 'tasks') return <TasksPage tasks={tasks} onToggleTask={toggleTask} onAddTask={addTask} />
    if (activePage === 'projects') return <ProjectsPage projects={projects} contacts={contacts} onOpenProject={(project) => setSelectedProjectId(project.id)} onNavigateDeals={() => navigate('deals')} />
    if (activePage === 'analytics') return <AnalyticsPage deals={deals} />
    if (activePage === 'settings') return <SettingsPage theme={theme} toggleTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')} onResetDemo={resetDemo} />
    return <Overview deals={deals} tasks={tasks} onToggleTask={toggleTask} onNewDeal={() => setNewDealOpen(true)} onNavigate={navigate} onOpenDeal={openDeal} />
  })()

  return (
    <CRMContext.Provider value={{ contacts }}>
      <MotionConfig reducedMotion="user">
        <div className={`app-shell ${collapsed ? 'sidebar-collapsed' : ''}`}>
          <Sidebar activePage={activePage} onNavigate={navigate} collapsed={collapsed} setCollapsed={setCollapsed} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} openSettings={() => navigate('settings')} dealsCount={deals.length} tasksCount={tasks.filter((task) => !task.done).length} projectsCount={projects.filter((project) => project.phase !== 'completed').length} />
          <div className="app-main">
            <Topbar query={query} setQuery={setQuery} deals={deals} onOpenDeal={openDeal} onOpenContact={openContact} theme={theme} toggleTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')} notificationsOpen={notificationsOpen} setNotificationsOpen={setNotificationsOpen} setMobileOpen={setMobileOpen} />
            <main><AnimatePresence mode="wait">{page}</AnimatePresence></main>
          </div>
        </div>

        <AnimatePresence>
          {(newDealOpen || editingDeal) && <DealModal key={editingDeal?.id || 'new-deal'} deal={editingDeal} onClose={() => { setNewDealOpen(false); setEditingDeal(null) }} onSave={saveDeal} />}
          {contactEditor && <ContactModal key={contactEditor.contact?.id || 'new-contact'} contact={contactEditor.contact} onClose={() => setContactEditor(false)} onSave={saveContact} />}
          {importOpen && <ImportContactsModal onClose={() => setImportOpen(false)} onImport={importContacts} />}
          {selectedProject && <ProjectDrawer key={`project-${selectedProject.id}`} project={selectedProject} contacts={contacts} onClose={() => setSelectedProjectId(null)} onUpdatePhase={updateProjectPhase} onToggleChecklist={toggleProjectChecklist} />}
          {selectedDeal && <DealDrawer key={`deal-${selectedDeal.id}`} deal={selectedDeal} onClose={() => setSelectedDealId(null)} onUpdateStage={updateDealStage} onDelete={deleteDeal} onEdit={setEditingDeal} onDraft={(deal) => setEmailDealId(deal.id)} onHandoff={handoffDeal} projectExists={projects.some((project) => project.dealId === selectedDeal.id)} />}
          {selectedContact && <ContactDrawer key={`contact-${selectedContact.id}`} person={selectedContact} deals={deals} onClose={() => setSelectedContactId(null)} onOpenDeal={openDeal} onEdit={(contact) => setContactEditor({ contact })} />}
          {emailDeal && <EmailDraftModal deal={emailDeal} person={contacts.find((contact) => contact.id === emailDeal.contactId)} onClose={() => setEmailDealId(null)} />}
          {toast && <Toast key={typeof toast === 'string' ? toast : toast.message} toast={toast} onDismiss={() => setToast('')} />}
        </AnimatePresence>
      </MotionConfig>
    </CRMContext.Provider>
  )
}
