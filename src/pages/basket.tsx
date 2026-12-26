import { ShoppingCartIcon, Trash2Icon } from "lucide-react"
import { Link } from "react-router"

import {
  LinkButton,
  Nothing,
  Page,
  Quantity,
  TotalsList,
} from "@/components/app/parts"
import { Price, ProductPhoto } from "@/components/app/product-parts"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { toast } from "@/components/ui/toast"
import { fmt, t } from "@/lib/i18n"
import { getTotals } from "@/lib/shop"
import { basketLines, setQty, useStore } from "@/lib/store"

export function BasketPage() {
  const { basket, checkout } = useStore()
  const lines = basketLines(basket)

  if (!lines.length) {
    return (
      <Page title={t.basket.title}>
        <Nothing
          icon={ShoppingCartIcon}
          title={t.basket.empty}
          text={t.basket.emptyText}
        >
          <LinkButton to="/products" size="lg">
            {t.wishlist.browse}
          </LinkButton>
        </Nothing>
      </Page>
    )
  }

  return (
    <Page title={t.basket.title}>
      <div className="grid items-start gap-6 md:grid-cols-[1fr_20rem]">
        <ul className="flex flex-col divide-y">
          {lines.map(({ product, qty }) => (
            <li key={product.id} className="flex gap-4 py-4 first:pt-0">
              <ProductPhoto
                product={product}
                className="size-24 shrink-0 rounded-xl sm:size-28"
              />
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <Link
                  to={`/product/${product.id}`}
                  className="font-semibold underline-offset-4 hover:underline"
                >
                  {product.name}
                </Link>
                <Price product={product} />
                <div className="flex items-center justify-between">
                  <Quantity id={product.id} name={product.name} qty={qty} />
                  <Button
                    variant="ghost"
                    size="icon-lg"
                    aria-label={fmt(t.basket.remove, { name: product.name })}
                    onClick={() => {
                      setQty(product.id, 0)
                      const id = toast.add({
                        title: t.basket.removed,
                        description: product.name,
                        actionProps: {
                          children: t.basket.undo,
                          onClick: () => {
                            setQty(product.id, qty)
                            toast.close(id)
                          },
                        },
                      })
                    }}
                  >
                    <Trash2Icon />
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <Card className="md:sticky md:top-20">
          <CardHeader>
            <CardTitle>{t.basket.summary}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <TotalsList
              totals={getTotals(lines, checkout.code)}
              code={checkout.code}
              hint
            />
            <LinkButton to="/checkout/shipping" className="h-11">
              {t.basket.checkout}
            </LinkButton>
            <LinkButton to="/products" variant="ghost" className="h-11">
              {t.basket.keep}
            </LinkButton>
          </CardContent>
        </Card>
      </div>
    </Page>
  )
}
