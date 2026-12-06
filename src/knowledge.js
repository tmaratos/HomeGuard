import {eraEvidence} from './history.js';
// Catalog entries must not be promoted into home-specific facts without evidence.
export const sources={
 nps:{title:'NPS Preservation Briefs',url:'https://www.nps.gov/orgs/1739/preservation-briefs.htm'},
 interiors:{title:'NPS Historic Interiors, Brief 18',url:'https://home.nps.gov/orgs/1739/upload/preservation-brief-18-interiors.pdf'},
 plaster:{title:'NPS Historic Plaster',url:'https://www.nps.gov/articles/should-i-replace-my-plaster-ceiling.htm'},
 adobe:{title:'Taos Pueblo construction and history',url:'https://taospueblo-nsn.gov/faq/'},
 gypsum:{title:'USG UltraLight panel submittal',url:'https://www.usg.com/content/dam/USG/pdpmovedocuments/sheetrock-ultralight-panels-submittal-en-wb2501.pdf'},
 ballistic:{title:'UL bullet-resisting barrier testing',url:'https://www.ul.com/news/what-does-it-take-stop-speeding-bullet'},
 security:{title:'Seattle Police home burglary prevention',url:'https://www.seattle.gov/police/crime-prevention/burglary-prevention'}
};
export const materials=[
 {id:'adobe',name:'Adobe',role:'structure',composition:'Earth, water and straw; composition varies.',source:'adobe',thicknessMm:null},
 {id:'plaster',name:'Historic plaster',role:'finish',composition:'Lime and/or gypsum plaster over a supporting substrate; verify the assembly.',source:'plaster',thicknessMm:null},
 {id:'gypsum',name:'Gypsum board — documented product example',role:'lining',composition:'Gypsum core with paper facings; formulation depends on product.',source:'gypsum',thicknessMm:12.7,thicknessScope:'USG UltraLight 1/2-inch product only; not a historical default.'},
 {id:'wallpaper',name:'Wallpaper',role:'finish',composition:'Wall covering; paper, coating and adhesive must be identified.',source:'interiors',thicknessMm:null},
 {id:'wood-floor',name:'Wood flooring',role:'floor-finish',composition:'Wood flooring; species, construction and substrate require documentation.',source:'interiors',thicknessMm:null},
 {id:'carpet',name:'Carpet / underlay',role:'floor-finish',composition:'Fiber, backing and underlay: unverified until a product record is supplied.',source:null,thicknessMm:null},
 {id:'tile',name:'Tile / mortar / substrate',role:'floor-assembly',composition:'Tile finish, bonding layer and substrate must be recorded separately.',source:null,thicknessMm:null},
 {id:'masonry',name:'Masonry',role:'structure',composition:'Brick, stone or block with mortar; unit type and voids need verification.',source:'nps',thicknessMm:null},
 {id:'timber',name:'Timber framing',role:'structure',composition:'Wood framing with connections, spacing and sheathing recorded separately.',source:'nps',thicknessMm:null}
];
export function historicalContext(year,region='Unspecified'){
 if(!Number.isInteger(year)||year<1000||year>2027)throw Error('Choose a year from 1000 through 2027.');
 return {year,decade:Math.floor(year/10)*10,region,status:year===2027?'Future period — no observed prevalence data':'Documented milestones available; regional prevalence is not established',materials:[],events:eraEvidence(year),warning:'Date alone does not identify materials, thickness, renovations or protective performance.'};
}
export function evaluateAssembly(layers){
 const errors=[];
 for(const [i,l] of layers.entries()){
  if(!materials.some(m=>m.id===l.material))errors.push(`Layer ${i+1}: choose a catalog material.`);
  if(!Number.isFinite(l.thicknessMm)||l.thicknessMm<=0||l.thicknessMm>2000)errors.push(`Layer ${i+1}: thickness must be a positive measurement in mm.`);
  if(!l.evidence?.trim())errors.push(`Layer ${i+1}: record a measurement or document source.`);
 }
 return {status:layers.length&&!errors.length?'Documented by user — not independently verified':'Incomplete evidence',errors,totalThicknessMm:layers.length&&!errors.length?layers.reduce((sum,l)=>sum+l.thicknessMm,0):null,ballisticRating:null,reason:'Thickness and composition do not establish ballistic resistance. Whole-assembly testing, installation and scope must be checked by a qualified reviewer.'};
}
export const defensiveChecks=[
 {id:'entry-hardware',title:'Door, frame and hardware condition',action:'Document condition and arrange a qualified installation review.',source:'security'},
 {id:'accessible-glazing',title:'Window closure and glazing documentation',action:'Record latches and glazing specifications; review protective options while preserving emergency escape.',source:'security'},
 {id:'visibility',title:'Exterior visibility and lighting',action:'Review visibility at entrances and maintain suitable lighting.',source:'security'},
 {id:'emergency-exit',title:'Emergency exits and household plan',action:'Keep designated exits usable and review household evacuation arrangements.',source:'security'}
];
