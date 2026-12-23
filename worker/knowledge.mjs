import data from '../content/portfolio.json' with {type:'json'};
const ok=rows=>rows.filter(r=>r.publicationApproval==='approved');
export const records=[];
function record(title,path,facts){records.push({id:'R'+records.length,title,path,text:facts.flat().filter(x=>typeof x==='string'&&x.trim()).join(' ')});}
record('Professional background','/background/',[data.biography.extended]);
record('Availability and contact','/#contact',[data.profile.availability,data.contact.email,data.contact.linkedin,data.contact.github]);
for(const collection of ['education','experience','achievements','certifications','community','currentWork'])
  for(const x of ok(data[collection]))record(x.title,collection==='achievements'?'/portfolio/':'/background/',[x.summary,x.details||[]]);
for(const x of ok(data.projects)){
  const path='/projects/'+x.slug+'/';
  record(x.title+' / project and contribution',path,[x.summary,x.individualRole,x.individualContributions,x.teamContributions||[],x.status,x.technologies.join(', ')]);
  record(x.title+' / research and engineering',path,[x.problem,x.architecture||[],x.methodology?.slice(0,3)||[],(x.metrics||[]).slice(0,4).map(m=>m.label+' '+m.display+'. '+m.context),x.limitations?.slice(0,2)||[]]);
}
for(const x of ok(data.research))record(x.title+' / research record','/research/',[x.type?'Type: '+x.type:'',x.venue?'Venue: '+x.venue:'',x.abstract,x.publicationStatus,x.authorList?'Authors: '+x.authorList:'',x.methodology||[],x.findings||[],'Contribution: '+x.contribution]);
for(const x of ok(data.entrepreneurship))record(x.title,x.projectIds?'/projects/'+data.projects.find(p=>p.id===x.projectIds[0]).slug+'/':'/projects/agrosmart/',[x.summary,x.details||[]]);
for(const x of ok(data.collaborations))record(x.title,'/projects/'+x.slug+'/',[x.summary,'Role: '+x.individualRole+'.',x.recognition,x.team||'',x.details||[],x.technologies?'Technologies: '+x.technologies.join(', ')+'.':'',x.status?'Status: '+x.status+'.':'']);
