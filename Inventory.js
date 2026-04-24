import { useState, useEffect } from 'react'
import { getProducts, updateProductQty, saveOperation } from '../lib/supabase'
import { useToast } from '../lib/useToast'

export default function Inventory({ user }) {
  const [products, setProducts] = useState([])
  const [counts, setCounts] = useState({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const { show, ToastEl } = useToast()

  useEffect(() => {
    getProducts()
      .then(p => {
        setProducts(p)
        const c = {}
        p.forEach(prod => { c[prod.id] = String(prod.qty) })
        setCounts(c)
      })
      .finally(() => setLoading(false))
  }, [])

  const diff = (prod) => {
    const actual = parseInt(counts[prod.id] ?? prod.qty)
    return actual - prod.qty
  }

  const confirm = async () => {
    setSaving(true)
    try {
      const items = products.map(p => ({
        id: p.id,
        qty: Math.max(0, parseInt(counts[p.id] ?? p.qty) || 0),
        qty_before: p.qty,
        qty_after: Math.max(0, parseInt(counts[p.id] ?? p.qty) || 0),
      }))
      await Promise.all(items.map(i => updateProductQty(i.id, i.qty)))
      await saveOperation({ type: 'inventory', user_name: user, items })
      show('Инвентаризация сохранена!', 'success')
      const updated = await getProducts()
      setProducts(updated)
    } catch (e) {
      show('Ошибка сохранения', 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="page">
      {ToastEl}
      <div className="top-bar" style={{ padding: 0, marginBottom: 16 }}>
        <h1>Инвентаризация</h1>
      </div>
      <p className="muted" style={{ marginBottom: 16 }}>
        Введите фактическое количество. Столбец «Сист.» — текущий учётный остаток.
      </p>

      {loading ? <div className="loader">Загрузка...</div> : (
        <>
          <div className="card" style={{ marginBottom: 12 }}>
            <div style={{ display: 'flex', gap: 8, paddingBottom: 8, borderBottom: '1px solid var(--border)', marginBottom: 4 }}>
              <span style={{ flex: 1, fontSize: 11, color: 'var(--text3)', fontFamily: 'var(--mono)', textTransform: 'uppercase' }}>Товар</span>
              <span style={{ width: 40, fontSize: 11, color: 'var(--text3)', fontFamily: 'var(--mono)', textTransform: 'uppercase', textAlign: 'center' }}>Сист.</span>
              <span style={{ width: 64, fontSize: 11, color: 'var(--text3)', fontFamily: 'var(--mono)', textTransform: 'uppercase', textAlign: 'center' }}>Факт</span>
              <span style={{ width: 36, fontSize: 11, color: 'var(--text3)', fontFamily: 'var(--mono)', textTransform: 'uppercase', textAlign: 'right' }}>Δ</span>
            </div>
            {products.map(prod => {
              const d = diff(prod)
              return (
                <div key={prod.id} className="inv-row">
                  <span className="inv-name">{prod.name}</span>
                  <span className="inv-sys">{prod.qty}</span>
                  <input
                    type="number"
                    className="inv-input"
                    min="0"
                    value={counts[prod.id] ?? prod.qty}
                    onChange={e => setCounts(c => ({ ...c, [prod.id]: e.target.value }))}
                  />
                  <span className={`diff ${d === 0 ? 'ok' : 'bad'}`}>
                    {d === 0 ? '✓' : (d > 0 ? `+${d}` : d)}
                  </span>
                </div>
              )
            })}
          </div>

          <button className="btn btn-primary btn-block" onClick={confirm} disabled={saving}>
            {saving ? 'Сохранение...' : 'Сохранить результат ✓'}
          </button>
        </>
      )}
    </div>
  )
}
