import { useState, type FormEvent } from "react"
import {
  CircleXIcon,
  LogOutIcon,
  PackageCheckIcon,
  PackageIcon,
  PlusIcon,
  RotateCcwIcon,
  UserRoundIcon,
} from "lucide-react"

import { AddressDialog } from "@/components/app/address-dialog"
import { FeedbackDialog } from "@/components/app/feedback-dialog"
import { LinkButton, Page, SectionTitle } from "@/components/app/parts"
import { Stars } from "@/components/app/stars"
import { useTheme } from "@/components/theme-provider"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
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
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/toast"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { t } from "@/lib/i18n"
import { findProduct, type Product } from "@/lib/shop"
import {
  deleteAddress,
  deleteComment,
  deleteEverything,
  saveProfile,
  useStore,
  type Address,
} from "@/lib/store"
import { orderStatus } from "@/pages/orders"

const STATUS_LINKS = [
  { status: "active", icon: PackageIcon },
  { status: "delivered", icon: PackageCheckIcon },
  { status: "returned", icon: RotateCcwIcon },
  { status: "cancelled", icon: CircleXIcon },
] as const

function Addresses() {
  const { addresses } = useStore()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Address>()
  return (
    <div className="flex flex-col gap-3">
      {addresses.length === 0 && <p>{t.profile.noAddresses}</p>}
      <ul className="flex flex-col divide-y">
        {addresses.map((address) => (
          <li
            key={address.id}
            className="flex flex-wrap items-center justify-between gap-2 py-2"
          >
            <div>
              <p className="font-medium">{address.name}</p>
              <p className="text-muted-foreground">
                {address.street}, {address.city}
              </p>
            </div>
            <div className="flex gap-1">
              <Button
                variant="outline"
                size="lg"
                onClick={() => {
                  setEditing(address)
                  setOpen(true)
                }}
              >
                {t.address.edit}
              </Button>
              <Button
                variant="ghost"
                size="lg"
                onClick={() => {
                  deleteAddress(address.id)
                  toast.add({ title: t.address.deleted })
                }}
              >
                {t.address.delete}
              </Button>
            </div>
          </li>
        ))}
      </ul>
      <Button
        variant="secondary"
        size="lg"
        className="w-fit"
        onClick={() => {
          setEditing(undefined)
          setOpen(true)
        }}
      >
        <PlusIcon />
        {t.shipping.add}
      </Button>
      <AddressDialog
        open={open}
        onOpenChange={setOpen}
        address={editing}
        onSaved={() => toast.add({ title: t.address.saved, type: "success" })}
      />
    </div>
  )
}

function Comments() {
  const { comments } = useStore()
  const [editing, setEditing] = useState<Product | null>(null)
  if (!comments.length) return <p>{t.profile.noComments}</p>
  return (
    <>
      <ul className="flex flex-col divide-y">
        {comments.map((comment) => {
          const product = findProduct(comment.productId)
          if (!product) return null
          return (
            <li key={product.id} className="flex flex-col gap-2 py-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium">{product.name}</span>
                <Stars value={comment.stars} />
              </div>
              {comment.text && (
                <p className="wrap-anywhere whitespace-pre-line">
                  {comment.text}
                </p>
              )}
              <div className="flex gap-1">
                <LinkButton
                  to={`/product/${product.id}`}
                  variant="outline"
                  size="lg"
                  className="no-underline!"
                >
                  {t.profile.show}
                </LinkButton>
                <Button
                  variant="ghost"
                  size="lg"
                  onClick={() => setEditing(product)}
                >
                  {t.feedback.edit}
                </Button>
                <Button
                  variant="ghost"
                  size="lg"
                  onClick={() => deleteComment(product.id)}
                >
                  {t.feedback.delete}
                </Button>
              </div>
            </li>
          )
        })}
      </ul>
      <FeedbackDialog product={editing} onClose={() => setEditing(null)} />
    </>
  )
}

const DETAILS = [
  { key: "name", type: "text", auto: "name" },
  { key: "phone", type: "tel", auto: "tel" },
  { key: "email", type: "email", auto: "email" },
  { key: "birthday", type: "date", auto: "bday" },
] as const

function Details() {
  const { profile } = useStore()
  const [badEmail, setBadEmail] = useState(false)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const get = (key: string) => String(data.get(key) ?? "").trim()
    const email = get("email")
    const wrong = email !== "" && !/^\S+@\S+\.\S+$/.test(email)
    setBadEmail(wrong)
    if (wrong) return
    const saved = saveProfile({
      name: get("name"),
      phone: get("phone"),
      email,
      birthday: get("birthday"),
    })
    if (saved) toast.add({ title: t.profile.saved, type: "success" })
  }

  return (
    <form noValidate onSubmit={submit}>
      <FieldGroup>
        {DETAILS.map(({ key, type, auto }) => {
          const invalid = key === "email" && badEmail
          return (
            <Field key={key} data-invalid={invalid}>
              <FieldLabel htmlFor={key}>{t.profile[key]}</FieldLabel>
              <Input
                id={key}
                name={key}
                type={type}
                autoComplete={auto}
                defaultValue={profile[key]}
                aria-invalid={invalid}
              />
              {invalid && <FieldError>{t.profile.badEmail}</FieldError>}
            </Field>
          )
        })}
        <Button type="submit" size="lg" className="w-fit">
          {t.profile.save}
        </Button>
      </FieldGroup>
    </form>
  )
}

export function ProfilePage() {
  const { orders, profile } = useStore()
  const { theme, setTheme } = useTheme()
  const [leaving, setLeaving] = useState(false)
  // Emptying the forms after deleting needs new form fields.
  const [round, setRound] = useState(0)

  return (
    <Page title={profile.name || t.profile.hello} text={t.profile.local} narrow>
      <span className="flex size-20 items-center justify-center self-center rounded-full bg-secondary">
        <UserRoundIcon className="size-9 text-primary" />
      </span>

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <SectionTitle>{t.orders.title}</SectionTitle>
          <LinkButton to="/orders" variant="link" size="lg">
            {t.home.seeAll}
          </LinkButton>
        </div>
        <div className="grid grid-cols-4 gap-1">
          {STATUS_LINKS.map(({ status, icon: Icon }) => {
            const count = orders.filter(
              (order) => orderStatus(order) === status
            ).length
            return (
              <LinkButton
                key={status}
                to={`/orders?status=${status}`}
                variant="ghost"
                className="h-auto flex-col gap-2 px-0 py-2 text-xs"
              >
                <span className="relative flex size-14 items-center justify-center rounded-full bg-secondary">
                  <Icon className="size-6 text-primary" />
                  {count > 0 && (
                    <Badge className="absolute -top-1 -right-1">{count}</Badge>
                  )}
                </span>
                {t.orders[status]}
              </LinkButton>
            )
          })}
        </div>
      </section>

      <Accordion key={round}>
        <AccordionItem value="addresses">
          <AccordionTrigger>{t.profile.addresses}</AccordionTrigger>
          <AccordionContent>
            <Addresses />
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="comments">
          <AccordionTrigger>{t.profile.comments}</AccordionTrigger>
          <AccordionContent>
            <Comments />
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="details">
          <AccordionTrigger>{t.profile.details}</AccordionTrigger>
          <AccordionContent>
            <Details />
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">{t.profile.theme}</span>
        <ToggleGroup
          variant="outline"
          aria-label={t.profile.theme}
          value={[theme]}
          onValueChange={([value]) =>
            value && setTheme(value as "dark" | "light")
          }
        >
          <ToggleGroupItem value="dark" size="lg">
            {t.profile.dark}
          </ToggleGroupItem>
          <ToggleGroupItem value="light" size="lg">
            {t.profile.light}
          </ToggleGroupItem>
        </ToggleGroup>
      </div>

      <Button
        variant="destructive"
        className="h-11"
        onClick={() => setLeaving(true)}
      >
        <LogOutIcon />
        {t.profile.exit}
      </Button>
      <AlertDialog open={leaving} onOpenChange={setLeaving}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t.profile.exitTitle}</AlertDialogTitle>
            <AlertDialogDescription>
              {t.profile.exitText}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t.profile.exitNo}</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                deleteEverything()
                setLeaving(false)
                setRound(round + 1)
                toast.add({ title: t.profile.exited })
              }}
            >
              {t.profile.exitYes}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Page>
  )
}
