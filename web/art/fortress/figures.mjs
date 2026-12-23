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
 stations:[
  {id:'terminal',name:'Command terminal',title:'The Machine',lead:'Give D.O.O.M. a CSV and a question in plain English. It returns an analysis that is checked, reproducible and explained.',
   notes:[['Problem','How can an analyst check whether a fitted model really beats a simple baseline on their own table?'],['Answer','Every supervised run carries a Dummy baseline that the plan cannot remove. If the chosen model fails to beat it, the app says so.'],['Status','In development. The MVP is due on 5 January 2027.']]},
  {id:'data',name:'Data chamber',title:'Read before run',lead:'Each tile on the rail is 50 rows of the White Wine benchmark. The gate profiles all 4,898 rows and marks 937 exact duplicates in gold. It flags them. It never deletes them for you.',
   notes:[['Ingestion','The loader detects the delimiter, encoding and decimal commas, and refuses files over 50 MB.'],['Validation','The profile records column types, missing values, duplicates, ID-like columns and constant columns, then writes warnings.'],['Built by','Reina Qose']]},
  {id:'lab',name:'Intelligence laboratory',title:'The shape of a table',lead:'Thirteen measurements, twelve bins each. Every piston stands at a count taken from the 178-row Wine benchmark.',
   notes:[['Exploration','Summary statistics, correlations and distribution charts come before any model.'],['Features','Numbers are filled with the median and standardized. Categories are filled with the most frequent value and one-hot encoded. This is preparation, not automatic feature engineering.'],['Why the scanner stops','Each step is fitted on training folds only, so held-out rows never leak into it.'],['Built by','Reina Qose. The model engine calls this preprocessing inside each fold.']]},
  {id:'core',name:'Computational core',title:'Beat the baseline',lead:'Five columns, five folds. Four train while one validates, and the three pistons rise to each model’s cross-validated macro-F1.',action:['vault','Open the holdout vault','Close the vault'],
   notes:[['Baselines','A model that always predicts the most frequent class scored 0.191. Every candidate uses the same folds.'],['Selection','Logistic Regression won at 0.980 ± 0.031, ahead of the Decision Tree at 0.905 ± 0.064.'],['Evaluation','The holdout is opened once, after the choice is made: macro-F1 0.971 against 0.187 for the baseline, on 36 wines.'],['Optimization','Grid search, Random Forest and permutation importance work from Python. They are not in the app yet.'],['Built by','Mateos Sharka']]},
  {id:'control',name:'Control room',title:'Nothing runs unconfirmed',lead:'The board shows the whole pipeline. The current stops at the gate until a person confirms the plan. Pull the lever.',action:['confirm','Confirm the plan','Reset the plan'],
   notes:[['Planning','Fixed rules read the question first. An optional language model may fill gaps, but it never runs code or produces a number.'],['Execution','The orchestrator maps each task to one engine from a fixed list. No plan can name its own function.'],['After the run','The what-if simulator and the report both use the same result object.'],['Built by','Blevis Allushi']]},
  {id:'throne',name:'The throne',title:'What I built',lead:'I built the model engine. The constellation above the open hand is its output: 178 wines placed by principal components and coloured by K-Means cluster.',
   notes:[['Experiments','Supervised comparison with a compulsory baseline, shared folds and one holdout.'],['Clustering','K-Means from two to eight groups. Three groups scored best on Wine, with a silhouette of 0.285. The two axes hold 55.41% of the variance.'],['Pages and charts','Model Arena, Cluster Explorer and the model charts.'],['Evidence','The benchmark report and the methodology. Raw White Wine results always carry their duplicate warning.']]},
  {id:'archives',name:'Research archives',title:'On the record',lead:'Documents, team and sources, with five research manuscripts open on the desks.',notes:[]},
  {id:'reliquary',name:'Reliquary',title:'What the work left',lead:'Projects, awards, certificates and measured results. Choose one to lift it into the light.',notes:[]}],
 relicNote:'The artifacts are symbols made for this room. They are not replicas of the physical awards or certificates.',
 relics:{
  doom:{symbol:'The mask of the machine that guards this fortress.'},
  graft:{symbol:'A living branch bound to a measured one. Each gold ring carries an evidence tag.'},
  energyshield:{symbol:'A shield with a meter set into it, for losses that never reach the bill.'},
  kantora:{symbol:'A tower in progress, the way a client sees it between reports.'},
  agrosmart:{symbol:'A seedling under glass with one probe in the soil.'},
  vroyt:{symbol:'A contour model with a fire line, watched from orbit.'},
  uniassist:{symbol:'A card catalogue on three volumes, under a reading lens.'},
  paradigmcart:{symbol:'Four different engines on one shaft, each delivering the same block.'},
  'white-lies':{symbol:'Two kings on a balance that leans slightly towards White.'},
  'brain-drain':{symbol:'An armillary sphere with travellers leaving one point.'},
  oncologic:{symbol:'A microscope with a single stained slide.'},
  'tipping-point':{symbol:'Coins on a checkered beam, just past level.'},
  'tei-snn':{symbol:'A neuron, with a spike train beneath it.'},
  'award-graft':{symbol:'Gold cup, struck with a gear.',event:'Engineering Albania Student Hackathon',text:'First place with Graft, as part of Team K, in Tirana.'},
  'award-sprint2pilot':{symbol:'A flame held in a ring.',event:'Sprint2Pilot 2026',title:'Sprint2Pilot — First Place',date:'2026',text:'First place with VROYT, as a member of Team OFFSCRIPT.',project:'vroyt'},
  'award-agrosmart-startup':{symbol:'Gold cup with leaf handles.',event:'Student StartUp Competition',text:'First place for Best Idea & Implementation with AgroSmart, at Aleksandër Moisiu University in Durrës.',project:'agrosmart'},
  'award-kantora-bootcamp':{symbol:'Gold medal with rising floors.',event:'Innovation Bootcamp Albania',text:'First place in the Gener 2 challenge with Kantora, on Team Vanguard.'},
  'award-energyshield':{symbol:'Hexagonal plate with a struck bolt.',event:'JunctionX Tirana',text:'Finalist with EnergyShield AI, built solo.'},
  'award-cit-tech-trek':{symbol:'A steel peak with a flag near the top.',event:'CIT Tech Trek',text:'Second place with a CRM project for KrestonAlbania.'},
  'award-aadf':{symbol:'A sealed scroll under a mortarboard.',event:'AADF',text:'National scholarship for the Machine Learning specialization at Holberton School Albania.'},
  'award-robotech':{symbol:'A framed certificate held by a gripper.',event:'RoboTech',text:'Certificate of Appreciation as Team Leader and Winner Group Leader.'},
  'award-kantora-startup':{symbol:'Bronze medal with a raised three.',event:'Startup City 8',text:'Third place with Kantora, at Metropolitan University of Tirana.'},
  'award-agrosmart-growth':{symbol:'Four rising bars, the last one in leaf.',event:'Startup City 8',text:'Highest Growth Potential Award with AgroSmart Albania.',project:'agrosmart'},
  'award-match4research':{symbol:'A sealed letter.',event:'Match4Research',text:'An internship opportunity awarded during Startup City 8. It is an opportunity, not a completed internship.'}},
 emblems:[
  {id:'emblem-doom-f1',title:'Ninety-seven on the holdout',project:'doom',metric:'doom-wine-f1',symbol:'The Wine confusion matrix. Block height is the number of wines; the one copper block is the single mistake.'},
  {id:'emblem-white-games',title:'836,070 games',project:'white-lies',metric:'white-score',symbol:'Three hundred studs. The ivory share matches White’s expected score, to the nearest stud.'},
  {id:'emblem-white-replicates',title:'Ten thousand replicates',project:'white-lies',metric:'simulations',symbol:'A sampling distribution, with its central 95% in gold.'},
  {id:'emblem-oncologic-recall',title:'Forty-one of forty-two',project:'oncologic',metric:'oncologic-recall',symbol:'Forty-two beads, one per malignant test case. One is unlit.'},
  {id:'emblem-tipping-ap',title:'Above the constant',project:'tipping-point',metric:'tipping-ap',symbol:'Two columns at their measured height: the model in gold, the constant baseline in steel.'},
  {id:'emblem-tei-mae',title:'Three forecasters, five steps',project:'tei-snn',metric:'tei-h5',symbol:'Three bars for AR(2), Binary LIF and Hybrid LIF. Shorter is better, and gold marks the shortest.'}],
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
