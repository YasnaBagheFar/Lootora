import { useState, type FormEvent } from "react"

import { Button } from "@/components/ui/button"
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
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { t } from "@/lib/i18n"
import { saveAddress, type Address } from "@/lib/store"

const FIELDS = [
  { key: "name", label: t.address.name, auto: "off" },
  { key: "city", label: t.address.city, auto: "address-level2" },
  { key: "street", label: t.address.street, auto: "street-address" },
  { key: "phone", label: t.address.phone, auto: "tel" },
] as const

type Values = Omit<Address, "id">

function check(values: Values) {
  const errors: Partial<Record<keyof Values, string>> = {}
  for (const { key } of FIELDS) {
    if (!values[key]) errors[key] = t.address.required
  }
  // Latin, Persian and Arabic digits all count.
  if (values.phone && (values.phone.match(/\p{Nd}/gu)?.length ?? 0) < 8)
    errors.phone = t.address.badPhone
  return errors
}

function AddressForm({
  address,
  onSaved,
  onCancel,
}: {
  address?: Address
  onSaved: (id: string) => void
  onCancel: () => void
}) {
  const [errors, setErrors] = useState<ReturnType<typeof check>>({})

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const values = Object.fromEntries(
      FIELDS.map(({ key }) => [key, String(data.get(key)).trim()])
    ) as Values
    const found = check(values)
    setErrors(found)
    const first = FIELDS.find(({ key }) => found[key])
    if (first) {
      document.getElementById(`address-${first.key}`)?.focus()
      return
    }
    onSaved(saveAddress(values, address?.id))
  }

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-6">
      <FieldGroup>
        {FIELDS.map(({ key, label, auto }) => (
          <Field key={key} data-invalid={!!errors[key]}>
            <FieldLabel htmlFor={`address-${key}`}>{label}</FieldLabel>
            <Input
              id={`address-${key}`}
              name={key}
              type={key === "phone" ? "tel" : "text"}
              autoComplete={auto}
              defaultValue={address?.[key]}
              placeholder={
                key === "name" ? t.address.namePlaceholder : undefined
              }
              aria-invalid={!!errors[key]}
              aria-describedby={
                errors[key] ? `address-${key}-error` : undefined
              }
            />
            {errors[key] && (
              <FieldError id={`address-${key}-error`}>{errors[key]}</FieldError>
            )}
          </Field>
        ))}
      </FieldGroup>
      <DialogFooter>
        <Button type="button" variant="outline" size="lg" onClick={onCancel}>
          {t.address.cancel}
        </Button>
        <Button type="submit" size="lg">
          {t.address.save}
        </Button>
      </DialogFooter>
    </form>
  )
}

/** Adds an address, or changes the given one. */
export function AddressDialog({
  open,
  onOpenChange,
  address,
  onSaved,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  address?: Address
  onSaved?: (id: string) => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {address ? t.address.editTitle : t.address.title}
          </DialogTitle>
          <DialogDescription>{t.address.text}</DialogDescription>
        </DialogHeader>
        <AddressForm
          address={address}
          onCancel={() => onOpenChange(false)}
          onSaved={(id) => {
            onOpenChange(false)
            onSaved?.(id)
          }}
        />
      </DialogContent>
    </Dialog>
  )
}
