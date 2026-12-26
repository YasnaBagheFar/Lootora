import { Route, Routes } from "react-router"

import { Layout } from "@/components/app/layout"
import { BasketPage } from "@/pages/basket"
import { ComparePage } from "@/pages/compare"
import { FinderPage } from "@/pages/finder"
import { HomePage } from "@/pages/home"
import { NewsPage } from "@/pages/news"
import { NotFoundPage } from "@/pages/not-found"
import { OrderPage, OrdersPage } from "@/pages/orders"
import { FailedPage, PaymentPage, ThanksPage } from "@/pages/payment"
import { ProductPage } from "@/pages/product"
import { ProductsPage } from "@/pages/products"
import { ProfilePage } from "@/pages/profile"
import { ShippingPage } from "@/pages/shipping"
import { SupportPage } from "@/pages/support"
import { WishlistPage } from "@/pages/wishlist"

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="products" element={<ProductsPage />} />
        <Route path="product/:id" element={<ProductPage />} />
        <Route path="finder" element={<FinderPage />} />
        <Route path="compare" element={<ComparePage />} />
        <Route path="wishlist" element={<WishlistPage />} />
        <Route path="news/:id" element={<NewsPage />} />
        <Route path="basket" element={<BasketPage />} />
        <Route path="checkout/shipping" element={<ShippingPage />} />
        <Route path="checkout/payment" element={<PaymentPage />} />
        <Route path="checkout/failed" element={<FailedPage />} />
        <Route path="checkout/thanks/:id" element={<ThanksPage />} />
        <Route path="orders" element={<OrdersPage />} />
        <Route path="orders/:id" element={<OrderPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="support" element={<SupportPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
