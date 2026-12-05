// 流浪商人：來訪與限量輪替採動森特殊訪客、星露谷旅行貨車玩法。
// 身分依原作資料；商品組合與和平擺攤均為本作玩法，不擴寫原作台詞或喜好。
const offer=(id,price,limit=1,minDay=1)=>({id,price,limit,minDay});
export const VISITORS=[
 {id:'cannot',name:'坎諾特',place:'南方森林營地',x:14.5,z:53.5,color:0xd4ae61,open:600,close:1320,file:'enemy_2036_syshop',height:1.7,
  source:'https://prts.wiki/w/坎诺特',about:'原作中行走荒野的神祕商人。本作在營地提供遺物、勘探許可與少量珍稀物資。',
  pool:[offer('r_trade',6500,1,7),offer('r_more',5000,1,5),offer('r_cook',5000,1,5),offer('r_gold',5500,1,7),offer('map_diamond',3500,1,5),offer('map_wood',950),offer('shard',650,2),offer('m_lure',700,2),offer('fert_s',85,8),offer('tree_cherry',650,2)]},
 {id:'avenger',name:'復仇者（紅刀）',place:'舊礦場西側',x:28.5,z:38.5,color:0xd84a43,open:1020,close:1440,file:'enemy_1025_reveng_2',height:1.65,
  source:'https://prts.wiki/w/复仇者',about:'原作身分為敵人「復仇者」。在這個同人聚落中，以和平交流攤位提供野外補給；此商人身分為本作改編。',
  pool:[offer('r_mine',5500,1,7),offer('m_trap2',540,2),offer('f_jerky',260,4),offer('f_hunter',350,3),offer('f_ration',180,4),offer('iron2',240,4),offer('mn2',380,3),offer('map_iron',1300),offer('finder',400,3),offer('m_smelt1',1100,1,5)]},
 {id:'jaye',name:'孑',place:'西側海灘',x:36.5,z:47.5,color:0x6fb9c0,open:480,close:1200,file:'build_char_272_strong',height:1.55,
  source:'https://prts.wiki/w/孑',about:'龍門水產小販。本作輪替供應海味料理與釣魚用品；所售漁獲不會計入親手捕獲次數。',
  pool:[offer('bait_rare',65,10),offer('bait_mix',22,12),offer('tackle_hook',650,2,4),offer('tackle_float',330,2),offer('f_crabrice',420,3),offer('f_mixrice',380,3),offer('crab',120,5),offer('egg',65,6),offer('sea_diaman',200,2),offer('f_wrap',220,4)]},
 {id:'closure',name:'可露希爾',place:'東側拓展區',x:86.5,z:30.5,color:0xaf78cc,open:540,close:1260,file:'build_char_4228_closur',height:1.55,
  source:'https://prts.wiki/w/可露希尔',about:'羅德島總工程師、採購負責人。本作巡迴供應進階設備與加工設施成品。',
  pool:[offer('sprinkler2',1500,2,4),offer('m_keg',1450,1,3),offer('m_jar',1000,1,3),offer('m_wood',2500,1,6),offer('m_stone',2500,1,6),offer('m_iron',3800,1,9),offer('m_pen2',4200,1,7),offer('m_pump',650,2),offer('iron2',230,5),offer('fert_q',55,10),offer('m_smelt2',1250,1,5)]}
];
export const visitorTime=v=>`${String(v.open/60|0).padStart(2,'0')}:00～${String(v.close/60|0).padStart(2,'0')}:00`;
