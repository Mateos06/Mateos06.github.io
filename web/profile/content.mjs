// Everything the front page says about Mateos, taken from the CV of December 2026. Contact details come from content/portfolio.json.
// To change a project card: put a 960 × 600 picture in web/profile/work/ and edit its line in WORK.
export const ME={
  name:'mateos',
  role:'AI & Machine Learning Engineer',
  headline:'I turn data into <em>practical</em> systems.',
  subline:'Third-year AI student and AADF National Scholar in Tirana. I build machine learning and LLM applications, and I’m open to internships and junior roles.',
  aboutHeading:'Part researcher, part engineer.',
  about:[
    'I’m Mateos Sharka. I study Artificial Intelligence at Metropolitan University of Tirana, and I specialize in machine learning at Holberton School on an AADF National Scholarship.',
    'I build with teams at hackathons and startup competitions, co-author research on digital agriculture, and lead the mentors who teach students robotics. I like systems people can understand, results they can repeat, and limits that are written down.',
  ],
  facts:[['Based in','Tirana, Albania'],['Languages','Albanian (native), English B2, reading C1'],['Looking for','Internships and junior roles in AI and machine learning']],
};
export const NUMBERS=[
  ['4','first places in hackathons and startup competitions'],
  ['8.9','GPA out of 10, in the top 1% of my cohort'],
  ['2','co-authored papers on AI in agriculture'],
  ['14','projects to walk through in the 3D workshop'],
];
// The road, oldest first.
export const ROAD=[
  {from:'2021',when:'Sep 2021 – Jun 2024',kind:'Education',title:'High school diploma',place:'“Zyber Sharka” High School, Lushnje',lines:['Graduated top of my class with a GPA of 10 out of 10.','The Municipality of Lushnje awarded me a Certificate of Appreciation for academic results.']},
  {from:'2024',when:'Oct 2024 – Jun 2027, expected',kind:'Education',title:'BSc in Artificial Intelligence',place:'Metropolitan University of Tirana',lines:['GPA 8.9 out of 10, top 1% of the cohort.','Statistics, linear algebra, data structures and databases, applied in AI projects and research.']},
  {from:'2025',when:'Jan 2025 – Sep 2025',kind:'Experience',title:'Robotics mentor',place:'RoboTech',lines:['Mentored student teams building sensor-driven and AI-enabled robots, with hands-on hardware and software debugging.']},
  {from:'2025',when:'Oct 2025 – present',kind:'Experience',title:'Robotics team leader',place:'RoboTech, Metropolitan University of Tirana',lines:['Lead a team of mentors: weekly planning, task allocation and technical milestones.','Teach workshops in programming, electronics and microcontrollers, and coach teams for demos and juries.']},
  {from:'2026',when:'Oct 2026 – Jun 2027, expected',kind:'Education',title:'Machine learning specialization',place:'Holberton School Albania, AADF National Scholarship',lines:['Nine months of projects in machine learning, deep learning, retrieval-augmented generation, agentic AI and production workflows.']},
];
export const AWARDS=[
  ['1st','Engineering Albania Student Hackathon 2026','Graft'],
  ['1st','Sprint2Pilot / GEW Albania Hackathon 2026','VROYT'],
  ['1st','Innovation Bootcamp Albania 2026, Gener 2 Challenge','Kantora'],
  ['1st','Student StartUp Competition 2026, Aleksandër Moisiu University','AgroSmart'],
  ['Award','Highest Growth Potential, Startup City 8','AgroSmart Albania'],
  ['2nd','TechTrek Hackathon 2026','KrestonFlow'],
  ['3rd','Startup City 8, Metropolitan University of Tirana','Kantora'],
  ['Finalist','JunctionX Tirana 2026, among more than 100 teams','EnergyShield AI'],
];
export const PAPERS=[
  {status:'Accepted, IJACSA 2026',title:'From AI-Assisted Plant Analysis to Digital Governance: Design and Implementation of an Intelligent Decision-Support Platform for Digital Agriculture in Albania',line:'Co-author. One platform for plant diagnosis from photographs, supplier ranking, fiscalization, expenses and subsidy readiness. The journal is indexed in Scopus and Web of Science (ESCI).',link:'/research/#research-agrosmart-journal'},
  {status:'Conference paper, ICITTBT 2026',title:'AgroSmart: Leveraging AI and Geospatial Technology for Advanced Agricultural Practices',line:'Co-author. I worked on the research design, the literature review, the system architecture and its validation.',link:'/research/#research-agrosmart-paper'},
  {status:'Research in progress',title:'Can spiking neural networks forecast the Albanian lek?',line:'I built the simulation and compared it with recurrent networks and a random walk. So far the spiking networks show no repeatable advantage, and the report says so.',link:'/projects/tei-snn/'},
  {status:'Public research report',title:'White Lies: is the first-move advantage real?',line:'A team study of 836,070 chess games. I worked on the statistics, the reproducible pipeline and the research website.',link:'/projects/white-lies/'},
];
export const TOOLBOX=[
  ['Machine learning',['scikit-learn','Anomaly detection','Ensemble methods','Feature engineering','Cross-validation','Time-series forecasting','LLM APIs','AI agents']],
  ['Languages',['Python','SQL','Java','C/C++','JavaScript','TypeScript']],
  ['Data and software',['pandas','NumPy','Matplotlib','Power BI','Streamlit','FastAPI','React','Node.js','PostgreSQL']],
  ['Tools and hardware',['Git','GitHub','Linux','pytest','Raspberry Pi','Arduino']],
  ['Courses, 2026',['OpenAI API and MCP Development','Neural Networks','Machine Learning','DevSecOps','SQL for Data Analysis','Git']],
  ['Beyond code',['First aid volunteer, Albanian Red Cross, since June 2024','Cambridge English: First (FCE)']],
];
export const CV={file:'/media/mateos-sharka-portfolio-cv.pdf',name:'Mateos-Sharka-CV.pdf',heading:'The same story, on two pages.',line:'For printing, forwarding or reading later. PDF, 69 KB.'};
export const STEPS=[
  {title:'Talk',icon:'talk',line:'What decision should this support, and what would count as being wrong?'},
  {title:'Sketch',icon:'sketch',line:'A simple baseline first, then the smallest experiment that could beat it.'},
  {title:'Build',icon:'build',line:'Tested code, runs that anyone can repeat, and an interface people can use.'},
  {title:'Launch',icon:'launch',line:'Shipped with its results and its limitations written down.'},
];
// kind: “photo” is a screenshot of the live project, “drawing” is an illustration. “won” is the note on the picture.
export const WORK=[
  {id:'graft',name:'Graft',won:'1st place',role:'AI Developer, Team K',line:'AI-assisted onboarding. I built the agent panel and the chat, whose citations are checked against the source text.',image:'graft.svg',kind:'drawing',demo:false},
  {id:'kantora',name:'Kantora',won:'1st place',role:'Tech Lead Developer, Team Vanguard',line:'A construction platform with role-based workflows and dashboards for time, cost and quality. I led its 3D building concept.',image:'kantora.svg',kind:'drawing',demo:false},
  {id:'vroyt',name:'VROYT',won:'1st place',role:'AI and Geospatial Developer, Team Offscript',line:'A prototype that maps Albania’s daily wildfire risk from weather, terrain and vegetation.',image:'vroyt.svg',kind:'drawing',demo:false},
  {id:'agrosmart',name:'AgroSmart',won:'1st place',role:'Co-founder and AI Developer',line:'A platform in development for Albanian farmers: crop-disease diagnosis, treatment guidance and market prices.',image:'agrosmart.jpg',kind:'photo',demo:false},
  {id:'energyshield',name:'EnergyShield AI',won:'Finalist',role:'Solo developer',line:'Ranks electricity customers for inspection. In a benchmark sample, 70% of its top tenth were real cases, against 32% overall.',image:'energyshield.svg',kind:'drawing',demo:false},
  {id:'white-lies',name:'White Lies',role:'Statistics and research pipeline',line:'Does moving first really matter in chess? A reproducible study of 836,070 games.',image:'white-lies.jpg',kind:'photo',demo:false},
  {id:'doom',name:'D.O.O.M.',role:'Model intelligence developer',line:'A team-built workbench that takes a CSV from a question to a model report.',image:'doom.svg',kind:'drawing',demo:false},
  {id:'tei-snn',name:'TEI-SNN',role:'Research contributor',line:'Do technical events help spiking networks forecast Albanian exchange rates?',image:'tei-snn.svg',kind:'drawing',demo:false},
  {id:'brain-drain',name:'Albania’s Brain Drain',role:'Independent researcher',line:'World Bank, Eurostat and INSTAT data, brought together to study who leaves, with forecasts to 2035.',image:'brain-drain.svg',kind:'drawing',demo:false},
];
// One path per pen stroke, in a 70 × 60 box.
export const ICONS={
  talk:['M20 18 L50 18','M20 27 L40 27','M8 10 Q8 4 14 4 L56 4 Q62 4 62 10 L62 34 Q62 40 56 40 L28 40 L16 52 L18 40 L14 40 Q8 40 8 34 Z'],
  sketch:['M10 50 L14 36 L46 4 L58 16 L26 48 Z','M40 10 L52 22','M34 57 C44 50 54 60 66 52'],
  build:['M10 8 L60 8 L60 42 L10 42 Z','M3 50 L67 50','M26 18 L18 25 L26 32','M44 18 L52 25 L44 32','M38 16 L32 34'],
  launch:['M35 4 C48 14 50 30 44 42 L26 42 C20 30 22 14 35 4 Z','M40 22 A5 5 0 1 1 30 22 A5 5 0 1 1 40 22','M26 34 L16 44 L26 44','M44 34 L54 44 L44 44','M30 48 L28 56','M35 48 L35 58','M40 48 L42 56'],
};
