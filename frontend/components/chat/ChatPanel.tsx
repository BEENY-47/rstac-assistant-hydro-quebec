'use client';
import { useState, useRef, useEffect } from 'react';
import { aiApi } from '../../lib/api';

interface Message {
  role: 'user' | 'ai';
  content: string;
  time: string;
}

interface Props {
  fullscreen?: boolean;
}

const SUGGESTIONS = [
  'Projets urgents ?',
  'Tâches du jour ?',
  'Résumé quotidien',
];

const FULL_SUGGESTIONS = [
  'Résume-moi le projet DCL 204817.',
  'Quels projets ont une APGR non confirmée ?',
  'Génère le rapport hebdomadaire.',
  'DCL 198432 : le client a rappelé.',
];

const INIT_MESSAGES: Message[] = [
  { role: 'ai', content: 'Bonjour ! Que puis-je faire pour vous ?', time: '' },
];

const INIT_FULL: Message[] = [
  { role: 'ai', content: "Bonjour ! Je suis l'assistant RSTAC. Posez-moi une question sur vos projets.", time: '' },
];

export default function ChatPanel({ fullscreen = false }: Props) {
  const [messages, setMessages] = useState<Message[]>(fullscreen ? INIT_FULL : INIT_MESSAGES);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function send() {
    const val = input.trim();
    if (!val || loading) return;
    setInput('');
    const now = new Date().toLocaleTimeString('fr-CA', { hour: '2-digit', minute: '2-digit' });
    setMessages(prev => [...prev, { role: 'user', content: val, time: now }]);
    setLoading(true);
    try {
      const r = await aiApi.chat(val);
      setMessages(prev => [...prev, { role: 'ai', content: r.reponse, time: now }]);
    } catch {
      setMessages(prev => [...prev, { role: 'ai', content: "Je n'arrive pas à joindre l'assistant. Vérifiez que le serveur est démarré et que vous êtes connecté.", time: now }]);
    } finally {
      setLoading(false);
    }
  }

  const sugs = fullscreen ? FULL_SUGGESTIONS : SUGGESTIONS;

  if (fullscreen) {
    return (
      <div style={{background:'#fff',border:'1px solid #e5e7eb',borderRadius:'8px',display:'flex',flexDirection:'column',minHeight:'500px'}}>
        <div style={{display:'flex',flexDirection:'column',flex:1,padding:'16px',gap:'10px',overflowY:'auto',maxHeight:'400px'}}>
          {messages.map((m, i) => (
            <div key={i} style={{maxWidth:'85%',alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start'}}>
              <div style={{fontSize:'12px',lineHeight:1.5,padding:'10px 12px',borderRadius: m.role === 'user' ? '12px 12px 2px 12px' : '12px 12px 12px 2px',background: m.role === 'user' ? '#eff6ff' : '#f9fafb',color: m.role === 'user' ? '#1e40af' : '#111',whiteSpace:'pre-line'}}>
                {m.content}
              </div>
            </div>
          ))}
          {loading && (
            <div style={{alignSelf:'flex-start',fontSize:'12px',padding:'10px 12px',background:'#f9fafb',borderRadius:'12px 12px 12px 2px',color:'#6b7280'}}>…</div>
          )}
          <div ref={bottomRef} />
        </div>
        <div style={{padding:'12px 16px',borderTop:'1px solid #e5e7eb'}}>
          <div style={{display:'flex',flexWrap:'wrap',gap:'5px',marginBottom:'8px'}}>
            {sugs.map(s => (
              <button key={s} onClick={() => { setInput(s); }} style={{fontSize:'11px',padding:'3px 8px',borderRadius:'20px',border:'1px solid #e5e7eb',background:'#fff',color:'#6b7280',cursor:'pointer'}}>
                {s}
              </button>
            ))}
          </div>
          <div style={{display:'flex',gap:'6px'}}>
            <input
              style={{flex:1,fontSize:'13px',padding:'8px 12px',borderRadius:'6px',border:'1px solid #d1d5db',background:'#f9fafb',color:'#111',outline:'none',fontFamily:'inherit'}}
              type="text"
              placeholder="Écrivez votre demande ou commande…"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && send()}
            />
            <button onClick={send} style={{padding:'8px 14px',fontSize:'13px',borderRadius:'6px',border:'none',background:'#185FA5',color:'#fff',cursor:'pointer'}}>→</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{display:'flex',flexDirection:'column',width:'265px',minWidth:'265px',background:'#fff',borderLeft:'1px solid #e5e7eb'}}>
      <div style={{padding:'10px 14px',borderBottom:'1px solid #e5e7eb',display:'flex',alignItems:'center',gap:'8px'}}>
        <div style={{width:'8px',height:'8px',borderRadius:'50%',background:'#185FA5'}}></div>
        <span style={{fontSize:'13px',fontWeight:600,color:'#111'}}>Assistant RSTAC</span>
        <span style={{marginLeft:'auto',fontSize:'12px',color:'#d97706'}}>✦</span>
      </div>
      <div style={{flex:1,padding:'12px',display:'flex',flexDirection:'column',gap:'8px',overflowY:'auto',maxHeight:'500px'}} className="scrollbar-thin">
        {messages.map((m, i) => (
          <div key={i} style={{maxWidth:'92%',alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start'}}>
            <div style={{fontSize:'12px',lineHeight:1.5,padding:'8px 10px',borderRadius: m.role === 'user' ? '10px 10px 2px 10px' : '10px 10px 10px 2px',background: m.role === 'user' ? '#eff6ff' : '#f3f4f6',color: m.role === 'user' ? '#1e40af' : '#111',whiteSpace:'pre-line'}}>
              {m.content}
            </div>
          </div>
        ))}
        {loading && <div style={{alignSelf:'flex-start',fontSize:'12px',padding:'8px 10px',background:'#f3f4f6',borderRadius:'10px',color:'#6b7280'}}>…</div>}
        <div ref={bottomRef} />
      </div>
      <div style={{padding:'10px 12px',borderTop:'1px solid #e5e7eb'}}>
        <div style={{display:'flex',flexWrap:'wrap',gap:'4px',marginBottom:'7px'}}>
          {sugs.map(s => (
            <button key={s} onClick={() => setInput(s)} style={{fontSize:'11px',padding:'3px 8px',borderRadius:'20px',border:'1px solid #e5e7eb',background:'#fff',color:'#6b7280',cursor:'pointer',whiteSpace:'nowrap'}}>
              {s}
            </button>
          ))}
        </div>
        <div style={{display:'flex',gap:'6px'}}>
          <input
            className="chat-input-field"
            style={{flex:1,fontSize:'12px',padding:'7px 10px',borderRadius:'6px',border:'1px solid #d1d5db',background:'#f9fafb',color:'#111',fontFamily:'inherit',outline:'none'}}
            type="text"
            placeholder="Écrivez ou parlez…"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && send()}
          />
          <button onClick={send} style={{width:'30px',height:'30px',borderRadius:'6px',border:'none',background:'#185FA5',color:'#fff',cursor:'pointer',fontSize:'14px',display:'flex',alignItems:'center',justifyContent:'center'}}>→</button>
        </div>
      </div>
    </div>
  );
}
