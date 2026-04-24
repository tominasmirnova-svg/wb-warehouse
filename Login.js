import { useState } from 'react'

const USERS = ['Иван', 'Мария', 'Алексей', 'Сергей', 'Анна']

export default function Login({ onLogin }) {
  const [selected, setSelected] = useState(null)
  const [custom, setCustom] = useState('')

  const handleLogin = () => {
    const name = selected || custom.trim()
    if (!name) return
    onLogin(name)
  }

  return (
    <div className="login-page">
      <div className="login-logo">📦</div>
      <h1 className="login-title">Склад WB</h1>
      <p className="login-sub">Выберите сотрудника для входа</p>

      <div className="login-form">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 4 }}>
          {USERS.map(u => (
            <button
              key={u}
              onClick={() => { setSelected(u); setCustom('') }}
              style={{
                padding: '6px 14px',
                borderRadius: 20,
                background: selected === u ? 'var(--accent)' : 'var(--bg3)',
                borderColor: selected === u ? 'var(--accent)' : 'var(--border2)',
                color: selected === u ? '#000' : 'var(--text)',
                fontWeight: selected === u ? 600 : 400,
                fontSize: 13,
              }}
            >
              {u}
            </button>
          ))}
        </div>

        <input
          placeholder="Или введите своё имя..."
          value={custom}
          onChange={e => { setCustom(e.target.value); setSelected(null) }}
          onKeyDown={e => e.key === 'Enter' && handleLogin()}
        />

        <button
          className="btn btn-primary btn-block"
          onClick={handleLogin}
          disabled={!selected && !custom.trim()}
          style={{ marginTop: 4 }}
        >
          Войти →
        </button>
      </div>
    </div>
  )
}
