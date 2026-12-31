function select(id,pairs,val){
 return `<select id="${id}">${pairs.map(([v,t])=>`<option value="${esc(v)}" ${String(v)===String(val)?'selected':''}>${esc(t)}</option>`).join('')}</select>`
}
Object.assign(paths,{
 palette:'M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 1-3.7 2 2 0 0 1 1-3.7h3A3 3 0 0 0 21 10c0-4-4-7-9-7ZM7 11h.2M10 7h.2M15 7h.2M17 10h.2',
 wave:'M3 10v4m4-8v12m5-15v18m5-15v12m4-8v4',
 bell:'M5 10a7 7 0 1 1 14 0v4l2 3H3l2-3ZM10 20q2 2 4 0',
 folder:'M3 5h7l2 3h9v12H3ZM3 10h18',
 wifi:'M2 8q10-9 20 0M5 12q7-6 14 0M9 16q3-3 6 0M12 20h.01',
 stack:'M3 7l9-4 9 4-9 4ZM3 12l9 4 9-4M3 17l9 4 9-4',
 paper:'M3 11l18-8-5 18-5-7-8-3ZM11 14L21 3',
 bins:'M4 6h16M9 6V3h6v3m-9 0 1 15h10l1-15m-8 4v7m4-7v7',
 quality:'M3 6h18v12H3ZM7 10v4m4-4v4m-4-2h4m4-2v4q4 0 4-2t-4-2'
});
