// The home illustration is drawn at the device's pixel density, including offline.
function drawPackage(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const width = 540, height = 310, scale = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = width * scale;
  canvas.height = height * scale;
  ctx.scale(scale, scale);
  const project = (x, y, z = 0) => [269 + (x - y) * .98, 183 + (x + y) * .44 - z];
  function path(points, stroke, fill, weight = 1) {
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    if (fill) { ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.lineWidth = weight; ctx.strokeStyle = stroke; ctx.stroke(); }
  }
  const line = (points, color, weight) => path(points.map(p => project(...p)), color, null, weight);
  const face = (points, stroke, fill) => path(points.map(p => project(...p)), stroke, fill);
  const rect = (r, z) => [[-r,-r,z],[r,-r,z],[r,r,z],[-r,r,z]];
  const tile = (r, base, top, shades) => {
    face(rect(r, top), shades[1], shades[0]);
    face([[r,-r,top],[r,r,top],[r,r,base],[r,-r,base]], shades[1], shades[2]);
    face([[r,r,top],[-r,r,top],[-r,r,base],[r,r,base]], shades[1], shades[3]);
  };
  const rotate = (x, y, side, z = 0) => [[x,y,z],[-y,x,z],[-x,-y,z],[y,-x,z]][side];
  for (let side = 0; side < 4; side++) {
    for (let i = 0; i < 13; i++) {
      const y = -75 + i * 12, offset = 9 + ((i * 7 + side * 5) % 27);
      const radial = [[89,y],[107+offset,y],[125+offset,y + (i-6)*3],[141+offset+(i%3)*8,y + (i-6)*3]];
      line(radial.map(p => rotate(...p,side)), i % 4 ? '#694124' : '#bd6b35', 1);
      const [px,py] = project(...rotate(...radial[3],side));
      ctx.beginPath(); ctx.arc(px,py,1.7,0,Math.PI*2); ctx.strokeStyle='#a96539'; ctx.stroke();
    }
  }
  tile(91,1,9,['#2c211a','#97633f','#312219','#211a17']);
  for (let side=0; side<4; side++) {
    for(let i=-76;i<=76;i+=8) {
      face([[76,i,15],[90,i,9],[90,i+3,9],[76,i+3,15]].map(([x,y,z])=>rotate(x,y,side,z)),'#e2914c','#a26238');
    }
  }
  tile(79,12,25,['#302923','#a97147','#3b2e24','#241e1b']);
  for(let i=-70;i<=70;i+=7) {
    line([[-70,i,25],[70,i,25]],'#514033',.7);
    line([[i,-70,25],[i,70,25]],'#514033',.7);
  }
  tile(61,26,33,['#bb612e','#e39859','#854221','#673d29']);
  tile(57,34,48,['#d98142','#f5af72','#9e5429','#71422d']);
  face(rect(50,48),'#f1a165',null);
  ctx.save();
  const [x,y] = project(0,0,48);
  ctx.transform(.98,.44,-.98,.44,x,y);
  ctx.textAlign='center'; ctx.fillStyle='#302115'; ctx.font='bold 28px monospace';
  ctx.fillText('OOP',0,4); ctx.font='9px monospace'; ctx.fillText('ECE 2310',0,19); ctx.restore();
  path([[348,135],[387,99],[455,99]],'#9a6d4e');
  ctx.font='10px monospace'; ctx.fillStyle='#d09871'; ctx.fillText('PROCESSOR',390,92);
  path([[183,203],[149,241],[67,241]],'#705744');
  ctx.fillStyle='#b4957e'; ctx.fillText('PIN ARRAY',67,234);
}
