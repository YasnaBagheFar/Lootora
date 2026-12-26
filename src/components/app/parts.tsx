import { useEffect, type ComponentProps, type ReactNode } from "react"
import type { VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { MinusIcon, PlusIcon, type LucideIcon } from "lucide-react"
import { Link } from "react-router"

import { Button, buttonVariants } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldTitle,
} from "@/components/ui/field"
import { RadioGroupItem } from "@/components/ui/radio-group"
import { fmt, t, toman } from "@/lib/i18n"
import { FREE_SHIPPING_FROM, MAX_PER_PRODUCT, type Totals } from "@/lib/shop"
import { setQty } from "@/lib/store"

/** For filter buttons in a row: they keep their width and show clearly if on. */
export const filterClass =
  "shrink-0 px-3 aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"

/** A link that looks like a button. */
export function LinkButton({
  variant,
  size,
  className,
  ...props
}: ComponentProps<typeof Link> & VariantProps<typeof buttonVariants>) {
  return (
    <Link
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
}

export function Page({
  title,
  text,
  action,
  narrow,
  children,
}: {
  title: string
  text?: string
  action?: ReactNode
  narrow?: boolean
  children: ReactNode
}) {
  useEffect(() => {
    document.title = `${title} | ${t.brand}`
  }, [title])
  return (
    <div
      className={cn(
        "mx-auto flex w-full flex-col gap-6",
        narrow ? "max-w-2xl" : "max-w-6xl"
      )}
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="font-heading text-2xl font-semibold sm:text-3xl">
            {title}
          </h1>
          {text && <p className="text-muted-foreground">{text}</p>}
        </div>
        {action}
      </div>
      {children}
    </div>
  )
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="font-heading text-lg font-semibold">{children}</h2>
}

export function Nothing({
  icon: Icon,
  title,
  text,
  children,
}: {
  icon: LucideIcon
  title: string
  text: string
  children?: ReactNode
}) {
  return (
    <Empty className="border py-12">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon />
        </EmptyMedia>
        <EmptyTitle className="text-base">{title}</EmptyTitle>
        <EmptyDescription>{text}</EmptyDescription>
      </EmptyHeader>
      {children && <EmptyContent>{children}</EmptyContent>}
    </Empty>
  )
}

/** A radio button as a card. The whole card can be tapped. */
export function Choice({
  id,
  value,
  title,
  text,
}: {
  id: string
  value: string
  title: string
  text?: string
}) {
  return (
    <FieldLabel htmlFor={id}>
      <Field orientation="horizontal">
        <FieldContent>
          <FieldTitle>{title}</FieldTitle>
          {text && <FieldDescription>{text}</FieldDescription>}
        </FieldContent>
        <RadioGroupItem value={value} id={id} />
      </Field>
    </FieldLabel>
  )
}

export function Quantity({
  id,
  name,
  qty,
}: {
  id: string
  name: string
  qty: number
}) {
  return (
    <div className="flex items-center gap-1">
      <Button
        variant="outline"
        size="icon-lg"
        aria-label={fmt(t.basket.less, { name })}
        disabled={qty <= 1}
        onClick={() => setQty(id, qty - 1)}
      >
        <MinusIcon />
      </Button>
      <span className="w-8 text-center tabular-nums" aria-live="polite">
        {qty}
      </span>
      <Button
        variant="outline"
        size="icon-lg"
        aria-label={fmt(t.basket.more, { name })}
        disabled={qty >= MAX_PER_PRODUCT}
        onClick={() => setQty(id, qty + 1)}
      >
        <PlusIcon />
      </Button>
    </div>
  )
}

export function TotalsList({
  totals,
  code,
  hint,
}: {
  totals: Totals
  code: string | null
  hint?: boolean
}) {
  const goods = totals.price - totals.discount
  return (
    <div className="flex flex-col gap-3">
      <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-2 text-sm tabular-nums [&_dd]:text-right [&_dt]:text-muted-foreground">
        <dt>{t.totals.price}</dt>
        <dd>{toman(totals.price)}</dd>
        {totals.discount > 0 && (
          <>
            <dt>{t.totals.discount}</dt>
            <dd className="text-sale">−{toman(totals.discount)}</dd>
          </>
        )}
        {code && totals.codeDiscount > 0 && (
          <>
            <dt>{fmt(t.totals.code, { code })}</dt>
            <dd className="text-sale">−{toman(totals.codeDiscount)}</dd>
          </>
        )}
        <dt>{t.totals.shipping}</dt>
        <dd>{totals.shipping ? toman(totals.shipping) : t.totals.free}</dd>
        <dt className="border-t pt-3 text-base font-semibold text-foreground!">
          {t.totals.total}
        </dt>
        <dd className="border-t pt-3 text-base font-semibold">
          {toman(totals.total)}
        </dd>
      </dl>
      {hint && totals.shipping > 0 && (
        <p className="text-sm text-muted-foreground">
          {fmt(t.totals.freeFrom, {
            n: (FREE_SHIPPING_FROM - goods).toLocaleString("en-US"),
          })}
        </p>
      )}
    </div>
  )
}
