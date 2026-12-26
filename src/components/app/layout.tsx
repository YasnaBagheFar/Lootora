import { useEffect } from "react"
import { cn } from "cn"
import {
  ArrowLeftIcon,
  HouseIcon,
  LayoutGridIcon,
  ShoppingCartIcon,
  UserRoundIcon,
} from "lucide-react"
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
  useNavigationType,
} from "react-router"

import { LinkButton } from "@/components/app/parts"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { t } from "@/lib/i18n"
import { CATEGORIES } from "@/lib/shop"
import { basketLines, useStore } from "@/lib/store"

const TABS = [
  { to: "/", label: t.nav.home, icon: HouseIcon },
  { to: "/products", label: t.nav.categories, icon: LayoutGridIcon },
  { to: "/basket", label: t.nav.basket, icon: ShoppingCartIcon },
  { to: "/profile", label: t.nav.profile, icon: UserRoundIcon },
]

const LINKS = [
  { to: "/products", label: t.nav.categories },
  { to: "/finder", label: t.nav.finder },
  { to: "/compare", label: t.nav.compare },
  { to: "/wishlist", label: t.nav.wishlist },
  { to: "/support", label: t.nav.support },
]

function BasketCount({ className }: { className?: string }) {
  const count = basketLines(useStore().basket).reduce(
    (sum, line) => sum + line.qty,
    0
  )
  if (!count) return null
  return (
    <Badge className={cn("h-4 min-w-4 px-1 tabular-nums", className)}>
      {count}
    </Badge>
  )
}

function Brand() {
  return (
    <Link
      to="/"
      aria-label={`${t.brand}, ${t.nav.home}`}
      className="rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <img src="./logo-light.svg" alt="" className="h-7 dark:hidden" />
      <img src="./logo-dark.svg" alt="" className="hidden h-7 dark:block" />
    </Link>
  )
}

function Header() {
  const { pathname, key } = useLocation()
  const navigate = useNavigate()
  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto grid h-14 max-w-6xl grid-cols-[1fr_auto_1fr] items-center gap-4 px-4 md:grid-cols-[auto_1fr_auto]">
        <div className="md:hidden">
          {pathname !== "/" && (
            <Button
              variant="ghost"
              size="icon-lg"
              aria-label={t.nav.back}
              onClick={() => (key === "default" ? navigate("/") : navigate(-1))}
            >
              <ArrowLeftIcon />
            </Button>
          )}
        </div>
        <Brand />
        <nav
          aria-label={t.nav.main}
          className="hidden items-center gap-1 md:flex"
        >
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className="rounded-lg px-3 py-2 text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-[current=page]:text-primary"
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex justify-end gap-1">
          <LinkButton
            to="/basket"
            variant="ghost"
            size="lg"
            className="relative hidden md:inline-flex"
          >
            <ShoppingCartIcon />
            {t.nav.basket}
            <BasketCount />
          </LinkButton>
          <LinkButton
            to="/profile"
            variant="ghost"
            size="icon-lg"
            aria-label={t.nav.profile}
          >
            <UserRoundIcon />
          </LinkButton>
        </div>
      </div>
    </header>
  )
}

function Footer() {
  const link =
    "w-fit rounded-sm py-1 text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
  return (
    <footer className="mt-12 border-t bg-card pb-20 md:pb-0">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-4 py-8 text-sm md:grid-cols-4">
        <div className="col-span-2 flex flex-col gap-2">
          <h2 className="font-heading font-semibold">{t.footer.about}</h2>
          <p className="max-w-prose text-muted-foreground">
            {t.footer.aboutText}
          </p>
          <p className="max-w-prose text-muted-foreground">{t.footer.demo}</p>
        </div>
        <nav aria-label={t.footer.shop} className="flex flex-col">
          <h2 className="mb-1 font-heading font-semibold">{t.footer.shop}</h2>
          {CATEGORIES.map((category) => (
            <Link
              key={category}
              to={`/products?category=${category}`}
              className={link}
            >
              {t.categories[category]}
            </Link>
          ))}
        </nav>
        <nav aria-label={t.footer.help} className="flex flex-col">
          <h2 className="mb-1 font-heading font-semibold">{t.footer.help}</h2>
          <Link to="/finder" className={link}>
            {t.nav.finder}
          </Link>
          <Link to="/compare" className={link}>
            {t.nav.compare}
          </Link>
          <Link to="/orders" className={link}>
            {t.home.orderStatus}
          </Link>
          <Link to="/support" className={link}>
            {t.nav.support}
          </Link>
        </nav>
      </div>
    </footer>
  )
}

export function Layout() {
  const { pathname } = useLocation()
  const navigation = useNavigationType()

  // A new page starts at the top. Going back keeps the browser's place.
  useEffect(() => {
    if (navigation !== "POP") window.scrollTo(0, 0)
  }, [pathname, navigation])

  return (
    <div className="flex min-h-svh flex-col">
      <Button
        variant="default"
        className="sr-only z-50 focus:not-sr-only focus:absolute focus:m-2 focus:px-3 focus:py-2"
        onClick={() => document.getElementById("content")?.focus()}
      >
        {t.nav.skip}
      </Button>
      <Header />
      <main
        id="content"
        tabIndex={-1}
        className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 outline-none"
      >
        <Outlet />
      </main>
      <Footer />
      <nav
        aria-label={t.nav.main}
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t bg-card pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        {TABS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className="flex h-14 flex-col items-center justify-center gap-0.5 text-xs text-muted-foreground outline-none focus-visible:bg-accent aria-[current=page]:text-primary"
          >
            <span className="relative">
              <Icon className="size-5" />
              {to === "/basket" && (
                <BasketCount className="absolute -top-2 left-3" />
              )}
            </span>
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
