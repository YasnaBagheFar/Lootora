import { useState } from "react"
import { PlusIcon } from "lucide-react"
import { Navigate, useNavigate } from "react-router"

import { AddressDialog } from "@/components/app/address-dialog"
import { Choice, Page } from "@/components/app/parts"
import { Button } from "@/components/ui/button"
import { FieldError, FieldLegend, FieldSet } from "@/components/ui/field"
import { RadioGroup } from "@/components/ui/radio-group"
import { dayText, t } from "@/lib/i18n"
import { deliveryDays, TIMES } from "@/lib/shop"
import { basketLines, setCheckout, useStore } from "@/lib/store"

export function ShippingPage() {
  const navigate = useNavigate()
  const { basket, addresses, checkout } = useStore()
  const [adding, setAdding] = useState(false)
  const [tried, setTried] = useState(false)
  const days = deliveryDays()
  // A day chosen in an earlier visit may be over.
  const day = checkout.day && days.includes(checkout.day) ? checkout.day : ""
  const address = addresses.find((item) => item.id === checkout.addressId)

  if (!basketLines(basket).length) return <Navigate to="/basket" replace />

  function next() {
    setTried(true)
    if (address && day && checkout.time) navigate("/checkout/payment")
  }

  return (
    <Page title={t.shipping.title} narrow>
      <FieldSet>
        <FieldLegend>{t.shipping.address}</FieldLegend>
        {addresses.length ? (
          <RadioGroup
            aria-label={t.shipping.address}
            value={address?.id ?? ""}
            onValueChange={(value) => setCheckout({ addressId: String(value) })}
          >
            {addresses.map((item) => (
              <Choice
                key={item.id}
                id={`address-${item.id}`}
                value={item.id}
                title={item.name}
                text={`${item.street}, ${item.city}`}
              />
            ))}
          </RadioGroup>
        ) : (
          <p className="text-sm text-muted-foreground">
            {t.shipping.noAddress}
          </p>
        )}
        <Button
          variant="outline"
          size="lg"
          className="w-fit"
          onClick={() => setAdding(true)}
        >
          <PlusIcon />
          {t.shipping.add}
        </Button>
        {tried && !address && (
          <FieldError>{t.shipping.missingAddress}</FieldError>
        )}
      </FieldSet>
      <AddressDialog
        open={adding}
        onOpenChange={setAdding}
        onSaved={(addressId) => setCheckout({ addressId })}
      />

      <FieldSet>
        <FieldLegend>{t.shipping.when}</FieldLegend>
        <RadioGroup
          aria-label={t.shipping.day}
          className="grid-cols-2 sm:grid-cols-3"
          value={day}
          onValueChange={(value) => setCheckout({ day: String(value) })}
        >
          {days.map((item) => (
            <Choice
              key={item}
              id={`day-${item}`}
              value={item}
              title={dayText(item)}
            />
          ))}
        </RadioGroup>
        {tried && !day && <FieldError>{t.shipping.missingDay}</FieldError>}
        <RadioGroup
          aria-label={t.shipping.time}
          value={checkout.time ?? ""}
          onValueChange={(value) => setCheckout({ time: String(value) })}
        >
          {TIMES.map((time, index) => (
            <Choice key={time} id={`time-${index}`} value={time} title={time} />
          ))}
        </RadioGroup>
        {tried && !checkout.time && (
          <FieldError>{t.shipping.missingTime}</FieldError>
        )}
      </FieldSet>

      <Button className="h-11" onClick={next}>
        {t.shipping.next}
      </Button>
    </Page>
  )
}
