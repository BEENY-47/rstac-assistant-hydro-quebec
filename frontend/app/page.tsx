'use client';
import { useState, useEffect } from 'react';
import { Project, DashboardStats, STATUS_LABELS } from '../types';
import { projectsApi, aiApi } from '../lib/api';
import ProjectDetail from '../components/project/ProjectDetail';
import ChatPanel from '../components/chat/ChatPanel';

export default function Home() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [activeNav, setActiveNav] = useState<'dashboard' | 'assistant'>('dashboard');
  const [aiResume, setAiResume] = useState('');
  const [loading, setLoading] = useState(true);
  const [demo, setDemo] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const [s, p] = await Promise.all([
        projectsApi.getDashboard(),
        projectsApi.getAll(),
      ]);
      setStats(s);
      setProjects(p);
      setDemo(false);
    } catch {
      setStats(mockStats);
      setProjects(mockProjects);
      setDemo(true);
    } finally {
      setLoading(false);
    }
  }

  const filteredProjects = projects.filter(p => {
    const matchSearch = !search ||
      p.dcl.toLowerCase().includes(search.toLowerCase()) ||
      (p.client || '').toLowerCase().includes(search.toLowerCase()) ||
      (p.adresse || '').toLowerCase().includes(search.toLowerCase());
    const matchStatus = !filterStatus || p.statut === filterStatus;
    return matchSearch && matchStatus;
  });

  const badgeClass = (statut: string) => {
    if (statut.includes('attente_client') || statut.includes('attente_ville') || statut.includes('attente_eei')) return 'badge-warn';
    if (statut.includes('attente_ingenieur')) return 'badge-warn';
    if (statut === 'apgr') return 'badge-danger';
    if (statut === 'termine') return 'badge-ok';
    return 'badge-info';
  };

  return (
    <div className="app">
      {/* TOPBAR */}
      <div className="topbar">
        <span className="topbar-logo"><span style={{color:'#185FA5'}}>RSTAC</span> Assistant</span>
        <div className="topbar-nav">
          <button className={`nav-btn ${activeNav === 'dashboard' ? 'active' : ''}`} onClick={() => { setActiveNav('dashboard'); setSelectedProject(null); }}>
            Tableau de bord
          </button>
          <button className={`nav-btn ${activeNav === 'assistant' ? 'active' : ''}`} onClick={() => setActiveNav('assistant')}>
            Assistant RSTAC
          </button>
        </div>
        <div className="topbar-right">
          <div className="ai-badge">✦ IA active</div>
        </div>
      </div>

      <div className="main">
        <div className="content">
          {demo && (
            <div style={{background:'#fffbeb',border:'1px solid #fde68a',color:'#92400e',borderRadius:'6px',padding:'8px 12px',fontSize:'12px',marginBottom:'12px'}}>
              Mode démo : le serveur n'est pas connecté, les données affichées sont fictives.
            </div>
          )}
          {/* TABLEAU DE BORD */}
          {activeNav === 'dashboard' && !selectedProject && (
            <div>
              <div className="stats-grid">
                {[
                  { label: 'Total projets', val: stats?.total ?? 0, cls: '' },
                  { label: 'En cours', val: stats?.en_cours ?? 0, cls: 'info' },
                  { label: 'En attente', val: stats?.en_attente ?? 0, cls: 'warn' },
                  { label: 'Terminés', val: stats?.termines ?? 0, cls: 'success' },
                  { label: 'Attente client', val: stats?.en_attente_client ?? 0, cls: 'warn' },
                  { label: 'Attente ingénieur', val: stats?.en_attente_ingenieur ?? 0, cls: 'warn' },
                  { label: 'DCT ouvertes', val: demo ? 9 : '—', cls: 'danger' },
                  { label: 'APGR en attente', val: stats?.apgr_en_attente ?? 0, cls: 'danger' },
                ].map(s => (
                  <div key={s.label} className="stat-card">
                    <div className="stat-label">{s.label}</div>
                    <div className={`stat-val ${s.cls}`}>{loading ? '—' : s.val}</div>
                  </div>
                ))}
              </div>

              <div className="ai-rec">
                <div className="ai-rec-header">✦ Recommandations IA — aujourd'hui</div>
                <div className="ai-rec-items">
                  <div className="ai-rec-item"><span className="badge badge-danger">Urgent</span> DCL 204817 — APGR non confirmée depuis 14 jours</div>
                  <div className="ai-rec-item"><span className="badge badge-warn">Suivi</span> DCL 198432 — Attente client dépasse 7 jours, relance suggérée</div>
                  <div className="ai-rec-item"><span className="badge badge-info">Signature</span> DCL 201105 — Préliminaire de coûts envoyé, en attente de signature</div>
                </div>
              </div>

              <div className="search-row">
                <input
                  type="text"
                  placeholder="Rechercher par DCL, adresse, client…"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
                <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
                  <option value="">Tous les statuts</option>
                  <option value="en_attente_client">Attente client</option>
                  <option value="analyse">En cours</option>
                  <option value="en_attente_ingenieur">Attente ingénieur</option>
                  <option value="termine">Terminé</option>
                </select>
              </div>

              <div className="section-title">Projets actifs</div>
              <div className="proj-list">
                {filteredProjects.map(p => (
                  <div key={p.id} className="proj-row" onClick={() => setSelectedProject(p)}>
                    <span className="proj-dcl">{p.dcl}</span>
                    <span className="proj-name">{p.nature || p.description || p.adresse || '—'}</span>
                    <span className="proj-client">{p.client || '—'}</span>
                    <span className={`badge ${badgeClass(p.statut)}`}>{STATUS_LABELS[p.statut]}</span>
                  </div>
                ))}
                {filteredProjects.length === 0 && (
                  <div style={{padding:'20px',textAlign:'center',color:'#888',fontSize:'13px'}}>Aucun projet trouvé</div>
                )}
              </div>
            </div>
          )}

          {/* FICHE PROJET */}
          {activeNav === 'dashboard' && selectedProject && (
            <ProjectDetail
              project={selectedProject}
              onBack={() => setSelectedProject(null)}
              onUpdate={(updated) => {
                setSelectedProject(updated);
                setProjects(prev => prev.map(p => p.id === updated.id ? updated : p));
              }}
            />
          )}

          {/* ASSISTANT PLEIN ÉCRAN */}
          {activeNav === 'assistant' && (
            <div>
              <div style={{fontSize:'13px',fontWeight:500,marginBottom:'14px'}}>Assistant RSTAC — accès complet à tous vos projets</div>
              <ChatPanel fullscreen />
            </div>
          )}
        </div>

        {/* PANNEAU CHAT PERMANENT */}
        {activeNav !== 'assistant' && <ChatPanel />}
      </div>

      <style jsx global>{`
        .app{display:flex;flex-direction:column;min-height:100vh;background:#f5f5f5}
        .topbar{display:flex;align-items:center;gap:12px;padding:10px 16px;background:#fff;border-bottom:1px solid #e5e7eb;position:sticky;top:0;z-index:50}
        .topbar-logo{font-size:15px;font-weight:600}
        .topbar-nav{display:flex;gap:4px;margin-left:8px}
        .nav-btn{font-size:12px;padding:5px 12px;border-radius:6px;border:1px solid transparent;background:transparent;color:#6b7280;cursor:pointer;transition:all .15s}
        .nav-btn.active{background:#eff6ff;color:#185FA5;border-color:#bfdbfe}
        .nav-btn:hover:not(.active){background:#f9fafb}
        .topbar-right{margin-left:auto}
        .ai-badge{font-size:12px;padding:5px 10px;border-radius:6px;background:#fffbeb;color:#92400e;border:1px solid #fde68a;cursor:pointer}
        .main{display:flex;flex:1}
        .content{flex:1;padding:20px;overflow:auto;min-width:0}
        .stats-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:16px}
        .stat-card{background:#fff;border:1px solid #e5e7eb;border-radius:8px;padding:14px;cursor:pointer;transition:border-color .15s}
        .stat-card:hover{border-color:#185FA5}
        .stat-label{font-size:11px;color:#9ca3af;margin-bottom:4px}
        .stat-val{font-size:24px;font-weight:600;color:#111}
        .stat-val.info{color:#185FA5}
        .stat-val.warn{color:#d97706}
        .stat-val.danger{color:#dc2626}
        .stat-val.success{color:#16a34a}
        .ai-rec{background:#fffbeb;border:1px solid #fde68a;border-radius:8px;padding:12px 14px;margin-bottom:16px}
        .ai-rec-header{font-size:12px;font-weight:600;color:#92400e;margin-bottom:8px}
        .ai-rec-items{display:flex;flex-direction:column;gap:6px}
        .ai-rec-item{font-size:12px;color:#6b7280;display:flex;align-items:center;gap:6px}
        .search-row{display:flex;gap:8px;margin-bottom:12px}
        .search-row input{flex:1;font-size:13px;padding:8px 12px;border-radius:6px;border:1px solid #d1d5db;background:#fff;color:#111;outline:none}
        .search-row input:focus{border-color:#185FA5}
        .search-row select{font-size:12px;padding:8px 10px;border-radius:6px;border:1px solid #d1d5db;background:#fff;color:#6b7280;outline:none}
        .section-title{font-size:12px;font-weight:600;color:#6b7280;margin-bottom:8px;text-transform:uppercase;letter-spacing:.5px}
        .proj-list{display:flex;flex-direction:column;gap:4px}
        .proj-row{background:#fff;border:1px solid #e5e7eb;border-radius:8px;padding:10px 14px;display:flex;align-items:center;gap:12px;cursor:pointer;transition:all .15s}
        .proj-row:hover{border-color:#185FA5;background:#eff6ff}
        .proj-dcl{font-size:12px;font-weight:600;color:#185FA5;min-width:80px}
        .proj-name{font-size:13px;color:#111;flex:1}
        .proj-client{font-size:12px;color:#6b7280;min-width:120px}
        .badge{font-size:11px;padding:3px 8px;border-radius:20px;font-weight:500;white-space:nowrap}
        .badge-warn{background:#fffbeb;color:#92400e}
        .badge-info{background:#eff6ff;color:#1e40af}
        .badge-ok{background:#f0fdf4;color:#166534}
        .badge-danger{background:#fef2f2;color:#991b1b}
        .badge-gray{background:#f3f4f6;color:#6b7280}
      `}</style>
    </div>
  );
}

const mockStats: DashboardStats = {
  total: 47, en_cours: 28, en_attente: 12, termines: 7,
  en_attente_client: 6, en_attente_ingenieur: 4, apgr_en_attente: 5,
  projets_prioritaires: [],
};

const mockProjects: Project[] = [
  { id:'1', dcl:'DCL 204817', reseau:'R-4472-A', nature:'Raccordement résidentiel', adresse:'100 rue Exemple', ville:'Ville 1', client:'Client A', statut:'apgr', priorite:'haute', cout_statut:'signe', apgr_statut:'en_attente', sig_mis_a_jour:true, score_sante:42, created_at:'', updated_at:'' },
  { id:'2', dcl:'DCL 201105', reseau:'R-3310-B', nature:'Extension réseau commercial', adresse:'200 rue Exemple', ville:'Ville 2', client:'Client B', statut:'en_attente_client', priorite:'normale', cout_statut:'envoye', apgr_statut:'a_envoyer', sig_mis_a_jour:false, score_sante:71, created_at:'', updated_at:'' },
  { id:'3', dcl:'DCL 198432', reseau:'R-2280-A', nature:'Raccordement industriel', adresse:'300 rue Exemple', ville:'Ville 3', client:'Client C', statut:'en_attente_client', priorite:'normale', cout_statut:'signe', apgr_statut:'a_envoyer', sig_mis_a_jour:true, score_sante:65, created_at:'', updated_at:'' },
  { id:'4', dcl:'DCL 196740', reseau:'R-1195-C', nature:'Mise à niveau poste', adresse:'400 rue Exemple', ville:'Ville 4', client:'Client D', statut:'analyse', priorite:'haute', cout_statut:'non_requis', apgr_statut:'a_envoyer', sig_mis_a_jour:false, score_sante:80, created_at:'', updated_at:'' },
  { id:'5', dcl:'DCL 202880', reseau:'R-5520-D', nature:'Raccordement immeuble', adresse:'500 rue Exemple', ville:'Ville 5', client:'Client E', statut:'en_attente_ingenieur', priorite:'normale', cout_statut:'a_produire', apgr_statut:'a_envoyer', sig_mis_a_jour:false, score_sante:58, created_at:'', updated_at:'' },
];
