import type { GalleryItem, GalleryPhoto, Grant, PerformerItem, ProjectItem, PublicationItem, TeamMemberData } from '../types/data'
import { FOCUS_FIXES, GALLERY_TITLES, MISSING_PROJECTS, PROJECT_FIXES, TEXT_FIXES } from './corrections'
import { AREAS, type AreaKey } from './site'

export interface Project {
  id: string
  name: string
  subtitle: string
  title: string
  category: string
  ongoing: boolean
  description: string
  period: string
  cover?: string
  supervisor?: string
  coSupervisor?: string
  industryAdvisor?: string
  funder?: string
  programme?: string
  amount?: string
  team: string[]
  areas: AreaKey[]
}

const clean = (value?: string | number | null) => {
  let text = String(value ?? '').trim()
  if (/^(n\/?a|none|null|undefined)$/i.test(text)) return ''
  for (const [from, to] of TEXT_FIXES) text = text.replaceAll(from, to)
  return text.replace(/\s+/g, ' ')
}

/** "Aug 25-May 26" reads as a day of the month, so write the year in full. */
export const formatPeriod = (value?: string) =>
  clean(value)
    .replace(/\b([A-Z][a-z]{2,8})\.? (\d{2})\b(?!\d)/g, '$1 20$2')
    .replace(/\s*[-–—]\s*/g, ' – ')

const formatAmount = (value?: string) => {
  const text = clean(value)
  return /^\d[\d.,]*$/.test(text) ? `Rs. ${Number(text.replaceAll(',', '')).toLocaleString('en-US')}` : text
}

/** Only names are for the public page. */
const withoutRollNumber = (name: string) => clean(name).replace(/\s*\(?\b[A-Z]{2}-\d{4,6}\b\)?/g, '').trim()

/** Database images may be "./pfp/x.jpg"; stock photos are never shown as the lab's own. */
export const imageUrl = (value?: string) => {
  const url = clean(value).replace(/^\.\//, '/')
  return !url || url.includes('unsplash.com') ? undefined : url
}

const splitTitle = (title: string): [string, string] => {
  const match = /^(.{2,40}?)\s*(?::|\s[–—-]\s)\s*(.+)$/.exec(title)
  return match ? [match[1], match[2]] : [title, '']
}

export function normalizeProjects(items: ProjectItem[]): Project[] {
  const missing = MISSING_PROJECTS.filter((extra) => !items.some((p) => p.title.startsWith(extra.title.split(' ')[0])))
  const seen = new Map<string, Project>()
  // Oldest first, so that when a project was imported twice the latest record replaces the earlier one.
  const updated = (p: ProjectItem) => Date.parse(p.updatedAt ?? '') || 0
  const order = new Map(items.map((p, i) => [String(p.id), i]))

  for (const raw of [...items, ...(missing as unknown as ProjectItem[])].sort((a, b) => updated(a) - updated(b))) {
    const fix = PROJECT_FIXES.find((f) => [f.match, f.rename?.[1]].some((start) => start && raw.title.startsWith(start)))
    const swap = (text: string) => (fix?.rename ? text.replaceAll(fix.rename[0], fix.rename[1]) : text)
    const title = swap(clean(raw.title))
    const [name, subtitle] = splitTitle(title)
    const stored = (raw.teamMembers ?? []).map(withoutRollNumber).filter(Boolean)
    const areas = AREAS.filter((a) => raw.areas?.some((x) => x === a.key || x.toLowerCase() === a.name.toLowerCase())).map((a) => a.key)
    const project: Project = {
      id: String(raw.id),
      name,
      subtitle,
      title,
      category: clean(raw.category),
      ongoing: raw.status !== 'Finished',
      description: swap(clean(raw.description)),
      period: formatPeriod(raw.startDate || raw.timeTaken),
      cover: fix?.cover && raw.coverImage === fix.cover[0] ? fix.cover[1] : imageUrl(raw.coverImage),
      supervisor: clean(raw.pi) || fix?.supervisor,
      coSupervisor: fix?.coSupervisor,
      industryAdvisor: clean(raw.industryAdvisor) || fix?.industryAdvisor,
      funder: clean(raw.grantSupplier),
      programme: clean(raw.programTitle),
      amount: formatAmount(raw.grantAmount),
      team: fix?.team && stored.length <= 1 ? fix.team : stored,
      areas: areas.length ? areas : (fix?.areas ?? []),
    }
    seen.set(subtitle ? `${name}|${project.period}` : project.id, project)
  }

  const rank = (p: Project) => (p.category === 'Funded' ? 0 : 2) + (p.ongoing ? 0 : 1)
  const place = (p: Project) => order.get(p.id) ?? items.length
  return [...seen.values()].sort((a, b) => rank(a) - rank(b) || place(a) - place(b))
}

export const normalizeGrants = (items: Grant[]) =>
  items.map((g) => ({
    id: String(g.id),
    title: clean(g.title),
    funder: clean(g.funder),
    programme: clean(g.programTitle),
    amount: formatAmount(g.amount),
    period: formatPeriod(g.duration),
    supervisor: clean(g.leadInvestigator),
    description: clean(g.description),
    status: g.status,
    url: g.url,
  }))

const focusOf = (value?: string) => {
  const text = clean(value).replace(/[,\s]+$/, '')
  return FOCUS_FIXES[text] ?? text
}

export interface Member {
  id: string
  name: string
  role: string
  group: string
  image?: string
  focus: string
  email?: string
  linkedin?: string
  profile?: string
}

export function normalizeTeam(items: TeamMemberData[]): Member[] {
  const rank = (m: TeamMemberData) => (/head/i.test(m.role) ? 0 : m.isLead ? 1 : 2)
  return [...items]
    .sort((a, b) => rank(a) - rank(b))
    .map((m) => ({
      id: String(m.id),
      name: clean(m.name),
      // The section heading already says this.
      role: clean(m.role).replace(/^(faculty member|research intern)$/i, ''),
      group: m.category,
      image: imageUrl(m.image),
      focus: focusOf(m.researchFocus),
      email: m.category === 'Faculty' ? clean(m.email) : undefined,
      linkedin: m.linkedin,
      // These pages do not exist on the NED site (all 404). Remove this check once the links are cleared in the admin panel.
      profile: m.cvUrl?.startsWith('https://cct.neduet.edu.pk/faculty/') ? undefined : m.cvUrl,
    }))
}

const time = (value?: string) => Date.parse(clean(value)) || 0

export interface Blog {
  id: string
  title: string
  author?: string
  date?: string
  link?: string
  image?: string
}

export const normalizeBlogs = (items: Blog[], published: Blog[]): Blog[] =>
  [...items, ...published.filter((extra) => !items.some((b) => b.link === extra.link))]
    .map((b) => ({ ...b, title: clean(b.title), author: clean(b.author).replace(/^Dr /, 'Dr. '), image: imageUrl(b.image) }))
    .sort((a, b) => time(b.date) - time(a.date))

export interface Paper {
  id: string
  title: string
  authors: string
  venue: string
  year: number
  link?: string
}

const titleKey = (title: string) => title.toLowerCase().replace(/[^a-z0-9]+/g, '')

export function normalizePapers(items: PublicationItem[], verified: Paper[]): Paper[] {
  const byTitle = new Map(verified.map((p) => [titleKey(p.title), p]))
  for (const item of items) {
    const key = titleKey(item.title)
    const same = verified.find((p) => titleKey(p.title) === key || item.link?.includes(p.id))
    // Our checked copy is more complete, until someone edits the record in the admin panel.
    if (same && (!item.updatedAt || item.updatedAt === item.createdAt)) continue
    if (same) byTitle.delete(titleKey(same.title))
    byTitle.set(key, {
      id: String(item.id),
      title: clean(item.title),
      authors: clean(item.authors),
      venue: clean(item.venue) || (same?.venue ?? ''),
      year: item.year || same?.year || Number(/\b(?:19|20)\d{2}\b/.exec(clean(item.date))?.[0] ?? 0),
      link: item.link,
    })
  }
  return [...byTitle.values()].sort((a, b) => b.year - a.year || a.title.localeCompare(b.title))
}

const photoUrls = (photos: (string | GalleryPhoto)[] = []) =>
  photos.map((p) => imageUrl(typeof p === 'string' ? p : p?.url)).filter((u): u is string => Boolean(u))

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']
const monthIndex = (month: string) => {
  const year = Number(/\b20\d{2}\b/.exec(month)?.[0] ?? 0)
  return year * 12 + MONTHS.findIndex((m) => month.toLowerCase().startsWith(m))
}

/** Only the month, photos and people are shown. */
export const normalizePerformers = (items: PerformerItem[]) =>
  items
    .filter((p) => clean(p.name) !== 'Spotlight Awardee')
    .map((p) => ({
      id: `${p.id}-${p.month}`,
      month: clean(p.month),
      photos: [...new Set(photoUrls([...(p.image ? [p.image] : []), ...(p.photos ?? [])]))],
      people: (p.coAwardees?.length ? p.coAwardees : [p]).map((c) => ({
        id: String(c.id),
        name: clean(c.name),
        focus: focusOf(c.researchFocus),
        linkedin: c.linkedin,
        image: imageUrl(c.avatar),
      })),
    }))
    .sort((a, b) => monthIndex(b.month) - monthIndex(a.month))

export interface Album {
  id: string
  title: string
  description: string
  photos: string[]
}

export const normalizeGallery = (items: GalleryItem[]): Album[] =>
  items
    .map((item) => {
      const title = clean(item.title)
      const fixed = GALLERY_TITLES[title]
      return {
        id: String(item.id),
        title: fixed ?? title,
        description: fixed ? '' : clean(item.desc),
        photos: [...new Set(photoUrls(item.images ?? (item.url ? [item.url] : [])))],
      }
    })
    .filter((album) => album.photos.length > 0)
