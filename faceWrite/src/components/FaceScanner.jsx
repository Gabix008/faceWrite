import { useState, useEffect } from "react"
import { recognizeFace } from "../mock/faceAuth"

export default function FaceScanner({ onIdentified }) {
  const [status, setStatus] = useState("⬡ Calibrando câmera...")
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState(null)
  const [scanning, setScanning] = useState(false)

  useEffect(() => {
    const steps = [
      { msg: "⬡ Detectando rosto...", prog: 30 },
      { msg: "⬡ Extraindo features...", prog: 60 },
      { msg: "⬡ Consultando base...", prog: 85 },
    ]
    steps.forEach(({ msg, prog }, i) => {
      setTimeout(() => {
        setStatus(msg)
        setProgress(prog)
        if (i === steps.length - 1) startRecognition()
      }, (i + 1) * 700)
    })
  }, [])

  async function startRecognition() {
    setScanning(true)
    try {
      const user = await recognizeFace()
      setProgress(97)
      setStatus("✓ Usuário identificado!")
      setTimeout(() => onIdentified(user), 600)
    } catch (err) {
      setError(err.message)
      setProgress(0)
      setStatus("✕ Falha no reconhecimento")
    } finally {
      setScanning(false)
    }
  }

  function handleRetry() {
    setError(null)
    setProgress(0)
    setStatus("⬡ Calibrando câmera...")
    setTimeout(() => {
      const steps = [
        { msg: "⬡ Detectando rosto...", prog: 30 },
        { msg: "⬡ Extraindo features...", prog: 60 },
        { msg: "⬡ Consultando base...", prog: 85 },
      ]
      steps.forEach(({ msg, prog }, i) => {
        setTimeout(() => {
          setStatus(msg)
          setProgress(prog)
          if (i === steps.length - 1) startRecognition()
        }, (i + 1) * 700)
      })
    }, 300)
  }

  const isSuccess = status.startsWith("✓")
  const isError = !!error

  return (
    <div style={s.overlay}>
      <div style={s.modal}>
        <div style={{ ...s.scanner, borderColor: isError ? "#ef4444" : isSuccess ? "#059669" : "rgba(108,99,255,0.3)" }}>
          <div style={s.grid} />
          <div style={s.face}>{isError ? "😶" : "🙂"}</div>
          {!isError && <div style={s.scanLine} />}
          {["tl","tr","bl","br"].map(p => <Corner key={p} pos={p} color={isError ? "#ef4444" : isSuccess ? "#059669" : "#6c63ff"} />)}
        </div>

        <h2 style={s.title}>Identificação Facial</h2>

        {!isError ? (
          <p style={s.subtitle}>Posicione seu rosto no quadro para<br />autenticar e restaurar seu contexto</p>
        ) : (
          <p style={{ ...s.subtitle, color: "#ef4444" }}>{error}</p>
        )}

        <div style={s.progressBar}>
          <div style={{ ...s.progressFill, width: `${progress}%`, background: isError ? "#ef4444" : "linear-gradient(90deg, #6c63ff, #059669)" }} />
        </div>

        <p style={{ ...s.status, color: isError ? "#ef4444" : isSuccess ? "#059669" : "#6c63ff" }}>
          {status}
        </p>

        {isError && (
          <button style={s.btn} onClick={handleRetry}>
            Tentar novamente
          </button>
        )}
      </div>
    </div>
  )
}

function Corner({ pos, color }) {
  const base = { position: "absolute", width: 14, height: 14, borderColor: color, borderStyle: "solid" }
  const map = {
    tl: { top: 6, left: 6, borderWidth: "2px 0 0 2px", borderRadius: "3px 0 0 0" },
    tr: { top: 6, right: 6, borderWidth: "2px 2px 0 0", borderRadius: "0 3px 0 0" },
    bl: { bottom: 6, left: 6, borderWidth: "0 0 2px 2px", borderRadius: "0 0 0 3px" },
    br: { bottom: 6, right: 6, borderWidth: "0 2px 2px 0", borderRadius: "0 0 3px 0" },
  }
  return <div style={{ ...base, ...map[pos] }} />
}

const s = {
  overlay: { position: "fixed", inset: 0, background: "rgba(245,244,240,0.95)", display: "flex", alignItems: "center", justifyContent: "center" },
  modal: { background: "#ffffff", border: "1px solid rgba(0,0,0,0.1)", borderRadius: 16, padding: 32, width: 340, textAlign: "center", boxShadow: "0 4px 40px rgba(0,0,0,0.08)" },
  scanner: { width: 160, height: 160, borderRadius: 12, background: "#f5f4f0", border: "1px solid", margin: "0 auto 20px", position: "relative", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 6, transition: "border-color 0.3s" },
  grid: { position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(108,99,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(108,99,255,0.05) 1px, transparent 1px)", backgroundSize: "16px 16px" },
  face: { fontSize: 64, position: "relative", zIndex: 1 },
  scanLine: { position: "absolute", width: "100%", height: 2, background: "linear-gradient(90deg, transparent, rgba(108,99,255,0.5), transparent)", animation: "scanLine 2s linear infinite", top: 0 },
  title: { fontSize: 18, fontWeight: 700, marginBottom: 6, color: "#1a1a2e" },
  subtitle: { fontSize: 12, color: "#6b7280", lineHeight: 1.6, marginBottom: 20 },
  progressBar: { height: 3, background: "#f0eeea", borderRadius: 3, overflow: "hidden", marginBottom: 12 },
  progressFill: { height: "100%", borderRadius: 3, transition: "width 0.5s ease, background 0.3s" },
  status: { fontSize: 11},
  btn: { marginTop: 16, width: "100%", padding: 11, background: "#6c63ff", color: "#fff", border: "none", borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: "pointer" },
}