import { useState, useEffect } from 'react';
import { getPlans,addPlan,deletePlan,updatePlan,getNotes,addNote,deleteNote,updateNote } from '../store';
import { Plus,Trash2,Edit3,X,Star,Check,FileText,BookOpen } from 'lucide-react';
const TAGS=['Strategy','Review','Mindset','Setup','Risk','Mistake','Lesson','Plan','Checklist','ICT'];

function PlanForm({onClose,onSave,existing}){
  const[form,setForm]=useState(existing||{name:'',pair:'',bias:'Bullish',setup:'',entry:'',sl:'',tp:'',invalidation:'',management:'',checklist:['Price above key level','Higher TF aligned','Wait for entry signal','Risk ≤ 1%'],active:false,notes:''});
  const set=(k,v)=>setForm(f=>({...f,[k]:v}));
  const[nc,setNc]=useState('');
  return(
    <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="modal" style={{maxWidth:680}}>
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:20}}>
          <h2 style={{fontSize:20,fontWeight:700,letterSpacing:'-0.03em'}}>{existing?'Edit Plan':'New Trade Plan'}</h2>
          <button onClick={onClose} style={{background:'none',color:'var(--text-muted)'}}><X size={18}/></button>
        </div>
        <div className="grid-2" style={{marginBottom:12}}>
          <div className="form-group"><label>Plan Name</label><input placeholder="EUR/USD Pullback" value={form.name} onChange={e=>set('name',e.target.value)}/></div>
          <div className="form-group"><label>Pair</label><input placeholder="EUR/USD" value={form.pair} onChange={e=>set('pair',e.target.value)}/></div>
        </div>
        <div className="grid-2" style={{marginBottom:12}}>
          <div className="form-group"><label>Bias</label><select value={form.bias} onChange={e=>set('bias',e.target.value)}><option>Bullish</option><option>Bearish</option><option>Neutral</option></select></div>
          <div className="form-group"><label>Setup</label><input placeholder="Breakout retest" value={form.setup} onChange={e=>set('setup',e.target.value)}/></div>
        </div>
        <div className="grid-3" style={{marginBottom:12}}>
          <div className="form-group"><label>Entry Criteria</label><input placeholder="Candle close above..." value={form.entry} onChange={e=>set('entry',e.target.value)}/></div>
          <div className="form-group"><label>Stop Loss</label><input placeholder="Below swing low" value={form.sl} onChange={e=>set('sl',e.target.value)}/></div>
          <div className="form-group"><label>Take Profit</label><input placeholder="Next resistance" value={form.tp} onChange={e=>set('tp',e.target.value)}/></div>
        </div>
        <div className="form-group"><label>Invalidation</label><textarea rows={2} placeholder="Plan is invalid if..." value={form.invalidation} onChange={e=>set('invalidation',e.target.value)}/></div>
        <div className="form-group"><label>Trade Management</label><textarea rows={2} placeholder="Move SL to BE at 1R..." value={form.management} onChange={e=>set('management',e.target.value)}/></div>
        <div className="form-group" style={{marginBottom:16}}><label>Notes</label><textarea rows={2} value={form.notes} onChange={e=>set('notes',e.target.value)}/></div>
        <div style={{marginBottom:16}}>
          <label style={{display:'block',fontSize:11,fontWeight:600,color:'var(--text-secondary)',marginBottom:8}}>Pre-Market Checklist</label>
          {form.checklist.map((item,i)=>(
            <div key={i} style={{display:'flex',alignItems:'center',gap:8,marginBottom:6}}>
              <Check size={13} color="var(--green)"/>
              <input value={item} onChange={e=>set('checklist',form.checklist.map((c,j)=>j===i?e.target.value:c))} style={{flex:1}}/>
              <button onClick={()=>set('checklist',form.checklist.filter((_,j)=>j!==i))} style={{background:'none',color:'var(--red)'}}><X size={12}/></button>
            </div>
          ))}
          <div style={{display:'flex',gap:8,marginTop:8}}>
            <input placeholder="Add checklist item..." value={nc} onChange={e=>setNc(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&nc.trim()){set('checklist',[...form.checklist,nc.trim()]);setNc('');}}}/>
            <button className="btn-primary btn-sm" onClick={()=>{if(nc.trim()){set('checklist',[...form.checklist,nc.trim()]);setNc('');}}}>+ Add</button>
          </div>
        </div>
        <div style={{display:'flex',gap:10,justifyContent:'space-between',alignItems:'center'}}>
          <label style={{display:'flex',alignItems:'center',gap:8,cursor:'pointer',fontSize:13}}>
            <input type="checkbox" checked={form.active} onChange={e=>set('active',e.target.checked)} style={{width:15,height:15,accentColor:'var(--purple)'}}/>
            <span style={{color:'var(--text-secondary)'}}>Set as Active Plan</span>
          </label>
          <div style={{display:'flex',gap:8}}>
            <button className="btn-ghost" onClick={onClose}>Cancel</button>
            <button className="btn-primary" onClick={()=>{if(!form.name.trim())return alert('Add a plan name');onSave(form);onClose();}}>Save Plan</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function NoteForm({onClose,onSave,existing}){
  const[form,setForm]=useState(existing||{title:'',content:'',tags:[]});
  const set=(k,v)=>setForm(f=>({...f,[k]:v}));
  return(
    <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="modal">
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:20}}>
          <h2 style={{fontSize:20,fontWeight:700,letterSpacing:'-0.03em'}}>{existing?'Edit Note':'New Note'}</h2>
          <button onClick={onClose} style={{background:'none',color:'var(--text-muted)'}}><X size={18}/></button>
        </div>
        <div className="form-group"><label>Title</label><input placeholder="Note title..." value={form.title} onChange={e=>set('title',e.target.value)}/></div>
        <div className="form-group"><label>Content</label><textarea rows={9} placeholder="Strategy notes, post-week review, setup rules..." value={form.content} onChange={e=>set('content',e.target.value)}/></div>
        <div style={{marginBottom:16}}>
          <label style={{display:'block',fontSize:11,fontWeight:600,color:'var(--text-secondary)',marginBottom:8}}>Tags</label>
          <div style={{display:'flex',flexWrap:'wrap',gap:6}}>
            {TAGS.map(tag=>(
              <button key={tag} onClick={()=>set('tags',form.tags.includes(tag)?form.tags.filter(t=>t!==tag):[...form.tags,tag])} style={{padding:'4px 12px',borderRadius:100,fontSize:12,fontWeight:500,background:form.tags.includes(tag)?'var(--purple-dim)':'rgba(255,255,255,0.6)',color:form.tags.includes(tag)?'var(--purple)':'var(--text-secondary)',border:`1px solid ${form.tags.includes(tag)?'rgba(124,92,191,0.3)':'var(--border)'}`,cursor:'pointer',backdropFilter:'blur(8px)'}}>
                {tag}
              </button>
            ))}
          </div>
        </div>
        <div style={{display:'flex',gap:8,justifyContent:'flex-end'}}>
          <button className="btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={()=>{if(!form.title.trim())return alert('Add a title');onSave(form);onClose();}}>Save Note</button>
        </div>
      </div>
    </div>
  );
}

export default function PlanNotebook(){
  const[tab,setTab]=useState('plan');
  const[plans,setPlans]=useState([]);
  const[notes,setNotes]=useState([]);
  const[showPF,setShowPF]=useState(false);
  const[showNF,setShowNF]=useState(false);
  const[editPlan,setEditPlan]=useState(null);
  const[editNote,setEditNote]=useState(null);
  const[checks,setChecks]=useState({});
  const reload=()=>{try{setPlans(getPlans());setNotes(getNotes());}catch(e){console.error(e);}};
  useEffect(()=>{reload();},[]);
  const active=plans.find(p=>p.active);
  const toggleCheck=(pid,i)=>setChecks(s=>({...s,[`${pid}-${i}`]:!s[`${pid}-${i}`]}));

  return(
    <div className="page-wrap">
      <div style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between',marginBottom:6}}>
        <div>
          <h1 className="page-title">Plan & Notebook</h1>
          <p className="page-sub">Trade plans · pre-market checklists · strategy notes</p>
        </div>
        <div style={{display:'flex',gap:8,marginTop:4}}>
          <div style={{display:'flex',background:'rgba(255,255,255,0.7)',border:'1px solid var(--border)',borderRadius:10,overflow:'hidden',backdropFilter:'blur(12px)'}}>
            {[['plan','Plans',FileText],['notes','Notebook',BookOpen]].map(([k,l,Icon])=>(
              <button key={k} onClick={()=>setTab(k)} style={{padding:'8px 18px',fontSize:13,fontWeight:600,background:tab===k?'var(--purple-btn)':'transparent',color:tab===k?'#fff':'var(--text-secondary)',display:'flex',alignItems:'center',gap:6,transition:'all 0.15s'}}>
                <Icon size={13}/>{l}
              </button>
            ))}
          </div>
          <button className="btn-primary" onClick={()=>tab==='plan'?setShowPF(true):setShowNF(true)} style={{display:'flex',alignItems:'center',gap:6}}>
            <Plus size={14}/>{tab==='plan'?'New Plan':'New Note'}
          </button>
        </div>
      </div>

      {tab==='plan'&&(
        <div>
          {active&&(
            <div style={{background:'linear-gradient(135deg,rgba(124,92,191,0.08),rgba(90,200,250,0.05))',border:'1px solid rgba(124,92,191,0.2)',borderRadius:16,padding:22,marginBottom:16,boxShadow:'0 4px 20px rgba(124,92,191,0.08)'}}>
              <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:14}}>
                <Star size={15} color="var(--purple)" fill="var(--purple)"/>
                <span style={{fontSize:12,fontWeight:600,color:'var(--purple)'}}>ACTIVE PLAN</span>
                <span style={{fontWeight:700,fontSize:16,marginLeft:4}}>{active.name}</span>
                <span className={`tag ${active.bias==='Bullish'?'tag-green':active.bias==='Bearish'?'tag-red':'tag-muted'}`}>{active.bias}</span>
                {active.pair&&<span className="tag tag-purple">{active.pair}</span>}
              </div>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:20}}>
                <div>
                  {[['Entry Criteria',active.entry,'var(--text-secondary)'],['Invalidation',active.invalidation,'var(--red)'],['Management',active.management,'var(--blue)']].map(([l,v,c])=>v&&(
                    <div key={l} style={{marginBottom:10}}>
                      <div style={{fontSize:11,color:'var(--text-muted)',marginBottom:3}}>{l}</div>
                      <div style={{fontSize:13,color:c}}>{v}</div>
                    </div>
                  ))}
                </div>
                <div>
                  <div style={{fontSize:11,fontWeight:600,color:'var(--text-secondary)',marginBottom:10}}>Pre-Market Checklist</div>
                  {active.checklist?.map((item,i)=>{
                    const done=checks[`${active.id}-${i}`];
                    return(
                      <div key={i} onClick={()=>toggleCheck(active.id,i)} style={{display:'flex',alignItems:'center',gap:8,marginBottom:7,cursor:'pointer'}}>
                        <div style={{width:18,height:18,borderRadius:5,border:`1.5px solid ${done?'var(--purple)':'var(--border-strong)'}`,background:done?'var(--purple-btn)':'transparent',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,transition:'all 0.15s'}}>
                          {done&&<Check size={10} color="#fff" strokeWidth={3}/>}
                        </div>
                        <span style={{fontSize:13,color:done?'var(--text-muted)':'var(--text-secondary)',textDecoration:done?'line-through':'none'}}>{item}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))',gap:12}}>
            {plans.map(plan=>(
              <div key={plan.id} className="card" style={{borderColor:plan.active?'rgba(124,92,191,0.3)':'var(--border)'}}>
                <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:10}}>
                  {plan.active&&<Star size={13} color="var(--purple)" fill="var(--purple)"/>}
                  <span style={{fontWeight:700,flex:1}}>{plan.name}</span>
                  <span className={`tag ${plan.bias==='Bullish'?'tag-green':plan.bias==='Bearish'?'tag-red':'tag-muted'}`}>{plan.bias}</span>
                </div>
                {plan.pair&&<div style={{fontSize:12,color:'var(--purple)',marginBottom:6,fontWeight:500}}>📍 {plan.pair} {plan.setup&&`· ${plan.setup}`}</div>}
                {plan.notes&&<div style={{fontSize:12,color:'var(--text-secondary)',marginBottom:12,lineHeight:1.4}}>{plan.notes}</div>}
                <div style={{display:'flex',gap:6}}>
                  <button onClick={()=>{updatePlan(plan.id,{active:!plan.active});if(!plan.active)plans.filter(p=>p.id!==plan.id).forEach(p=>updatePlan(p.id,{active:false}));reload();}}
                    style={{flex:1,padding:'7px',borderRadius:8,fontSize:12,fontWeight:600,background:plan.active?'var(--green-dim)':'var(--purple-dim)',color:plan.active?'var(--green)':'var(--purple)',border:`1px solid ${plan.active?'rgba(52,199,89,0.25)':'rgba(124,92,191,0.25)'}`,cursor:'pointer'}}>
                    {plan.active?'✓ Active':'Set Active'}
                  </button>
                  <button onClick={()=>{setEditPlan(plan);setShowPF(true);}} style={{background:'rgba(255,255,255,0.7)',color:'var(--text-secondary)',padding:'7px 10px',borderRadius:8,border:'1px solid var(--border)',cursor:'pointer'}}><Edit3 size={12}/></button>
                  <button onClick={()=>{deletePlan(plan.id);reload();}} style={{background:'var(--red-dim)',color:'var(--red)',padding:'7px 10px',borderRadius:8,border:'1px solid rgba(255,59,48,0.2)',cursor:'pointer'}}><Trash2 size={12}/></button>
                </div>
              </div>
            ))}
            {plans.length===0&&<div style={{gridColumn:'1/-1',textAlign:'center',padding:'52px',color:'var(--text-muted)'}}>
              <div style={{fontSize:36,marginBottom:10}}>📋</div>
              <div style={{fontSize:14}}>No plans yet — create your first trade plan</div>
            </div>}
          </div>
        </div>
      )}

      {tab==='notes'&&(
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))',gap:12}}>
          {notes.map(note=>(
            <div key={note.id} className="card" style={{display:'flex',flexDirection:'column'}}>
              <div style={{display:'flex',alignItems:'flex-start',gap:8,marginBottom:8}}>
                <span style={{fontWeight:700,flex:1,lineHeight:1.3,fontSize:14}}>{note.title}</span>
                <button onClick={()=>{setEditNote(note);setShowNF(true);}} style={{background:'none',color:'var(--text-muted)',flexShrink:0,cursor:'pointer'}}><Edit3 size={12}/></button>
                <button onClick={()=>{deleteNote(note.id);reload();}} style={{background:'none',color:'var(--red)',flexShrink:0,cursor:'pointer'}}><Trash2 size={12}/></button>
              </div>
              {note.tags?.length>0&&<div style={{display:'flex',gap:4,flexWrap:'wrap',marginBottom:8}}>{note.tags.map(t=><span key={t} className="tag tag-purple" style={{fontSize:10}}>{t}</span>)}</div>}
              <p style={{fontSize:13,color:'var(--text-secondary)',lineHeight:1.5,flex:1,overflow:'hidden',display:'-webkit-box',WebkitLineClamp:4,WebkitBoxOrient:'vertical'}}>{note.content}</p>
              <div style={{fontSize:11,color:'var(--text-muted)',marginTop:10}}>{new Date(note.updatedAt).toLocaleDateString()}</div>
            </div>
          ))}
          {notes.length===0&&<div style={{gridColumn:'1/-1',textAlign:'center',padding:'52px',color:'var(--text-muted)'}}>
            <div style={{fontSize:36,marginBottom:10}}>📓</div>
            <div style={{fontSize:14}}>No notes yet — capture your strategy and lessons</div>
          </div>}
        </div>
      )}

      {showPF&&<PlanForm existing={editPlan} onClose={()=>{setShowPF(false);setEditPlan(null);}} onSave={form=>{if(editPlan)updatePlan(editPlan.id,form);else addPlan(form);reload();}}/>}
      {showNF&&<NoteForm existing={editNote} onClose={()=>{setShowNF(false);setEditNote(null);}} onSave={form=>{if(editNote)updateNote(editNote.id,form);else addNote(form);reload();}}/>}
    </div>
  );
}
