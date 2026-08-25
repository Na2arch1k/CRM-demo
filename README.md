# Sfera CRM

Sfera is a portfolio-ready sales CRM for small B2B service teams: digital agencies, consulting firms, software studios, and compact SaaS sales teams. The interface is in Ukrainian and is designed around the daily work of a sales lead rather than around a marketing landing page.

## Product idea

Small sales teams often outgrow spreadsheets but do not need the setup cost and complexity of an enterprise CRM. Sfera keeps the essential workflow in one focused workspace:

- a revenue dashboard with weighted forecast and daily priorities;
- a drag-and-drop deal pipeline with detailed deal records;
- a searchable contact database with communication history;
- contact creation, editing, CSV import, CSV export, and status filters;
- daily tasks, quick task creation, and completion tracking;
- funnel, revenue, source, and team performance analytics;
- a sales-to-delivery handoff that converts won deals into client projects;
- project phases, onboarding checklists, milestones, health, and live progress;
- AI-style risk recommendations and editable follow-up email drafts;
- undo actions and a one-click demo data reset;
- light and dark themes, responsive navigation, and persistent local data.

## Portfolio demo flow

1. Open **Огляд** and explain how the dashboard answers: “What should the team do today?”
2. Open **Угоди**, create a deal, and move it to another stage.
3. Open a deal record and change its stage from the detail drawer.
4. Open a won deal and use **Створити проєкт** to demonstrate the sales-to-delivery handoff.
5. Open **Проєкти**, complete an onboarding step, and show the live progress update.
6. Open **Контакти** to demonstrate creation, editing, filtering, and CSV import.
7. Generate an **AI follow-up** from a deal and switch its tone.
8. Complete a task in **Задачі** and finish with **Аналітика**.

## Run locally

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
```

The demo uses local sample data. New deals, task state, and theme preference are stored in the browser with `localStorage`.
