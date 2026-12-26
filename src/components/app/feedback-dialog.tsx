import { useState, type FormEvent } from "react"
import { cn } from "cn"
import { StarIcon } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldTitle,
} from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { fmt, t } from "@/lib/i18n"
import type { Product } from "@/lib/shop"
import { saveComment, useStore } from "@/lib/store"

function FeedbackForm({
  product,
  onDone,
}: {
  product: Product
  onDone: () => void
}) {
  const old = useStore().comments.find((item) => item.productId === product.id)
  const [stars, setStars] = useState(old?.stars ?? 0)
  const [missing, setMissing] = useState(false)
  const [failed, setFailed] = useState(false)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!stars) {
      setMissing(true)
      return
    }
    const text = String(new FormData(event.currentTarget).get("text")).trim()
    if (saveComment({ productId: product.id, stars, text })) {
      toast.add({ title: t.feedback.thanks, type: "success" })
      onDone()
    } else {
      setFailed(true)
    }
  }

  return (
    <form onSubmit={submit}>
      <FieldGroup>
        <Field data-invalid={missing}>
          <FieldTitle>{t.feedback.stars}</FieldTitle>
          <ToggleGroup
            aria-label={t.feedback.stars}
            value={stars ? [String(stars)] : []}
            onValueChange={(value) => {
              setStars(Number(value[0] ?? 0))
              setMissing(false)
            }}
          >
            {[1, 2, 3, 4, 5].map((star) => (
              <ToggleGroupItem
                key={star}
                value={String(star)}
                size="lg"
                aria-label={fmt(t.feedback.star, { n: star })}
              >
                <StarIcon
                  className={cn(
                    "size-6 text-sale",
                    star <= stars && "fill-current"
                  )}
                />
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          {missing && <FieldError>{t.feedback.missing}</FieldError>}
        </Field>
        <Field>
          <FieldLabel htmlFor="feedback-text">{t.feedback.comment}</FieldLabel>
          <Textarea
            id="feedback-text"
            name="text"
            maxLength={1000}
            defaultValue={old?.text}
            placeholder={t.feedback.placeholder}
          />
        </Field>
        {failed && (
          <Alert variant="destructive">
            <AlertTitle>{t.feedback.failed}</AlertTitle>
            <AlertDescription>{t.feedback.failedText}</AlertDescription>
          </Alert>
        )}
        <Button type="submit" className="h-11">
          {t.feedback.send}
        </Button>
      </FieldGroup>
    </form>
  )
}

export function FeedbackDialog({
  product,
  onClose,
}: {
  product: Product | null
  onClose: () => void
}) {
  return (
    <Dialog open={!!product} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        {product && (
          <>
            <DialogHeader>
              <DialogTitle>
                {fmt(t.feedback.title, { name: product.name })}
              </DialogTitle>
              <DialogDescription>{t.feedback.text}</DialogDescription>
            </DialogHeader>
            <FeedbackForm key={product.id} product={product} onDone={onClose} />
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
