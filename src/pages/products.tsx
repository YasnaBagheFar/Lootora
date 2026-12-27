import { SearchIcon } from "lucide-react"
import { useSearchParams } from "react-router"

import { filterClass, Nothing, Page } from "@/components/app/parts"
import { CATEGORY_ICONS, ProductGrid } from "@/components/app/product-parts"
import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Toggle } from "@/components/ui/toggle"
import { fmt, num, t } from "@/lib/i18n"
import {
  CATEGORIES,
  PRODUCTS,
  searchProducts,
  sortProducts,
  type Category,
  type SortKey,
} from "@/lib/shop"

const MILLIONS = [1, 2, 5, 10, 20, 50, 100, 200, 500]
const PAGE_SIZE = 24

function brandsIn(category: Category | null) {
  const brands = PRODUCTS.filter(
    (product) => !category || product.category === category
  ).map((product) => product.brand)
  return [...new Set(brands)].sort((a, b) => a.localeCompare(b))
}

const SORTS: Record<SortKey, string> = {
  new: t.products.sortNew,
  cheap: t.products.sortCheap,
  expensive: t.products.sortExpensive,
  rating: t.products.sortRating,
}

export function ProductsPage() {
  // The filters live in the address, so a list can be shared or reloaded.
  const [params, setParams] = useSearchParams()
  const q = params.get("q") ?? ""
  const category = params.get("category") as Category | null
  const brand = params.get("brand") ?? ""
  const max = Number(params.get("max")) || 0
  const sort = (params.get("sort") ?? "new") as SortKey
  const shown = Number(params.get("show")) || PAGE_SIZE
  const brands = brandsIn(category)
  const sale = params.get("sale") === "1"

  function set(key: string, value: string) {
    setParams(
      (old) => {
        const next = new URLSearchParams(old)
        if (value) next.set(key, value)
        else next.delete(key)
        // A new filter starts at the top of a new list.
        if (key !== "show") next.delete("show")
        // The old brand may not exist in the new category.
        if (key === "category") next.delete("brand")
        return next
      },
      { replace: true }
    )
  }

  const results = sortProducts(
    searchProducts(PRODUCTS, q).filter(
      (product) =>
        (!category || product.category === category) &&
        (!brand || product.brand === brand) &&
        (!max || product.price <= max * 1_000_000) &&
        (!sale || product.listPrice)
    ),
    sort
  )
  const title =
    category && category in t.categories
      ? t.categories[category]
      : t.products.title

  return (
    <Page title={title}>
      <div className="flex flex-col gap-4">
        <InputGroup className="h-11">
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            value={q}
            aria-label={t.home.search}
            placeholder={t.home.search}
            onChange={(event) => set("q", event.target.value)}
          />
        </InputGroup>
        <div
          role="group"
          aria-label={t.products.category}
          className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1 md:mx-0 md:flex-wrap md:px-0"
        >
          <Toggle
            className={filterClass}
            variant="outline"
            size="lg"
            pressed={!category}
            onPressedChange={() => set("category", "")}
          >
            {t.products.all}
          </Toggle>
          {CATEGORIES.map((item) => {
            const Icon = CATEGORY_ICONS[item]
            return (
              <Toggle
                className={filterClass}
                key={item}
                variant="outline"
                size="lg"
                pressed={category === item}
                onPressedChange={(on) => set("category", on ? item : "")}
              >
                <Icon />
                {t.categories[item]}
              </Toggle>
            )
          })}
        </div>
        <div className="grid grid-cols-2 items-end gap-3 sm:grid-cols-4">
          <Field>
            <FieldLabel htmlFor="brand">{t.products.brand}</FieldLabel>
            <NativeSelect
              id="brand"
              className="w-full"
              value={brand}
              onChange={(event) => set("brand", event.target.value)}
            >
              <NativeSelectOption value="">
                {t.products.allBrands}
              </NativeSelectOption>
              {brands.map((item) => (
                <NativeSelectOption key={item}>{item}</NativeSelectOption>
              ))}
            </NativeSelect>
          </Field>
          <Field>
            <FieldLabel htmlFor="max">{t.products.max}</FieldLabel>
            <NativeSelect
              id="max"
              className="w-full"
              value={max || ""}
              onChange={(event) => set("max", event.target.value)}
            >
              <NativeSelectOption value="">
                {t.products.anyPrice}
              </NativeSelectOption>
              {MILLIONS.map((n) => (
                <NativeSelectOption key={n} value={n}>
                  {fmt(t.products.upTo, { n })}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </Field>
          <Field>
            <FieldLabel htmlFor="sort">{t.products.sort}</FieldLabel>
            <NativeSelect
              id="sort"
              className="w-full"
              value={sort}
              onChange={(event) => set("sort", event.target.value)}
            >
              {Object.entries(SORTS).map(([key, label]) => (
                <NativeSelectOption key={key} value={key}>
                  {label}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </Field>
          <Toggle
            className={filterClass}
            variant="outline"
            pressed={sale}
            onPressedChange={(on) => set("sale", on ? "1" : "")}
          >
            {t.products.onSale}
          </Toggle>
        </div>
      </div>
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {q && `${fmt(t.products.resultsFor, { q })}: `}
        {results.length === 1
          ? t.products.result
          : fmt(t.products.results, { n: num(results.length) })}
      </p>
      {results.length ? (
        <>
          <ProductGrid products={results.slice(0, shown)} />
          {results.length > shown && (
            <div className="flex flex-col items-center gap-2">
              <p className="text-sm text-muted-foreground">
                {fmt(t.products.shown, { n: shown, all: num(results.length) })}
              </p>
              <Button
                variant="secondary"
                className="h-11 w-full sm:w-60"
                onClick={() => set("show", String(shown + PAGE_SIZE))}
              >
                {t.products.more}
              </Button>
            </div>
          )}
        </>
      ) : (
        <Nothing
          icon={SearchIcon}
          title={t.products.empty}
          text={t.products.emptyText}
        >
          <Button size="lg" onClick={() => setParams({}, { replace: true })}>
            {t.products.clear}
          </Button>
        </Nothing>
      )}
    </Page>
  )
}
