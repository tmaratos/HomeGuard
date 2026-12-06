export function assess(surfaces) {
  return surfaces.flatMap(s => {
    const findings = [];
    for(const [field,title,detail] of [
      ['hardwareCondition','Opening hardware needs attention','Review reported damaged or nonfunctioning hardware with a qualified installer.'],
      ['frameCondition','Opening frame needs attention','Inspect the reported frame damage and document repairs.'],
      ['egressUsable','Emergency exit needs review','Review the reported exit obstruction or operating difficulty and keep emergency escape usable.']
    ]){
      if(s[field]==='needs-attention')findings.push({surface:s.id,title,detail,confidence:'User reported — not independently verified',severity:field==='egressUsable'?'priority':'review'});
    }
    if (s.open === true && ['door','window'].includes(s.kind)) findings.push({surface:s.id,title:'Opening is open in this preview',detail:'Review this opening’s closure and hardware. The preview does not establish the real-world state of the home.',confidence:'Model state only',severity:'review'});
    if (!s.material || s.material === 'Unknown') findings.push({surface:s.id,title:'Construction needs verification',detail:'Add construction records or an installer’s observations before evaluating this assembly.',confidence:'Information gap',severity:'review'});
    if (s.kind === 'door' && s.lock === 'Unverified') findings.push({surface:s.id,title:'Entry hardware not documented',detail:'Record the lock, frame condition and installation details. Arrange an inspection if their condition is uncertain.',confidence:'User records',severity:'review'});
    if (s.exitBlocked === true) findings.push({surface:s.id,title:'Reported obstruction at exit',detail:'Keep the exit clear and review household evacuation arrangements.',confidence:'User reported',severity:'priority'});
    return findings;
  });
}
