import productData from "@/data/products.json"
import newsData from "@/data/news.json"
import { t } from "@/lib/i18n"

export type Category = keyof typeof t.categories
export type SpecKey = keyof typeof t.specs

export type Product = {
  id: string
  name: string
  brand: string
  category: Category
  /** Toman */
  price: number
  /** The price before the discount, in Toman */
  listPrice?: number
  /** File name of the photo on Digikala */
  image: string
  /** Digikala's rating. Category pages do not say how many people rated. */
  rating?: { score: number; count?: number }
  wireless: boolean
  /** Grams, only if the source lists it */
  weight?: number
  isNew?: boolean
  summary: string
  specs: Partial<Record<SpecKey, string>>
}

export const PRODUCTS = productData as Product[]
export const NEWS = newsData
export const CATEGORIES = Object.keys(t.categories) as Category[]
export const SPEC_KEYS = Object.keys(t.specs) as SpecKey[]

// The rules of the demo shop.
export const MAX_PER_PRODUCT = 5
export const MAX_COMPARE = 3
export const SHIPPING_PRICE = 150_000
export const FREE_SHIPPING_FROM = 5_000_000
export const CODES: Record<string, number> = { LOOT10: 0.1 }
export const TIMES = ["14:00 to 16:00", "16:00 to 18:00", "18:00 to 20:00"]

/** The Digikala page of a product. Its number is part of our id. */
export function sourceUrl(product: Product) {
  return `https://www.digikala.com/product/${product.id.replace("dk-", "dkp-")}/`
}

export function photoUrl(product: Product) {
  return `https://dkstatics-public.digikala.com/digikala-products/${product.image}?x-oss-process=image/resize,m_lfit,h_600,w_600/quality,q_90`
}

const byId = new Map(PRODUCTS.map((product) => [product.id, product]))

export function findProduct(id: string) {
  return byId.get(id)
}

export function findProducts(ids: string[]) {
  return ids.flatMap((id) => findProduct(id) ?? [])
}

export function salePercent(product: Product) {
  if (!product.listPrice) return 0
  return Math.round((1 - product.price / product.listPrice) * 100)
}

export type Totals = {
  price: number
  discount: number
  codeDiscount: number
  shipping: number
  total: number
}

export function getTotals(
  lines: { product: Product; qty: number }[],
  code: string | null
): Totals {
  let price = 0
  let goods = 0
  for (const { product, qty } of lines) {
    price += (product.listPrice ?? product.price) * qty
    goods += product.price * qty
  }
  const codeDiscount = Math.round(goods * (CODES[code ?? ""] ?? 0))
  const shipping =
    goods === 0 || goods >= FREE_SHIPPING_FROM ? 0 : SHIPPING_PRICE
  return {
    price,
    discount: price - goods,
    codeDiscount,
    shipping,
    total: goods - codeDiscount + shipping,
  }
}

export type SortKey = "new" | "cheap" | "expensive" | "rating"

export function sortProducts(products: Product[], sort: SortKey) {
  const sorted = [...products]
  if (sort === "cheap") sorted.sort((a, b) => a.price - b.price)
  if (sort === "expensive") sorted.sort((a, b) => b.price - a.price)
  if (sort === "rating")
    sorted.sort(
      (a, b) =>
        (b.rating?.score ?? 0) - (a.rating?.score ?? 0) ||
        (b.rating?.count ?? 0) - (a.rating?.count ?? 0)
    )
  return sorted
}

const searchText = new Map(
  PRODUCTS.map((product) => [
    product.id,
    [
      "gaming", // people type it, and everything here is for gaming
      product.name,
      product.brand,
      product.summary,
      t.categories[product.category],
      t.categoryOne[product.category],
      ...Object.values(product.specs),
    ]
      .join(" ")
      .toLowerCase(),
  ])
)

/** Every word has to appear in the name, brand, category, summary or specs. */
export function searchProducts(products: Product[], query: string) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  return products.filter((product) => {
    const text = searchText.get(product.id) ?? ""
    return words.every((word) => text.includes(word))
  })
}

export type Priority = "price" | "rating" | "light" | "wireless"

/** What "Not sure yet" means in the finder: the gear most people start with. */
const STARTER: Category[] = ["headset", "mouse", "keyboard", "controller"]

/** Price limits in the finder, in million Toman. */
const DEFAULT_BUDGETS = [2, 5, 10]
const BUDGETS: Partial<Record<Category, number[]>> = {
  game: [5, 7, 10],
  console: [5, 10, 40],
  chair: [18, 25, 50],
  monitor: [50, 80, 130],
  laptop: [300, 400, 500],
  pc: [100, 150, 250],
  accessory: [1, 2, 5],
}

export function budgetsFor(category: Category | "any") {
  return (category !== "any" && BUDGETS[category]) || DEFAULT_BUDGETS
}

/** The gear finder: filter by the answers, then sort by what matters. */
export function pickGear(
  category: Category | "any",
  budget: number,
  priority: Priority
) {
  const fitting = PRODUCTS.filter(
    (product) =>
      (category === "any"
        ? STARTER.includes(product.category)
        : product.category === category) &&
      product.price <= budget &&
      (priority !== "light" || product.weight !== undefined) &&
      (priority !== "wireless" || product.wireless)
  )
  if (priority === "light")
    return fitting.sort((a, b) => (a.weight ?? 0) - (b.weight ?? 0)).slice(0, 3)
  return sortProducts(fitting, priority === "price" ? "cheap" : "rating").slice(
    0,
    3
  )
}

function localDay(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${date.getFullYear()}-${month}-${day}`
}

/** The next days a package can arrive, starting tomorrow. */
export function deliveryDays(count = 5) {
  return Array.from({ length: count }, (_, index) => {
    const date = new Date()
    date.setDate(date.getDate() + index + 1)
    return localDay(date)
  })
}
