import {closet} from './closet2.js?v=4926-release1';
export function art(item){
 const {slot,n,color:c}=item,d='#311c43',w='#fff4cf',g='#ffd560',b='#65e4fd';
 const r=(x,y,l,h,f=c)=>'<rect x="'+x+'" y="'+y+'" width="'+l+'" height="'+h+'" fill="'+f+'"/>';
 const path=(p,f=c)=>'<path d="M'+p+'Z" fill="'+f+'"/>';
 const mirror=s=>s+'<g transform="translate(36 0) scale(-1 1)">'+s+'</g>';
 const star=(x,y,f=w)=>r(x-1,y-4,2,8,f)+r(x-4,y-1,8,2,f);
 const ring=(x,y,a,h=a,f=c)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+h+'" fill="none" stroke="'+f+'" stroke-width="2"/>';
 const gem=(x,y,f=c)=>path(x+' '+y+'l4 4 -4 5 -4 -5',f)+r(x-1,y+2,2,2,w);
 let s='',motion='';
 if(item.miningTheme!==undefined){
   const t=item.miningTheme,a=item.accent,metal='#33213f';
   if(slot===0){
     const high=t>=2, crest=4+Math.min(10,t);
     s=mirror(path('0 1l1 -7 4 -3 6 -3 7 2v12H0',metal)+path('2 -1l1 -6 6 -4 8 2v8',c)+r(2,-2,14,2,a))+r(-1,1,38,3,metal)+r(2,0,32,1,w);
     if(high)s+=mirror(path('0 -3l0 -'+crest+' 8 5 5 -8 5 10v5',c)+path('2 -4v-'+Math.max(3,crest-4)+'l5 5 5 -6 4 6v2',a))+gem(18,-crest,a);
     else s+=r(14,-10,8,7,metal)+r(16,-9,4,5,a)+r(17,-8,2,2,w);
     if(t>=6)s+=mirror(gem(7,-7,a)+star(3,-12,w))+gem(18,-15,c);
   }else if(slot===1){
     s=mirror(path('0 24l5 -2 13 7v4l-17 -8',c)+r(5,25,4,2,a))+ring(18,31,7,6,metal)+gem(18,27,a)+r(17,30,2,2,w);
     if(t>=5)s+=mirror(gem(9,26,a));
   }else if(slot===2){
     s=mirror(path('0 7h17v10l-8 4 -8 -3',metal)+path('3 9h12v7l-6 3 -6 -2',c)+r(5,10,8,2,a)+r(6,12,4,1,w))+r(16,12,4,2,a);
     if(t>=7)s+=star(9,13,w)+star(27,13,w);
   }else if(slot===3){
     if(t<2)s=mirror(path('-7 9h12v23h-12l-2 -4',metal)+r(-6,11,8,18,c)+r(-5,12,6,3,a)+r(-4,20,5,7,metal))+r(2,8,32,2,a);
     else{
       const spread=10+t;
       s=mirror(path('5 9l-'+spread+' -'+(6+t)+' 2 12 -3 7 4 12 12 -7 5 1',metal)+path('4 11l-'+(spread-3)+' -'+(4+t)+' 2 10 -2 7 4 6 10 -6',c)+path('2 14l-'+(spread-6)+' -'+Math.max(3,t)+' 3 9 -2 7 9 -6',a));
       for(let j=0;j<3+Math.floor(t/3);j++)s+=mirror(gem(-7-j%3,11+j*5,j%2?a:c));
     }
     motion='flutter';
   }else if(slot===4){
     s=ring(18,15,24+t*.6,23+t*.35,c);
     if(t>=4)s+=ring(18,15,27+t*.45,19+t*.35,a);
     for(let i=0;i<7+t;i++){const angle=i*Math.PI*2/(7+t),x=18+Math.round((25+t*.45)*Math.cos(angle)),y=14+Math.round(24*Math.sin(angle));s+=i%3?star(x,y,i%2?c:a):gem(x,y-3,w)}
     motion=t<3?'pulse':t===4?'flare':'orbit';
   }
 }else if(item.mythic){
   const a=item.accent,j=n-28;
   if(slot===0){
     s=mirror(path('0 2l-4 -12 7 4 4 -7 4 10 7 -7v13',d)+path('1 0l-2 -8 6 4 3 -8 4 9 5 -5v8',c)+r(2,-1,15,2,a))+gem(18,-12,a)+r(0,1,36,3,d);
     s+=[ring(18,-7,13,3,a),mirror(path('5 -2l-6 -15 7 4 4 8',a)),mirror(gem(8,-8,b)),mirror(path('3 -4l-5 -16 9 9 -1 6',a)),star(18,-17,a)+mirror(star(7,-10,c))][j];
   }else if(slot===3){
     s=mirror(path('15 8l-22 -15 2 18 -9 11 4 13 13 -5 12 7 3 -19',d)+path('12 12L-8 1l4 13 -7 9 5 7 9 -4 9 7',c)+path('7 13L-5 6l4 10 -5 8 4 3 8 -5 4 7',a));
     s+=[mirror(ring(-2,16,6,9,a)),mirror(path('-4 19l7 -12 -1 13 5 -3 -5 13',g)),mirror(gem(-1,18,b)+gem(8,26,a)),mirror(path('5 7l-10 14 7 -2 -2 11 11 -17',a)),mirror(star(-4,12,w)+star(5,27,a)+gem(0,20,c))][j];motion='flutter';
   }else if(slot===4){
     s=ring(18,14,26,26,c)+ring(18,14,30,24,a);
     for(let i=0;i<16;i++){const x=18+Math.round(27*Math.cos(i*Math.PI/8)),y=14+Math.round(27*Math.sin(i*Math.PI/8));s+=i%3?star(x,y,i%2?a:c):gem(x,y-3,w)}
     motion=j?'orbit':'pulse';
   }
 } else if(item.theme!==undefined){
   const a=item.accent,j=item.theme;
   const arc=mirror(path('0 0l4 -6 8 -4 6 1v11H0',c));
   const bead=(x,y,f)=>r(x-2,y-2,5,5,d)+r(x-1,y-1,3,3,f)+r(x-1,y-1,1,1,w);
   const band=r(2,24,32,4,c)+r(4,24,28,1,w);
   const glass=mirror(r(2,8,15,11,c)+r(4,10,11,7,d)+r(5,10,5,2,w)+r(10,13,3,2,a))+r(16,11,4,2,c);
   if(slot===0)s=[
     path('1 0l7 -9 12 -8 9 2 10 8 -5 3 -9 -5 9 10')+r(0,-2,36,5,w)+r(34,-8,7,7,w)+r(5,-5,13,3,a),
     mirror(path('1 2l1 -18 13 12v6')+path('4 -1v-10l7 10',a)+r(5,-3,5,3,w))+r(12,-2,12,4,c),
     path('5 -1l9 -17 10 -4 6 6 -9 -1 10 16')+r(0,-2,36,4,a)+r(9,-5,18,3,d)+star(18,-8,g)+gem(30,-18,g),
     mirror(path('0 1l1 -8 6 3 3 -7 4 6 4 -7v13',c)+bead(5,-2,a)+bead(13,-5,w))+gem(18,-6,a),
     r(3,-9,30,8,w)+r(6,-12,24,3,w)+r(1,-3,34,5,a)+r(10,2,16,2,c)+star(18,-6,g),
     arc+r(0,-3,36,4,a)+mirror(r(4,-9,12,7,d)+r(6,-8,8,5,b)+r(6,-8,3,2,w))
   ][j];
   if(slot===1)s=[
     band+r(6,27,8,12,c)+r(6,30,8,3,a)+r(6,36,8,2,w)+r(15,25,13,2,a),
     mirror(path('4 22l14 5v4l-14 5 3 -8',a)+r(7,25,4,2,w)+path('14 29l-4 10 6 -3 2 -6'))+gem(18,24,g),
     mirror(path('0 23h4l14 6v3l-18 -6',g))+ring(18,32,6,6,a)+gem(18,27,c),
     band+mirror(r(12,27,6,6,a)+r(14,32,4,5,c))+r(17,28,3,12,g),
     mirror(path('1 23h8l9 7v5l-17 -9',a)+path('5 24h3l10 7v2',w))+r(15,29,6,6,c)+r(16,30,4,1,w),
     band+path('3 27h30l-12 10 -3 4',a)+r(14,29,9,2,g)
   ][j];
   if(slot===2)s=[
     glass+mirror(r(2,7,14,2,w)+r(3,9,2,4,w))+star(26,7),
     mirror(path('1 6l16 4 -3 9 -9 -1',a)+r(5,11,9,5,d)+r(6,11,4,2,w))+r(16,11,4,2,c),
     r(-1,7,38,12,d)+r(1,9,34,7,c)+r(4,10,28,2,a)+path('22 8h5l-7 8h-5',w),
     ring(25,12,7,7,a)+r(29,17,2,8,g)+r(31,22,2,5,g)+r(21,9,5,2,w),
     r(-2,10,40,4,a)+r(1,6,34,14,c)+r(3,8,30,10,d)+mirror(r(5,9,7,2,b))+r(16,15,4,5,a),
     mirror(ring(10,12,7,7,c)+ring(10,12,5,5,a)+r(7,9,5,2,w))+r(16,11,4,3,g)
   ][j];
   if(slot===3){
     s=[
       path('-9 10h10l12 12 -3 11h-22l-2 -13')+r(-10,11,13,3,g)+path('-9 11l-3 -9 8 4 6 -4 -2 9',a)+star(-6,21),
       mirror(path('4 27l-10 7 -7 -11 5 -19 5 12 6 1')+path('-11 16l3 -12 5 12 -4 -2',w)+r(-8,22,4,5,a)),
       mirror(path('18 5L1 2l-13 36 10 -6 10 5 10 -5',a)+path('3 8l-10 21 12 -3 12 6v-23',c)+star(-3,22)),
       mirror(path('3 13l-16 -20v15l12 10 -11 4v11l16 -9',a)+path('0 13l-10 -12v6l9 9',c)+r(-9,23,5,3,w)),
       mirror(path('2 8l-15 -8 6 20 -5 13 14 -8',a)+path('1 13l-10 -7 6 12 -3 7 8 -5',c)),
       r(31,-9,2,32,d)+r(21,-15,23,10,a)+r(24,-18,17,16,c)+r(20,-12,25,3,w)+r(29,-2,7,5,d)+r(44,-14,4,9,g)
     ][j];motion='flutter';
   }
   if(slot===4){
     for(let i=0;i<12;i++){
       const x=Math.round(18+25*Math.cos(i*Math.PI/6)),y=Math.round(15+24*Math.sin(i*Math.PI/6));
       s+=[star(x,y,i%2?w:b),path(x+' '+y+'l3 -5 3 2 -2 5',i%2?a:c),i%3?star(x,y,a):gem(x,y-4,g),
          r(x,y,3,4,i%2?g:c),ring(x,y,2+i%3,2+i%3,i%2?b:w),i%2?star(x,y,c):r(x,y,2,3,a)][j];
     }
     motion='orbit';
   }
 } else if(item.legendary){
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
 if(item.miningTheme===undefined&&item.theme===undefined&&!item.legendary&&!item.mythic&&slot===1){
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
 if(item.miningTheme===undefined&&item.theme===undefined&&!item.legendary&&!item.mythic&&slot===2){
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
 if(item.miningTheme===undefined&&item.theme===undefined&&!item.legendary&&!item.mythic&&slot===3){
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
 if(item.miningTheme===undefined&&item.theme===undefined&&!item.legendary&&!item.mythic&&slot===4){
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
 return '<svg class="wearArt '+motion+'" viewBox="-14 -18 64 66" aria-hidden="true" style="--tint:'+c+';--speed:'+(4+n%6)+'s" shape-rendering="crispEdges"><g>'+fabric36(item,s)+'</g></svg>';
}
export function clothesMarkup(outfit,all=false){
 return (all?[4,3,1,2,0]:[4,3,0]).map(slot=>{
  const item=closet.find(i=>i.slot===slot&&i.key===outfit?.[slot]);
  return item?'<span class="layer layer'+slot+'" style="--glow:'+item.color+'">'+art(item)+'</span>':'';
 }).join('');
}
// Rasterize the wardrobe's own primitives once per item on a half-unit grid.
const pixelCache=new Map();
function fabric36(item,shapes){
 if(typeof Path2D==='undefined'||typeof document==='undefined')return shapes;
 if(pixelCache.has(item.key))return pixelCache.get(item.key);
 const canvas=document.createElement('canvas'),w=160,h=168;
 canvas.width=w;canvas.height=h;
 const c=canvas.getContext('2d',{willReadFrequently:true});
 c.setTransform(2,0,0,2,44,60);
 const source=new DOMParser().parseFromString('<svg>'+shapes+'</svg>','image/svg+xml');
 function paint(group){
   for(const el of group.children){
     const a=k=>el.getAttribute(k);
     c.fillStyle=a('fill')||'#fff';
     if(el.localName==='g'){
       c.save();c.translate(36,0);c.scale(-1,1);paint(el);c.restore();
     }else if(el.localName==='path')c.fill(new Path2D(a('d')));
     else if(el.localName==='rect')c.fillRect(+a('x'),+a('y'),+a('width'),+a('height'));
     else if(el.localName==='ellipse'){
       c.beginPath();c.ellipse(+a('cx'),+a('cy'),+a('rx'),+a('ry'),0,0,Math.PI*2);
       c.lineWidth=2;c.strokeStyle=a('stroke');c.stroke();
     }
   }
 }
 paint(source.documentElement);
 const frame=c.getImageData(0,0,w,h),src=frame.data.slice(),out=frame.data;
 const solid=i=>src[i+3]>=110;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=(y*w+x)*4;
   if(!solid(i)){
     out[i+3]=0;
     if(item.slot!==4&&(solid(i-4)||solid(i+4)||solid(i-4*w)||solid(i+4*w)))out.set([42,20,56,255],i);
     continue;
   }
   const light=!solid(i-4*w)||!solid(i-4);
   const shadow=!solid(i+4*w)||!solid(i+4);
   const weave=((x+2*y)%7===0?.09:0)-((x+y)%5===0?.055:0);
   const shine=light?37:!solid(i-8*w)?15:0;
   for(let j=0;j<3;j++)out[i+j]=src[i+j]*((shadow?.63:!solid(i+8*w)?.82:1)+weave)+shine;
   out[i+3]=255;
 }
 c.putImageData(frame,0,0);
 const result='<image x="-22" y="-30" width="80" height="84" href="'+canvas.toDataURL()+'"/>';
 pixelCache.set(item.key,result);
 return result;
}
