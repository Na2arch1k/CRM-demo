import React, { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowRight,
  BriefcaseBusiness,
  CalendarDays,
  Check,
  CircleCheck,
  ClipboardCheck,
  Copy,
  FileSpreadsheet,
  FolderKanban,
  Mail,
  MapPin,
  Plus,
  Rocket,
  Save,
  Sparkles,
  Upload,
  UserRound,
  UsersRound,
  WandSparkles,
  X,
} from 'lucide-react'

const money = new Intl.NumberFormat('uk-UA', {
  style: 'currency',
  currency: 'UAH',
  maximumFractionDigits: 0,
})

const compactMoney = (value) => value >= 1_000_000
  ? `${(value / 1_000_000).toFixed(2)} млн ₴`
  : `${Math.round(value / 1000)} тис. ₴`

const phaseMeta = {
  onboarding: { label: 'Онбординг', color: '#5572a4' },
  delivery: { label: 'У роботі', color: '#2f7d66' },
  review: { label: 'На перевірці', color: '#b77b2e' },
  completed: { label: 'Завершено', color: '#7a817c' },
}

const healthMeta = {
  'on-track': { label: 'За планом', className: 'healthy' },
  attention: { label: 'Потребує уваги', className: 'attention' },
  risk: { label: 'Є ризик', className: 'risk' },
}

function Avatar({ person, size = 'md' }) {
  if (!person?.avatar) {
    return <span className={`avatar avatar-${size} avatar-fallback`}>{person?.name?.slice(0, 1) || '?'}</span>
  }
  return <img className={`avatar avatar-${size}`} src={person.avatar} alt={person.name} />
}

function IconButton({ label, children, className = '', ...props }) {
  return <button className={`icon-button ${className}`} title={label} aria-label={label} {...props}>{children}</button>
}

export function ProjectsPage({ projects, contacts, onOpenProject, onNavigateDeals }) {
  const activeProjects = projects.filter((project) => project.phase !== 'completed')
  const totalBudget = activeProjects.reduce((sum, project) => sum + project.budget, 0)
  const needingAttention = activeProjects.filter((project) => project.health !== 'on-track').length

  return (
    <motion.div className="page page-projects" initial={{ opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} transition={{ duration: 0.2 }}>
      <div className="page-header">
        <div>
          <span className="eyebrow">Delivery workspace</span>
          <h1>Клієнтські проєкти</h1>
          <p>Передача виграних угод від sales до delivery без втрати контексту.</p>
        </div>
        <div className="page-actions">
          <button className="secondary-button" onClick={onNavigateDeals}><BriefcaseBusiness size={16} /> Відкрити угоди</button>
        </div>
      </div>

      <div className="project-summary">
        <div><span className="summary-icon accent"><FolderKanban size={17} /></span><span><small>Активні проєкти</small><strong>{activeProjects.length}</strong></span></div>
        <div><span className="summary-icon blue"><ClipboardCheck size={17} /></span><span><small>Загальний бюджет</small><strong>{compactMoney(totalBudget)}</strong></span></div>
        <div><span className="summary-icon warning"><CalendarDays size={17} /></span><span><small>Потребують уваги</small><strong>{needingAttention}</strong></span></div>
        <div className="handoff-note"><span className="summary-icon lime"><Rocket size={17} /></span><p><strong>Sales → Delivery</strong><small>Відкрийте виграну угоду та створіть проєкт одним кліком.</small></p></div>
      </div>

      <div className="project-board">
        {Object.entries(phaseMeta).map(([phase, meta]) => {
          const phaseProjects = projects.filter((project) => project.phase === phase)
          return (
            <section className="project-column" key={phase}>
              <div className="project-column-heading">
                <span><i style={{ background: meta.color }} />{meta.label}<em>{phaseProjects.length}</em></span>
              </div>
              <div className="project-column-cards">
                <AnimatePresence>
                  {phaseProjects.map((project) => {
                    const contact = contacts.find((item) => item.id === project.contactId)
                    const health = healthMeta[project.health] || healthMeta['on-track']
                    const completed = project.checklist.filter((item) => item.done).length
                    return (
                      <motion.button
                        layout
                        className="project-card"
                        key={project.id}
                        onClick={() => onOpenProject(project)}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        whileHover={{ y: -2 }}
                      >
                        <div className="project-card-top"><span className="company-monogram">{project.company.slice(0, 1)}</span><span className={`project-health ${health.className}`}><i />{health.label}</span></div>
                        <strong>{project.name}</strong>
                        <small>{project.company}</small>
                        <div className="progress-label"><span>Прогрес</span><strong>{project.progress}%</strong></div>
                        <div className="project-progress"><i style={{ width: `${project.progress}%` }} /></div>
                        <div className="project-milestone"><CalendarDays size={13} /><span><small>Наступний milestone</small><strong>{project.nextMilestone}</strong></span></div>
                        <div className="project-card-footer"><Avatar person={contact} size="sm" /><span>{completed}/{project.checklist.length} кроків</span><b>{money.format(project.budget)}</b></div>
                      </motion.button>
                    )
                  })}
                </AnimatePresence>
                {!phaseProjects.length && <div className="project-empty"><Plus size={16} /><span>Проєктів немає</span></div>}
              </div>
            </section>
          )
        })}
      </div>
    </motion.div>
  )
}

export function ProjectDrawer({ project, contacts, onClose, onUpdatePhase, onToggleChecklist }) {
  const contact = contacts.find((item) => item.id === project.contactId)
  const health = healthMeta[project.health] || healthMeta['on-track']
  const completed = project.checklist.filter((item) => item.done).length

  return (
    <motion.div className="drawer-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={onClose}>
      <motion.aside className="drawer project-drawer" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 30, stiffness: 310 }} onMouseDown={(event) => event.stopPropagation()}>
        <div className="drawer-topbar"><span className={`project-health ${health.className}`}><i />{health.label}</span><IconButton label="Закрити" onClick={onClose}><X size={18} /></IconButton></div>
        <div className="drawer-hero"><span className="company-monogram large">{project.company.slice(0, 1)}</span><div><span>{project.company}</span><h2>{project.name}</h2></div></div>
        <div className="project-drawer-progress">
          <div><span>Загальний прогрес</span><strong>{project.progress}%</strong></div>
          <div className="project-progress"><i style={{ width: `${project.progress}%` }} /></div>
        </div>
        <div className="drawer-section">
          <div className="drawer-section-heading"><h3>Delivery</h3></div>
          <dl className="details-list">
            <div><dt>Етап</dt><dd><select value={project.phase} onChange={(event) => onUpdatePhase(project.id, event.target.value)}>{Object.entries(phaseMeta).map(([value, meta]) => <option key={value} value={value}>{meta.label}</option>)}</select></dd></div>
            <div><dt>Бюджет</dt><dd>{money.format(project.budget)}</dd></div>
            <div><dt>Відповідальний</dt><dd>{project.owner}</dd></div>
            <div><dt>Дедлайн</dt><dd>{project.due}</dd></div>
          </dl>
        </div>
        <div className="drawer-section">
          <div className="drawer-section-heading"><h3>Onboarding checklist</h3><span>{completed}/{project.checklist.length}</span></div>
          <div className="handoff-checklist">
            {project.checklist.map((item) => (
              <button className={item.done ? 'done' : ''} key={item.id} onClick={() => onToggleChecklist(project.id, item.id)}>
                {item.done ? <CircleCheck size={18} /> : <span className="empty-check" />}
                <span>{item.title}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="drawer-section">
          <div className="drawer-section-heading"><h3>Клієнтський контекст</h3></div>
          <div className="contact-card-inline"><Avatar person={contact} /><div><strong>{contact?.name}</strong><span>{contact?.role} · {contact?.company}</span></div><IconButton label="Написати лист"><Mail size={16} /></IconButton></div>
          <div className="delivery-note"><Sparkles size={15} /><p><strong>Коротко з CRM</strong><span>Клієнт очікує щотижневий статус у п’ятницю та погодження ключових етапів до початку наступного спринту.</span></p></div>
        </div>
      </motion.aside>
    </motion.div>
  )
}

export function ContactModal({ contact, onClose, onSave }) {
  const [form, setForm] = useState(contact || {
    name: '', role: '', company: '', email: '', phone: '', city: 'Київ', status: 'Нова', avatar: '', lastSeen: 'Щойно',
  })
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }))
  const submit = (event) => {
    event.preventDefault()
    if (!form.name.trim() || !form.company.trim() || !form.email.trim()) return
    onSave(form)
  }

  return (
    <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={onClose}>
      <motion.form className="modal" initial={{ opacity: 0, y: 18, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 18, scale: 0.98 }} onMouseDown={(event) => event.stopPropagation()} onSubmit={submit}>
        <div className="modal-header"><div><span className="modal-icon"><UserRound size={18} /></span><div><h2>{contact ? 'Редагувати контакт' : 'Новий контакт'}</h2><p>Контактні дані та контекст клієнта.</p></div></div><IconButton label="Закрити" type="button" onClick={onClose}><X size={18} /></IconButton></div>
        <div className="modal-body">
          <div className="form-grid"><label>Ім’я та прізвище<input autoFocus value={form.name} onChange={(event) => update('name', event.target.value)} placeholder="Олександра Петренко" required /></label><label>Посада<input value={form.role} onChange={(event) => update('role', event.target.value)} placeholder="Operations Director" /></label></div>
          <div className="form-grid"><label>Компанія<input value={form.company} onChange={(event) => update('company', event.target.value)} placeholder="Назва компанії" required /></label><label>Статус<select value={form.status} onChange={(event) => update('status', event.target.value)}><option>Нова</option><option>Активна</option><option>Гаряча</option></select></label></div>
          <div className="form-grid"><label>Email<input type="email" value={form.email} onChange={(event) => update('email', event.target.value)} placeholder="name@company.com" required /></label><label>Телефон<input value={form.phone} onChange={(event) => update('phone', event.target.value)} placeholder="+380 00 000 00 00" /></label></div>
          <label>Місто<input value={form.city} onChange={(event) => update('city', event.target.value)} placeholder="Київ" /></label>
        </div>
        <div className="modal-footer"><button className="secondary-button" type="button" onClick={onClose}>Скасувати</button><button className="primary-button" type="submit"><Save size={16} /> {contact ? 'Зберегти зміни' : 'Додати контакт'}</button></div>
      </motion.form>
    </motion.div>
  )
}

function parseCSVLine(line) {
  const values = []
  let current = ''
  let quoted = false
  for (let index = 0; index < line.length; index += 1) {
    const char = line[index]
    if (char === '"' && line[index + 1] === '"' && quoted) {
      current += '"'
      index += 1
    } else if (char === '"') {
      quoted = !quoted
    } else if (char === ',' && !quoted) {
      values.push(current.trim())
      current = ''
    } else {
      current += char
    }
  }
  values.push(current.trim())
  return values
}

function parseContactsCSV(value) {
  const lines = value.split(/\r?\n/).map((line) => line.trim()).filter(Boolean)
  if (lines.length < 2) return []
  const headers = parseCSVLine(lines[0]).map((header) => header.toLowerCase())
  return lines.slice(1).map((line, index) => {
    const values = parseCSVLine(line)
    const row = Object.fromEntries(headers.map((header, column) => [header, values[column] || '']))
    return {
      id: Date.now() + index,
      name: row.name || row['ім’я'] || 'Новий контакт',
      role: row.role || row['посада'] || 'Контакт',
      company: row.company || row['компанія'] || 'Без компанії',
      email: row.email || '',
      phone: row.phone || row['телефон'] || '',
      city: row.city || row['місто'] || 'Київ',
      status: 'Нова',
      avatar: '',
      lastSeen: 'Імпортовано щойно',
    }
  }).filter((row) => row.email)
}

export function ImportContactsModal({ onClose, onImport }) {
  const sample = 'name,role,company,email,phone,city\nОлександра Петренко,COO,Vector Group,oleksandra@vector.group,+380 67 123 45 67,Київ\nРоман Білик,Founder,Peak Studio,roman@peak.studio,+380 93 456 78 90,Львів'
  const [csv, setCSV] = useState(sample)
  const contacts = useMemo(() => parseContactsCSV(csv), [csv])
  const readFile = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => setCSV(String(reader.result || ''))
    reader.readAsText(file)
  }

  return (
    <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={onClose}>
      <motion.div className="modal import-modal" initial={{ opacity: 0, y: 18, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 18, scale: 0.98 }} onMouseDown={(event) => event.stopPropagation()}>
        <div className="modal-header"><div><span className="modal-icon"><FileSpreadsheet size={18} /></span><div><h2>Імпорт контактів</h2><p>CSV з колонками name, role, company, email, phone, city.</p></div></div><IconButton label="Закрити" onClick={onClose}><X size={18} /></IconButton></div>
        <div className="modal-body">
          <label className="file-drop"><Upload size={20} /><strong>Обрати CSV-файл</strong><span>або вставте дані нижче</span><input type="file" accept=".csv,text/csv" onChange={readFile} /></label>
          <label>CSV-дані<textarea value={csv} onChange={(event) => setCSV(event.target.value)} /></label>
          <div className="import-preview-heading"><strong>Попередній перегляд</strong><span>{contacts.length} контактів готові до імпорту</span></div>
          <div className="import-preview">
            {contacts.slice(0, 4).map((contact) => <div key={`${contact.email}-${contact.id}`}><span className="avatar avatar-sm avatar-fallback">{contact.name.slice(0, 1)}</span><span><strong>{contact.name}</strong><small>{contact.company} · {contact.email}</small></span><Check size={15} /></div>)}
            {!contacts.length && <p>Додайте заголовки та хоча б один рядок з email.</p>}
          </div>
        </div>
        <div className="modal-footer"><button className="secondary-button" onClick={onClose}>Скасувати</button><button className="primary-button" disabled={!contacts.length} onClick={() => onImport(contacts)}><Upload size={16} /> Імпортувати {contacts.length}</button></div>
      </motion.div>
    </motion.div>
  )
}

export function EmailDraftModal({ deal, person, onClose }) {
  const [tone, setTone] = useState('warm')
  const [copied, setCopied] = useState(false)
  const drafts = {
    warm: `Вітаю, ${person?.name?.split(' ')[0] || 'колего'}!\n\nДякую за розмову щодо «${deal.name}». Підсумував наші домовленості та пропоную наступним кроком ${deal.next.toLowerCase()}.\n\nЧи буде зручно повернутися до цього до ${deal.due}? Якщо потрібно, підготую додаткові матеріали для вашої команди.\n\nГарного дня!\nМарія`,
    concise: `Вітаю!\n\nПовертаюсь щодо «${deal.name}». Наступний крок: ${deal.next}. Чи можемо узгодити його до ${deal.due}?\n\nДякую,\nМарія`,
    direct: `Вітаю, ${person?.name?.split(' ')[0] || 'колего'}!\n\nЩоб зберегти запланований термін для «${deal.name}», нам потрібно ${deal.next.toLowerCase()} до ${deal.due}. Підтвердіть, будь ласка, чи рухаємось за цим планом.\n\nМарія`,
  }
  const [body, setBody] = useState(drafts.warm)
  const changeTone = (value) => {
    setTone(value)
    setBody(drafts[value])
  }
  const copy = async () => {
    await navigator.clipboard.writeText(body)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={onClose}>
      <motion.div className="modal email-modal" initial={{ opacity: 0, y: 18, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 18, scale: 0.98 }} onMouseDown={(event) => event.stopPropagation()}>
        <div className="modal-header"><div><span className="modal-icon ai"><WandSparkles size={18} /></span><div><h2>AI follow-up</h2><p>Чернетка на основі контексту угоди.</p></div></div><IconButton label="Закрити" onClick={onClose}><X size={18} /></IconButton></div>
        <div className="modal-body">
          <div className="email-recipient"><Avatar person={person} /><span><small>Кому</small><strong>{person?.name} · {person?.email}</strong></span></div>
          <label>Тема<input defaultValue={`Наступний крок · ${deal.name}`} /></label>
          <div className="tone-control"><span>Тон повідомлення</span><div><button className={tone === 'warm' ? 'active' : ''} onClick={() => changeTone('warm')}>Теплий</button><button className={tone === 'concise' ? 'active' : ''} onClick={() => changeTone('concise')}>Стислий</button><button className={tone === 'direct' ? 'active' : ''} onClick={() => changeTone('direct')}>Прямий</button></div></div>
          <label>Повідомлення<textarea value={body} onChange={(event) => setBody(event.target.value)} /></label>
          <div className="ai-context"><Sparkles size={14} /><span>Враховано: етап угоди, наступний крок, дедлайн і контактна особа.</span></div>
        </div>
        <div className="modal-footer"><button className="secondary-button" onClick={onClose}>Закрити</button><button className="primary-button" onClick={copy}>{copied ? <Check size={16} /> : <Copy size={16} />} {copied ? 'Скопійовано' : 'Скопіювати лист'}</button></div>
      </motion.div>
    </motion.div>
  )
}

export function HandoffCard({ deal, onHandoff }) {
  return (
    <div className="handoff-card">
      <span><Rocket size={17} /></span>
      <div><strong>Угоду виграно</strong><p>Передайте бюджет, контакт і домовленості команді delivery.</p></div>
      <button onClick={() => onHandoff(deal)}>Створити проєкт <ArrowRight size={14} /></button>
    </div>
  )
}
