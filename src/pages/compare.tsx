import { GitCompareArrowsIcon, ShoppingCartIcon, XIcon } from "lucide-react"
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
  NativeSelect,
  NativeSelectOptGroup,
  NativeSelectOption,
} from "@/components/ui/native-select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { fmt, t } from "@/lib/i18n"
import {
  CATEGORIES,
  findProducts,
  MAX_COMPARE,
  PRODUCTS,
  SPEC_KEYS,
} from "@/lib/shop"
import { setCompare, toggleCompare, useStore } from "@/lib/store"

function AddProduct({ ids }: { ids: string[] }) {
  return (
    <Field className="max-w-sm">
      <FieldLabel htmlFor="add">{t.compare.addLabel}</FieldLabel>
      <NativeSelect
        id="add"
        className="w-full"
        value=""
        onChange={(event) => toggleCompare(event.target.value)}
      >
        <NativeSelectOption value="" disabled>
          {t.compare.choose}
        </NativeSelectOption>
        {CATEGORIES.map((category) => (
          <NativeSelectOptGroup key={category} label={t.categories[category]}>
            {PRODUCTS.filter(
              (product) =>
                product.category === category && !ids.includes(product.id)
            ).map((product) => (
              <NativeSelectOption key={product.id} value={product.id}>
                {product.name}
              </NativeSelectOption>
            ))}
          </NativeSelectOptGroup>
        ))}
      </NativeSelect>
    </Field>
  )
}

export function ComparePage() {
  const add = useAddToBasket()
  const { compare } = useStore()
  const products = findProducts(compare)
  const several = products.length > 1
  const lowest = Math.min(...products.map((product) => product.price))
  const best = Math.max(...products.map((product) => product.rating.score))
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
                    <Rating product={product} />
                    {several && product.rating.score === best && (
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
