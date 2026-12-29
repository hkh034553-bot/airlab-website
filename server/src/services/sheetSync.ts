import { HttpError } from '../middleware/errors.js'
import { contentModels } from '../models/content.js'
import { invalidateContentCache } from './contentCache.js'

/**
 * Brings the lab's Google Sheet into the database (see sheets-extension/Code.gs).
 *
 * It only adds and updates. Nothing is ever deleted or hidden, an empty or "NA" cell changes
 * nothing, and pictures are left alone because the sheet links to web pages, not image files.
 */

type Slug = 'team' | 'projects' | 'grants'
type Doc = Record<string, any>

export interface SheetTabs {
  people?: string[][]
  undergraduate?: string[][]
  funded?: string[][]
}

export interface SheetChange {
  slug: Slug
  /** The record to update, or null to add a new one. */
  id: string | null
  name: string
  fields: { field: string; from: string; to: string }[]
  set: Doc
}

export interface SheetPlan {
  changes: SheetChange[]
  /** Rows that were left out, and why. */
  notes: string[]
}

const text = (value: unknown) => {
  const s = String(value ?? '').replace(/\s+/g, ' ').trim()
  return /^(n\/?a|none|-|–|—)$/i.test(s) ? '' : s
}
const key = (value: unknown) => text(value).toLowerCase().replace(/[^a-z0-9]+/g, '')
const show = (value: unknown) => (Array.isArray(value) ? value.join(', ') : text(value))

type Cell = ((column: string) => string) & { raw: (column: string) => string }

/** Rows, read by column heading so the order of columns does not matter. A missing heading stops the update. */
function table(tab: string, columns: string[], rows: string[][] = []): Cell[] {
  if (!rows.length) return []
  const heads = rows[0].map(key)
  const missing = columns.filter((c) => !heads.includes(key(c)))
  if (missing.length) throw new HttpError(400, `The "${tab}" tab has no column called ${missing.map((c) => `"${c}"`).join(', ')}. The headings must be in the first row.`)
  return rows.slice(1).map((row) => {
    const raw = (column: string) => String(row[heads.indexOf(key(column))] ?? '')
    return Object.assign((column: string) => text(raw(column)), { raw })
  })
}

/**
 * Pairs each row with its record. The surest test goes first for every row, and a record that has been
 * taken is out of reach for the rest, so two rows can never write to the same record.
 */
function pair<Row>(rows: Row[], docs: Doc[], tests: ((row: Row, doc: Doc) => boolean)[]) {
  const pairs = new Map<Row, Doc>()
  const free = new Set(docs)
  for (const test of tests) {
    const found = rows.filter((row) => !pairs.has(row)).map((row) => [row, [...free].filter((doc) => test(row, doc))] as const)
    for (const [row, matches] of found) {
      const [doc] = matches
      // Never a guess: exactly one record, wanted by exactly one row.
      if (matches.length !== 1 || found.some(([other, theirs]) => other !== row && theirs.includes(doc))) continue
      pairs.set(row, doc)
      free.delete(doc)
    }
  }
  return pairs
}

const personWords = (name: string) =>
  text(name).toLowerCase().replace(/\b(prof|dr|engr|ms|mrs|mr|miss)\b\.?/g, ' ').replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(Boolean)
const sameName = (a: string, b: string) => personWords(a).join(' ') === personWords(b).join(' ')

const PERSON_TESTS: ((row: Cell, doc: Doc) => boolean)[] = [
  (row, doc) => Boolean(row('Email')) && row('Email').toLowerCase() === text(doc.email).toLowerCase(),
  (row, doc) => sameName(row('Name'), doc.name),
  // Part of a name ("Shaheer"), unless the two email addresses show they are different people.
  (row, doc) => {
    const words = personWords(row('Name'))
    const theirs = personWords(doc.name)
    return words.length > 0 && words.every((w) => theirs.includes(w)) && !(row('Email') && text(doc.email))
  },
]

/** "CORTEX — Cognitive Retrieval…" is the name CORTEX and the rest. */
const titleParts = (title: string) => {
  const match = /^(.{3,40}?)\s*(?::|\s[–—-]\s)\s*(.+)$/.exec(text(title))
  return { name: key(match?.[1]), rest: key(match?.[2]) }
}
const titleTests = (column: string): ((row: Cell, doc: Doc) => boolean)[] => [
  (row, doc) => key(row(column)) === key(doc.title),
  (row, doc) => Boolean(titleParts(row(column)).name) && titleParts(row(column)).name === titleParts(doc.title).name,
  // The project was given a new name.
  (row, doc) => Boolean(titleParts(row(column)).rest) && titleParts(row(column)).rest === titleParts(doc.title).rest,
]

const list = (value: string) =>
  value
    .replace(/\.$/, '')
    .split(/\s*,\s*|\s+and\s+(?=[^,]*$)/)
    .map((s) => s.trim())
    .filter(Boolean)
    .join(', ')

const funderName = (value: string) => (/sindh higher education commission/i.test(value) ? 'Sindh HEC' : value)
const finished = (status: string) => /^(completed?|finished)$/i.test(status)
const active = (status: string) => /^(active|ongoing)$/i.test(status)
const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
const asLink = (value: string) => (/^(www\.|[a-z]+\.)?linkedin\.com\//i.test(value) ? `https://${value}` : /^https?:\/\/\S+$/i.test(value) ? value : '')

/** Spaces, and for links and lists also capitals and a last slash, are not worth an update. */
const LOOSE = new Set(['email', 'linkedin', 'url', 'researchFocus'])
const same = (field: string, a: unknown, b: unknown) => {
  const tidy = (v: unknown) => {
    const t = text(show(v)).replace(/\s*,\s*/g, ', ')
    return LOOSE.has(field) ? t.toLowerCase().replace(/\/$/, '') : t
  }
  return tidy(a) === tidy(b)
}

export async function planSheet(tabs: SheetTabs): Promise<SheetPlan> {
  const people = table('Faculty & Interns', ['Name', 'Role', 'Email', 'Linkedin', 'Specialty', 'Dept'], tabs.people).filter((row) => row('Name'))
  const undergraduate = table('Undergraduate Projects', ['Title', 'Status', 'Team Members', 'Grant Supplier', 'Grant Amount', 'Time Taken', 'Project Details'], tabs.undergraduate)
  const funded = table('Funded Projects', ['Program Title', 'Project Title', 'Status', 'Grant Supplier', 'Time Taken', 'Project Details', 'Name of PI', 'Grant Amount', 'Funder Website'], tabs.funded).filter((row) => row('Project Title'))

  const load = (slug: Slug | 'previous-interns') => contentModels.get(slug)!.find().sort({ order: 1 }).lean() as Promise<Doc[]>
  const [team, projects, grants, former] = await Promise.all([load('team'), load('projects'), load('grants'), load('previous-interns')])
  const plan: SheetPlan = { changes: [], notes: [] }

  const change = (slug: Slug, existing: Doc | undefined, name: string, values: Doc, extra: Doc = {}) => {
    const set: Doc = {}
    const fields: SheetChange['fields'] = []
    for (const [field, value] of Object.entries(values)) {
      if (!show(value)) continue
      if (existing && same(field, existing[field], value)) continue
      set[field] = value
      fields.push({ field, from: show(existing?.[field]), to: show(value) })
    }
    if (fields.length) plan.changes.push({ slug, id: existing ? String(existing._id) : null, name, fields, set: existing ? set : { ...extra, ...set } })
  }

  const status = (row: Cell, title: string, done: string, going: string) => {
    const value = row('Status')
    if (value && !finished(value) && !active(value)) plan.notes.push(`${title}: status left as it was, because "${value}" is not Active or Completed.`)
    return finished(value) ? done : active(value) ? going : ''
  }

  const teamPairs = pair(people, team, PERSON_TESTS)
  for (const cell of people) {
    const name = cell('Name')
    const role = cell('Role')
    const email = cell('Email')
    const linkedin = asLink(cell('Linkedin'))
    const existing = teamPairs.get(cell)
    const faculty = /faculty|professor|lecturer/i.test(role)
    // "Intern" says nothing about the level, so it never moves anyone.
    const level = faculty ? '' : /postgrad|\bms\b|\bphd\b/i.test(role) ? 'Postgraduate' : /undergrad|\bbs\b/i.test(role) ? 'Undergraduate' : ''
    if (!existing && former.some((f) => sameName(f.name, name))) {
      plan.notes.push(`${name}: not added, because they are under Past Interns.`)
      continue
    }
    if (!existing && personWords(name).length < 2) {
      plan.notes.push(`${name}: not found on the website. Please write the full name in the sheet.`)
      continue
    }
    if (!existing && !faculty && !level && !/intern/i.test(role)) {
      plan.notes.push(`${name}: not added, because the Role column does not say Faculty or Intern.`)
      continue
    }
    if (email && !isEmail(email)) plan.notes.push(`${name}: the Email cell is not an email address, so it was left out.`)
    if (cell('Linkedin') && !linkedin) plan.notes.push(`${name}: the Linkedin cell is not a web address, so it was left out.`)
    change(
      'team',
      existing,
      existing?.name ?? name,
      {
        ...(existing ? {} : { name }),
        ...(level && existing?.category !== 'Faculty' ? { category: level } : {}),
        email: isEmail(email) ? email : '',
        linkedin,
        researchFocus: list(cell('Specialty')),
        department: existing?.department ? '' : cell('Dept'),
      },
      { role: faculty ? 'Faculty Member' : 'Research Intern', category: faculty ? 'Faculty' : 'Research Interns' },
    )
  }

  // Each project fills several rows: the first has everything, the ones below add more team members.
  const groups: { cell: Cell; team: string[] }[] = []
  for (const cell of undergraduate) {
    if (cell('Title')) groups.push({ cell, team: [] })
    groups.at(-1)?.team.push(...cell.raw('Team Members').split(/[\n,;]/).map(text).filter(Boolean))
  }
  const projectPairs = pair(groups.map((g) => g.cell), projects.filter((p) => p.category !== 'Funded'), titleTests('Title'))
  for (const { cell, team: members } of groups) {
    const title = cell('Title')
    const existing = projectPairs.get(cell)
    const lead = /\(\s*team lead\s*\)/i
    const names = [...members].sort((a, b) => Number(lead.test(b)) - Number(lead.test(a))).map((m) => text(m.replace(lead, ' ')))
    if (!existing && !cell('Project Details')) {
      plan.notes.push(`${title}: not added, because Project Details is empty.`)
      continue
    }
    change(
      'projects',
      existing,
      title,
      {
        title,
        status: status(cell, title, 'Finished', 'Ongoing'),
        teamMembers: names,
        grantSupplier: funderName(cell('Grant Supplier')),
        grantAmount: cell('Grant Amount'),
        timeTaken: cell('Time Taken'),
        startDate: cell('Time Taken'),
        description: cell('Project Details'),
      },
      { category: 'Undergraduate', status: 'Ongoing' },
    )
  }

  const fundedPairs = pair(funded, projects.filter((p) => p.category === 'Funded'), titleTests('Project Title'))
  const grantPairs = pair(funded, grants, titleTests('Project Title'))
  for (const cell of funded) {
    const title = cell('Project Title')
    const project = fundedPairs.get(cell)
    const grant = grantPairs.get(cell)
    const supervisor = cell('Name of PI')
    const funder = funderName(cell('Grant Supplier'))
    if ((!project && !cell('Project Details')) || (!grant && (!funder || !cell('Time Taken')))) {
      plan.notes.push(`${title}: not added, because Project Details, Grant Supplier or Time Taken is empty.`)
      continue
    }
    const state = status(cell, title, 'Finished', 'Ongoing')
    const shared = { title, programTitle: cell('Program Title'), description: cell('Project Details') }
    change(
      'projects',
      project,
      title,
      { ...shared, status: state, grantSupplier: funder, grantAmount: cell('Grant Amount'), timeTaken: cell('Time Taken'), startDate: cell('Time Taken'), pi: supervisor },
      { category: 'Funded', status: 'Ongoing' },
    )
    change(
      'grants',
      grant,
      title,
      { ...shared, status: state === 'Finished' ? 'Completed' : state === 'Ongoing' ? 'Active' : '', funder, amount: cell('Grant Amount'), duration: cell('Time Taken'), leadInvestigator: supervisor, url: /^https?:\/\//i.test(cell('Funder Website')) ? cell('Funder Website') : '' },
      { status: 'Active' },
    )
  }

  return plan
}

export async function applySheet(plan: SheetPlan) {
  for (const { slug, id, set } of plan.changes) {
    const model = contentModels.get(slug)!
    if (id) await model.updateOne({ _id: id }, { $set: set }, { runValidators: true })
    else await model.create({ ...set, order: await model.countDocuments(), published: true })
  }
  for (const slug of new Set(plan.changes.map((c) => c.slug))) invalidateContentCache(slug)
}
