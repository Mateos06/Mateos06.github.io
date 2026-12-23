import fs from 'fs';
const [run,out]=process.argv.slice(2),r=JSON.parse(fs.readFileSync(run,'utf8')),c=r.clustering,e=r.experiment;
const sha='ab3aab8ffff23875f83da0c714a42f35d679f2b8',at=p=>'https://github.com/Mateos06/D.O.O.M/blob/'+sha+'/'+p,f=(v,n=4)=>+v.toFixed(n);
const proj=c.projection||c.pca||r.projection;console.log(Object.keys(c),Object.keys(e));
const cols=r.columns.filter(x=>x!=='class');
const doc={
 title:'D.O.O.M.',expansion:'Data Orchestration & Optimization Machine',repository:'https://github.com/Mateos06/D.O.O.M',
 reviewed:{commit:sha,date:'2026-12-22',note:'Status, ownership and figures on this page were read from the repository at this commit. The Wine and clustering figures were also reproduced by running the engine.'},
 status:'In development. The MVP is due on 5 January 2027.',
 context:'Holberton School Albania, Machine Learning final project, Track C.',
 states:{
  built:['CSV loading with delimiter and encoding detection','Dataset profile: types, missing values, duplicates, warnings','Preprocessing fitted inside every fold','Classification, regression and K-Means engines, always against a baseline','Question to plan, with confirmation before anything runs','What-if simulator','HTML and PDF reports','Nine-page Streamlit app with saved experiments'],
  python:['Random Forest','Decision Tree grid search','Permutation importance','Hierarchical clustering'],
  open:['Edge-case test files for unusual CSVs','Team bug bash','Release'],
  planned:['A custom web front end to replace the Streamlit layer']},
 team:[
  {name:'Reina Qose',area:'Data engine',work:'Loading, profiling, statistics and preprocessing, the three data pages and the exploratory charts.'},
  {name:'Mateos Sharka',area:'Model engine',me:true,work:'Experiments against baselines, clustering, model charts, Model Arena, Cluster Explorer, the benchmarks and the methodology.'},
  {name:'Blevis Allushi',area:'Assistant and orchestration',work:'Question to plan, the orchestrator, what-if simulator, explanations, reports, saved experiments, app shell and CI.'}],
 shared:'All three agreed the shared contracts. Changing one needs all three of us.',
 documents:[['README','Status and how to run it',at('README.md')],['Architecture','How the parts fit together',at('docs/architecture.md')],['Methodology','How models are trained and compared',at('docs/methodology.md')],['Benchmarks','Reproduced results',at('docs/benchmarks.md')],['User guide','Each page of the app',at('docs/user_guide.md')],['Sample report','A report generated from the Wine benchmark',at('docs/sample_report.html')]],
 datasets:[['Wine','https://archive.ics.uci.edu/dataset/109/wine'],['Wine Quality','https://archive.ics.uci.edu/dataset/186/wine+quality']],
 credits:[['Source figure','“Dr doom avengers doomsday armor” by Madhesh03, CC BY 4.0. Re-sculpted mask and gauntlets, new surfaces, rig and pose.','https://sketchfab.com/3d-models/dr-doom-avengers-doomsday-armor-9a0e2d05229e4d9cb8a090908667c519'],['Stone, metal and cloth textures','Poly Haven, CC0','https://polyhaven.com/textures'],['Data','UCI Wine and Wine Quality, CC BY 4.0','https://archive.ics.uci.edu/dataset/109/wine']],
 disclaimer:'An unofficial homage. Doctor Doom is a Marvel character; this portfolio is not affiliated with or endorsed by Marvel.',
 run:{
  wine:{rows:178,inputs:13,train:142,holdout:36,columns:cols,hist:cols.map(k=>r.hist[k])},
  models:e.leaderboard.map(m=>({name:{logistic_regression:'Logistic Regression',decision_tree:'Decision Tree',dummy_most_frequent:'Dummy baseline'}[m.name],mean:f(m.cv_mean),std:f(m.cv_std),baseline:m.is_baseline})),
  holdout:{f1:f(e.holdout_metrics.macro_f1),accuracy:f(e.holdout_metrics.accuracy),baseline:f(e.baseline_holdout_metrics.macro_f1),matrix:[[12,0,0],[0,14,0],[0,1,9]]},
  white:{rows:4898,duplicates:937},
  clusters:{k:c.k,silhouette:Object.fromEntries(Object.entries(c.silhouette_by_k).map(([k,v])=>[k,f(v)])),variance:[36.2,19.21],labels:c.labels.join(''),points:null}}
};
const pts=proj??c.pca_projection??c.points;if(!pts)throw Error('no projection');
doc.run.clusters.points=pts.map(p=>(Array.isArray(p)?p:[p.pc1??p.x??p[0],p.pc2??p.y??p[1]]).slice(0,2).map(v=>f(v,3)));
if(doc.run.clusters.points.length!==178)throw Error('points '+doc.run.clusters.points.length);
fs.writeFileSync(out,JSON.stringify(doc,null,1).replace(/\[\s+(-?[\d.]+),\s+(-?[\d.]+)\s+\]/g,'[$1,$2]').replace(/\n\s+(\d+),(?=\n)/g,'$1,')+'\n');console.log(fs.statSync(out).size);
