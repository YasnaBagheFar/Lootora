import { useSyncExternalStore } from "react"

import { toast } from "@/components/ui/toast"
import { t } from "@/lib/i18n"
import {
  findProduct,
  getTotals,
  MAX_COMPARE,
  MAX_PER_PRODUCT,
  type Totals,
} from "@/lib/shop"

export type Address = {
  id: string
  name: string
  city: string
  street: string
  phone: string
}

export type PaymentMethod = "card" | "pos" | "cash"
export type ReturnReason = "fit" | "broken" | "wrong"

export type Order = {
  id: string
  date: string
  lines: { id: string; qty: number; price: number }[]
  address: Address
  day: string
  time: string
  payment: PaymentMethod
  code: string | null
  totals: Totals
  /** 0 confirmed, 1 packed, 2 on the way, 3 delivered */
  step: number
  ended?: "cancelled" | "returned"
  reason?: ReturnReason
}

export type Comment = {
  productId: string
  stars: number
  text: string
  date: string
}

export type Checkout = {
  addressId: string | null
  day: string | null
  time: string | null
  code: string | null
}

export type State = {
  basket: Record<string, number>
  wishlist: string[]
  compare: string[]
  seen: string[]
  addresses: Address[]
  orders: Order[]
  comments: Comment[]
  checkout: Checkout
  profile: { name: string; phone: string; email: string; birthday: string }
}

const KEY = "lootora"

const EMPTY: State = {
  basket: {},
  wishlist: [],
  compare: [],
  seen: [],
  addresses: [],
  orders: [],
  comments: [],
  checkout: { addressId: null, day: null, time: null, code: null },
  profile: { name: "", phone: "", email: "", birthday: "" },
}

function load(): State {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null")
    if (saved && typeof saved === "object") return { ...EMPTY, ...saved }
  } catch {
    // Saving is blocked or the data is broken: start empty.
  }
  return EMPTY
}

let state = load()
let warned = false
const listeners = new Set<() => void>()

function emit() {
  for (const listener of listeners) listener()
}

window.addEventListener("storage", (event) => {
  if (event.key !== KEY && event.key !== null) return
  state = load()
  emit()
})

/** Returns false if the browser did not save the change. */
function update(change: Partial<State>) {
  state = { ...state, ...change }
  emit()
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
    return true
  } catch {
    if (!warned) toast.add({ title: t.saveFailed, type: "warning" })
    warned = true
    return false
  }
}

export function getState() {
  return state
}

export function useStore() {
  return useSyncExternalStore((listener) => {
    listeners.add(listener)
    return () => listeners.delete(listener)
  }, getState)
}

export function setQty(id: string, qty: number) {
  const basket = { ...state.basket }
  if (qty <= 0) delete basket[id]
  else basket[id] = Math.min(qty, MAX_PER_PRODUCT)
  update({ basket })
}

/** Returns false if there are already as many as allowed. */
export function addToBasket(id: string) {
  const qty = state.basket[id] ?? 0
  if (qty >= MAX_PER_PRODUCT) return false
  setQty(id, qty + 1)
  return true
}

function toggle(list: string[], id: string) {
  return list.includes(id) ? list.filter((item) => item !== id) : [...list, id]
}

export function toggleWish(id: string) {
  update({ wishlist: toggle(state.wishlist, id) })
}

/** Returns false if the list is full. */
export function toggleCompare(id: string) {
  const compare = toggle(state.compare, id)
  if (compare.length > MAX_COMPARE) return false
  update({ compare })
  return true
}

export function setCompare(compare: string[]) {
  update({ compare: compare.slice(0, MAX_COMPARE) })
}

export function markSeen(id: string) {
  if (state.seen[0] === id) return
  update({
    seen: [id, ...state.seen.filter((item) => item !== id)].slice(0, 6),
  })
}

export function setCheckout(change: Partial<Checkout>) {
  update({ checkout: { ...state.checkout, ...change } })
}

export function saveAddress(address: Omit<Address, "id">, id?: string) {
  const saved = { ...address, id: id ?? String(Date.now()) }
  const addresses = id
    ? state.addresses.map((item) => (item.id === id ? saved : item))
    : [...state.addresses, saved]
  update({ addresses })
  return saved.id
}

export function deleteAddress(id: string) {
  update({
    addresses: state.addresses.filter((item) => item.id !== id),
    checkout:
      state.checkout.addressId === id
        ? { ...state.checkout, addressId: null }
        : state.checkout,
  })
}

export function basketLines(basket: State["basket"]) {
  return Object.entries(basket).flatMap(([id, qty]) => {
    const product = findProduct(id)
    return product ? [{ product, qty }] : []
  })
}

export function placeOrder(payment: PaymentMethod) {
  const { basket, checkout, addresses, orders } = state
  const lines = basketLines(basket)
  const address = addresses.find((item) => item.id === checkout.addressId)
  if (!lines.length || !address || !checkout.day || !checkout.time) return null
  const order: Order = {
    id: `L-${1001 + orders.length}`,
    date: new Date().toISOString(),
    lines: lines.map(({ product, qty }) => ({
      id: product.id,
      qty,
      price: product.price,
    })),
    address,
    day: checkout.day,
    time: checkout.time,
    payment,
    code: checkout.code,
    totals: getTotals(lines, checkout.code),
    step: 0,
  }
  update({
    orders: [order, ...orders],
    basket: {},
    checkout: { ...EMPTY.checkout, addressId: address.id },
  })
  return order
}

export function changeOrder(id: string, change: Partial<Order>) {
  update({
    orders: state.orders.map((order) =>
      order.id === id ? { ...order, ...change } : order
    ),
  })
}

export function saveComment(comment: Omit<Comment, "date">) {
  return update({
    comments: [
      { ...comment, date: new Date().toISOString() },
      ...state.comments.filter((item) => item.productId !== comment.productId),
    ],
  })
}

export function deleteComment(productId: string) {
  update({
    comments: state.comments.filter((item) => item.productId !== productId),
  })
}

export function saveProfile(profile: State["profile"]) {
  return update({ profile })
}

export function deleteEverything() {
  state = EMPTY
  emit()
  try {
    localStorage.removeItem(KEY)
  } catch {
    // Nothing was saved.
  }
}
