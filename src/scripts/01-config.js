/* ===================== 1. CONFIG ===================== */
const VERSION='2.9';
const BUILD='2026-08-17';
/* [code, EN name, FR name, value in dollars] — add a denomination here only. */
const B=[['POLY5','Poly $5','Polymère 5 $',5],['POLY10','Poly $10','Polymère 10 $',10],
['POLY20','Poly $20','Polymère 20 $',20],['POLY50','Poly $50','Polymère 50 $',50],
['POLY100','Poly $100','Polymère 100 $',100],['P1','Paper $1','Papier 1 $',1],
['P2','Paper $2','Papier 2 $',2],['P1000','Paper $1000','Papier 1000 $',1000]];
const STRAP=100;      /* bills per strap / bundle */
const MAXLOGS=400;    /* session cap; oldest pruned with a visible warning */
/* Conservative printable area: narrower of A4/Letter width, shorter height. */
const PAGE_W_MM=192, PAGE_H_MM=261.4, PAGE_FILL=0.97;
const KEY='crbc_v2_9';
const OLDKEYS=['crbc_v2_8','crbc_v2_7','crbc_v2_6','crbc_v2_5','crbc_v2_4','crbc_v2_3','crbc_v2_2','crbc_v2_1','crbc_v2_0'];

/* density is intentionally NOT defaulted here: init() must be able to tell
   "never set" from "set", so a retired 2.x layout can migrate correctly. */
let S={theme:'dark',lang:'en',denom:'POLY5',input:'',existing:0,expected:'',
       autoSpace:true,records:[],logs:[],activeTab:'assist',retention:90};
const $=id=>document.getElementById(id);

