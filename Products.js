import { useState, useEffect } from 'react'
import { getProducts, upsertProduct } from '../lib/supabase'
import { useToast } from '../lib/useToast'

function QtyBadge({ qty }) {
  if (qty === 0) return <span className="badge badge-zero">0</span>
  if (qty <= 5) return <span className="badge badge-low">{qty}</span>
  return <span className="badge badge-ok">{qty}</span>
}

export default function Products() {
  const [products, setProducts] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm] = useState({ name: '', sku: '', barcode: '', qty: '0' })
  const [saving, setSaving] = useState(false)
  const { show, ToastEl } = useToast()

  const load = () => getProducts().then(setProducts).finally(() => setLoading(false))
  useEffect(() => { load() }, [])

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.sku?.toLowerCase().includes(search.toLowerCase()) ||
    p.barcode?.includes(search)
  )

  const handleAdd = async () => {
    if (!form.name.trim() || !form.barcode.trim()) {
      show('Заполните название и штрихкод', 'error')
      return
    }
    setSaving(true)
    try {
      await upsertProduct({
        name: form.name.trim(),
        sku: form.sku.trim() || null,
        barcode: form.barcode.trim(),
        qty: Math.max(0, parseInt(form.qty) || 0),
        unit: 'шт',
      })
      show('Товар добавлен!', 'success')
      setForm({ name: '', sku: '', barcode: '', qty: '0' })
      setShowAdd(false)
      load()
    } catch (e) {
      show('Ошибка: штрихкод уже существует', 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="page">
      {ToastEl}
      <div className="top-bar" style={{ padding: 0, marginBottom: 16 }}>
        <h1>Товары</h1>
        <button className="btn" style={{ padding: '6px 12px', fontSize: 13 }} onClick={() => setShowAdd(v => !v)}>
          {showAdd ? '✕' : '+ Добавить'}
        </button>
      </div>

      {showAdd && (
        <div className="card" style={{ marginBottom: 16 }}>
          <div className="label" style={{ marginBottom: 10 }}>Новый товар</div>
          <input placeholder="Название *" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} style={{ marginBottom: 8 }} />
          <input placeholder="Штрихкод (barcode) *" value={form.barcode} onChange={e => setForm(f => ({ ...f, barcode: e.target.value }))} style={{ marginBottom: 8 }} />
          <input placeholder="Артикул (SKU)" value={form.sku} onChange={e => setForm(f => ({ ...f, sku: e.target.value }))} style={{ marginBottom: 8 }} />
          <input type="number" placeholder="Начальный остаток" min="0" value={form.qty} onChange={e => setForm(f => ({ ...f, qty: e.target.value }))} style={{ marginBottom: 10 }} />
          <button className="btn btn-primary btn-block" onClick={handleAdd} disabled={saving}>
            {saving ? 'Сохранение...' : 'Сохранить'}
          </button>
        </div>
      )}

      <input
        placeholder="Поиск по названию, SKU, штрихкоду..."
        value={search}
        onChange={e => setSearch(e.target.value)}
        style={{ marginBottom: 12 }}
      />

      {loading ? <div className="loader">Загрузка...</div> : (
        filtered.length === 0 ? (
          <div className="empty">
            <div className="icon">🔍</div>
            <p>{search ? 'Ничего не найдено' : 'Товаров пока нет. Добавьте первый!'}</p>
          </div>
        ) : (
          <div className="card">
            {filtered.map(p => (
              <div key={p.id} className="product-row">
                <div className="prod-info">
                  <div className="prod-name">{p.name}</div>
                  <div className="prod-sku">{p.sku && `${p.sku} · `}{p.barcode}</div>
                </div>
                <QtyBadge qty={p.qty} />
              </div>
            ))}
          </div>
        )
      )}
    </div>
  )
}
