/* Elliptical cross-sections form the original character meshes. Coordinates are in metres. */
const castDesigns = {
  1: {coat:'#344754', hair:'#39302e', skin:'#be9176', accent:'#d1ae66', width:.29},
  6: {coat:'#bdc8bd', hair:'#89908c', skin:'#c69b80', accent:'#446a63', width:.23},
  7: {coat:'#334342', hair:'#643e32', skin:'#d4a184', accent:'#bd8368', width:.21},
  8: {coat:'#a29a88', hair:'#312b31', skin:'#c99f89', accent:'#835c70', width:.215},
  9: {coat:'#aabdc1', hair:'#634838', skin:'#d3ab92', accent:'#4d7787', width:.22}
};
function buildSuspect(room) {
  const {coat,hair,skin,accent,width}=castDesigns[room];
  const faces=[];
  function rings(cx,cz,levels,color,n=8) {
    const rows=levels.map(([h,w,d,offset=0])=>Array.from({length:n},(_,j)=>{
      const angle=(j+.5)*Math.PI*2/n;
      return [cx+offset+w*Math.sin(angle),h,cz+d*Math.cos(angle)];
    }));
    for(let k=1;k<rows.length;k++) for(let j=0;j<n;j++){
      const next=(j+1)%n;
      const light=.84+.16*Math.cos((j+1)*2*Math.PI/n-.7);
      const rgb=[1,3,5].map(i=>Math.round(parseInt(color.slice(i,i+2),16)*light));
      faces.push({points:[rows[k-1][j],rows[k-1][next],rows[k][next],rows[k][j]],color:'rgb('+rgb.join(',')+')'});
    }
    faces.push({points:rows.at(-1),color},{points:rows[0],color});
  }
  for(const side of [-1,1]){
    rings(side*.11,.045,[[.02,.093,.155],[.09,.094,.154],[.13,.076,.10]],'#313a3b');
    rings(side*.11,0,[[.10,.068,.085],[.47,.079,.095],[.83,.104,.12],[.94,.107,.12]],'#475259');
    rings(side*width,0,[[.79,.057,.063,side*.047],[1.06,.072,.083,side*.035],[1.32,.095,.10],[1.40,.056,.081]],coat);
    rings(side*(width+.047),.01,[[.65,.036,.045],[.72,.057,.059],[.80,.05,.052]],skin);
  }
  rings(0,0,[[room===6||room===9?.63:.83,width*.96,.15],[1.01,width*.82,.135],[1.28,width,.164],[1.39,width,.135],[1.43,.117,.097]],coat);
  rings(0,0,[[1.39,.086,.083],[1.53,.083,.079]],skin);
  rings(0,.007,[[1.46,.073,.08],[1.51,.125,.108],[1.63,.152,.144],[1.74,.149,.139],[1.80,.107,.107]],skin);
  rings(0,-.014,[[1.705,.153,.14],[1.775,.158,.148],[room===9?1.86:1.823,.096,.089]],hair);
  if(room===7||room===8)rings(0,-.092,[[room===8?1.36:1.52,.11,.068],[1.64,.145,.082],[1.75,.14,.071]],hair);
  for(const side of [-1,1]){
    rings(side*.056,.137,[[1.64,.029,.009],[1.653,.027,.01]],'#382f31');
    rings(side*.055,.133,[[1.677,.036,.012],[1.689,.034,.012]],hair);
    if(room===6)rings(side*.056,.145,[[1.624,.049,.012],[1.632,.049,.012]],'#394447');
  }
  rings(0,.143,[[1.588,.029,.026],[1.65,.014,.012]],skin);
  rings(0,.121,[[1.548,.034,.009],[1.554,.034,.011]],'#94665e');
  rings(.11,.14,[[1.18,.036,.014],[1.24,.036,.014]],accent,4);
  if(room===1)rings(0,0,[[.95,.254,.154],[1,.255,.155]],'#232b2e');
  if(room===8||room===7)rings(0,0,[[1.39,.121,.105],[1.46,.10,.093]],accent);
  return faces;
}
const suspectMeshes=Object.fromEntries(Object.keys(castDesigns).map(id=>[id,buildSuspect(Number(id))]));
function drawSuspect(depth){
  const mesh=suspectMeshes[st.r]; if(!mesh)return;
  const projected=[];
  for(const face of mesh){
    let total=0;
    const points=face.points.map(([horizontal,height,front])=>{
      const dx=7.4-front-x,dy=5+horizontal-y;
      const z=dx*Math.cos(a)+dy*Math.sin(a);
      const lateral=dy*Math.cos(a)-dx*Math.sin(a);
      total+=z;
      return z<.12?null:[320+Math.atan2(lateral,z)*640/1.05,180+(.78-height)*310/z];
    });
    if(points.some(point=>!point))continue;
    const center=points.reduce((sum,p)=>sum+p[0],0)/points.length;
    const column=Math.max(0,Math.min(319,Math.floor(center/2)));
    const distance=total/points.length;
    if(distance<depth[column])projected.push({points,distance,color:face.color});
  }
  projected.sort((p,q)=>q.distance-p.distance);
  for(const face of projected){
    ctx.beginPath();face.points.forEach(([px,py],i)=>i?ctx.lineTo(px,py):ctx.moveTo(px,py));
    ctx.closePath();ctx.fillStyle=face.color;ctx.fill();
  }
}
