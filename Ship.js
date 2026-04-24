import { useState, useCallback } from 'react'
import Scanner from '../components/Scanner'
import { getProducts, updateProductQty, saveOperation } from '../lib/supabase'
import { useToast } from '../lib/useToast'

export default function Ship({ user }) {
  const [scanning, setScanning] = useState(false)
  const [manual, setManual] = useState('')
  const [cart, setCart] = useState([])
  const [loading, setLoading] = useState(false)
  const { show, ToastEl } = useToast()

  const processBarcode = useCallback(async (barcode) => {
    setScanning(false)
    try {
      const products = await getProducts()
      const prod = products.find(p => p.barcode === barcode || p.barcode === barcode.trim())
      if (!prod) { show(`Не найден: ${barcode}`, 'error'); return }
      if (prod.qty === 0) { show(`${prod.name}: нет в наличии`, 'error'); return }
      setCart(prev => {
        const existing = prev.find(i => i.id === prod.id)
        const newQty = (existing?.qty ?? 0) + 1
        if (newQty > prod.qty) { show(`Максимум: ${prod.qty} шт.`, 'error'); return prev }
        if (existing) return prev.map(i => i.id === prod.id ? { ...i, qty: newQty } : i)
        return [...prev, { ...prod, qty: 1 }]
      })
      show(`+ ${prod.name}`)
    } catch (e) {
      show('Ошибка загрузки', 'error')
    }
  }, [show])

  const changeQty = async (id, delta) => {
    const products = await getProducts()
    const prod = products.find(p => p.id === id)
    setCart(prev => {
      const updated = prev.map(i => {
        if (i.id !== id) return i
        const nq = i.qty + delta
        if (nq > (prod?.qty ?? 0)) { show(`Максимум: ${prod?.qty} шт.`, 'error'); return i }
        return { ...i, qty: nq }
      })
      return updated.filter(i => i.qty > 0)
    })
  }

  const confirm = async () => {
    if (!cart.length) return
    setLoading(true)
    try {
      const products = await getProducts()
      for (const item of cart) {
        const prod = products.find(p => p.id === item.id)
        if (!prod || prod.qty < item.qty) {
          show(`Недостаточно: ${item.name}`, 'error')
          setLoading(false)
          return
        }
      }
      await Promise.all(cart.map(item => {
        const prod = products.find(p => p.id === item.id)
        return updateProductQty(item.id, prod.qty - item.qty)
      }))
      await saveOperation({ type: 'ship', user_name: user, items: cart.map(i => ({ id: i.id, qty: i.qty })) })
      setCart([])
      show('Отгрузка подтверждена!', 'success')
    } catch (e) {
      show('Ошибка сохранения', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page">
      {scanning && <Scanner onScan={processBarcode} onClose={() => setScanning(false)} />}
      {ToastEl}

      <div className="top-bar" style={{ padding: 0, marginBottom: 16 }}>
        <h1>Отгрузка WB</h1>
        {cart.length > 0 && <span className="badge badge-blue">{cart.length} поз.</span>}
      </div>

      <div className="scan-zone" onClick={() => setScanning(true)}>
        <div className="icon">📷</div>
        <strong>Сканировать штрихкод</strong>
        <p className="muted">Нажмите для открытия камеры</p>
      </div>

      <div className="input-group" style={{ marginBottom: 16 }}>
        <input
          placeholder="Ввести штрихкод вручную"
          value={manual}
          onChange={e => setManual(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && manual.trim()) { processBarcode(manual.trim()); setManual('') } }}
        />
        <button onClick={() => { if (manual.trim()) { processBarcode(manual.trim()); setManual('') } }}>OK</button>
      </div>

      {cart.length > 0 && (
        <>
          <div className="label" style={{ marginBottom: 8 }}>Список для отгрузки</div>
          {cart.map(item => (
            <div key={item.id} className="cart-item">
              <div className="cart-info">
                <div className="cart-name">{item.name}</div>
                <div className="cart-sku">{item.sku} · склад: {item.qty} шт.</div>
              </div>
              <div className="qty-ctrl">
                <button onClick={() => changeQty(item.id, -1)}>−</button>
                <span>{item.qty}</span>
                <button onClick={() => changeQty(item.id, +1)}>+</button>
              </div>
            </div>
          ))}
          <button className="btn btn-primary btn-block" style={{ marginTop: 12 }} onClick={confirm} disabled={loading}>
            {loading ? 'Сохранение...' : `Подтвердить отгрузку (${cart.reduce((s, i) => s + i.qty, 0)} ед.) ✓`}
          </button>
        </>
      )}
    </div>
  )
}
