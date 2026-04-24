import { useEffect, useState } from 'react'
import { getProducts, getOperations } from '../lib/supabase'

function fmtDate(iso) {
  const d = new Date(iso)
  return d.toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
}

const OP_LABEL = { receive: { icon: '📥', text: 'Приёмка' }, ship: { icon: '🚚', text: 'Отгрузка' }, inventory: { icon: '📋', text: 'Инвентаризация' } }

export default function Home({ user }) {
  const [products, setProducts] = useState([])
  const [ops, setOps] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([getProducts(), getOperations(10)])
      .then(([p, o]) => { setProducts(p); setOps(o) })
      .finally(() => setLoading(false))
  }, [])

  const total = products.reduce((s, p) => s + p.qty, 0)
  const low = products.filter(p => p.qty > 0 && p.qty <= 5).length
  const zero = products.filter(p => p.qty === 0).length

  return (
    <div className="page">
      <div className="top-bar" style={{ padding: 0, marginBottom: 16 }}>
        <h1>Главная</h1>
        <span className="user-badge">{user}</span>
      </div>

      {loading ? <div className="loader">Загрузка...</div> : (
        <>
          <div className="stats">
            <div className="stat">
              <div className="val">{products.length}</div>
              <div className="lbl">Позиций</div>
            </div>
            <div className="stat">
              <div className="val">{total}</div>
              <div className="lbl">Единиц</div>
            </div>
            <div className="stat">
              <div className="val" style={{ color: 'var(--amber)' }}>{low}</div>
              <div className="lbl">Мало (≤5)</div>
            </div>
            <div className="stat">
              <div className="val" style={{ color: 'var(--red)' }}>{zero}</div>
              <div className="lbl">Нет в наличии</div>
            </div>
          </div>

          <div className="section-head">
            <span className="label">Последние операции</span>
          </div>

          {ops.length === 0 ? (
            <div className="empty"><div className="icon">📭</div><p>Операций пока нет</p></div>
          ) : (
            <div className="card">
              {ops.map(op => {
                const meta = OP_LABEL[op.type] || { icon: '•', text: op.type }
                const count = op.operation_items?.length ?? 0
                return (
                  <div key={op.id} className="log-row">
                    <div className="log-icon">{meta.icon}</div>
                    <div className="log-body">
                      <div className="log-title">{meta.text} · {count} поз.</div>
                      <div className="log-meta">{op.user_name} · {fmtDate(op.created_at)}</div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </>
      )}
    </div>
  )
}
