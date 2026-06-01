import { useState } from 'react'

type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue }

interface Props {
  value: JsonValue
  keyName?: string
  depth?: number
  isLast?: boolean
}

function typeLabel(v: JsonValue): string {
  if (v === null) return 'null'
  if (Array.isArray(v)) return 'array'
  return typeof v
}

function typeColor(v: JsonValue): string {
  if (v === null) return 'var(--c-null)'
  if (Array.isArray(v)) return 'var(--c-bracket)'
  switch (typeof v) {
    case 'string': return 'var(--c-string)'
    case 'number': return 'var(--c-number)'
    case 'boolean': return 'var(--c-boolean)'
    default: return 'var(--c-bracket)'
  }
}

function isPrimitive(v: JsonValue): boolean {
  return v === null || typeof v !== 'object'
}

function childCount(v: JsonValue): number {
  if (v === null || typeof v !== 'object') return 0
  return Array.isArray(v) ? v.length : Object.keys(v).length
}

function PrimitiveBadge({ type }: { type: string }) {
  return (
    <span style={{
      fontSize: '0.65rem',
      padding: '1px 5px',
      borderRadius: 4,
      background: 'var(--surface2)',
      color: 'var(--text-muted)',
      marginLeft: 6,
      verticalAlign: 'middle',
      userSelect: 'none',
    }}>
      {type}
    </span>
  )
}

export function JsonNode({ value, keyName, depth = 0, isLast = true }: Props) {
  const [open, setOpen] = useState(depth < 2)
  const isObj = !isPrimitive(value)
  const count = childCount(value)
  const type = typeLabel(value)
  const color = typeColor(value)
  const indent = depth * 20

  const toggleBtn = (
    <button
      onClick={() => setOpen(o => !o)}
      style={{
        background: 'none',
        border: '1px solid var(--border)',
        borderRadius: 3,
        color: 'var(--text-muted)',
        cursor: 'pointer',
        fontSize: '0.7rem',
        width: 16,
        height: 16,
        lineHeight: '14px',
        textAlign: 'center',
        marginRight: 6,
        flexShrink: 0,
        userSelect: 'none',
      }}
      aria-label={open ? 'collapse' : 'expand'}
    >
      {open ? '▾' : '▸'}
    </button>
  )

  const keyPart = keyName !== undefined ? (
    <span style={{ color: 'var(--c-key)', marginRight: 4 }}>
      {Array.isArray(value) || typeof value === 'object' ? null : null}
      {keyName}
      <span style={{ color: 'var(--text-muted)' }}>: </span>
    </span>
  ) : null

  if (isPrimitive(value)) {
    const display = value === null ? 'null' : JSON.stringify(value)
    return (
      <div style={{ paddingLeft: indent, display: 'flex', alignItems: 'center', minHeight: 24, gap: 2 }}>
        <span style={{ width: 22, flexShrink: 0 }} />
        {keyPart}
        <span style={{ color }}>{display}</span>
        <PrimitiveBadge type={type} />
      </div>
    )
  }

  const isArray = Array.isArray(value)
  const openBracket = isArray ? '[' : '{'
  const closeBracket = isArray ? ']' : '}'
  const entries: [string, JsonValue][] = isArray
    ? (value as JsonValue[]).map((v, i) => [String(i), v])
    : Object.entries(value as { [key: string]: JsonValue })

  return (
    <div style={{ paddingLeft: indent }}>
      <div
        style={{ display: 'flex', alignItems: 'center', minHeight: 24, cursor: 'pointer', userSelect: 'none' }}
        onClick={() => setOpen(o => !o)}
      >
        {toggleBtn}
        {keyPart}
        <span style={{ color: 'var(--c-bracket)' }}>{openBracket}</span>
        {!open && (
          <>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginLeft: 4 }}>
              {count} {isArray ? (count === 1 ? 'item' : 'items') : (count === 1 ? 'key' : 'keys')}
            </span>
            <span style={{ color: 'var(--c-bracket)', marginLeft: 4 }}>{closeBracket}</span>
          </>
        )}
        {open && count === 0 && (
          <span style={{ color: 'var(--c-bracket)' }}>{closeBracket}</span>
        )}
      </div>

      {open && count > 0 && (
        <>
          <div style={{ borderLeft: '1px solid var(--border)', marginLeft: 7 }}>
            {entries.map(([k, v], i) => (
              <JsonNode
                key={k}
                value={v}
                keyName={isArray ? undefined : k}
                depth={depth + 1}
                isLast={i === entries.length - 1}
              />
            ))}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', minHeight: 24 }}>
            <span style={{ width: 22, flexShrink: 0 }} />
            <span style={{ color: 'var(--c-bracket)' }}>{closeBracket}</span>
          </div>
        </>
      )}
    </div>
  )
}
