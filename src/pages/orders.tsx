import { useState } from "react"
import { cn } from "cn"
import {
  CheckIcon,
  HouseIcon,
  PackageIcon,
  PackageSearchIcon,
  ReceiptTextIcon,
  TruckIcon,
} from "lucide-react"
import { Link, useParams, useSearchParams } from "react-router"

import { FeedbackDialog } from "@/components/app/feedback-dialog"
import {
  Choice,
  filterClass,
  LinkButton,
  Nothing,
  Page,
  SectionTitle,
  TotalsList,
} from "@/components/app/parts"
import { ProductPhoto } from "@/components/app/product-parts"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { RadioGroup } from "@/components/ui/radio-group"
import { toast } from "@/components/ui/toast"
import { Toggle } from "@/components/ui/toggle"
import { dayText, fmt, t, toman } from "@/lib/i18n"
import { findProduct, findProducts, type Product } from "@/lib/shop"
import {
  changeOrder,
  useStore,
  type Order,
  type ReturnReason,
} from "@/lib/store"

const DELIVERED = 3
const STEP_ICONS = [ReceiptTextIcon, PackageIcon, TruckIcon, HouseIcon]

const STATUSES = ["active", "delivered", "returned", "cancelled"] as const
export type OrderStatus = (typeof STATUSES)[number]

export function orderStatus(order: Order): OrderStatus {
  return order.ended ?? (order.step === DELIVERED ? "delivered" : "active")
}

export function OrderList({ orders }: { orders: Order[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {orders.map((order) => {
        const count = order.lines.reduce((sum, line) => sum + line.qty, 0)
        const status = orderStatus(order)
        return (
          <li key={order.id}>
            <Card className="relative hover:ring-primary/60">
              <CardContent className="flex items-center gap-4">
                <div className="flex -space-x-4">
                  {findProducts(order.lines.map((line) => line.id))
                    .slice(0, 3)
                    .map((product) => (
                      <ProductPhoto
                        key={product.id}
                        product={product}
                        className="size-14 rounded-lg border"
                      />
                    ))}
                </div>
                <div className="min-w-0 flex-1 text-sm">
                  <Link
                    to={`/orders/${order.id}`}
                    className="font-semibold outline-none after:absolute after:inset-0 focus-visible:underline"
                  >
                    {fmt(t.orders.one, { id: order.id })}
                  </Link>
                  <p className="text-muted-foreground">
                    {count === 1
                      ? t.orders.countOne
                      : fmt(t.orders.count, { n: count })}
                    , {toman(order.totals.total)}
                  </p>
                </div>
                <Badge variant={status === "active" ? "default" : "secondary"}>
                  {status === "active"
                    ? t.orders.steps[order.step]
                    : t.orders[status]}
                </Badge>
              </CardContent>
            </Card>
          </li>
        )
      })}
    </ul>
  )
}

export function OrdersPage() {
  const { orders } = useStore()
  const [params, setParams] = useSearchParams()
  const status = params.get("status")
  const shown = orders.filter(
    (order) => !status || orderStatus(order) === status
  )
  return (
    <Page title={t.orders.title}>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1">
        {[null, ...STATUSES].map((item) => (
          <Toggle
            className={filterClass}
            key={item}
            variant="outline"
            size="lg"
            pressed={status === item}
            onPressedChange={() =>
              setParams(item ? { status: item } : {}, { replace: true })
            }
          >
            {item ? t.orders[item] : t.products.all}
          </Toggle>
        ))}
      </div>
      {shown.length ? (
        <OrderList orders={shown} />
      ) : (
        <Nothing
          icon={PackageSearchIcon}
          title={t.orders.empty}
          text={t.orders.emptyText}
        >
          <LinkButton to="/products" size="lg">
            {t.wishlist.browse}
          </LinkButton>
        </Nothing>
      )}
    </Page>
  )
}

function Tracking({ order }: { order: Order }) {
  return (
    <ol className="flex flex-col">
      {t.orders.steps.map((name, index) => {
        const Icon = index < order.step ? CheckIcon : STEP_ICONS[index]
        const reached = index <= order.step
        const current = index === order.step
        return (
          <li
            key={name}
            aria-current={current ? "step" : undefined}
            className="relative flex gap-4 pb-6 last:pb-0"
          >
            {index < DELIVERED && (
              <span
                className={cn(
                  "absolute top-9 bottom-0 left-4.5 w-0.5 -translate-x-1/2",
                  index < order.step ? "bg-primary" : "bg-border"
                )}
              />
            )}
            <span
              className={cn(
                "flex size-9 shrink-0 items-center justify-center rounded-full [&_svg]:size-4",
                reached
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground"
              )}
            >
              <Icon />
            </span>
            <div className={cn("text-sm", !reached && "text-muted-foreground")}>
              <p className="font-semibold">
                {name}
                {current && (
                  <span className="sr-only"> ({t.orders.current})</span>
                )}
              </p>
              {reached && (
                <p className="text-muted-foreground">
                  {t.orders.stepText[index]}
                </p>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

function ReturnDialog({
  open,
  onOpenChange,
  onReturn,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onReturn: (reason: ReturnReason) => void
}) {
  const [reason, setReason] = useState<ReturnReason>("fit")
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t.orders.returnTitle}</DialogTitle>
        </DialogHeader>
        <RadioGroup
          aria-label={t.orders.returnTitle}
          value={reason}
          onValueChange={(value) => setReason(value as ReturnReason)}
        >
          {Object.entries(t.orders.reasons).map(([key, label]) => (
            <Choice key={key} id={`reason-${key}`} value={key} title={label} />
          ))}
        </RadioGroup>
        <DialogFooter>
          <Button size="lg" onClick={() => onReturn(reason)}>
            {t.orders.returnSend}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function OrderPage() {
  const { id } = useParams()
  const { orders, comments } = useStore()
  const [rating, setRating] = useState<Product | null>(null)
  const [cancelling, setCancelling] = useState(false)
  const [returning, setReturning] = useState(false)
  const order = orders.find((item) => item.id === id)

  if (!order) {
    return (
      <Nothing
        icon={PackageSearchIcon}
        title={t.orders.notFound}
        text={t.orders.notFoundText}
      >
        <LinkButton to="/orders" size="lg">
          {t.orders.title}
        </LinkButton>
      </Nothing>
    )
  }

  const status = orderStatus(order)

  function nextStep(current: Order) {
    const step = current.step + 1
    changeOrder(current.id, { step })
    if (step === DELIVERED)
      toast.add({ title: t.orders.nowDelivered, type: "success" })
  }

  return (
    <Page
      title={fmt(t.orders.one, { id: order.id })}
      action={
        <Badge variant={status === "active" ? "default" : "secondary"}>
          {t.orders[status]}
        </Badge>
      }
    >
      <div className="grid items-start gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{t.orders.tracking}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            {order.ended === "cancelled" ? (
              <p>{t.orders.cancelledText}</p>
            ) : (
              <Tracking order={order} />
            )}
            {order.ended === "returned" && order.reason && (
              <p>
                {fmt(t.orders.returnedText, {
                  reason: t.orders.reasons[order.reason],
                })}
              </p>
            )}
            {status === "active" && (
              <div className="flex flex-col gap-2 border-t pt-4">
                <p className="text-sm text-muted-foreground">
                  {t.orders.demoText}
                </p>
                <Button
                  variant="secondary"
                  className="h-11"
                  onClick={() => nextStep(order)}
                >
                  {t.orders.demoStep}
                </Button>
                {order.step < 2 && (
                  <Button
                    variant="ghost"
                    className="h-11"
                    onClick={() => setCancelling(true)}
                  >
                    {t.orders.cancel}
                  </Button>
                )}
              </div>
            )}
            {status === "delivered" && (
              <Button
                variant="outline"
                className="h-11"
                onClick={() => setReturning(true)}
              >
                {t.orders.return}
              </Button>
            )}
          </CardContent>
        </Card>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>{t.orders.invoice}</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <ul className="flex flex-col gap-4">
                {order.lines.map((line) => {
                  const product = findProduct(line.id)
                  if (!product) return null
                  const comment = comments.find(
                    (item) => item.productId === line.id
                  )
                  return (
                    <li key={line.id} className="flex items-center gap-3">
                      <ProductPhoto
                        product={product}
                        className="size-16 shrink-0 rounded-lg"
                      />
                      <div className="flex min-w-0 flex-1 flex-col items-start gap-1 text-sm">
                        <Link
                          to={`/product/${product.id}`}
                          className="font-medium underline-offset-4 hover:underline"
                        >
                          {line.qty} × {product.name}
                        </Link>
                        <span className="text-muted-foreground tabular-nums">
                          {toman(line.price * line.qty)}
                        </span>
                        {(status === "delivered" || status === "returned") && (
                          <Button
                            variant={comment ? "ghost" : "default"}
                            size="lg"
                            onClick={() => setRating(product)}
                          >
                            {comment
                              ? fmt(t.orders.rated, { n: comment.stars })
                              : t.orders.rate}
                          </Button>
                        )}
                      </div>
                    </li>
                  )
                })}
              </ul>
              <div className="border-t pt-4">
                <TotalsList totals={order.totals} code={order.code} />
              </div>
            </CardContent>
          </Card>
          <section className="flex flex-col gap-1 text-sm">
            <SectionTitle>{t.orders.delivery}</SectionTitle>
            <p>
              {dayText(order.day)}, {order.time}
            </p>
            <p className="text-muted-foreground">
              {order.address.name}: {order.address.street}, {order.address.city}
            </p>
            <p className="text-muted-foreground">
              {t.orders.payment}: {t.payment[order.payment]}
            </p>
          </section>
        </div>
      </div>

      <FeedbackDialog product={rating} onClose={() => setRating(null)} />
      <ReturnDialog
        open={returning}
        onOpenChange={setReturning}
        onReturn={(reason) => {
          changeOrder(order.id, { ended: "returned", reason })
          setReturning(false)
        }}
      />
      <AlertDialog open={cancelling} onOpenChange={setCancelling}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t.orders.cancelTitle}</AlertDialogTitle>
            <AlertDialogDescription>
              {t.orders.cancelText}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t.orders.keep}</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                changeOrder(order.id, { ended: "cancelled" })
                setCancelling(false)
              }}
            >
              {t.orders.cancel}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Page>
  )
}
