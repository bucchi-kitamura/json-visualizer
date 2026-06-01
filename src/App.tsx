import { useState, useCallback, DragEvent } from 'react'
import { JsonNode } from './components/JsonNode'

const PLACEHOLDER = `{
  "name": "json-visualizer",
  "version": "1.0.0",
  "features": ["tree view", "type colors", "drag & drop"],
  "config": {
    "maxDepth": 10,
    "autoExpand": true,
    "theme": "dark"
  },
  "count": 42,
  "active": true,
  "nullable": null
}`

type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue }

export default function App() {
  const [input, setInput] = useState(PLACEHOLDER)
  const [parsed, setParsed] = useState<JsonValue>(() => JSON.parse(PLACEHOLDER))
  const [error, setError] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)

  const tryParse = useCallback((text: string) => {
    setInput(text)
    try {
      const v = JSON.parse(text)
      setParsed(v)
      setError(null)
    } catch (e) {
      setError((e as Error).message)
    }
  }, [])

  const onDrop = useCallback((e: DragEvent) => {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = ev => tryParse(ev.target?.result as string)
    reader.readAsText(file)
  }, [tryParse])

  function statsLine(v: JsonValue): string {
    const counts = { objects: 0, arrays: 0, strings: 0, numbers: 0, booleans: 0, nulls: 0 }
    function walk(x: JsonValue) {
      if (x === null) { counts.nulls++; return }
      if (Array.isArray(x)) { counts.arrays++; x.forEach(walk); return }
      if (typeof x === 'object') { counts.objects++; Object.values(x).forEach(walk); return }
      if (typeof x === 'string') counts.strings++
      else if (typeof x === 'number') counts.numbers++
      else if (typeof x === 'boolean') counts.booleans++
    }
    walk(v)
    return Object.entries(counts).filter(([, n]) => n > 0).map(([k, n]) => `${n} ${k}`).join('  ·  ')
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100dvh' }}>
      {/* header */}
      <header style={{
        background: 'var(--surface)',
        borderBottom: '1px solid var(--border)',
        padding: '12px 24px',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
      }}>
        <span style={{ fontSize: '1.2rem', fontWeight: 700, letterSpacing: '-0.5px' }}>
          JSON Visualizer
        </span>
        <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
          paste · drop · inspect
        </span>
      </header>

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden', height: 'calc(100dvh - 49px)' }}>
        {/* left: input */}
        <div style={{
          width: '38%',
          minWidth: 260,
          display: 'flex',
          flexDirection: 'column',
          borderRight: '1px solid var(--border)',
        }}>
          <div style={{
            padding: '8px 12px',
            fontSize: '0.75rem',
            color: 'var(--text-muted)',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}>
            <span>INPUT</span>
            <button
              onClick={() => tryParse('')}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                color: 'var(--text-muted)', fontSize: '0.75rem', padding: '2px 6px',
              }}
            >
              clear
            </button>
          </div>
          <div
            style={{
              flex: 1,
              position: 'relative',
              outline: dragging ? '2px solid var(--accent)' : 'none',
            }}
            onDragOver={e => { e.preventDefault(); setDragging(true) }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
          >
            <textarea
              value={input}
              onChange={e => tryParse(e.target.value)}
              spellCheck={false}
              placeholder="Paste JSON here or drop a .json file..."
              style={{
                width: '100%',
                height: '100%',
                background: 'var(--surface)',
                color: error ? 'var(--c-error)' : 'var(--text)',
                border: 'none',
                outline: 'none',
                resize: 'none',
                padding: '12px',
                fontFamily: '"JetBrains Mono", "Fira Code", monospace',
                fontSize: '0.8rem',
                lineHeight: 1.6,
              }}
            />
            {dragging && (
              <div style={{
                position: 'absolute', inset: 0,
                background: 'rgba(99,102,241,0.15)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1rem', color: 'var(--accent)', pointerEvents: 'none',
              }}>
                Drop JSON file here
              </div>
            )}
          </div>
          {error && (
            <div style={{
              padding: '8px 12px',
              background: 'rgba(248,113,113,0.1)',
              borderTop: '1px solid rgba(248,113,113,0.3)',
              color: 'var(--c-error)',
              fontSize: '0.75rem',
              fontFamily: 'monospace',
            }}>
              {error}
            </div>
          )}
        </div>

        {/* right: tree */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div style={{
            padding: '8px 16px',
            fontSize: '0.72rem',
            color: 'var(--text-muted)',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            gap: 16,
            alignItems: 'center',
            flexWrap: 'wrap',
          }}>
            <span>TREE</span>
            {!error && parsed !== undefined && (
              <span style={{ opacity: 0.7 }}>{statsLine(parsed)}</span>
            )}
            <div style={{ marginLeft: 'auto', display: 'flex', gap: 12, fontSize: '0.7rem' }}>
              {[
                { label: 'string', color: 'var(--c-string)' },
                { label: 'number', color: 'var(--c-number)' },
                { label: 'boolean', color: 'var(--c-boolean)' },
                { label: 'null', color: 'var(--c-null)' },
              ].map(({ label, color }) => (
                <span key={label} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: color, display: 'inline-block' }} />
                  {label}
                </span>
              ))}
            </div>
          </div>
          <div style={{ flex: 1, overflow: 'auto', padding: '12px 16px' }}>
            {error ? (
              <div style={{ color: 'var(--text-muted)', marginTop: 40, textAlign: 'center', fontSize: '0.875rem' }}>
                Fix the JSON error to see the tree.
              </div>
            ) : (
              <div style={{ fontFamily: '"JetBrains Mono", "Fira Code", monospace', fontSize: '0.82rem', lineHeight: 1.7 }}>
                <JsonNode value={parsed} depth={0} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
