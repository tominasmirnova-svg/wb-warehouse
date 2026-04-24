import { useEffect, useRef, useState } from 'react'
import { BrowserMultiFormatReader } from '@zxing/library'

export default function Scanner({ onScan, onClose }) {
  const videoRef = useRef(null)
  const readerRef = useRef(null)
  const [err, setErr] = useState(null)

  useEffect(() => {
    const reader = new BrowserMultiFormatReader()
    readerRef.current = reader

    reader.decodeFromVideoDevice(null, videoRef.current, (result, error) => {
      if (result) {
        onScan(result.getText())
      }
      if (error && error.name !== 'NotFoundException') {
        setErr('Нет доступа к камере')
      }
    }).catch(() => setErr('Нет доступа к камере'))

    return () => {
      try { reader.reset() } catch (e) {}
    }
  }, [onScan])

  return (
    <div className="scanner-overlay">
      {err ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: 16 }}>
          <p style={{ color: '#fff', fontFamily: 'var(--mono)', fontSize: 14, textAlign: 'center', padding: '0 24px' }}>{err}</p>
          <button onClick={onClose} className="btn">Закрыть</button>
        </div>
      ) : (
        <>
          <video ref={videoRef} className="scanner-video" playsInline muted />
          <div className="scanner-ui">
            <div className="scanner-frame" />
            <p className="scanner-hint">Наведите на штрихкод</p>
          </div>
          <button className="scanner-close" onClick={onClose}>✕</button>
        </>
      )}
    </div>
  )
}
