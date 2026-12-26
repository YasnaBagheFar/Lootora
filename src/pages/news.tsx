import { Link, useParams } from "react-router"

import { Page, SectionTitle } from "@/components/app/parts"
import { ProductGrid } from "@/components/app/product-parts"
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { fmt, num, t } from "@/lib/i18n"
import { findProducts, NEWS } from "@/lib/shop"
import { NotFoundPage } from "@/pages/not-found"

export function NewsPage() {
  const { id } = useParams()
  const article = NEWS.find((item) => item.id === id)
  if (!article) return <NotFoundPage />
  const products = findProducts(article.products)
  const sum = products.reduce((total, product) => total + product.price, 0)

  return (
    <Page title={article.title} text={article.summary}>
      <img
        src="./hero.jpg"
        alt=""
        className="max-h-72 w-full rounded-2xl object-cover"
      />
      <div className="flex max-w-prose flex-col gap-4 leading-relaxed">
        {article.body.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
      <section className="flex flex-col gap-3">
        <SectionTitle>{t.news.inArticle}</SectionTitle>
        {article.id === "budget-setup" && (
          <p className="font-semibold text-primary">
            {fmt(t.news.together, { n: num(sum) })}
          </p>
        )}
        <ProductGrid products={products} />
      </section>
      <section className="flex flex-col gap-3">
        <SectionTitle>{t.news.related}</SectionTitle>
        <div className="grid gap-3 sm:grid-cols-2">
          {NEWS.filter((item) => item.id !== article.id).map((item) => (
            <Card key={item.id} className="relative hover:ring-primary/60">
              <CardHeader>
                <CardTitle>
                  <Link
                    to={`/news/${item.id}`}
                    className="outline-none after:absolute after:inset-0 focus-visible:underline"
                  >
                    {item.title}
                  </Link>
                </CardTitle>
                <CardDescription>{item.summary}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>
    </Page>
  )
}
