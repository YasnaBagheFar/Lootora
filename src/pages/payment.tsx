import { useState, type FormEvent } from "react"
import { CircleCheckIcon, CircleXIcon, PlusIcon } from "lucide-react"
import { Link, Navigate, useNavigate, useParams } from "react-router"

import {
  Choice,
  LinkButton,
  Page,
  SectionTitle,
  TotalsList,
} from "@/components/app/parts"
import { ProductPhoto } from "@/components/app/product-parts"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"
import { RadioGroup } from "@/components/ui/radio-group"
import { toast } from "@/components/ui/toast"
import { dayText, fmt, num, t } from "@/lib/i18n"
import { CODES, deliveryDays, getTotals } from "@/lib/shop"
import {
  basketLines,
  placeOrder,
  setCheckout,
  useStore,
  type PaymentMethod,
} from "@/lib/store"

function Discount({ code }: { code: string | null }) {
  const [open, setOpen] = useState(false)
  const [wrong, setWrong] = useState(false)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const entered = String(new FormData(event.currentTarget).get("code"))
      .trim()
      .toUpperCase()
    if (entered in CODES) {
      setCheckout({ code: entered })
      setWrong(false)
      toast.add({ title: t.payment.codeAdded, type: "success" })
    } else {
      setWrong(true)
    }
  }

  if (code) {
    return (
      <div className="flex items-center justify-between rounded-xl border px-4 py-2 text-sm">
        {fmt(t.totals.code, { code })}
        <Button
          variant="ghost"
          size="lg"
          onClick={() => setCheckout({ code: null })}
        >
          {t.payment.removeCode}
        </Button>
      </div>
    )
  }
  if (!open) {
    return (
      <Button
        variant="outline"
        size="lg"
        className="w-fit"
        onClick={() => setOpen(true)}
      >
        <PlusIcon />
        {t.payment.discount}
      </Button>
    )
  }
  return (
    <form onSubmit={submit}>
      <Field data-invalid={wrong}>
        <FieldLabel htmlFor="code">{t.payment.codeLabel}</FieldLabel>
        <InputGroup className="h-11">
          <InputGroupInput
            id="code"
            name="code"
            autoComplete="off"
            autoCapitalize="characters"
            aria-invalid={wrong}
            aria-describedby="code-hint"
          />
          <InputGroupAddon align="inline-end">
            <InputGroupButton type="submit" variant="secondary" size="sm">
              {t.payment.apply}
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
        <FieldDescription id="code-hint">{t.payment.codeHint}</FieldDescription>
        {wrong && <FieldError>{t.payment.badCode}</FieldError>}
      </Field>
    </form>
  )
}

export function PaymentPage() {
  const navigate = useNavigate()
  const { basket, checkout, addresses } = useStore()
  const [method, setMethod] = useState<PaymentMethod | "">("")
  const [tried, setTried] = useState(false)
  const [bank, setBank] = useState(false)
  // After ordering, the basket is empty but the thank-you page opens next.
  const [ordered, setOrdered] = useState(false)
  const lines = basketLines(basket)
  const address = addresses.find((item) => item.id === checkout.addressId)

  if (ordered) return null
  if (!lines.length) return <Navigate to="/basket" replace />
  if (
    !address ||
    !checkout.time ||
    !checkout.day ||
    !deliveryDays().includes(checkout.day)
  )
    return <Navigate to="/checkout/shipping" replace />

  const totals = getTotals(lines, checkout.code)

  function order(payment: PaymentMethod) {
    setOrdered(true)
    const placed = placeOrder(payment)
    navigate(placed ? `/checkout/thanks/${placed.id}` : "/basket", {
      replace: true,
    })
  }

  function pay() {
    setTried(true)
    if (method === "card") setBank(true)
    else if (method) order(method)
  }

  return (
    <Page title={t.payment.title} narrow>
      <FieldSet>
        <FieldLegend>{t.payment.choose}</FieldLegend>
        <RadioGroup
          aria-label={t.payment.choose}
          value={method}
          onValueChange={(value) => setMethod(value as PaymentMethod)}
        >
          <Choice
            id="card"
            value="card"
            title={t.payment.card}
            text={t.payment.cardText}
          />
          <Choice
            id="pos"
            value="pos"
            title={t.payment.pos}
            text={t.payment.posText}
          />
          <Choice
            id="cash"
            value="cash"
            title={t.payment.cash}
            text={t.payment.cashText}
          />
        </RadioGroup>
        {tried && !method && <FieldError>{t.payment.missing}</FieldError>}
      </FieldSet>

      <Discount code={checkout.code} />

      <section className="flex flex-col gap-3">
        <SectionTitle>{t.payment.detail}</SectionTitle>
        <Card>
          <CardContent className="flex flex-col gap-4">
            <ul className="grid gap-3 sm:grid-cols-2">
              {lines.map(({ product, qty }) => (
                <li key={product.id} className="flex items-center gap-3">
                  <ProductPhoto
                    product={product}
                    className="size-14 shrink-0 rounded-lg"
                  />
                  <span className="text-sm">
                    {qty} × {product.name}
                  </span>
                </li>
              ))}
            </ul>
            <div className="flex items-start justify-between gap-3 border-t pt-4 text-sm">
              <div>
                <p className="font-medium">
                  {fmt(t.payment.deliverTo, { place: address.name })}
                </p>
                <p className="text-muted-foreground">
                  {address.street}, {address.city}
                </p>
                <p className="text-muted-foreground">
                  {dayText(checkout.day)}, {checkout.time}
                </p>
              </div>
              <LinkButton to="/checkout/shipping" variant="ghost" size="lg">
                {t.payment.change}
              </LinkButton>
            </div>
            <div className="border-t pt-4">
              <TotalsList totals={totals} code={checkout.code} />
            </div>
          </CardContent>
        </Card>
      </section>

      <Button className="h-11" onClick={pay}>
        {method === "pos" || method === "cash"
          ? t.payment.order
          : fmt(t.payment.pay, { n: num(totals.total) })}
      </Button>

      <Dialog open={bank} onOpenChange={setBank}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t.payment.bankTitle}</DialogTitle>
            <DialogDescription>{t.payment.bankText}</DialogDescription>
          </DialogHeader>
          <p className="text-xl font-semibold tabular-nums">
            {fmt(t.product.price, { n: num(totals.total) })}
          </p>
          <DialogFooter>
            <Button
              variant="outline"
              size="lg"
              onClick={() => navigate("/checkout/failed")}
            >
              {t.payment.decline}
            </Button>
            <Button size="lg" onClick={() => order("card")}>
              {t.payment.approve}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Page>
  )
}

export function FailedPage() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-6 py-8 text-center">
      <CircleXIcon className="size-20 text-destructive" strokeWidth={1.25} />
      <div className="flex flex-col gap-2" role="alert">
        <h1 className="font-heading text-2xl font-semibold">
          {t.result.failed}
        </h1>
        <p className="text-muted-foreground">{t.result.failedText}</p>
      </div>
      <div className="flex w-full flex-col gap-2">
        <LinkButton to="/checkout/payment" replace className="h-11">
          {t.result.again}
        </LinkButton>
        <LinkButton to="/" variant="secondary" className="h-11">
          {t.result.home}
        </LinkButton>
      </div>
    </div>
  )
}

export function ThanksPage() {
  const { id } = useParams()
  const order = useStore().orders.find((item) => item.id === id)
  if (!order) return <Navigate to="/orders" replace />
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-6 py-8 text-center">
      <CircleCheckIcon className="size-20 text-primary" strokeWidth={1.25} />
      <div className="flex flex-col gap-2">
        <h1 className="font-heading text-2xl font-semibold">
          {t.result.thanks}
        </h1>
        <p>
          {fmt(t.result.thanksText, {
            id: order.id,
            date: dayText(order.day),
            time: order.time,
          })}
        </p>
        <p className="text-sm text-muted-foreground">{t.result.demo}</p>
      </div>
      <div className="flex w-full flex-col gap-2">
        <LinkButton to={`/orders/${order.id}`} className="h-11">
          {t.result.status}
        </LinkButton>
        <LinkButton to="/" variant="secondary" className="h-11">
          {t.result.home}
        </LinkButton>
      </div>
      <Link
        to="/products"
        className="text-sm text-primary underline underline-offset-4"
      >
        {t.basket.keep}
      </Link>
    </div>
  )
}
