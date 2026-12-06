// Dates describe documented product events, not the composition of a particular home.
export const chronology=[
 {year:1894,material:'gypsum',event:'Sackett Board patent; early laminated plaster-board construction.',scope:'Product development',url:'https://www.usg.com/en-US/about-usg/news/usg-sheetrock-brand-history'},
 {year:1913,material:'gypsum',event:'USG describes development of a solid gypsum core between face sheets.',scope:'Product development',url:'https://www.usg.com/en-US/about-usg/news/usg-sheetrock-brand-history'},
 {year:1916,material:'gypsum',event:'USG dates the introduction of modern flush-jointed wallboard to 1916.',scope:'Product introduction',url:'https://www.usg.com/content/dam/USG_Marketing_Communications/united_states/product_promotional_materials/finished_assets/news/17-02-08-sheetrock-100th-anniversary.pdf'},
 {year:1917,material:'gypsum',event:'Sheetrock brand introduced.',scope:'Brand introduction',url:'https://www.usg.com/en-US/about-usg/history'},
 {year:1933,material:'plywood',event:'Douglas Fir Plywood Association founded for the Pacific Northwest plywood industry.',scope:'Industry organization, not first use or prevalence',url:'https://dinosaur.apawood.org/apas-history'},
 {year:1945,material:'gypsum',event:'USG describes increased wallboard adoption during the postwar housing boom.',scope:'Broad postwar context; 1945 is an era anchor, not an exact adoption date',url:'https://www.usg.com/content/dam/USG_Marketing_Communications/united_states/product_promotional_materials/finished_assets/news/17-02-08-sheetrock-100th-anniversary.pdf'},
 {year:1952,material:'gypsum',event:'USG dates Firecode panel introduction to 1952.',scope:'Specific product introduction',url:'https://www.usg.com/content/dam/USG_Marketing_Communications/united_states/product_promotional_materials/finished_assets/news/17-02-08-sheetrock-100th-anniversary.pdf'},
 {year:1980,material:'osb',event:'APA describes expansion into OSB in the early 1980s.',scope:'Era anchor, not exact invention date or regional prevalence',url:'https://dinosaur.apawood.org/apas-history'},
 {year:2010,material:'gypsum',event:'USG UltraLight panel introduction.',scope:'Specific product introduction',url:'https://www.usg.com/content/dam/USG_Marketing_Communications/united_states/product_promotional_materials/finished_assets/news/17-02-08-sheetrock-100th-anniversary.pdf'}
];
export function eraEvidence(year){return chronology.filter(item=>item.year<=year);}
export const prevalenceSource={title:'US Census Survey of Construction: annual and regional wall-material tables',url:'https://www.census.gov/construction/chars/index.html',scope:'New privately owned construction; not all existing homes or interior wall assemblies'};
