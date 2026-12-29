// Coordinates in each transparent WebP. The gradient axes follow the wheel line.
// [x, y, radius x, radius y, opacity, angle in degrees]
const models={
 500:{
  width:1163,height:637,
  shade:[[552,525,552,74,.25,-7],[515,544,470,40,.35,-7],[470,557,326,23,.57,-7],[230,601,170,24,.23,-7]],
  tyres:[[332,606,88],[504,583,78],[656,563,69],[773,536,58]],
  feet:[[117,623,27],[225,610,25],[905,509,39],[971,519,43]]
 },
 510:{
  width:1331,height:862,
  shade:[[653,710,641,98,.25,-9],[619,737,551,51,.36,-9],[612,749,424,32,.59,-9],[270,818,200,30,.25,-9]],
  tyres:[[355,810,107],[576,767,96],[772,736,84],[915,710,73]],
  feet:[[159,848,45],[241,819,28],[1070,674,49]]
 },
 515:{
  width:1784,height:929,
  shade:[[860,811,868,121,.25,-5],[801,845,745,64,.35,-5],[717,862,576,38,.59,-5]],
  tyres:[[441,912,125],[702,892,111],[905,873,99],[1076,854,90]],
  feet:[[254,910,52],[1293,788,65],[1418,802,68]]
 }
};
function ground({width,height,shade,tyres,feet}){
 const patches=[...shade];
 for(const [x,y,r] of [...tyres,...feet]){
  patches.push([x,y-r*.05,r*1.6,r*.23,.47,-4],[x,y-1,r*.84,r*.092,.94,-4]);
 }
 const ellipses=patches.map(([x,y,rx,ry,opacity,angle])=>
  `<ellipse transform="translate(${x} ${y}) rotate(${angle})" rx="${rx}" ry="${ry}" opacity="${opacity}"/>`
 ).join('');
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}"><defs>
 <radialGradient id="s"><stop stop-color="#0d131e"/><stop offset=".42" stop-color="#131d28" stop-opacity=".73"/><stop offset="1" stop-color="#213349" stop-opacity="0"/></radialGradient>
 </defs><g fill="url(#s)">${ellipses}</g></svg>`;
}
export const shadows=Object.entries(models).map(([id,model])=>
 `img[src$="/monolit-${id}.webp"]{--ground:url("data:image/svg+xml,${encodeURIComponent(ground(model))}")}`
).join('\n');
