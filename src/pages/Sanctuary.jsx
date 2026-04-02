import { useState, useEffect, useRef } from 'react';
import { addSanctuaryLog, getSanctuaryLogs } from '../store';
import { Wind, Check } from 'lucide-react';

const STATES=[
  {value:'calm',label:'Calm & Focused',color:'var(--green)',emoji:'😌'},
  {value:'anxious',label:'Anxious',color:'var(--orange)',emoji:'😰'},
  {value:'frustrated',label:'Frustrated',color:'var(--red)',emoji:'😤'},
  {value:'revenge',label:'Revenge Mode',color:'var(--red)',emoji:'🔥'},
  {value:'greedy',label:'FOMO / Greedy',color:'var(--orange)',emoji:'🤑'},
  {value:'overconfident',label:'Overconfident',color:'var(--orange)',emoji:'😎'},
];
const AFFIRMATIONS=['I trade the plan. The plan is the edge.','My job is to execute well, not to predict.','One trade does not define my week.','I protect my capital above all else.','Discipline today = freedom tomorrow.','I wait for A+ setups only.','Losses are tuition. I learn and move on.','My edge works over many trades, not one.'];

function Breathing({onDone}){
  const[idx,setIdx]=useState(0);
  const[cnt,setCnt]=useState(4);
  const[run,setRun]=useState(false);
  const[cycles,setCycles]=useState(0);
  const ref=useRef();
  const PH=[{label:'Breathe In',dur:4,color:'var(--green)'},{label:'Hold',dur:4,color:'var(--purple)'},{label:'Breathe Out',dur:4,color:'var(--blue)'},{label:'Rest',dur:2,color:'var(--text-muted)'}];
  useEffect(()=>{
    if(!run)return;
    ref.current=setInterval(()=>{
      setCnt(c=>{
        if(c<=1){
          setIdx(i=>{
            const n=(i+1)%PH.length;
            if(n===0)setCycles(cy=>cy+1);
            setCnt(PH[n].dur);
            return n;
          });
          return PH[(idx+1)%PH.length].dur;
        }
        return c-1;
      });
    },1000);
    return()=>clearInterval(ref.current);
  },[run,idx]);
  const curr=PH[idx];
  const prog=((curr.dur-cnt)/curr.dur)*100;
  const emojis=['🫁','⏸','💨','✨'];
  return(
    <div style={{textAlign:'center',padding:'20px 0'}}>
      <div style={{fontSize:12,color:'var(--text-muted)',marginBottom:24,fontWeight:500}}>Box Breathing · 4-4-4-2</div>
      <div style={{position:'relative',width:180,height:180,margin:'0 auto 24px',display:'flex',alignItems:'center',justifyContent:'center'}}>
        <svg width="180" height="180" style={{position:'absolute',transform:'rotate(-90deg)'}}>
          <circle cx="90" cy="90" r="80" fill="none" stroke="rgba(124,92,191,0.1)" strokeWidth="6"/>
          <circle cx="90" cy="90" r="80" fill="none" stroke={curr.color} strokeWidth="6"
            strokeDasharray={`${2*Math.PI*80}`}
            strokeDashoffset={`${2*Math.PI*80*(1-prog/100)}`}
            strokeLinecap="round"
            style={{transition:'stroke-dashoffset 0.9s linear,stroke 0.3s'}}/>
        </svg>
        <div>
          <div style={{fontSize:36,marginBottom:6}}>{emojis[idx]}</div>
          <div style={{fontWeight:700,fontSize:14,color:curr.color,marginBottom:4}}>{curr.label}</div>
          <div style={{fontSize:42,fontWeight:800,letterSpacing:'-0.05em',color:'var(--text-primary)',lineHeight:1}}>{cnt}</div>
        </div>
      </div>
      <div style={{fontSize:13,color:'var(--text-secondary)',marginBottom:20}}>Cycles: {cycles}</div>
      <div style={{display:'flex',gap:10,justifyContent:'center'}}>
        <button className="btn-ghost" onClick={()=>setRun(r=>!r)} style={{minWidth:100}}>{run?'⏸ Pause':'▶ Start'}</button>
        {cycles>=3&&<button className="btn-primary" onClick={onDone}>✓ Done</button>}
      </div>
    </div>
  );
}

export default function Sanctuary(){
  const[step,setStep]=useState('checkin');
  const[state,setState]=useState('');
  const[note,setNote]=useState('');
  const[ai,setAi]=useState(Math.floor(Math.random()*AFFIRMATIONS.length));
  const[logs,setLogs]=useState([]);
  useEffect(()=>{try{setLogs(getSanctuaryLogs());}catch(e){}},[]);
  const danger=state==='revenge'||state==='frustrated'||state==='greedy';

  return(
    <div className="page-wrap" style={{maxWidth:680,margin:'0 auto'}}>
      <h1 className="page-title">Sanctuary</h1>
      <p className="page-sub">Mental reset · state check-in · breathing · affirmations</p>

      {step==='checkin'&&(
        <div>
          <div className="card" style={{marginBottom:14}}>
            <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:6}}>
              <Wind size={16} color="var(--purple)"/>
              <span style={{fontWeight:700,fontSize:16}}>How are you feeling right now?</span>
            </div>
            <p style={{fontSize:13,color:'var(--text-secondary)',marginBottom:18}}>Be honest. Self-awareness before a session is the foundation of discipline.</p>
            <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:10,marginBottom:18}}>
              {STATES.map(s=>(
                <button key={s.value} onClick={()=>setState(s.value)} style={{
                  padding:'14px 10px',borderRadius:12,border:`1.5px solid ${state===s.value?s.color:'var(--border)'}`,
                  background:state===s.value?s.color+'12':'rgba(255,255,255,0.6)',
                  color:state===s.value?s.color:'var(--text-secondary)',
                  display:'flex',flexDirection:'column',alignItems:'center',gap:8,
                  cursor:'pointer',transition:'all 0.18s',backdropFilter:'blur(8px)',
                }}>
                  <span style={{fontSize:26}}>{s.emoji}</span>
                  <span style={{fontSize:11,fontWeight:600,textAlign:'center',lineHeight:1.2}}>{s.label}</span>
                </button>
              ))}
            </div>
            {danger&&(
              <div style={{background:'var(--red-dim)',border:'1px solid rgba(255,59,48,0.2)',borderRadius:12,padding:'12px 14px',marginBottom:14,display:'flex',gap:10}}>
                <span style={{fontSize:18}}>⚠️</span>
                <div>
                  <div style={{fontWeight:700,color:'var(--red)',fontSize:13,marginBottom:3}}>Not safe to trade right now</div>
                  <div style={{fontSize:12,color:'var(--text-secondary)'}}>Complete the breathing exercise before opening any positions. Your account will thank you.</div>
                </div>
              </div>
            )}
            <div className="form-group"><label>Pre-Session Note (optional)</label><textarea rows={3} placeholder="What's on your mind entering this session?" value={note} onChange={e=>setNote(e.target.value)}/></div>
            <button className="btn-primary" onClick={()=>{if(!state)return alert('Select your mental state');setStep('breathing');}} style={{width:'100%',padding:13,fontSize:14}}>
              Continue to Breathing Exercise →
            </button>
          </div>

          {logs.length>0&&(
            <div className="card">
              <div style={{fontWeight:600,fontSize:14,marginBottom:14}}>Recent Sessions</div>
              {logs.slice(0,5).map(log=>{
                const s=STATES.find(x=>x.value===log.state);
                return(
                  <div key={log.id} style={{display:'flex',gap:10,alignItems:'center',padding:'9px 0',borderBottom:'1px solid var(--border)'}}>
                    <span style={{fontSize:18}}>{s?.emoji||'😐'}</span>
                    <span style={{fontWeight:500,color:s?.color||'var(--text-secondary)',flex:1,fontSize:13}}>{s?.label||log.state}</span>
                    {log.note&&<span style={{fontSize:11,color:'var(--text-muted)',maxWidth:160,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{log.note}</span>}
                    <span style={{fontSize:11,color:'var(--text-muted)',flexShrink:0}}>{new Date(log.createdAt).toLocaleDateString()}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {step==='breathing'&&(
        <div className="card">
          <div style={{fontWeight:700,fontSize:17,textAlign:'center',marginBottom:4}}>Breathing Exercise</div>
          <p style={{fontSize:13,color:'var(--text-muted)',textAlign:'center',marginBottom:20}}>Complete 3+ cycles to reset your nervous system</p>
          <Breathing onDone={()=>{addSanctuaryLog({state,note});setLogs(getSanctuaryLogs());setStep('affirmation');}}/>
          <div style={{marginTop:16,textAlign:'center'}}>
            <button onClick={()=>{addSanctuaryLog({state,note});setLogs(getSanctuaryLogs());setStep('affirmation');}} style={{background:'none',color:'var(--text-muted)',fontSize:12,textDecoration:'underline',cursor:'pointer'}}>Skip breathing →</button>
          </div>
        </div>
      )}

      {step==='affirmation'&&(
        <div className="card" style={{textAlign:'center',padding:'48px 32px',background:'linear-gradient(135deg,rgba(124,92,191,0.07),rgba(90,200,250,0.04))'}}>
          <div style={{fontSize:48,marginBottom:16}}>🧠</div>
          <div style={{fontSize:12,fontWeight:600,color:'var(--text-muted)',letterSpacing:'0.05em',marginBottom:14}}>TRADING AFFIRMATION</div>
          <div style={{fontSize:22,fontWeight:700,color:'var(--purple)',lineHeight:1.4,letterSpacing:'-0.02em',marginBottom:8,maxWidth:440,margin:'0 auto 20px'}}>
            "{AFFIRMATIONS[ai]}"
          </div>
          <p style={{color:'var(--text-muted)',fontSize:13,marginBottom:28}}>Read it. Mean it. Trade it.</p>
          <div style={{display:'flex',gap:10,justifyContent:'center'}}>
            <button className="btn-ghost" onClick={()=>setAi(i=>(i+1)%AFFIRMATIONS.length)}>Next Affirmation</button>
            <button className="btn-primary" onClick={()=>setStep('done')} style={{padding:'10px 28px'}}>I'm Ready to Trade ✓</button>
          </div>
        </div>
      )}

      {step==='done'&&(
        <div className="card" style={{textAlign:'center',padding:'60px 32px',border:'1px solid rgba(52,199,89,0.25)',background:'rgba(52,199,89,0.04)'}}>
          <div style={{fontSize:52,marginBottom:14}}>✅</div>
          <div style={{fontSize:24,fontWeight:800,letterSpacing:'-0.03em',marginBottom:8,color:'var(--green)'}}>Reset Complete</div>
          <p style={{color:'var(--text-secondary)',fontSize:14}}>Trade with discipline. Stick to your plan. Protect the account.</p>
          <button onClick={()=>{setState('');setNote('');setStep('checkin');}} style={{marginTop:20,background:'none',color:'var(--text-muted)',fontSize:13,textDecoration:'underline',cursor:'pointer'}}>← Start new session</button>
        </div>
      )}
    </div>
  );
}
