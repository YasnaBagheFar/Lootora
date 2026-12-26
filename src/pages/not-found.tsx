import { CompassIcon } from "lucide-react"

import { LinkButton, Nothing } from "@/components/app/parts"
import { t } from "@/lib/i18n"

export function NotFoundPage() {
  return (
    <Nothing icon={CompassIcon} title={t.notFound.title} text={t.notFound.text}>
      <LinkButton to="/" size="lg">
        {t.notFound.home}
      </LinkButton>
    </Nothing>
  )
}
