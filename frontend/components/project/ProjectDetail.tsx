'use client';
import { useState, useRef } from 'react';
import { Project, Note, WORKFLOW_STEPS, STATUS_LABELS } from '../../types';
import { notesApi, aiApi, projectsApi } from '../../lib/api';

interface Props {
  project: Project;
  onBack: () => void;
  onUpdate: (p: Project) => void;
}

type Tab = 'resume' | 'notes' | 'historique' | 'courriels' | 'dct' | 'apgr' | 'taches';

export default function ProjectDetail({ project, onBack, onUpdate }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>('resume');
  const [notes, setNotes] = useState<Note[]>(project.notes || []);
  const [noteInput, setNoteInput] = useState('');
  const [noteReformule, setNoteReformule] = useState('');
  const [reformuling, setReformuling] = useState(false);
  const [saving, setSaving] = useState(false);
  const reformTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const tabs: { key: Tab; label: string }[] = [
    { key: 'resume', label: 'Résumé' },
    { key: 'notes', label: 'Notes' },
    { key: 'historique', label: 'Historique' },
    { key: 'courriels', label: 'Courriels' },
    { key: 'dct', label: 'DCT' },
    { key: 'apgr', label: 'APGR' },
    { key: 'taches', label: 'Tâches' },
  ];

  const workflowOrder = ['reception','analyse','etude','plan_final','apgr','termine'];
  const currentStep = workflowOrder.indexOf(project.statut);

  function handleNoteChange(val: string) {
    setNoteInput(val);
    if (reformTimer.current) clearTimeout(reformTimer.current);
    if (val.trim().length <= 8) {
      setNoteReformule('');
      return;
    }
    // Attend 800 ms sans frappe avant d'appeler l'IA (évite un appel par lettre)
    reformTimer.current = setTimeout(async () => {
      setReformuling(true);
      try {
        const r = await aiApi.reformuler(val);
        setNoteReformule(r.reformule);
      } catch {
        setNoteReformule('');
      } finally {
        setReformuling(false);
      }
    }, 800);
  }

  async function saveNote() {
    if (!noteInput.trim()) return;
    setSaving(true);
    try {
      const note = await notesApi.create(project.id, {
        contenu_original: noteInput,
        contenu_reformule: noteReformule,
      });
      setNotes(prev => [note, ...prev]);
      setNoteInput('');
      setNoteReformule('');
    } catch {
      alert('Erreur lors de la sauvegarde');
    } finally {
      setSaving(false);
    }
  }

  const scoreColor = project.score_sante >= 70 ? '#16a34a' : project.score_sante >= 40 ? '#d97706' : '#dc2626';

  return (
    <div>
      <button onClick={onBack} style={{fontSize:'12px',color:'#6b7280',display:'flex',alignItems:'center',gap:'4px',cursor:'pointer',marginBottom:'12px',background:'none',border:'none',padding:0}}>
        ← Retour au tableau de bord
      </button>

      {/* EN-TÊTE PROJET */}
      <div style={{background:'#fff',border:'1px solid #e5e7eb',borderRadius:'8px',padding:'16px',marginBottom:'12px'}}>
        <div style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between',marginBottom:'12px'}}>
          <div>
            <div style={{fontSize:'22px',fontWeight:600,color:'#185FA5'}}>{project.dcl}</div>
            <div style={{fontSize:'13px',color:'#6b7280',marginTop:'2px'}}>{project.adresse}{project.ville ? `, ${project.ville}` : ''}</div>
          </div>
          <div style={{display:'flex',gap:'6px',alignItems:'center'}}>
            <span className="badge badge-danger">{STATUS_LABELS[project.statut]}</span>
            <span className="badge badge-warn">Priorité {project.priorite}</span>
          </div>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:'10px',borderTop:'1px solid #f3f4f6',paddingTop:'12px'}}>
          {[
            ['Client', project.client],
            ['Maître électricien', project.maitre_electricien],
            ['Ingénieur', project.ingenieur],
            ['Réseau', project.reseau],
            ['Date réception', project.date_reception],
            ['Date cible', project.date_cible],
          ].map(([label, val]) => (
            <div key={label as string}>
              <div style={{fontSize:'11px',color:'#9ca3af',marginBottom:'2px'}}>{label}</div>
              <div style={{fontSize:'13px',color: label === 'Date cible' ? '#dc2626' : '#111'}}>{val || '—'}</div>
            </div>
          ))}
        </div>
        <div style={{marginTop:'12px',padding:'10px 12px',background:'#f9fafb',borderRadius:'6px',border:'1px solid #e5e7eb'}}>
          <div style={{fontSize:'11px',color:'#9ca3af',marginBottom:'4px'}}>Score de santé IA</div>
          <div style={{display:'flex',alignItems:'center',gap:'10px'}}>
            <div style={{flex:1,height:'6px',background:'#e5e7eb',borderRadius:'3px'}}>
              <div style={{width:`${project.score_sante}%`,height:'100%',background:scoreColor,borderRadius:'3px',transition:'width .5s'}}></div>
            </div>
            <span style={{fontSize:'13px',fontWeight:600,color:scoreColor}}>{project.score_sante}/100</span>
          </div>
          <div style={{fontSize:'12px',color:'#6b7280',marginTop:'4px'}}>{project.score_explication || '—'}</div>
        </div>
      </div>

      {/* ONGLETS */}
      <div style={{display:'flex',gap:'3px',marginBottom:'10px',flexWrap:'wrap'}}>
        {tabs.map(t => (
          <button key={t.key} onClick={() => setActiveTab(t.key)} style={{
            fontSize:'12px',padding:'6px 12px',borderRadius:'6px',
            border:`1px solid ${activeTab === t.key ? '#185FA5' : '#e5e7eb'}`,
            background: activeTab === t.key ? '#185FA5' : '#fff',
            color: activeTab === t.key ? '#fff' : '#6b7280',
            cursor:'pointer',fontWeight: activeTab === t.key ? 600 : 400,
          }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* CONTENU ONGLET */}
      <div style={{background:'#fff',border:'1px solid #e5e7eb',borderRadius:'8px',padding:'16px',minHeight:'240px'}}>

        {activeTab === 'resume' && (
          <div>
            <div style={{fontSize:'12px',fontWeight:600,color:'#6b7280',marginBottom:'8px'}}>Progression du workflow</div>
            <div style={{display:'grid',gridTemplateColumns:`repeat(${WORKFLOW_STEPS.length},1fr)`,gap:'6px',marginBottom:'12px'}}>
              {WORKFLOW_STEPS.map((step, i) => {
                const isDone = i < currentStep;
                const isActive = i === currentStep;
                return (
                  <div key={step.key} style={{
                    padding:'8px 6px',borderRadius:'6px',textAlign:'center',
                    background: isDone ? '#f0fdf4' : isActive ? '#eff6ff' : '#f9fafb',
                    border: `1px solid ${isDone ? '#bbf7d0' : isActive ? '#bfdbfe' : '#e5e7eb'}`,
                    opacity: !isDone && !isActive ? 0.5 : 1,
                  }}>
                    <div style={{fontSize:'10px',color: isDone ? '#16a34a' : isActive ? '#185FA5' : '#9ca3af'}}>{i+1}</div>
                    <div style={{fontSize:'11px',fontWeight:600,color: isDone ? '#16a34a' : isActive ? '#185FA5' : '#6b7280'}}>{step.label}</div>
                  </div>
                );
              })}
            </div>
            {project.description && (
              <div style={{fontSize:'13px',color:'#374151',padding:'10px',background:'#f9fafb',borderRadius:'6px'}}>
                {project.description}
              </div>
            )}
          </div>
        )}

        {activeTab === 'notes' && (
          <div style={{display:'flex',flexDirection:'column',gap:'10px'}}>
            <div style={{fontSize:'12px',color:'#6b7280'}}>Saisie rapide — l'IA reformule automatiquement</div>
            <textarea
              rows={3}
              style={{width:'100%',fontSize:'13px',padding:'10px',borderRadius:'6px',border:'1px solid #d1d5db',background:'#f9fafb',color:'#111',resize:'none',fontFamily:'inherit',outline:'none'}}
              placeholder="ex. : client ok pour cout, appel reçu ce matin"
              value={noteInput}
              onChange={e => handleNoteChange(e.target.value)}
            />
            {(noteReformule || reformuling) && (
              <div style={{background:'#f0fdf4',border:'1px solid #bbf7d0',borderRadius:'6px',padding:'10px 12px'}}>
                <div style={{fontSize:'11px',color:'#16a34a',fontWeight:600,marginBottom:'3px'}}>✦ Reformulation IA</div>
                <div style={{fontSize:'13px',color:'#111'}}>{reformuling ? 'En cours…' : noteReformule}</div>
              </div>
            )}
            <button onClick={saveNote} disabled={saving || !noteInput.trim()} style={{alignSelf:'flex-start',fontSize:'12px',padding:'7px 16px',borderRadius:'6px',border:'1px solid #185FA5',background:'#185FA5',color:'#fff',cursor:'pointer',opacity: saving ? 0.7 : 1}}>
              {saving ? 'Enregistrement…' : 'Enregistrer la note'}
            </button>
            <div style={{marginTop:'8px'}}>
              {notes.map(n => (
                <div key={n.id} style={{padding:'10px',borderBottom:'1px solid #f3f4f6'}}>
                  <div style={{fontSize:'11px',color:'#9ca3af',marginBottom:'3px'}}>{new Date(n.created_at).toLocaleDateString('fr-CA')}</div>
                  <div style={{fontSize:'13px',color:'#374151'}}>{n.contenu_reformule || n.contenu_original}</div>
                  {n.contenu_reformule && n.contenu_original !== n.contenu_reformule && (
                    <div style={{fontSize:'11px',color:'#9ca3af',marginTop:'2px',fontStyle:'italic'}}>Original : {n.contenu_original}</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'historique' && (
          <div>
            {[
              { time: 'Auj. 09:14', text: 'Note ajoutée : client a accepté le préliminaire de coûts', user: 'Technicien', tag: 'Note' },
              { time: '14 jan.', text: 'APGR envoyée au distributeur', user: 'Technicien', tag: 'APGR' },
              { time: '12 jan.', text: 'Plan final signé par l\'ingénieur', user: 'Système', tag: 'Signature' },
              { time: '8 jan.', text: 'Courriel reçu — association automatique', user: 'Outlook', tag: 'Courriel' },
            ].map((h, i) => (
              <div key={i} style={{display:'flex',gap:'10px',padding:'8px 0',borderBottom:'1px solid #f3f4f6'}}>
                <div style={{fontSize:'11px',color:'#9ca3af',minWidth:'72px',paddingTop:'2px'}}>{h.time}</div>
                <div>
                  <div style={{fontSize:'13px',color:'#374151'}}>{h.text}</div>
                  <div style={{fontSize:'11px',color:'#9ca3af',marginTop:'2px'}}>
                    <span style={{background:'#f3f4f6',borderRadius:'10px',padding:'1px 6px',marginRight:'4px'}}>{h.tag}</span>
                    {h.user}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'courriels' && (
          <div>
            <div style={{fontSize:'12px',color:'#6b7280',marginBottom:'10px'}}>Courriels associés automatiquement via Outlook</div>
            {[
              { date: '8 jan.', objet: 'Entrepreneur — Confirmation des travaux préparatoires', resume: 'Confirmation du démarrage des travaux préparatoires pour le 15 jan.' },
              { date: '5 jan.', objet: 'Ingénieur — Révision du plan final', resume: 'Demande de correction du point de raccordement avant signature.' },
            ].map((m, i) => (
              <div key={i} style={{padding:'10px 0',borderBottom:'1px solid #f3f4f6'}}>
                <div style={{display:'flex',gap:'10px',alignItems:'flex-start'}}>
                  <div style={{fontSize:'11px',color:'#9ca3af',minWidth:'50px',paddingTop:'2px'}}>{m.date}</div>
                  <div>
                    <div style={{fontSize:'13px',fontWeight:500,color:'#111',marginBottom:'3px'}}>{m.objet}</div>
                    <div style={{fontSize:'12px',color:'#185FA5'}}>Résumé IA : {m.resume}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'dct' && (
          <div>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'12px'}}>
              <div style={{fontSize:'13px',fontWeight:600}}>DCT-2024-0047</div>
              <span className="badge badge-info">Plan final</span>
            </div>
            <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'6px'}}>
              {['Ouverte','Besoins Bell','Plan final','Terminée'].map((s, i) => (
                <div key={s} style={{padding:'8px',borderRadius:'6px',textAlign:'center',
                  background: i < 2 ? '#f0fdf4' : i === 2 ? '#eff6ff' : '#f9fafb',
                  border: `1px solid ${i < 2 ? '#bbf7d0' : i === 2 ? '#bfdbfe' : '#e5e7eb'}`,
                  opacity: i > 2 ? 0.5 : 1}}>
                  <div style={{fontSize:'10px',color: i < 2 ? '#16a34a' : i === 2 ? '#185FA5' : '#9ca3af'}}>{i+1}</div>
                  <div style={{fontSize:'11px',fontWeight:600,color: i < 2 ? '#16a34a' : i === 2 ? '#185FA5' : '#6b7280'}}>{s}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'apgr' && (
          <div style={{display:'flex',flexDirection:'column',gap:'12px'}}>
            {[
              ['Statut APGR', <span className="badge badge-danger">En attente de confirmation</span>],
              ['Date d\'envoi', '14 janvier 2026'],
              ['Jours en attente', <span style={{color:'#dc2626',fontWeight:600}}>14 jours</span>],
            ].map(([label, val]: any) => (
              <div key={label} style={{display:'flex',justifyContent:'space-between',alignItems:'center',paddingBottom:'8px',borderBottom:'1px solid #f3f4f6'}}>
                <span style={{fontSize:'13px',color:'#6b7280'}}>{label}</span>
                <span style={{fontSize:'13px'}}>{val}</span>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'taches' && (
          <div style={{display:'flex',flexDirection:'column',gap:'8px'}}>
            {[
              { text: 'Relancer le distributeur pour confirmation APGR', status: 'En retard', danger: true },
              { text: 'Vérifier mise à jour du SIG', status: 'À faire', danger: false },
            ].map((t, i) => (
              <div key={i} style={{display:'flex',alignItems:'center',gap:'8px',padding:'10px 12px',background: t.danger ? '#fef2f2' : '#f9fafb',borderRadius:'6px',border:`1px solid ${t.danger ? '#fecaca' : '#e5e7eb'}`}}>
                <span style={{fontSize:'13px',flex:1,color:'#111'}}>{t.text}</span>
                <span className={`badge ${t.danger ? 'badge-danger' : 'badge-gray'}`}>{t.status}</span>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
