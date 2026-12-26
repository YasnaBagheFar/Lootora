import { useState } from "react"
import { GitCompareArrowsIcon, SearchIcon } from "lucide-react"
import { useNavigate } from "react-router"

import { Choice, Nothing, Page } from "@/components/app/parts"
import { ProductCard } from "@/components/app/product-parts"
import { Button } from "@/components/ui/button"
import { FieldLegend, FieldSet } from "@/components/ui/field"
import { RadioGroup } from "@/components/ui/radio-group"
import { fmt, t } from "@/lib/i18n"
import { CATEGORIES, pickGear, type Category, type Priority } from "@/lib/shop"
import { setCompare } from "@/lib/store"

const ANY_PRICE = "any"

const QUESTIONS = [
  {
    title: t.finder.q1,
    options: [
      ...CATEGORIES.map((id) => [id, t.categoryOne[id]]),
      ["any", t.finder.any],
    ],
  },
  {
    title: t.finder.q2,
    options: [
      ["2000000", t.finder.budget2],
      ["5000000", t.finder.budget5],
      ["10000000", t.finder.budget10],
      [ANY_PRICE, t.finder.budgetAny],
    ],
  },
  {
    title: t.finder.q3,
    options: [
      ["price", t.finder.price],
      ["rating", t.finder.rating],
      ["light", t.finder.light],
      ["wireless", t.finder.wireless],
    ],
  },
]

export function FinderPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState(["", "", ""])

  function restart() {
    setStep(0)
    setAnswers(["", "", ""])
  }

  if (step < QUESTIONS.length) {
    const question = QUESTIONS[step]
    return (
      <Page title={t.finder.title} narrow>
        <form
          className="flex flex-col gap-6"
          onSubmit={(event) => {
            event.preventDefault()
            if (answers[step]) setStep(step + 1)
          }}
        >
          <FieldSet>
            <p className="text-sm text-primary" aria-live="polite">
              {fmt(t.finder.step, { n: step + 1 })}
            </p>
            <FieldLegend>{question.title}</FieldLegend>
            <RadioGroup
              key={step}
              aria-label={question.title}
              value={answers[step]}
              onValueChange={(value) =>
                setAnswers(
                  answers.map((old, index) =>
                    index === step ? String(value) : old
                  )
                )
              }
            >
              {question.options.map(([value, label]) => (
                <Choice
                  key={value}
                  id={`q${step}-${value}`}
                  value={value}
                  title={label}
                />
              ))}
            </RadioGroup>
          </FieldSet>
          <div className="flex gap-2">
            {step > 0 && (
              <Button
                type="button"
                variant="outline"
                className="h-11 flex-1"
                onClick={() => setStep(step - 1)}
              >
                {t.finder.back}
              </Button>
            )}
            <Button
              type="submit"
              className="h-11 flex-1"
              disabled={!answers[step]}
            >
              {step === 2 ? t.finder.see : t.finder.next}
            </Button>
          </div>
        </form>
      </Page>
    )
  }

  const priority = answers[2] as Priority
  const picks = pickGear(
    answers[0] as Category | "any",
    answers[1] === ANY_PRICE ? Infinity : Number(answers[1]),
    priority
  )

  return (
    <Page
      title={t.finder.result}
      text={picks.length ? t.finder.why[priority] : undefined}
      action={
        <Button variant="outline" size="lg" onClick={restart}>
          {t.finder.again}
        </Button>
      }
    >
      {picks.length ? (
        <>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
            {picks.map((product, index) => (
              <li key={product.id}>
                <ProductCard
                  product={product}
                  note={index === 0 ? t.finder.first : undefined}
                />
              </li>
            ))}
          </ul>
          {priority === "light" && (
            <p className="text-sm text-muted-foreground">
              {t.finder.someLeftOut}
            </p>
          )}
          {picks.length > 1 && (
            <Button
              variant="secondary"
              className="h-11 sm:w-fit"
              onClick={() => {
                setCompare(picks.map((product) => product.id))
                navigate("/compare")
              }}
            >
              <GitCompareArrowsIcon />
              {t.finder.compareThese}
            </Button>
          )}
        </>
      ) : (
        <Nothing
          icon={SearchIcon}
          title={t.finder.empty}
          text={t.finder.emptyText}
        >
          <Button size="lg" onClick={() => setStep(1)}>
            {t.finder.back}
          </Button>
        </Nothing>
      )}
    </Page>
  )
}
