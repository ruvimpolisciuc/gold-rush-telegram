import {closet} from './closet2.js?v=32';
export function art(item){
 const {slot,n,color:c}=item,d='#311c43',w='#fff4cf',g='#ffd560',b='#65e4fd';
 const r=(x,y,l,h,f=c)=>'<rect x="'+x+'" y="'+y+'" width="'+l+'" height="'+h+'" fill="'+f+'"/>';
 const path=(p,f=c)=>'<path d="M'+p+'Z" fill="'+f+'"/>';
 const mirror=s=>s+'<g transform="translate(36 0) scale(-1 1)">'+s+'</g>';
 const star=(x,y,f=w)=>r(x-1,y-4,2,8,f)+r(x-4,y-1,8,2,f);
 const ring=(x,y,a,h=a,f=c)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+h+'" fill="none" stroke="'+f+'" stroke-width="2"/>';
 const gem=(x,y,f=c)=>path(x+' '+y+'l4 4 -4 5 -4 -5',f)+r(x-1,y+2,2,2,w);
 let s='',motion='';
 if(item.legendary){
   const frost=n===21, trim=frost?'#b2dcff':'#ff9b27',jewel=frost?'#846cf2':'#ed4057';
   if(slot===0)s=mirror(path('0 -10l7 6 4 -8 7 8v6H2',trim)+r(3,-3,15,5,c)+r(5,-1,3,2,w))+
     path('12 -4l6 -12 6 12 -6 7',c)+gem(18,-10,jewel)+(frost?mirror(star(6,-9)):mirror(r(1,-11,3,3,w)));
   if(slot===1)s=mirror(path('0 23h5l13 6v5l-18 -7',c)+r(6,25,4,2,w))+
     path('11 30l7 -6 7 6 -7 10',trim)+gem(18,27,jewel)+(frost?star(18,32):ring(18,31,6,6,g));
   if(slot===2)s=mirror(path('0 5l17 5v6L7 20 2 15',c)+path('4 10l11 2 -3 4H7',d)+r(7,12,4,2,w))+
     (frost?star(18,9):gem(18,6,jewel));
   if(slot===3){
     s=frost?mirror(path('18 4H2l-13 33 10 -4 5 5 14 -5',trim)+path('4 6l-11 25 9 -3 4 4 9 -4',jewel)+star(-3,24)):
       mirror(path('2 15l-15 -22 1 13 9 10 -9 -5 4 12 12 6',trim)+path('0 15l-11 -17 2 10 12 13',w)+r(-7,17,6,3,c)+gem(-4,14,jewel));
     motion='flutter';
   }
   if(slot===4){
     s=ring(18,14,24,24,trim)+ring(18,14,27,27,c);
     for(let j=0;j<12;j++){const x=18+Math.round(26*Math.cos(j*Math.PI/6)),y=14+Math.round(26*Math.sin(j*Math.PI/6));s+=frost?star(x,y,j%2?c:w):gem(x,y-4,j%2?c:jewel)}
     motion='orbit';
   }
 } else if(slot===0){
 const rim=r(-2,0,40,3),cap=r(5,-6,26,7)+r(9,-9,18,3);
 s=[
 cap+r(17,0,23,4)+r(10,-5,4,4,w),
 cap+r(2,-2,32,4)+rim+r(5,-4,26,2,d),
 cap+r(2,-1,32,4,w)+r(15,-15,6,6,w),
 r(7,-14,22,15)+rim+r(7,-5,22,4,g),
 r(1,-5,31,5)+r(4,-8,24,4)+r(13,-11,3,3,d)+r(5,0,26,3,d),
 cap+rim+mirror(r(-4,-4,5,6))+star(18,-3,d),
 r(0,-2,36,5)+path('1 0l-9 -5v5l6 2 -5 6h5')+mirror(r(8,-1,2,2,w)),
 r(5,-6,26,8)+r(2,-12,32,7)+r(10,-16,16,5)+r(5,-2,26,2,g),
 mirror(path('1 2v-13l12 11')+path('4 0v-6l6 6',w)),
 cap+rim+r(13,-7,10,8,d)+r(15,-6,6,6,w),
 mirror(r(6,-17,6,18)+r(8,-14,2,12,'#ff96af')),
 path('0 1v-8l8 3 10 -10 10 10 8 -3v8')+r(15,-7,6,5,w)+r(17,-2,2,2,w),
 cap+rim+mirror(path('6 -2h-7l-5 -12 6 6h6',w))+r(16,-9,4,12,g),
 r(-2,-5,40,7)+r(4,-9,28,5)+r(10,-12,16,5)+mirror(r(6,-5,5,4,w))+r(17,-10,4,4,w),
 path('3 0l12 -16 11 4 -6 1 11 11')+rim+star(16,-6,g),
 cap+r(1,-10,34,6,w)+rim+star(18,-5,g),
 mirror(path('0 2v-12l7 7 5 -10 6 12v3'))+gem(18,-10,w),
 ring(18,-10,15,4)+star(30,-12),
 mirror(path('3 2l-4 -8 3 -10 3 9 6 9')+r(3,-5,2,4,g)),
 path('2 2v-13l8 7 8 -10 8 10 8 -7v13')+r(2,0,32,3,w)+gem(18,-7,'#ff4545')
 ][n];
 }
 if(!item.legendary&&slot===1){
 const band=r(3,25,30,4),chain=mirror(path('2 24h5l11 7v3l-16 -7',g));
 s=[
 path('13 25h10l-3 5 3 7 -5 4 -5 -4 3 -7')+r(15,26,6,2,w),
 mirror(path('6 23l12 4v3l-12 4'))+r(16,25,4,6,w),
 band+r(2,28,6,11)+r(2,34,6,2,w),
 mirror([0,1,2,3].map(i=>r(3+i*4,25+i,4,4,i%2?c:w)).join('')),
 path('1 24h34l-17 12')+r(12,27,12,2,w),
 mirror(path('0 24h9l9 6v5l-16 -7'))+r(16,29,4,8,w),
 ring(18,22,19,8,d)+mirror(r(-3,17,6,10)+r(-1,19,2,6,w)),
 band+r(12,28,12,10,w)+r(14,30,8,3)+r(14,34,5,1,d),
 mirror(path('4 22l14 5 -8 11 -1 -6 -5 -1'))+gem(18,24,g),
 band+path('14 27h8l4 8h-16',g)+r(16,35,4,2,w),
 chain+r(13,29,10,9,g)+star(18,33,c),
 chain+star(18,33),
 band+r(23,24,9,8)+r(25,22,5,12)+r(26,26,3,3,g),
 path('0 23l9 4 9 -2 9 2 9 -4 -4 9 -6 -1 -8 7 -8 -7 -6 1')+r(13,28,10,4,w),
 mirror(ring(6,26,4,2)+ring(13,29,4,2)+ring(18,31,3,2,g)),
 chain+path('18 28l-2 6 7 2 -5 3 -6 -4 1 -5'),
 chain+gem(18,29)+mirror(gem(9,26,w)),
 band+star(18,32,g)+gem(18,28),
 band+path('8 26l4 9 4 -4 3 10 5 -8 4 1 1 -8',g),
 chain+path('11 29h5l2 2 2 -2h5v5l-7 6 -7 -6')+r(13,30,3,2,w)
 ][n];
 }
 if(!item.legendary&&slot===2){
 const bar=r(1,9,34,2),lens=r(3,9,13,8,d)+r(5,10,4,2,w);
 s=[
 mirror(ring(10,13,6))+r(16,12,4,2),
 mirror(r(3,8,13,10)+r(5,10,9,6,d)+r(7,11,3,2,w))+bar,
 ring(26,13,6)+r(31,16,1,11,g),
 path('0 3l32 15v2l-32 -15',d)+r(18,9,12,9,d)+r(20,10,7,2),
 bar+mirror(lens+r(6,16,7,3)),
 mirror(path('0 6l17 5 -3 7h-10')+r(6,12,7,3,d)),
 r(2,9,32,9,w)+r(4,10,12,7,'#fa4559')+r(20,10,12,7,b),
 r(-1,7,38,12,d)+mirror(path('4 10l11 3v2h-9')),
 bar+r(2,8,32,10)+r(5,10,26,6,d)+mirror(r(6,11,6,2,b)),
 mirror(ring(9,12,7)+ring(9,12,4,4,b))+bar,
 mirror(lens)+r(11,20,14,3,d)+r(16,14,4,6,g),
 ring(10,13,7)+star(10,13)+r(18,12,18,2),
 mirror(path('3 9h5l2 2 2 -2h5v5l-7 6 -7 -6')),
 bar+mirror(lens+r(5,10,2,2,w)+r(7,12,2,2,w)+r(9,10,2,2,w)+r(11,12,2,2,w)),
 r(0,8,36,10,d)+r(3,11,30,4)+r(8,11,9,1,w),
 mirror(path('8 6h8l-6 6h5l-10 9 3 -7h-5')),
 mirror(star(10,13,c)+r(9,12,2,2,w)),
 r(-4,12,44,3)+r(-1,13,38,1,w),
 ring(18,12,19,7)+r(1,11,34,1)+r(5,15,26,1),
 mirror(path('0 6l17 4 1 10 -15 -3')+r(5,11,9,4,d)+r(6,11,4,1,w))
 ][n];
 }
 if(!item.legendary&&slot===3){
 const wing=mirror;
 s=[
 r(-6,9,48,20)+wing(r(-5,14,5,3,g)+r(-4,19,4,6,d)),
 path('1 16h34l10 22 -12 -3 -8 3 -7 -3 -9 3 -8 -3 -10 3'),
 r(34,-9,2,36,w)+path('36 -9h12l-4 4 4 5h-12'),
 path('29 26l8 -31h1l-7 31',w)+r(32,-14,12,10)+r(34,-16,8,14)+r(34,-12,3,3,w),
 r(17,-7,2,14)+wing(path('18 -4l-13 -9h9l4 4')),
 path('-6 25l43 -24 4 6 -43 24',w)+r(-5,23,6,7)+r(36,1,6,7),
 wing(r(-6,8,8,19)+path('-6 8l4 -7 4 7',w)+path('-5 27h6l-3 11',g)),
 path('-8 -4l12 -7h28l12 7v3h-52')+r(17,-12,2,25,w)+r(6,-8,23,3,w),
 wing(ring(-3,9,7,10)+ring(-2,24,6,5,w)),
 wing(r(-6,1,2,16,g)+r(-10,11,10,13)+r(-8,13,6,8,w)),
 wing(path('0 2l-12 23h13')+r(-10,26,14,3,g)),
 wing(path('2 11l-12 -10v23l4 -5 3 3 5 -2')),
 wing(gem(-5,4)+gem(-8,14,w)+gem(-5,24)),
 r(16,-9,4,10,d)+r(-5,-9,46,3)+r(15,-11,6,6,g),
 wing(path('2 26l-13 -5 5 -1 -6 -7 7 1 -6 -12 15 11')+r(-5,15,4,3,w)),
 wing(path('4 30l-15 -12 7 2 -7 -21 8 9 1 -15 7 25')),
 wing(ring(-4,9,7,12)+ring(-4,25,6,5)+star(-6,9)),
 wing(r(-7,13,11,3)+gem(-7,9,g)+r(-8,5,2,5,b)),
 wing(path('2 25l-6 -6 -8 8 2 -22 7 -7 -1 9 9 7')+r(-8,9,2,10,w)),
 wing(path('1 31l-12 -12 6 1 -7 -14 6 3 -3 -14 12 14')+path('1 25l-8 -11 5 4 -2 -10 6 5',g))
 ][n];
 motion='flutter';
 }
 if(!item.legendary&&slot===4){
 const dots=(amount,style)=>Array.from({length:amount},(_,i)=>{
  const a=i*6.283/amount+.2*n,x=Math.round(18+Math.cos(a)*25),y=Math.round(14+Math.sin(a)*21);
  return style===1?star(x,y,i%2?w:c):style===2?gem(x,y-3):r(x,y,2+i%3,2+(i%2)*3,i%3?c:w);
 }).join('');
 s=[ring(18,15,22),ring(18,15,24,19),ring(18,15,21)+ring(18,15,25),
 ring(18,15,26,18)+mirror(r(-8,12,3,6,w)),dots(6,0)+ring(18,15,23),
 dots(9,0),dots(17,0),dots(8,1),mirror([0,1,2].map(i=>r(-5-i*3,2+i*8,2,7)).join('')),
 dots(5,1)+dots(7,0),dots(11,1),ring(18,12,27,21)+dots(3,2),
 ring(18,15,24)+ring(20,14,23,23,g),mirror(path('-10 30l3 -29 2 18 5 -26v39')),
 ring(18,14,28,10)+ring(18,14,25,14,w),
 mirror(path('-3 -4l-8 19 6 -2 -4 16 11 -22 -6 2')),
 mirror(path('3 36l-13 -8 3 -22 4 9 3 -17 6 25')+r(-6,20,3,9,g)),
 dots(13,2),dots(12,0)+dots(5,2)+ring(18,14,22,17,w),
 ring(18,14,22)+dots(14,1)][n];
 motion=n<5?'pulse':n===8||n===13||n===15||n===16?'flare':'orbit';
 }
 return '<svg class="wearArt '+motion+'" viewBox="-14 -18 64 66" aria-hidden="true" style="--tint:'+c+';--speed:'+(4+n%6)+'s" shape-rendering="crispEdges"><g>'+s+'</g></svg>';
}
export function clothesMarkup(outfit){
 return [4,3,0,2,1].map(slot=>{
  const item=closet.find(i=>i.slot===slot&&i.key===outfit?.[slot]);
  return item?'<span class="layer layer'+slot+'" style="--glow:'+item.color+'">'+art(item)+'</span>':'';
 }).join('');
}
