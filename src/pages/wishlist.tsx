import { HeartIcon } from "lucide-react"

import { LinkButton, Nothing, Page } from "@/components/app/parts"
import { ProductGrid } from "@/components/app/product-parts"
import { t } from "@/lib/i18n"
import { findProducts } from "@/lib/shop"
import { useStore } from "@/lib/store"

export function WishlistPage() {
  const products = findProducts(useStore().wishlist)
  return (
    <Page title={t.wishlist.title}>
      {products.length ? (
        <ProductGrid products={products} />
      ) : (
        <Nothing
          icon={HeartIcon}
          title={t.wishlist.empty}
          text={t.wishlist.emptyText}
        >
          <LinkButton to="/products" size="lg">
            {t.wishlist.browse}
          </LinkButton>
        </Nothing>
      )}
    </Page>
  )
}
