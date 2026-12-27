import { useState } from "react"
import { cn } from "cn"
import {
  ArmchairIcon,
  CableIcon,
  Disc3Icon,
  GamepadIcon,
  Gamepad2Icon,
  HeadphonesIcon,
  HeartIcon,
  KeyboardIcon,
  LaptopIcon,
  MonitorIcon,
  MouseIcon,
  PcCaseIcon,
  SquareMousePointerIcon,
  StarIcon,
  type LucideIcon,
} from "lucide-react"
import { Link, useNavigate } from "react-router"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { toast } from "@/components/ui/toast"
import { fmt, num, t, toman } from "@/lib/i18n"
import {
  MAX_COMPARE,
  MAX_PER_PRODUCT,
  photoUrl,
  salePercent,
  type Category,
  type Product,
} from "@/lib/shop"
import { addToBasket, toggleCompare, toggleWish, useStore } from "@/lib/store"

export const CATEGORY_ICONS: Record<Category, LucideIcon> = {
  headset: HeadphonesIcon,
  mouse: MouseIcon,
  keyboard: KeyboardIcon,
  controller: GamepadIcon,
  game: Disc3Icon,
  console: Gamepad2Icon,
  monitor: MonitorIcon,
  laptop: LaptopIcon,
  pc: PcCaseIcon,
  chair: ArmchairIcon,
  mousepad: SquareMousePointerIcon,
  accessory: CableIcon,
}

/** The photo from Digikala, or the category symbol if it does not load. */
export function ProductPhoto({
  product,
  className,
}: {
  product: Product
  className?: string
}) {
  const [failed, setFailed] = useState(false)
  const Icon = CATEGORY_ICONS[product.category]
  if (failed) {
    return (
      <div
        role="img"
        aria-label={`${product.name}. ${t.product.noPhoto}`}
        className={cn(
          "flex aspect-square items-center justify-center bg-secondary text-primary",
          className
        )}
      >
        <Icon className="size-1/3" strokeWidth={1.25} />
      </div>
    )
  }
  return (
    <img
      src={photoUrl(product)}
      alt={product.name}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={cn("aspect-square bg-photo object-contain p-2", className)}
    />
  )
}

export function Price({
  product,
  large,
}: {
  product: Product
  large?: boolean
}) {
  return (
    <div className="flex flex-col tabular-nums">
      <span className={cn("font-semibold text-primary", large && "text-2xl")}>
        {toman(product.price)}
      </span>
      {product.listPrice && (
        <s
          className="text-xs text-muted-foreground"
          aria-label={fmt(t.product.was, { n: num(product.listPrice) })}
        >
          {toman(product.listPrice)}
        </s>
      )}
    </div>
  )
}

export function Rating({ product }: { product: Product }) {
  if (!product.rating) return null
  const { score, count } = product.rating
  const label = count
    ? fmt(t.product.ratingFrom, { score, count: num(count) })
    : fmt(t.product.ratingOnly, { score })
  return (
    <span
      className="flex items-center gap-1 text-xs text-muted-foreground"
      title={label}
    >
      <StarIcon className="size-3.5 fill-current text-sale" aria-hidden />
      <span aria-hidden>
        {score.toFixed(1)}
        {count ? ` (${num(count)})` : ""}
      </span>
      <span className="sr-only">{label}</span>
    </span>
  )
}

export function WishButton({
  product,
  className,
}: {
  product: Product
  className?: string
}) {
  const saved = useStore().wishlist.includes(product.id)
  return (
    <Button
      variant="secondary"
      size="icon-lg"
      aria-pressed={saved}
      aria-label={`${saved ? t.product.saved : t.product.save}: ${product.name}`}
      className={cn("rounded-full", className)}
      onClick={() => toggleWish(product.id)}
    >
      <HeartIcon className={cn(saved && "fill-current text-sale")} />
    </Button>
  )
}

export function useAddToBasket() {
  const navigate = useNavigate()
  return (product: Product) => {
    if (addToBasket(product.id)) {
      toast.add({
        title: t.product.added,
        description: product.name,
        type: "success",
        actionProps: {
          children: t.product.openBasket,
          onClick: () => navigate("/basket"),
        },
      })
    } else {
      toast.add({
        title: fmt(t.product.maxReached, { n: MAX_PER_PRODUCT }),
        type: "warning",
      })
    }
  }
}

export function useToggleCompare() {
  const navigate = useNavigate()
  return (product: Product, comparing: boolean) => {
    if (!toggleCompare(product.id)) {
      toast.add({
        title: fmt(t.product.compareFull, { n: MAX_COMPARE }),
        type: "warning",
        actionProps: {
          children: t.product.openCompare,
          onClick: () => navigate("/compare"),
        },
      })
    } else if (!comparing) {
      toast.add({
        title: t.product.compareAdded,
        description: product.name,
        type: "success",
        actionProps: {
          children: t.product.openCompare,
          onClick: () => navigate("/compare"),
        },
      })
    }
  }
}

export function ProductCard({
  product,
  note,
}: {
  product: Product
  note?: string
}) {
  const sale = salePercent(product)
  return (
    <Card className="relative h-full gap-0 overflow-hidden p-0 transition-shadow focus-within:ring-2 focus-within:ring-ring hover:ring-2 hover:ring-primary/60">
      <ProductPhoto product={product} className="w-full" />
      <WishButton product={product} className="absolute top-2 right-2 z-10" />
      <div className="absolute top-2 left-2 flex flex-col items-start gap-1">
        {sale > 0 && (
          <Badge variant="secondary" className="text-sale">
            {fmt(t.product.sale, { n: sale })}
          </Badge>
        )}
        {product.isNew && <Badge variant="secondary">{t.product.new}</Badge>}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-3">
        {note && <Badge>{note}</Badge>}
        <span className="text-xs text-muted-foreground">{product.brand}</span>
        <h3 className="leading-snug font-semibold">
          <Link
            to={`/product/${product.id}`}
            className="outline-none after:absolute after:inset-0"
          >
            {product.name}
          </Link>
        </h3>
        <p className="line-clamp-2 text-xs text-muted-foreground">
          {product.summary}
        </p>
        <Rating product={product} />
        <div className="mt-auto pt-1">
          <Price product={product} />
        </div>
      </div>
    </Card>
  )
}

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  )
}
