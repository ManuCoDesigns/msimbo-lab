import { Download, Printer } from 'lucide-react'
import { AppShell } from '../components/AppShell'
import { PageHeader } from '../components/ui'
import { labSubStrands } from '../content'
import { LEVELS } from '../lib/cbc'
import { useClassData } from '../lib/classData'
import { useSession } from '../lib/session'

export function TeachReport() {
  const { profile } = useSession()
  const data = useClassData(profile)
  const subs = labSubStrands()
  const rows = [...data.rows].sort((a, b) => a.name.localeCompare(b.name))
  const date = new Date().toLocaleDateString('en-KE', { day: 'numeric', month: 'long', year: 'numeric' })

  function downloadCsv() {
    const head = ['Admission no', 'Name', ...subs.flatMap(({ subStrand }) => [`${subStrand.code} level`, `${subStrand.code} average %`])]
    const lines = rows.map((r) => [r.admissionNo, r.name, ...subs.flatMap(({ subStrand }) => {
      const c = r.cells.find((x) => x.subStrand === subStrand.code)
      return [c?.level ?? '', c?.level ? String(c.average) : '']
    })])
    const csv = [head, ...lines].map((l) => l.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\r\n')
    const url = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `CBC report ${data.current?.name ?? 'class'} ${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <AppShell wide>
      <div className="print:hidden">
        <PageHeader title="CBC report" lead="Levels for Strand 3.0 Software Development, ready to print or import into your school's records.">
          <div className="flex gap-2">
            <button className="btn btn-line" onClick={downloadCsv} disabled={!rows.length}>
              <Download size={16} aria-hidden /> Download CSV
            </button>
            <button className="btn btn-pen" onClick={() => window.print()} disabled={!rows.length}>
              <Printer size={16} aria-hidden /> Print or save PDF
            </button>
          </div>
        </PageHeader>
      </div>

      <article className="card p-6 sm:p-8 print:border-0 print:p-0 print:shadow-none">
        <header className="flex flex-wrap items-end justify-between gap-3 border-b-2 border-ink pb-4">
          <div>
            <p className="text-[13px] text-ink-2">Grade 10 Computer Science, Strand 3.0 Software Development</p>
            <h2 className="text-[22px] font-bold mt-0.5">{data.current?.name ?? 'Class'}: learner performance levels</h2>
          </div>
          <p className="text-[13px] text-ink-2">Generated {date}</p>
        </header>
        <div className="overflow-x-auto">
          <table className="w-full mt-4 text-[13.5px] border-collapse">
            <thead>
              <tr className="text-left">
                <th className="py-2 pr-3 font-semibold border-b border-rule-strong">Adm. no</th>
                <th className="py-2 pr-3 font-semibold border-b border-rule-strong">Learner</th>
                {subs.map(({ subStrand }) => (
                  <th key={subStrand.code} className="py-2 px-2 font-semibold border-b border-rule-strong text-center" title={subStrand.title}>
                    {subStrand.code}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-b border-rule">
                  <td className="py-1.5 pr-3 font-mono text-[12.5px]">{r.admissionNo}</td>
                  <td className="py-1.5 pr-3">{r.name}</td>
                  {subs.map(({ subStrand }) => {
                    const c = r.cells.find((x) => x.subStrand === subStrand.code)
                    return (
                      <td key={subStrand.code} className="py-1.5 px-2 text-center tabular-nums">
                        {c?.level ? (
                          <>
                            <b>{c.level}</b> <span className="text-ink-3">{c.average}%</span>
                          </>
                        ) : (
                          <span className="text-ink-3">–</span>
                        )}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <footer className="mt-5 grid sm:grid-cols-2 gap-x-8 gap-y-1 text-[12.5px] text-ink-2">
          {subs.map(({ subStrand }) => (
            <p key={subStrand.code}>
              <b className="text-ink">{subStrand.code}</b> {subStrand.title}
            </p>
          ))}
          <p className="sm:col-span-2 mt-3">
            {Object.entries(LEVELS).map(([k, v], i) => (
              <span key={k}>
                {i > 0 && ', '}
                <b className="text-ink">{k}</b> {v.name}
              </span>
            ))}
            . Percentages are the average of each learner’s best score per exercise; – means not started.
          </p>
          {data.sample && <p className="sm:col-span-2 mt-2 text-margin print:text-ink">Sample data: connect your school to report on your own learners.</p>}
        </footer>
      </article>
    </AppShell>
  )
}
