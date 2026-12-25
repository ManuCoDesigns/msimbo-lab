import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { RunnableExample } from './RunnableExample'

/** Lesson and task text. ```python blocks become editable, runnable examples when `runnable` is set. */
export function Markdown({ children, runnable }: { children: string; runnable?: boolean }) {
  return (
    <div className="prose-lab">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          pre: ({ children }) => <>{children}</>,
          code({ className, children, ...rest }) {
            const text = String(children ?? '')
            const lang = /language-(\w+)/.exec(className ?? '')?.[1]
            const isBlock = !!lang || text.includes('\n')
            if (!isBlock) return <code {...rest}>{children}</code>
            if (lang === 'python' && runnable) return <RunnableExample code={text.replace(/\n$/, '')} />
            return (
              <pre>
                <code>{text.replace(/\n$/, '')}</code>
              </pre>
            )
          },
          table: ({ children }) => (
            <div className="overflow-x-auto">
              <table>{children}</table>
            </div>
          ),
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  )
}
