import { FlaskConical } from 'lucide-react'

export function MockDataBanner() {
  return (
    <div
      role="note"
      className="flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs text-amber-900"
    >
      <FlaskConical className="mt-px size-3.5 shrink-0" aria-hidden="true" />
      <p>
        <strong>Demo data.</strong> These commits and pull requests are sample records, not live
        repository activity. Live data needs GitHub OAuth and a webhook, which aren't connected yet.
      </p>
    </div>
  )
}
