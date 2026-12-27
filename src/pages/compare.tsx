import { useState } from "react"
import {
  GitCompareArrowsIcon,
  SearchIcon,
  ShoppingCartIcon,
  XIcon,
} from "lucide-react"
import { Link } from "react-router"

import { Nothing, Page } from "@/components/app/parts"
import {
  Price,
  ProductPhoto,
  Rating,
  useAddToBasket,
} from "@/components/app/product-parts"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { fmt, t, toman } from "@/lib/i18n"
import {
  findProducts,
  MAX_COMPARE,
  PRODUCTS,
  searchProducts,
  SPEC_KEYS,
} from "@/lib/shop"
import { setCompare, toggleCompare, useStore } from "@/lib/store"

function AddProduct({ ids }: { ids: string[] }) {
  const [query, setQuery] = useState("")
  const category = findProducts(ids)[0]?.category
  // Products of the kind you already compare come first.
  const matches = query.trim()
    ? searchProducts(PRODUCTS, query)
        .filter((product) => !ids.includes(product.id))
        .sort(
          (a, b) =>
            Number(b.category === category) - Number(a.category === category)
        )
        .slice(0, 6)
    : []

  return (
    <Field className="max-w-md">
      <FieldLabel htmlFor="add">{t.compare.addLabel}</FieldLabel>
      <InputGroup className="h-11">
        <InputGroupAddon>
          <SearchIcon />
        </InputGroupAddon>
        <InputGroupInput
          id="add"
          type="search"
          autoComplete="off"
          value={query}
          placeholder={t.compare.search}
          onChange={(event) => setQuery(event.target.value)}
        />
      </InputGroup>
      <div aria-live="polite">
        {matches.length > 0 && (
          <ul className="flex flex-col gap-1 rounded-xl border bg-card p-1">
            {matches.map((product) => (
              <li key={product.id}>
                <Button
                  variant="ghost"
                  className="h-auto min-h-11 w-full justify-start gap-3 py-1.5 text-left whitespace-normal"
                  onClick={() => {
                    toggleCompare(product.id)
                    setQuery("")
                  }}
                >
                  <ProductPhoto
                    product={product}
                    className="size-11 shrink-0 rounded-md p-0.5"
                  />
                  <span className="flex min-w-0 flex-col">
                    <span className="wrap-anywhere">{product.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {t.categoryOne[product.category]}, {toman(product.price)}
                    </span>
                  </span>
                </Button>
              </li>
            ))}
          </ul>
        )}
        {query.trim() && !matches.length && (
          <p className="text-sm text-muted-foreground">{t.compare.noMatch}</p>
        )}
      </div>
    </Field>
  )
}

export function ComparePage() {
  const add = useAddToBasket()
  const { compare } = useStore()
  const products = findProducts(compare)
  const several = products.length > 1
  const lowest = Math.min(...products.map((product) => product.price))
  const best = Math.max(...products.map((product) => product.rating?.score ?? 0))
  const rowHead =
    "sticky left-0 z-10 w-28 bg-card align-top whitespace-normal text-muted-foreground"
  const cell = "min-w-36 align-top whitespace-normal"

  return (
    <Page
      title={t.compare.title}
      text={fmt(t.compare.text, { n: MAX_COMPARE })}
      action={
        products.length > 0 && (
          <Button variant="outline" size="lg" onClick={() => setCompare([])}>
            {t.compare.clear}
          </Button>
        )
      }
    >
      {products.length < MAX_COMPARE && <AddProduct ids={compare} />}
      {products.length ? (
        <div className="overflow-hidden rounded-xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className={rowHead} />
                {products.map((product) => (
                  <TableHead key={product.id} scope="col" className={cell}>
                    <div className="flex flex-col gap-2 py-3">
                      <div className="relative w-full max-w-40">
                        <ProductPhoto
                          product={product}
                          className="w-full rounded-lg"
                        />
                        <Button
                          variant="secondary"
                          size="icon"
                          className="absolute top-1 right-1 rounded-full"
                          aria-label={fmt(t.compare.remove, {
                            name: product.name,
                          })}
                          onClick={() => toggleCompare(product.id)}
                        >
                          <XIcon />
                        </Button>
                      </div>
                      <Link
                        to={`/product/${product.id}`}
                        className="font-semibold underline-offset-4 hover:underline"
                      >
                        {product.name}
                      </Link>
                      <Button
                        size="lg"
                        className="h-auto min-h-9 w-full max-w-40 py-1.5 whitespace-normal"
                        onClick={() => add(product)}
                      >
                        <ShoppingCartIcon />
                        {t.product.add}
                      </Button>
                    </div>
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableHead scope="row" className={rowHead}>
                  {t.compare.price}
                </TableHead>
                {products.map((product) => (
                  <TableCell key={product.id} className={cell}>
                    <Price product={product} />
                    {several && product.price === lowest && (
                      <Badge className="mt-1">{t.compare.best}</Badge>
                    )}
                  </TableCell>
                ))}
              </TableRow>
              <TableRow>
                <TableHead scope="row" className={rowHead}>
                  {t.compare.rating}
                </TableHead>
                {products.map((product) => (
                  <TableCell key={product.id} className={cell}>
                    {product.rating ? (
                      <Rating product={product} />
                    ) : (
                      <span className="text-muted-foreground">
                        {t.compare.none}
                      </span>
                    )}
                    {several && product.rating?.score === best && (
                      <Badge className="mt-1">{t.compare.bestRating}</Badge>
                    )}
                  </TableCell>
                ))}
              </TableRow>
              {SPEC_KEYS.filter((key) =>
                products.some((product) => product.specs[key])
              ).map((key) => (
                <TableRow key={key}>
                  <TableHead scope="row" className={rowHead}>
                    {t.specs[key][0]}
                  </TableHead>
                  {products.map((product) => (
                    <TableCell key={product.id} className={cell}>
                      {product.specs[key] ?? (
                        <span className="text-muted-foreground">
                          {t.compare.none}
                        </span>
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <Nothing
          icon={GitCompareArrowsIcon}
          title={t.compare.empty}
          text={t.compare.emptyText}
        />
      )}
    </Page>
  )
}
