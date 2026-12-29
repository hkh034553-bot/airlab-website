import publishedBlogs from '../data/blogs.json'
import verifiedPapers from '../data/papers.json'
import {
  normalizeBlogs, normalizeGallery, normalizeGrants, normalizePapers, normalizePerformers, normalizeProjects, normalizeTeam, type Blog,
} from '../content/normalize'
import type { PublicationItem, Sponsor } from '../types/data'
import { useCollection } from './useCollection'

interface FormerIntern {
  id: string
  name: string
  linkedin?: string
}

// Papers (checked against Crossref) and blogs (from the author's Medium feed) that are not in the database yet.
const papers = (items: PublicationItem[]) => normalizePapers(items, verifiedPapers)
const blogs = (items: Blog[]) => normalizeBlogs(items, publishedBlogs)
const sponsors = (items: Sponsor[]) => items
const interns = (items: FormerIntern[]) => items

export const useProjects = () => useCollection('projects', normalizeProjects)
export const useGrants = () => useCollection('grants', normalizeGrants)
export const useTeam = () => useCollection('team', normalizeTeam)
export const useFormerInterns = () => useCollection('previous-interns', interns)
export const usePapers = () => useCollection('publications', papers)
export const useBlogs = () => useCollection('blogs', blogs)
export const usePerformers = () => useCollection('performers', normalizePerformers)
export const useGallery = () => useCollection('gallery', normalizeGallery)
export const useCollaborators = () => useCollection('sponsors', sponsors)
