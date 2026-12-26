import { cn } from "cn"
import { StarIcon } from "lucide-react"

import { fmt, t } from "@/lib/i18n"

export function Stars({ value }: { value: number }) {
  return (
    <span
      role="img"
      aria-label={fmt(t.feedback.star, { n: value })}
      className="flex text-sale"
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <StarIcon
          key={star}
          className={cn("size-4", star <= value && "fill-current")}
        />
      ))}
    </span>
  )
}
