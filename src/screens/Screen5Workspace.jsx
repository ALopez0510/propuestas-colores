import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
    Send, Sparkles, Bot, Upload, FileText, X, Paperclip,
    CheckCircle2, HelpCircle, Lightbulb
} from 'lucide-react'

// Dejamos los mensajes iniciales vacíos o con un saludo genérico del sistema
const INITIAL_MESSAGES = [
    { from: 'ai', text: '// SISTEMA INICIALIZADO — Esperando carga de misión...' },
]

const QUICK_PILLS = [
    { label: '¿Cómo empiezo?', icon: Sparkles },
    { label: 'Dame una pista', icon: Lightbulb },
]

// Placeholder vacío
const EMPTY_PLACEHOLDER = `// ESPACIO DE TRABAJO
// ESPERANDO ENTRADA DE DATOS...

`

export default function Screen5Workspace({ onNext }) {
    const [messages, setMessages] = useState(INITIAL_MESSAGES)
    const [inputText, setInputText] = useState('')
    const [contractText, setContractText] = useState(EMPTY_PLACEHOLDER)
    const [uploadedFiles, setUploadedFiles] = useState([])
    const [isDragging, setIsDragging] = useState(false)
    const [activeTab, setActiveTab] = useState('editor')   // 'editor' | 'uploads'
    const chatEndRef = useRef(null)
    const fileInputRef = useRef(null)

    useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

    const sendMessage = (text) => {
        if (!text.trim()) return
        setMessages(prev => [...prev, { from: 'user', text }])
        setInputText('')
        setTimeout(() => {
            setMessages(prev => [...prev, {
                from: 'ai',
                text: '// RESPUESTA: Procesando información. Asegúrate de seguir los parámetros técnicos de la misión.'
            }])
        }, 1000)
    }

    const handleFiles = (files) => {
        const arr = Array.from(files).map(f => ({
            name: f.name,
            size: (f.size / 1024).toFixed(1) + ' KB',
            type: f.type,
            id: Date.now() + Math.random(),
        }))
        setUploadedFiles(prev => [...prev, ...arr])
    }

    const handleDrop = (e) => {
        e.preventDefault()
        setIsDragging(false)
        handleFiles(e.dataTransfer.files)
    }

    const removeFile = (id) => setUploadedFiles(prev => prev.filter(f => f.id !== id))

    const getFileIcon = (type) => {
        if (type?.includes('pdf')) return { color: 'var(--primary)', ext: 'PDF' }
        if (type?.includes('word') || type?.includes('document')) return { color: 'var(--accent)', ext: 'DOC' }
        if (type?.includes('sheet') || type?.includes('excel')) return { color: 'var(--primary)', ext: 'XLS' } // Mapping green to primary (theme 3)
        if (type?.includes('image')) return { color: 'var(--gold)', ext: 'IMG' }
        return { color: 'var(--text-muted)', ext: 'FILE' }
    }

    return (
        <div style={{ height: '100vh', display: 'flex', background: 'var(--bg)', overflow: 'hidden' }}>

            {/* ── LEFT: EDITOR + UPLOADS */}
            <div style={{
                flex: '0 0 60%', background: 'var(--bg2)',
                display: 'flex', flexDirection: 'column',
                borderRight: '1px solid var(--border)', position: 'relative'
            }}>
                {/* Tab bar */}
                <div style={{
                    padding: '0 28px', borderBottom: '1px solid var(--border)',
                    background: 'var(--bg2)',
                    display: 'flex', alignItems: 'center', gap: '0'
                }}>
                    {/* Window dots */}
                    <div style={{ display: 'flex', gap: '6px', marginRight: '20px' }}>
                        <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--primary)', boxShadow: '0 0 5px var(--primary)' }} />
                        <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--gold)', boxShadow: '0 0 5px var(--gold)' }} />
                        <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--accent)', boxShadow: '0 0 5px var(--accent)' }} />
                    </div>

                    {/* Tabs */}
                    {[
                        { key: 'editor', label: 'REDACCIÓN', icon: FileText },
                        { key: 'uploads', label: 'DOCUMENTOS', icon: Paperclip, badge: uploadedFiles.length || null },
                    ].map(tab => {
                        const Icon = tab.icon
                        const isActive = activeTab === tab.key
                        return (
                            <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: '7px',
                                    padding: '14px 18px', borderRadius: '0', border: 'none', cursor: 'pointer',
                                    background: 'transparent',
                                    color: isActive ? 'var(--text-bright)' : 'var(--text-muted)',
                                    borderBottom: isActive ? '2px solid var(--primary)' : '2px solid transparent',
                                    fontFamily: 'Inter', fontWeight: 600, fontSize: '0.7rem',
                                    letterSpacing: '0.06em', textTransform: 'uppercase',
                                    transition: 'all 0.2s', whiteSpace: 'nowrap',
                                    position: 'relative',
                                }}
                            >
                                <Icon size={13} strokeWidth={2.2} />
                                {tab.label}
                                {tab.badge ? (
                                    <span style={{
                                        background: 'var(--primary)', color: '#fff',
                                        borderRadius: '9999px', minWidth: '16px', height: '16px',
                                        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                                        fontSize: '0.6rem', fontWeight: 700, padding: '0 4px',
                                    }}>{tab.badge}</span>
                                ) : null}
                            </button>
                        )
                    })}

                    <span className="neon-chip neon-chip-cyan" style={{ marginLeft: 'auto' }}>MODO EDICIÓN</span>
                </div>

                {/* EDITOR TAB */}
                {activeTab === 'editor' && (
                    <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
                        {/* Line numbers */}
                        <div style={{
                            width: '48px', background: 'var(--bg)', borderRight: '1px solid var(--border)',
                            display: 'flex', flexDirection: 'column', alignItems: 'flex-end',
                            padding: '28px 8px', fontFamily: 'monospace',
                            fontSize: '0.72rem', lineHeight: '1.8', userSelect: 'none', flexShrink: 0, overflow: 'hidden'
                        }}>
                            {Array.from({ length: 30 }, (_, i) => (
                                <div key={i} style={{ color: i % 5 === 0 ? 'var(--primary)' : 'var(--border)', opacity: i % 5 === 0 ? 0.8 : 0.5 }}>
                                    {String(i + 1).padStart(2, '0')}
                                </div>
                            ))}
                        </div>
                        {/* Textarea */}
                        <textarea value={contractText} onChange={e => setContractText(e.target.value)}
                            style={{
                                flex: 1, padding: '28px 22px', border: 'none', outline: 'none',
                                fontFamily: 'monospace', fontSize: '0.85rem',
                                lineHeight: '1.8', color: 'var(--accent)', resize: 'none',
                                background: 'transparent', letterSpacing: '0.02em', caretColor: 'var(--primary)',
                            }}
                        />
                    </div>
                )}

                {/* UPLOADS TAB */}
                {activeTab === 'uploads' && (
                    <div style={{ flex: 1, padding: '24px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>

                        {/* Drop zone */}
                        <motion.div
                            onDragOver={e => { e.preventDefault(); setIsDragging(true) }}
                            onDragLeave={() => setIsDragging(false)}
                            onDrop={handleDrop}
                            onClick={() => fileInputRef.current?.click()}
                            animate={{ borderColor: isDragging ? 'var(--primary)' : 'var(--border)', background: isDragging ? 'var(--primary-glow)' : 'var(--accent-glow)' }}
                            style={{
                                border: '2px dashed var(--border)', borderRadius: '12px',
                                padding: '40px 24px', cursor: 'pointer',
                                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                                gap: '12px', transition: 'all 0.2s',
                                position: 'relative', overflow: 'hidden',
                            }}
                        >
                            <div style={{
                                width: '56px', height: '56px', borderRadius: '14px',
                                background: 'var(--primary-glow)', border: '1.5px solid var(--border)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                            }}>
                                <Upload size={26} color="var(--primary)" strokeWidth={1.8} />
                            </div>
                            <div style={{ textAlign: 'center' }}>
                                <p style={{ fontFamily: 'Inter', fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-bright)', marginBottom: '4px' }}>
                                    Sube tus archivos aquí
                                </p>
                                <p style={{ fontFamily: 'Inter', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                                    Formatos aceptados: PDF, DOCX, XLSX, IMG
                                </p>
                            </div>
                            <input
                                ref={fileInputRef}
                                type="file"
                                multiple
                                accept=".pdf,.doc,.docx,.xlsx,.xls,.jpg,.jpeg,.png"
                                style={{ display: 'none' }}
                                onChange={e => handleFiles(e.target.files)}
                            />
                        </motion.div>

                        {/* Uploaded file list */}
                        {uploadedFiles.length > 0 && (
                            <div>
                                <p style={{ fontFamily: 'Inter', fontWeight: 600, fontSize: '0.7rem', color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '10px' }}>
                                    ARCHIVOS CARGADOS — {uploadedFiles.length}
                                </p>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    {uploadedFiles.map(file => {
                                        const { color, ext } = getFileIcon(file.type)
                                        return (
                                            <motion.div key={file.id}
                                                initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }}
                                                style={{
                                                    display: 'flex', alignItems: 'center', gap: '12px',
                                                    background: 'var(--card)', border: '1px solid var(--border)',
                                                    borderLeft: `3px solid ${color}`,
                                                    borderRadius: '8px', padding: '10px 14px',
                                                }}
                                            >
                                                <div style={{
                                                    width: '34px', height: '34px', borderRadius: '7px', flexShrink: 0,
                                                    background: `${color}14`, border: `1px solid ${color}33`,
                                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                }}>
                                                    <FileText size={16} color={color} strokeWidth={2} />
                                                </div>
                                                <div style={{ flex: 1, minWidth: 0 }}>
                                                    <p style={{ fontFamily: 'Inter', fontWeight: 600, fontSize: '0.82rem', color: 'var(--text-bright)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                        {file.name}
                                                    </p>
                                                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '2px' }}>
                                                        <span style={{ fontSize: '0.62rem', fontFamily: 'Inter', fontWeight: 700, color, background: 'var(--bg)', border: `1px solid var(--border)`, borderRadius: '4px', padding: '1px 6px' }}>{ext}</span>
                                                        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'Inter' }}>{file.size}</span>
                                                    </div>
                                                </div>
                                                <CheckCircle2 size={14} color="var(--primary)" strokeWidth={2.5} style={{ flexShrink: 0 }} />
                                                <button onClick={() => removeFile(file.id)} style={{
                                                    background: 'transparent', border: 'none', cursor: 'pointer', padding: '2px',
                                                    display: 'flex', alignItems: 'center', flexShrink: 0,
                                                }}>
                                                    <X size={14} color="var(--text-muted)" strokeWidth={2.5} />
                                                </button>
                                            </motion.div>
                                        )
                                    })}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Submit FAB */}
                <motion.button onClick={onNext}
                    whileHover={{ scale: 1.08, boxShadow: '0 0 24px var(--primary-glow)' }}
                    whileTap={{ scale: 0.92 }}
                    style={{
                        position: 'absolute', bottom: '24px', right: '24px',
                        display: 'flex', alignItems: 'center', gap: '8px',
                        padding: '12px 20px', borderRadius: '10px',
                        border: 'none', background: 'var(--primary)',
                        cursor: 'pointer', color: '#fff',
                        fontFamily: 'Inter', fontWeight: 700, fontSize: '0.78rem',
                        letterSpacing: '0.06em', textTransform: 'uppercase',
                        boxShadow: '0 4px 20px var(--primary-glow)',
                    }}
                >
                    <Sparkles size={16} strokeWidth={2.5} />
                    Enviar tarea
                </motion.button>
            </div>

            {/* ── RIGHT: AI CHAT */}
            <div style={{ flex: '0 0 40%', display: 'flex', flexDirection: 'column', background: 'var(--bg)' }}>
                {/* Chat header */}
                <div style={{
                    padding: '14px 18px', background: 'var(--bg2)', borderBottom: '1px solid var(--border)',
                    display: 'flex', alignItems: 'center', gap: '12px',
                }}>
                    <div style={{
                        width: '42px', height: '42px',
                        background: 'var(--accent-glow)', border: '1px solid var(--border-accent)',
                        borderRadius: '10px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                    }}>
                        <Bot size={20} color="var(--accent)" strokeWidth={2.5} />
                    </div>
                    <div>
                        <h4 style={{ fontSize: '0.85rem', fontFamily: 'Inter', fontWeight: 700, color: 'var(--text-bright)', letterSpacing: '0.04em' }}>MENTORA IA</h4>
                        <p style={{ fontSize: '0.7rem', color: 'var(--accent)', fontFamily: 'Inter' }}>● EN LÍNEA</p>
                    </div>
                </div>

                {/* Messages */}
                <div style={{ flex: 1, overflowY: 'auto', padding: '14px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {messages.map((msg, i) => (
                        <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                            style={{ display: 'flex', justifyContent: msg.from === 'user' ? 'flex-end' : 'flex-start', gap: '8px', alignItems: 'flex-end' }}
                        >
                            {msg.from === 'ai' && (
                                <div style={{ width: '26px', height: '26px', flexShrink: 0, border: '1px solid var(--border-accent)', background: 'var(--accent-glow)', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Bot size={13} color="var(--accent)" />
                                </div>
                            )}
                            <div style={{
                                maxWidth: '76%',
                                background: msg.from === 'user' ? 'var(--primary-glow)' : 'var(--card)',
                                color: msg.from === 'user' ? 'var(--primary)' : 'var(--text)',
                                border: msg.from === 'user' ? '1px solid var(--border)' : '1px solid var(--border)',
                                borderLeft: msg.from === 'ai' ? '3px solid var(--accent)' : undefined,
                                borderRight: msg.from === 'user' ? '3px solid var(--primary)' : undefined,
                                borderRadius: '8px',
                                padding: '10px 14px',
                                fontSize: '0.8rem', lineHeight: '1.6', fontFamily: 'Inter',
                            }}>
                                {msg.text}
                            </div>
                        </motion.div>
                    ))}
                    <div ref={chatEndRef} />
                </div>

                {/* Quick pills */}
                <div style={{ padding: '8px 14px 4px', display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    {QUICK_PILLS.map((pill, i) => {
                        const Icon = pill.icon
                        return (
                            <motion.button key={i} onClick={() => sendMessage(pill.label)}
                                whileHover={{ borderColor: 'var(--accent)', color: 'var(--accent)' }} whileTap={{ scale: 0.95 }}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: '5px',
                                    padding: '5px 12px', borderRadius: '6px',
                                    border: '1px solid var(--border)', background: 'transparent',
                                    fontSize: '0.72rem', fontFamily: 'Inter', color: 'var(--text-muted)',
                                    cursor: 'pointer', transition: 'all 0.2s'
                                }}
                            >
                                <Icon size={11} strokeWidth={2.5} />
                                {pill.label}
                            </motion.button>
                        )
                    })}
                </div>

                {/* Input */}
                <div style={{ padding: '12px 14px', background: 'var(--bg2)', borderTop: '1px solid var(--border)', display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <input type="text" className="input-field" placeholder="> Escribe tu consulta..."
                        value={inputText} onChange={e => setInputText(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && sendMessage(inputText)}
                        style={{ flex: 1, background: 'var(--bg)', color: 'var(--text)', border: '1px solid var(--border)' }}
                    />
                    <motion.button onClick={() => sendMessage(inputText)}
                        whileHover={{ scale: 1.1, boxShadow: '0 0 14px var(--accent-glow)' }} whileTap={{ scale: 0.9 }}
                        style={{
                            width: '42px', height: '42px', borderRadius: '8px',
                            border: '1px solid var(--border-accent)',
                            background: 'var(--accent-glow)', cursor: 'pointer',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                        }}
                    >
                        <Send size={16} color="var(--accent)" strokeWidth={2.5} />
                    </motion.button>
                </div>
            </div>
        </div>
    )
}