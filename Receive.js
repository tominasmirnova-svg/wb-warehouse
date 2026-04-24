import { useState, useCallback } from 'react'
import Scanner from '../components/Scanner'
import { getProducts, updateProductQty, saveOperation } from '../lib/supabase'
import { useToast } from '../lib/useToast'

export default function Receive({ user }) {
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
      if (!prod) {
        show(`Не найден: ${barcode}`, 'error')
        return
      }
      setCart(prev => {
        const existing = prev.find(i => i.id === prod.id)
        if (existing) return prev.map(i => i.id === prod.id ? { ...i, qty: i.qty + 1 } : i)
        return [...prev, { ...prod, qty: 1 }]
      })
      show(`+ ${prod.name}`)
    } catch (e) {
      show('Ошибка загрузки', 'error')
    }
  }, [show])

  const changeQty = (id, delta) => {
    setCart(prev => {
      const updated = prev.map(i => i.id === id ? { ...i, qty: i.qty + delta } : i)
      return updated.filter(i => i.qty > 0)
    })
  }

  const confirm = async () => {
    if (!cart.length) return
    setLoading(true)
    try {
      const products = await getProducts()
      await Promise.all(cart.map(item => {
        const prod = products.find(p => p.id === item.id)
        return updateProductQty(item.id, (prod?.qty ?? 0) + item.qty)
      }))
      await saveOperation({
        type: 'receive',
        user_name: user,
        items: cart.map(i => ({ id: i.id, qty: i.qty }))
      })
      setCart([])
      show('Приёмка подтверждена!', 'success')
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
        <h1>Приёмка</h1>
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
        <button onClick={() => { if (manual.trim()) { processBarcode(manual.trim()); setManual('') } }}>
          OK
        </button>
      </div>

      {cart.length > 0 && (
        <>
          <div className="label" style={{ marginBottom: 8 }}>Список для приёмки</div>
          {cart.map(item => (
            <div key={item.id} className="cart-item">
              <div className="cart-info">
                <div className="cart-name">{item.name}</div>
                <div className="cart-sku">{item.sku}</div>
              </div>
              <div className="qty-ctrl">
                <button onClick={() => changeQty(item.id, -1)}>−</button>
                <span>{item.qty}</span>
                <button onClick={() => changeQty(item.id, +1)}>+</button>
              </div>
            </div>
          ))}
          <button
            className="btn btn-primary btn-block"
            style={{ marginTop: 12 }}
            onClick={confirm}
            disabled={loading}
          >
            {loading ? 'Сохранение...' : `Подтвердить приёмку (${cart.reduce((s, i) => s + i.qty, 0)} ед.) ✓`}
          </button>
        </>
      )}
    </div>
  )
}
