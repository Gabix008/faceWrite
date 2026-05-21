import { useState, useEffect, useRef, memo, forwardRef } from "react";

const MemoizedContentEditable = memo(
  forwardRef(({ initialContent, onInput, onMouseUp, onKeyUp, style }, ref) => {
    return (
      <div
        ref={ref}
        contentEditable={true}
        suppressContentEditableWarning={true}
        style={style}
        onKeyUp={onKeyUp}
        onMouseUp={onMouseUp}
        onInput={onInput}
        dangerouslySetInnerHTML={{ __html: initialContent }}
        spellCheck={false}
      />
    );
  }),
  () => true // Nunca re-renderiza, o DOM cuida do estado
);

export default function Editor({ user }) {
  const [activeDoc, setActiveDoc] = useState(0);
  const [documents, setDocuments] = useState([
    {
      name: "Relatório Q2",
      time: "agora",
      synced: false,
      content: `Relatório Q2 — Estratégia de Produto<br><br>1. Contexto Executivo<br><br>O segundo trimestre apresentou crescimento de 34% em MRR, impulsionado principalmente pela expansão da base enterprise.<br><br>Principais métricas:<br>— NPS médio: 72 pontos<br>— CAC médio: R$ 1.240<br>— LTV/CAC ratio: 4.8x<br><br>2. Próximos Passos<br><br>— Aprovação do budget adicional<br>— Fechamento do roadmap<br>— Revisão da estratégia de pricing`,
      history: [
        { time: "14/03/2025 - 10:00", text: "Sessão retomada", device: "iPhone 15 Pro" },
        { time: "14/03/2025 - 11:05", text: "Seção iniciada", device: "iPhone 15 Pro" },
      ]
    },
    {
      name: "Sprint 14",
      time: "2h",
      synced: true,
      content: `Sprint 14 — Planejamento Semanal<br><br>Objetivos da semana:<br>— Finalizar integração com face-api<br>— Resolver bugs de foco no editor<br>— Melhorar performance do scan`,
      history: [
        { time: "14/03/2025 - 09:33", text: "Seção retomada", device: "Notebook Escritório" },
      ]
    },
    {
      name: "Roadmap 2025",
      time: "5h",
      synced: false,
      content: `Roadmap 2025 — Visão de Longo Prazo<br><br>Q1: Expansão para iOS nativo<br>Q2: Integração com redes neurais locais<br>Q3: Lançamento Global`,
      history: [
        { time: "14/03/2025 - 15:25", text: "Seção retomada", device: "MacBook Pro" },
      ]
    },
    {
      name: "Análise Mercado",
      time: "1d",
      synced: false,
      content: `Análise de Mercado 2025<br><br>Tendências observadas:<br>— Aumento de 15% na demanda por biometria<br>— Novos competidores no setor de escrita IA`,
      history: [
        { time: "14/03/2025 - 12:30", text: "Seção retomada", device: "MacBook Pro" },
      ]
    }
  ]);

  const [docTitle, setDocTitle] = useState(documents[0].name);
  const [cursor, setCursor] = useState({ ln: 1, col: 1 });
  const [saveStatus, setSaveStatus] = useState("✓ salvo automaticamente");
  const [time, setTime] = useState("");
  const [showBanner, setShowBanner] = useState(true);
  const [wordCount, setWordCount] = useState(0);
  const saveTimer = useRef(null);
  const editorRef = useRef(null);

  // Sync title and word count when changing doc
  useEffect(() => {
    setDocTitle(documents[activeDoc].name);
    setTimeout(updateWordCount, 0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeDoc]);

  const handleCreateDoc = () => {
    const newDoc = {
      name: "Sem título",
      time: "agora",
      synced: true,
      content: "Novo documento...",
      history: [
        { time: new Date().toLocaleTimeString().slice(0, 5), text: "Documento criado", device: "MacBook Pro" }
      ]
    };
    const newDocs = [...documents, newDoc];
    setDocuments(newDocs);
    setActiveDoc(newDocs.length - 1);
  };

  const handleFormat = (type) => {
    if (editorRef.current && document.activeElement !== editorRef.current) {
      editorRef.current.focus();
    }
    
    document.execCommand("styleWithCSS", false, false);
    switch (type) {
      case "B": document.execCommand("bold", false, null); break;
      case "I": document.execCommand("italic", false, null); break;
      case "U": document.execCommand("underline", false, null); break;
      case "H1": document.execCommand("formatBlock", false, "H1"); break;
      case "H2": document.execCommand("formatBlock", false, "H2"); break;
      case "¶": document.execCommand("insertParagraph", false, null); break;
      case "{ }": document.execCommand("formatBlock", false, "PRE"); break;
      case "≡": document.execCommand("insertHorizontalRule", false, null); break;
      case "💾":
        setSaveStatus("✓ salvo manualmente");
        return;
      default: return;
    }
    
    handleInput();
  };

  useEffect(() => {
    const tick = () => {
      const n = new Date();
      const pad = (v) => String(v).padStart(2, "0");
      setTime(`${pad(n.getHours())}:${pad(n.getMinutes())}:${pad(n.getSeconds())}`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  function handleInput() {
    if (!editorRef.current) return;
    
    const newContent = editorRef.current.innerHTML;
    const newDocs = [...documents];
    newDocs[activeDoc].content = newContent;
    setDocuments(newDocs);

    updateWordCount();
    setSaveStatus("● salvando...");
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(
      () => setSaveStatus("✓ salvo automaticamente"),
      800,
    );
  }

  function updateWordCount() {
    if (!editorRef.current) return;
    const text = editorRef.current.innerText || "";
    const words = text.trim().split(/\s+/).filter(Boolean).length;
    setWordCount(words);
  }

  function handleKeyUp() {
    updateCursor();
  }

  function handleMouseUp() {
    updateCursor();
  }

  function updateCursor() {
    const selection = window.getSelection();
    if (selection.rangeCount > 0) {
      setCursor({ ln: 1, col: selection.focusOffset + 1 });
    }
  }

  const syncedDoc = documents.find((d) => d.synced);
  const latestDevice = syncedDoc?.history?.[0]?.device ?? "Dispositivo Desconhecido";

  return (
    <div style={s.app}>
      {/* TOPBAR */}
      <div style={s.topbar}>
        <div style={s.logo}>
          <span style={s.logoDot} />
          FaceWrite
        </div>
        <div style={s.topCenter}>
          <input
            style={s.titleInput}
            value={docTitle}
            onChange={(e) => {
              setDocTitle(e.target.value);
              const newDocs = [...documents];
              newDocs[activeDoc].name = e.target.value;
              setDocuments(newDocs);
            }}
          />
        </div>
        <div style={s.topRight}>
          <div style={s.syncBadge}>
            <span style={s.syncDot} />
            sincronizado
          </div>
        </div>
      </div>

      {/* LEFT */}
      <div style={s.left}>
        <div style={s.panelHeader}>Reconhecimento</div>
        <div style={s.faceZone}>
          <div style={s.userRow}>
            <div style={s.avatar}>{user?.initials || "U"}</div>
            <div>
              <div style={s.userName}>{user?.name || "Usuário"}</div>
              <div style={s.userStatus}>✓ Autenticada</div>
            </div>
          </div>
        </div>

        <div style={{...s.panelHeader, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          Documentos
          <button 
            onClick={handleCreateDoc}
            style={{ 
              background: 'rgba(108,99,255,0.1)', 
              border: 'none', 
              color: '#6c63ff', 
              borderRadius: 4, 
              width: 20, 
              height: 20, 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              cursor: 'pointer',
              fontSize: 14,
              fontWeight: 800
            }}
          >
            +
          </button>
        </div>
        
        <div style={s.fileTree}>
          {documents.map((d, i) => (
            <div
              key={i}
              style={{
                ...s.fileItem,
                ...(activeDoc === i ? s.fileItemActive : {}),
              }}
              onClick={() => setActiveDoc(i)}
            >
              <span style={{ flex: 1, fontSize: 12 }}>{d.name}</span>
              <span style={s.fileTime}>{d.time}</span>
            </div>
          ))}
        </div>
      </div>

      {/* EDITOR */}
      <div style={s.editorArea}>
        <div style={s.toolbar}>
          {["H1", "H2", "¶", "B", "I", "U", "≡", "{ }", "💾"].map((t, i) => (
            <button
              key={i}
              style={s.toolBtn}
              onMouseDown={(e) => {
                e.preventDefault();
                handleFormat(t);
              }}
            >
              {t}
            </button>
          ))}
          <div
            style={{
              marginLeft: "auto",
              display: "flex",
              alignItems: "center",
              gap: 12,
              fontSize: 10,
              color: "#5a5a70",
            }}
          >
            <span style={{ color: "#34d399" }}>● ponteiro salvo</span>
            <span>
              Ln {cursor.ln}, Col {cursor.col}
            </span>
          </div>
        </div>

        <div style={s.editorWrap}>
          {/* {showBanner && (
            <div style={s.banner}>
              <span>↩</span>
              <span>
                Contexto restaurado do <strong>{latestDevice}</strong>
              </span>
              <button style={s.bannerBtn} onClick={() => setShowBanner(false)}>
                OK
              </button>
              <span
                style={{ cursor: "pointer", color: "#5a5a70" }}
                onClick={() => setShowBanner(false)}
              >
                ✕
              </span>
            </div>
          )} */}
          <MemoizedContentEditable
            key={activeDoc}
            ref={editorRef}
            initialContent={documents[activeDoc].content}
            style={s.textarea}
            onKeyUp={handleKeyUp}
            onMouseUp={handleMouseUp}
            onInput={handleInput}
          />
        </div>
      </div>

      {/* RIGHT */}
      <div style={s.right}>
        <div
          style={{
            ...s.section,
            flex: 1,
            borderBottom: "none",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div style={s.sectionLabel}>Histórico de Sessões</div>
          <div style={{ overflowY: "auto" }}>
            {documents[activeDoc].history.map((h, i) => (
              <div key={i} style={s.histItem}>
                <div style={s.histTime}>{h.time}</div>
                <div>
                  <div
                    style={{ fontSize: 11, color: "#9090a8", lineHeight: 1.4 }}
                  >
                    {h.text}
                  </div>
                  <div style={{ fontSize: 9, color: "#a78bfa", marginTop: 2 }}>
                    {h.device}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* STATUSBAR */}
      <div style={s.statusbar}>
        <span style={{ color: "#34d399" }}>⬡ conectado</span>
        <span style={s.sep}>|</span>
        <span style={{ color: "#5a5a70" }}>
          usuário: <span style={{ color: "#a78bfa" }}>{user?.email || "email@exemplo.com"}</span>
        </span>
        <span style={s.sep}>|</span>
        <span
          style={{ color: saveStatus.startsWith("●") ? "#fbbf24" : "#34d399" }}
        >
          {saveStatus}
        </span>
        <span
          style={{
            marginLeft: "auto",
            color: "#5a5a70",
          }}
        >
          {time}
        </span>
      </div>
    </div>
  );
}

const s = {
  app: {
    display: "grid",
    gridTemplateColumns: "260px 1fr 240px",
    gridTemplateRows: "52px 1fr 34px",
    height: "100vh",
    background: "#f5f4f0",
  },
  topbar: {
    gridColumn: "1 / -1",
    display: "flex",
    alignItems: "center",
    padding: "0 20px",
    gap: 16,
    borderBottom: "1px solid rgba(0,0,0,0.08)",
    background: "#ffffff",
  },
  logo: {
    fontWeight: 800,
    fontSize: 15,
    color: "#6c63ff",
    display: "flex",
    alignItems: "center",
    gap: 8,
  },
  logoDot: {
    display: "inline-block",
    width: 6,
    height: 6,
    borderRadius: "50%",
    background: "#059669",
  },
  topCenter: { flex: 1, display: "flex", justifyContent: "center" },
  titleInput: {
    background: "transparent",
    border: "none",
    outline: "none",
    fontSize: 14,
    fontWeight: 600,
    color: "#1a1a2e",
    textAlign: "center",
    width: 320,
  },
  topRight: { display: "flex", alignItems: "center", gap: 10 },
  syncBadge: {
    display: "flex",
    alignItems: "center",
    gap: 5,
    fontSize: 11,
    color: "#059669",
    padding: "3px 10px",
    border: "1px solid rgba(5,150,105,0.25)",
    borderRadius: 20,
  },
  syncDot: {
    display: "inline-block",
    width: 5,
    height: 5,
    borderRadius: "50%",
    background: "#059669",
  },
  deviceCount: {
    fontSize: 11,
    color: "#6b7280",
    padding: "3px 10px",
    background: "#f0eeea",
    borderRadius: 20,
    border: "1px solid rgba(0,0,0,0.08)",
  },
  left: {
    borderRight: "1px solid rgba(0,0,0,0.08)",
    background: "#ffffff",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
  },
  panelHeader: {
    padding: "12px 16px 8px",
    fontSize: 9,
    fontWeight: 600,
    letterSpacing: 2,
    textTransform: "uppercase",
    color: "#9ca3af",
    borderBottom: "1px solid rgba(0,0,0,0.06)",
  },
  faceZone: { padding: 14, borderBottom: "1px solid rgba(0,0,0,0.06)" },
  userRow: { display: "flex", alignItems: "center", gap: 8, marginTop: 10 },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: "50%",
    background: "rgba(108,99,255,0.1)",
    border: "1.5px solid #6c63ff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 11,
    fontWeight: 700,
    color: "#6c63ff",
  },
  userName: { fontSize: 12, fontWeight: 600, color: "#1a1a2e" },
  userStatus: {
    fontSize: 10,
    color: "#059669",
  },
  fileTree: { flex: 1, overflowY: "auto" },
  fileItem: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    padding: "7px 16px",
    cursor: "pointer",
    color: "#6b7280",
    transition: "all 0.15s",
    position: "relative",
  },
  fileItemActive: {
    background: "rgba(108,99,255,0.06)",
    color: "#6c63ff",
    borderLeft: "2px solid #6c63ff",
  },
  syncBadgeDot: {
    width: 5,
    height: 5,
    borderRadius: "50%",
    background: "#059669",
    flexShrink: 0,
  },
  fileTime: {
    fontSize: 9,
    color: "#9ca3af",
  },
  editorArea: {
    display: "flex",
    flexDirection: "column",
    background: "#f9f8f5",
    overflow: "hidden",
  },
  toolbar: {
    display: "flex",
    alignItems: "center",
    gap: 2,
    padding: "6px 14px",
    borderBottom: "1px solid rgba(0,0,0,0.06)",
    background: "#ffffff",
  },
  toolBtn: {
    padding: "4px 8px",
    border: "none",
    background: "transparent",
    color: "#6b7280",
    cursor: "pointer",
    borderRadius: 4,
    fontSize: 12,
  },
  editorWrap: { flex: 1, position: "relative", overflow: "hidden" },
  banner: {
    position: "absolute",
    top: 14,
    left: "50%",
    transform: "translateX(-50%)",
    background: "rgba(108,99,255,0.08)",
    border: "1px solid rgba(108,99,255,0.2)",
    borderRadius: 8,
    padding: "7px 14px",
    display: "flex",
    alignItems: "center",
    gap: 10,
    fontSize: 12,
    color: "#6c63ff",
    whiteSpace: "nowrap",
    zIndex: 10,
  },
  bannerBtn: {
    background: "#6c63ff",
    color: "#fff",
    border: "none",
    borderRadius: 4,
    padding: "2px 10px",
    fontSize: 11,
    cursor: "pointer",
    fontWeight: 600,
  },
  textarea: {
    width: "100%",
    height: "100%",
    background: "transparent",
    border: "none",
    outline: "none",
    resize: "none",
    fontSize: 13,
    lineHeight: 1.8,
    color: "#1a1a2e",
    padding: "40px 48px",
    overflowY: "auto",
    minHeight: "100%",
  },
  right: {
    borderLeft: "1px solid rgba(0,0,0,0.08)",
    background: "#ffffff",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
  },
  section: { padding: "12px 14px", borderBottom: "1px solid rgba(0,0,0,0.06)" },
  sectionLabel: {
    fontSize: 12,
    fontWeight: 600,
    letterSpacing: 2,
    textTransform: "uppercase",
    color: "#9ca3af",
    marginBottom: 10,
  },
  histItem: {
    display: "flex",
    flexDirection: "column",  
    gap: 8,
    padding: "8px 0",
    borderBottom: "1px solid rgba(0,0,0,0.04)",
  },
  histTime: {
    fontSize: 12,
    color: "#9ca3af",
    minWidth: 32,
    paddingTop: 1,
  },
  statusbar: {
    gridColumn: "1 / -1",
    display: "flex",
    alignItems: "center",
    padding: "0 16px",
    gap: 14,
    borderTop: "1px solid rgba(0,0,0,0.06)",
    background: "#ffffff",
    fontSize: 12,
    color: "#9ca3af",
  },
  sep: { opacity: 0.3 },
};
