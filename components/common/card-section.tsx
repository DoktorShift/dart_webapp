import type { ReactNode } from "react"

// A titled stack of cards on a tab's root (clubs, tournaments): the title in footnote style
// like a group's, the cards below it with room between them.
export function CardSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-8 first:mt-6">
      <h2 className="night-label mb-2">{title}</h2>
      <div className="night-list flex flex-col divide-y divide-border">{children}</div>
    </section>
  )
}
