import { cache } from 'react'
import { createPublicClient } from './supabase/server'
import { SHOP_CATEGORIES, type Banner, type Post, type Product, type Settings } from './types'

const FALLBACK: Settings = { name: 'Scallop Helmet', company: '', logo_url: '', whatsapp: '', email: '', instagram: '', address: '', banks: [], qris_url: '', about: '' }

/** Semua fungsi mengembalikan { data, error } dan tidak melempar, supaya halaman bisa menampilkan state error sendiri. */
export const getSettings = cache(async (): Promise<Settings> => {
  try {
    const { data } = await createPublicClient().from('settings').select('*').eq('id', 1).maybeSingle()
    return data ? { ...FALLBACK, ...data, banks: Array.isArray(data.banks) ? data.banks : [] } : FALLBACK
  } catch {
    return FALLBACK
  }
})

export async function getProducts(opts: { featuredFirst?: boolean; limit?: number } = {}) {
  try {
    let q = createPublicClient().from('products').select('*').in('category', SHOP_CATEGORIES)
    q = opts.featuredFirst ? q.order('featured', { ascending: false }).order('created_at', { ascending: false }) : q.order('created_at', { ascending: false })
    if (opts.limit) q = q.limit(opts.limit)
    const { data, error } = await q
    return { data: (data ?? []) as Product[], error: error?.message ?? null }
  } catch (e) {
    return { data: [] as Product[], error: String(e) }
  }
}

export const getProduct = cache(async (slug: string) => {
  try {
    const { data, error } = await createPublicClient().from('products').select('*').eq('slug', slug).in('category', SHOP_CATEGORIES).maybeSingle()
    return { data: data as Product | null, error: error?.message ?? null }
  } catch (e) {
    return { data: null, error: String(e) }
  }
})

export async function getBanners() {
  try {
    const { data } = await createPublicClient().from('banners').select('*').eq('active', true).order('sort').order('created_at')
    return (data ?? []) as Banner[]
  } catch {
    return [] as Banner[]
  }
}

export const getPosts = cache(async (limit?: number) => {
  try {
    let q = createPublicClient().from('posts').select('id,slug,title,meta_description,excerpt,cover_url,published,published_at,updated_at').order('published_at', { ascending: false })
    if (limit) q = q.limit(limit)
    const { data, error } = await q
    return { data: (data ?? []) as Omit<Post, 'body'>[], error: error?.message ?? null }
  } catch (e) {
    return { data: [] as Omit<Post, 'body'>[], error: String(e) }
  }
})

export const getPost = cache(async (slug: string) => {
  try {
    const { data, error } = await createPublicClient().from('posts').select('*').eq('slug', slug).maybeSingle()
    return { data: data as Post | null, error: error?.message ?? null }
  } catch (e) {
    return { data: null, error: String(e) }
  }
})
