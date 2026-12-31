// Original 5x7 bitmap font, drawn pixel by pixel so it stays crisp when upscaled.
const G={A:'0E11111F111111',B:'1E11111E11111E',C:'0E11101010110E',D:'1E11111111111E',E:'1F10101E10101F',F:'1F10101E101010',G:'0E11101711110F',H:'1111111F111111',I:'0E04040404040E',J:'0702020202120C',K:'11121418141211',L:'1010101010101F',M:'111B1515111111',N:'11111915131111',O:'0E11111111110E',P:'1E11111E101010',Q:'0E11111115120D',R:'1E11111E141211',S:'0F10100E01011E',T:'1F040404040404',U:'1111111111110E',V:'11111111110A04',W:'1111111515150A',X:'11110A040A1111',Y:'11110A04040404',Z:'1F01020408101F',
0:'0E11131519110E',1:'040C040404040E',2:'0E11010204081F',3:'1F02040201110E',4:'02060A121F0202',5:'1F101E0101110E',6:'0608101E11110E',7:'1F010204080808',8:'0E11110E11110E',9:'0E11110F01020C','!':'04040404040004',x:'00110A040A1100','%':'18190204081303','-':'0000001F000000','.':'00000000000C0C','/':'00010204081000','+':'0004041F040400',':':'000C0C000C0C00','<':'02040810080402','>':'08040201020408','*':'04041F0E0E1B11','?':'0E110102040004',' ':'00000000000000'};
const cache=new Map();
export function textSprite(str,s=1,{top='#fff',bottom=top,outline='#1a0033',shadow=null,bold=false}={}){
  const key=[str,s,top,bottom,outline,shadow,bold].join('|'); if(cache.has(key)) return cache.get(key);
  const adv=(bold?7:6)*s, pad=s+1, w=str.length*adv+pad*2, h=7*s+pad*2+(shadow?s:0);
  const c=document.createElement('canvas'); c.width=w; c.height=h; const x=c.getContext('2d');
  const px=[]; [...str].forEach((ch,i)=>{const g=G[ch]||G[' ']; for(let r=0;r<7;r++){const b=parseInt(g.substr(r*2,2),16); for(let k=0;k<5;k++) if(b>>(4-k)&1){px.push([i*adv+k*s,r*s,r]); if(bold) px.push([i*adv+(k+1)*s,r*s,r]);}}});
  const o=Math.max(1,s>2?2:1);
  if(shadow){x.fillStyle=shadow; for(const[a,b]of px) x.fillRect(pad+a-o,pad+b-o+s,s+2*o,s+2*o);}
  if(outline){x.fillStyle=outline; for(const[a,b]of px) x.fillRect(pad+a-o,pad+b-o,s+2*o,s+2*o);}
  for(const[a,b,r]of px){x.fillStyle=r<3?top:(r===3?'#ffffff':bottom); if(top===bottom) x.fillStyle=top; x.fillRect(pad+a,pad+b,s,s);}
  cache.set(key,c); return c;
}
export function text(ctx,str,x,y,s,opt={}){
  const c=textSprite(str,s,opt); const k=opt.zoom||1, w=Math.round(c.width*k), h=Math.round(c.height*k);
  const dx=opt.align==='left'?x:opt.align==='right'?x-w:x-w/2;
  ctx.globalAlpha=opt.alpha??1; ctx.drawImage(c,Math.round(dx),Math.round(y-h/2),w,h); ctx.globalAlpha=1;
}
