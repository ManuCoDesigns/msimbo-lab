import { useEffect, useLayoutEffect, useRef } from 'react'
import { EditorState, StateEffect, StateField, type Extension } from '@codemirror/state'
import { Decoration, EditorView, keymap, lineNumbers, highlightActiveLine, highlightActiveLineGutter, drawSelection, type DecorationSet } from '@codemirror/view'
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands'
import { python } from '@codemirror/lang-python'
import { HighlightStyle, syntaxHighlighting, indentUnit, bracketMatching, indentOnInput } from '@codemirror/language'
import { closeBrackets, closeBracketsKeymap } from '@codemirror/autocomplete'
import { tags as t } from '@lezer/highlight'

/** Ink colours for Python, tuned for the exercise-book page. */
const ink = HighlightStyle.define([
  { tag: [t.keyword, t.controlKeyword, t.definitionKeyword, t.operatorKeyword, t.moduleKeyword], color: '#2346c8', fontWeight: '600' },
  { tag: [t.string, t.special(t.string)], color: '#1e7a4f' },
  { tag: [t.number, t.bool, t.null], color: '#b4530a' },
  { tag: [t.comment], color: '#7c86a5', fontStyle: 'italic' },
  { tag: [t.function(t.variableName), t.function(t.propertyName)], color: '#7a2fb8' },
  { tag: [t.definition(t.variableName), t.definition(t.function(t.variableName))], color: '#18213f', fontWeight: '600' },
  { tag: [t.standard(t.variableName), t.self], color: '#a3367a' },
  { tag: [t.operator], color: '#4a5577' },
  { tag: [t.bracket, t.punctuation], color: '#4a5577' },
])

const theme = EditorView.theme({
  '&': { fontSize: '14.5px', backgroundColor: 'transparent', height: '100%' },
  '.cm-scroller': { fontFamily: 'var(--font-mono)', lineHeight: '24px', overflow: 'auto' },
  '.cm-content': { padding: '12px 0', caretColor: '#2346c8' },
  '.cm-line': { padding: '0 16px 0 14px' },
  '.cm-gutters': {
    backgroundColor: 'transparent',
    color: '#9aa3bf',
    border: 'none',
    borderRight: '1.5px solid #d9473f',
    paddingLeft: '6px',
  },
  '.cm-lineNumbers .cm-gutterElement': { padding: '0 10px 0 6px', minWidth: '30px' },
  '.cm-activeLine': { backgroundColor: 'rgb(35 70 200 / 0.045)' },
  '.cm-activeLineGutter': { backgroundColor: 'transparent', color: '#2346c8', fontWeight: '600' },
  '&.cm-focused': { outline: 'none' },
  '.cm-cursor': { borderLeftWidth: '2px', borderLeftColor: '#2346c8' },
  '.cm-selectionBackground, &.cm-focused .cm-selectionBackground, ::selection': { backgroundColor: '#c7d4fb !important' },
  '.cm-matchingBracket': { backgroundColor: 'rgb(35 70 200 / 0.12)', outline: 'none' },
  '.cm-trace-line': { backgroundColor: 'rgb(35 70 200 / 0.12)', boxShadow: 'inset 3px 0 0 #2346c8' },
  '.cm-error-line': { backgroundColor: 'rgb(217 71 63 / 0.10)', boxShadow: 'inset 3px 0 0 #d9473f' },
})

const setTraceLine = StateEffect.define<number | null>()
const traceLineField = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(deco, tr) {
    for (const e of tr.effects) {
      if (e.is(setTraceLine)) {
        if (e.value == null || e.value < 1 || e.value > tr.state.doc.lines) deco = Decoration.none
        else deco = Decoration.set([Decoration.line({ class: 'cm-trace-line' }).range(tr.state.doc.line(e.value).from)])
      }
    }
    if (tr.docChanged) deco = Decoration.none
    return deco
  },
  provide: (f) => EditorView.decorations.from(f),
})

const setErrorLine = StateEffect.define<number | null>()
const errorLineField = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(deco, tr) {
    deco = deco.map(tr.changes)
    for (const e of tr.effects) {
      if (e.is(setErrorLine)) {
        if (e.value == null || e.value < 1 || e.value > tr.state.doc.lines) deco = Decoration.none
        else deco = Decoration.set([Decoration.line({ class: 'cm-error-line' }).range(tr.state.doc.line(e.value).from)])
      }
    }
    if (tr.docChanged) deco = Decoration.none
    return deco
  },
  provide: (f) => EditorView.decorations.from(f),
})

interface Props {
  value: string
  onChange?: (v: string) => void
  readOnly?: boolean
  errorLine?: number | null
  /** Line being shown in the step-through view */
  traceLine?: number | null
  onRun?: () => void
  onSubmit?: () => void
  label: string
  className?: string
}

export function CodeEditor({ value, onChange, readOnly, errorLine, traceLine, onRun, onSubmit, label, className }: Props) {
  const host = useRef<HTMLDivElement>(null)
  const view = useRef<EditorView | null>(null)
  const handlers = useRef({ onChange, onRun, onSubmit })
  useLayoutEffect(() => {
    handlers.current = { onChange, onRun, onSubmit }
  })

  useEffect(() => {
    const extensions: Extension[] = [
      lineNumbers(),
      highlightActiveLineGutter(),
      highlightActiveLine(),
      history(),
      drawSelection(),
      indentOnInput(),
      bracketMatching(),
      closeBrackets(),
      indentUnit.of('    '),
      EditorState.tabSize.of(4),
      python(),
      syntaxHighlighting(ink),
      theme,
      errorLineField,
      traceLineField,
      EditorView.lineWrapping,
      EditorView.contentAttributes.of({ 'aria-label': label, spellcheck: 'false', autocapitalize: 'off', autocorrect: 'off' }),
      keymap.of([
        { key: 'Mod-Enter', run: () => (handlers.current.onRun?.(), true) },
        { key: 'Mod-Shift-Enter', run: () => (handlers.current.onSubmit?.(), true) },
        ...closeBracketsKeymap,
        ...defaultKeymap,
        ...historyKeymap,
        indentWithTab,
      ]),
      EditorView.updateListener.of((u) => {
        if (u.docChanged) handlers.current.onChange?.(u.state.doc.toString())
      }),
    ]
    if (readOnly) extensions.push(EditorState.readOnly.of(true), EditorView.editable.of(false))
    view.current = new EditorView({ parent: host.current!, state: EditorState.create({ doc: value, extensions }) })
    return () => view.current?.destroy()
    // The editor is created once; value changes from outside are synced below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [readOnly, label])

  useEffect(() => {
    const v = view.current
    if (v && v.state.doc.toString() !== value) {
      v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: value } })
    }
  }, [value])

  useEffect(() => {
    view.current?.dispatch({ effects: setErrorLine.of(errorLine ?? null) })
  }, [errorLine])

  useEffect(() => {
    const v = view.current
    if (!v) return
    const effects: StateEffect<unknown>[] = [setTraceLine.of(traceLine ?? null)]
    if (traceLine && traceLine <= v.state.doc.lines) effects.push(EditorView.scrollIntoView(v.state.doc.line(traceLine).from, { y: 'nearest' }))
    v.dispatch({ effects })
  }, [traceLine])

  return <div ref={host} className={className} />
}
