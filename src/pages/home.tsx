import { useEffect, useState, type FormEvent } from "react"
import {
  ArrowRightIcon,
  GitCompareArrowsIcon,
  HeadsetIcon,
  HeartIcon,
  PackageIcon,
  RotateCcwIcon,
  SearchIcon,
  SparklesIcon,
} from "lucide-react"
import { Link, useNavigate } from "react-router"

import { LinkButton, SectionTitle } from "@/components/app/parts"
import { ProductGrid } from "@/components/app/product-parts"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"
import { fmt, t } from "@/lib/i18n"
import { findProduct, NEWS, PRODUCTS } from "@/lib/shop"
import { useStore } from "@/lib/store"

function NewsBanner() {
  const [api, setApi] = useState<CarouselApi>()
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    if (!api) return
    const onSelect = () => setCurrent(api.selectedScrollSnap())
    api.on("select", onSelect)
    return () => {
      api.off("select", onSelect)
    }
  }, [api])

  return (
    <section
      aria-label={t.home.newsLabel}
      className="relative -mx-4 -mt-6 overflow-hidden bg-cover bg-center sm:mx-0 sm:mt-0 sm:rounded-2xl"
      style={{ backgroundImage: "url(./hero.jpg)" }}
    >
      {/* The photo is dark, so this part always uses the dark colors. */}
      <div className="dark bg-linear-to-t from-background via-background/40 to-transparent text-foreground">
        <Carousel setApi={setApi}>
          <CarouselContent>
            {NEWS.map((article) => (
              <CarouselItem key={article.id}>
                <Link
                  to={`/news/${article.id}`}
                  className="flex min-h-60 flex-col items-start justify-end gap-2 p-4 pb-10 outline-none focus-visible:underline sm:min-h-80 sm:p-8 sm:pb-12"
                >
                  <Badge>{t.home.newsLabel}</Badge>
                  <h2 className="font-heading text-2xl font-semibold sm:text-4xl">
                    {article.title}
                  </h2>
                  <p className="text-sm sm:text-base">{article.summary}</p>
                </Link>
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
        <div className="absolute bottom-1 left-2 flex sm:left-6">
          {NEWS.map((article, index) => (
            <button
              key={article.id}
              type="button"
              aria-label={fmt(t.home.slide, { n: index + 1 })}
              aria-current={index === current}
              onClick={() => api?.scrollTo(index)}
              className="group p-2.5 outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="block h-2 w-2 rounded-full bg-foreground/50 transition-all group-aria-[current=true]:w-6 group-aria-[current=true]:bg-primary" />
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}

function Search() {
  const navigate = useNavigate()
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const q = String(new FormData(event.currentTarget).get("q")).trim()
    navigate(q ? `/products?q=${encodeURIComponent(q)}` : "/products")
  }
  return (
    <form role="search" onSubmit={submit}>
      <InputGroup className="h-12 rounded-full px-1">
        <InputGroupAddon>
          <SearchIcon />
        </InputGroupAddon>
        <InputGroupInput
          name="q"
          type="search"
          enterKeyHint="search"
          aria-label={t.home.search}
          placeholder={t.home.search}
        />
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            type="submit"
            variant="default"
            size="sm"
            className="rounded-full"
          >
            {t.home.searchButton}
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </form>
  )
}

/** Categories people looked at, saved or put in the basket come first. */
function useSuggestions() {
  const { seen, wishlist, basket } = useStore()
  const interest: string[] = [
    ...Object.keys(basket),
    ...wishlist,
    ...seen,
  ].flatMap((id) => findProduct(id)?.category ?? [])
  const rank = (category: string) => {
    const index = interest.indexOf(category)
    return index < 0 ? interest.length : index
  }
  return PRODUCTS.filter((product) => !product.isNew)
    .sort((a, b) => rank(a.category) - rank(b.category))
    .slice(0, 10)
}

const HELP = [
  { to: "/support", label: t.home.support, icon: HeadsetIcon },
  { to: "/orders", label: t.home.orderStatus, icon: PackageIcon },
  { to: "/support#returns", label: t.home.returns, icon: RotateCcwIcon },
]

export function HomePage() {
  const suggestions = useSuggestions()
  useEffect(() => {
    document.title = `${t.brand}: gaming gear made simple`
  }, [])

  return (
    <div className="flex flex-col gap-8">
      <h1 className="sr-only">{t.brand}</h1>
      <div className="flex flex-col gap-4">
        <NewsBanner />
        <Search />
        <Card className="relative flex-row items-center gap-4 border-2 border-primary/60 bg-accent p-4 ring-0">
          <SparklesIcon className="size-7 shrink-0 text-primary" />
          <div className="flex-1">
            <h2 className="font-heading font-semibold">{t.home.finderTitle}</h2>
            <p className="text-sm text-muted-foreground">{t.home.finderText}</p>
          </div>
          <LinkButton
            to="/finder"
            size="lg"
            className="px-4 after:absolute after:inset-0"
          >
            {t.home.start}
          </LinkButton>
        </Card>
        <div className="grid grid-cols-2 gap-3">
          <LinkButton to="/compare" variant="secondary" className="h-12">
            <GitCompareArrowsIcon className="text-primary" />
            {t.home.compare}
          </LinkButton>
          <LinkButton to="/wishlist" variant="secondary" className="h-12">
            <HeartIcon className="text-sale" />
            {t.home.wishlist}
          </LinkButton>
        </div>
      </div>

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <SectionTitle>{t.home.newItems}</SectionTitle>
          <LinkButton to="/products" variant="link" size="lg">
            {t.home.seeAll}
            <ArrowRightIcon />
          </LinkButton>
        </div>
        <ProductGrid products={PRODUCTS.filter((product) => product.isNew)} />
      </section>

      <section className="flex flex-col gap-3">
        <SectionTitle>{t.home.youMayLike}</SectionTitle>
        <ProductGrid products={suggestions} />
      </section>

      <section className="flex flex-col gap-3">
        <SectionTitle>{t.home.blog}</SectionTitle>
        <div className="grid gap-3 sm:grid-cols-3">
          {NEWS.map((article) => (
            <Card key={article.id} className="relative hover:ring-primary/60">
              <CardHeader>
                <CardTitle>
                  <Link
                    to={`/news/${article.id}`}
                    className="outline-none after:absolute after:inset-0 focus-visible:underline"
                  >
                    {article.title}
                  </Link>
                </CardTitle>
                <CardDescription>{article.summary}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-3 gap-3">
        {HELP.map(({ to, label, icon: Icon }) => (
          <LinkButton
            key={to}
            to={to}
            variant="ghost"
            className="h-auto flex-col gap-2 py-3 text-center whitespace-normal"
          >
            <span className="flex size-12 items-center justify-center rounded-full bg-secondary">
              <Icon className="size-5 text-primary" />
            </span>
            {label}
          </LinkButton>
        ))}
      </div>
    </div>
  )
}
