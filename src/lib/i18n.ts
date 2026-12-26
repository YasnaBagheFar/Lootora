import t from "@/i18n/en.json"

export { t }

/** Fills the {placeholders} of a text. */
export function fmt(text: string, values: Record<string, string | number>) {
  return text.replace(/\{(\w+)\}/g, (_, key: string) =>
    String(values[key] ?? "")
  )
}

const numbers = new Intl.NumberFormat("en-US")

export function num(value: number) {
  return numbers.format(value)
}

export function toman(value: number) {
  return fmt(t.product.price, { n: num(value) })
}

/** Turns a day such as 2026-12-27 into readable text. */
export function dayText(day: string) {
  return new Date(`${day}T12:00:00`).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  })
}
