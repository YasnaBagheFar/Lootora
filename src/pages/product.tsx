import { useEffect } from "react"
import {
  CircleHelpIcon,
  ExternalLinkIcon,
  GitCompareArrowsIcon,
  MessageSquareIcon,
  ShoppingCartIcon,
} from "lucide-react"
import { Link, useParams } from "react-router"

import { Nothing, Page, SectionTitle } from "@/components/app/parts"
import {
  Price,
  ProductGrid,
  ProductPhoto,
  Rating,
  useAddToBasket,
  useToggleCompare,
  WishButton,
} from "@/components/app/product-parts"
import { Stars } from "@/components/app/stars"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import { fmt, t } from "@/lib/i18n"
import {
  findProduct,
  PRODUCTS,
  salePercent,
  SPEC_KEYS,
  sourceUrl,
  type Product,
  type SpecKey,
} from "@/lib/shop"
import { markSeen, useStore } from "@/lib/store"
import { NotFoundPage } from "@/pages/not-found"

function SpecHelp({ spec }: { spec: SpecKey }) {
  const [name, help] = t.specs[spec]
  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={fmt(t.product.specHelp, { name })}
          />
        }
      >
        <CircleHelpIcon className="text-muted-foreground" />
      </PopoverTrigger>
      <PopoverContent>
        <PopoverTitle>{name}</PopoverTitle>
        <PopoverDescription>{help}</PopoverDescription>
      </PopoverContent>
    </Popover>
  )
}

function Specs({ product }: { product: Product }) {
  const keys = SPEC_KEYS.filter((key) => product.specs[key])
  return (
    <section className="flex flex-col gap-2">
      <SectionTitle>{t.product.specs}</SectionTitle>
      {!keys.length && (
        <p className="text-sm text-muted-foreground">{t.product.noSpecs}</p>
      )}
      <dl className="divide-y rounded-xl border bg-card empty:hidden">
        {keys.map((key) => (
          <div
            key={key}
            className="grid min-h-11 grid-cols-2 items-center gap-3 px-4 py-1.5 text-sm"
          >
            <dt className="flex items-center gap-1 text-muted-foreground">
              {t.specs[key][0]}
              <SpecHelp spec={key} />
            </dt>
            <dd className="font-medium">{product.specs[key]}</dd>
          </div>
        ))}
      </dl>
      <p className="text-xs text-muted-foreground">
        {t.product.checked}.{" "}
        <a
          href={sourceUrl(product)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 underline underline-offset-4 hover:text-foreground"
        >
          {t.product.source}
          <ExternalLinkIcon className="size-3" />
        </a>
      </p>
    </section>
  )
}

export function ProductPage() {
  const product = findProduct(useParams().id ?? "")
  const { basket, compare, comments, profile } = useStore()
  const add = useAddToBasket()
  const toggleCompare = useToggleCompare()
  const id = product?.id

  useEffect(() => {
    if (id) markSeen(id)
  }, [id])

  if (!product) return <NotFoundPage />

  const comparing = compare.includes(product.id)
  const inBasket = basket[product.id] ?? 0
  const comment = comments.find((item) => item.productId === product.id)
  const similar = PRODUCTS.filter(
    (item) => item.category === product.category && item.id !== product.id
  )
    .sort(
      (a, b) =>
        Math.abs(a.price - product.price) - Math.abs(b.price - product.price)
    )
    .slice(0, 10)
  const sale = salePercent(product)

  return (
    <div className="flex flex-col gap-4">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink render={<Link to="/" />}>
              {t.nav.home}
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink
              render={<Link to={`/products?category=${product.category}`} />}
            >
              {t.categories[product.category]}
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{product.name}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <Page title={product.name} text={product.summary}>
        <div className="grid items-start gap-6 md:grid-cols-2">
          <div className="relative">
            <ProductPhoto
              key={product.id}
              product={product}
              className="w-full rounded-2xl"
            />
            <WishButton product={product} className="absolute top-3 right-3" />
          </div>
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline">{product.brand}</Badge>
                {sale > 0 && (
                  <Badge variant="secondary" className="text-sale">
                    {fmt(t.product.sale, { n: sale })}
                  </Badge>
                )}
                <Rating product={product} />
              </div>
              <Price product={product} large />
              <div className="grid gap-2 sm:grid-cols-2">
                <Button className="h-11" onClick={() => add(product)}>
                  <ShoppingCartIcon />
                  {t.product.add}
                </Button>
                <Button
                  variant="outline"
                  className="h-11"
                  aria-pressed={comparing}
                  onClick={() => toggleCompare(product, comparing)}
                >
                  <GitCompareArrowsIcon />
                  {comparing ? t.product.comparing : t.product.compare}
                </Button>
              </div>
              {inBasket > 0 && (
                <p className="text-sm text-muted-foreground">
                  {fmt(t.product.inBasket, { n: inBasket })}.{" "}
                  <Link
                    to="/basket"
                    className="text-primary underline underline-offset-4"
                  >
                    {t.product.openBasket}
                  </Link>
                </p>
              )}
            </div>
            <Specs product={product} />
          </div>
        </div>

        <section className="flex flex-col gap-3">
          <SectionTitle>{t.product.comments}</SectionTitle>
          {comment ? (
            <Card>
              <CardContent className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium">
                    {profile.name || t.product.you}
                  </span>
                  <Stars value={comment.stars} />
                </div>
                {comment.text && (
                  <p className="wrap-anywhere whitespace-pre-line">
                    {comment.text}
                  </p>
                )}
              </CardContent>
            </Card>
          ) : (
            <Nothing
              icon={MessageSquareIcon}
              title={t.product.noComments}
              text={t.product.noCommentsText}
            />
          )}
        </section>

        <section className="flex flex-col gap-3">
          <SectionTitle>{t.product.similar}</SectionTitle>
          <ProductGrid products={similar} />
        </section>
      </Page>
    </div>
  )
}
