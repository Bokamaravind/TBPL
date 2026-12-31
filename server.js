// const http=require('http'),fs=require('fs'),path=require('path');
// const {Server}=require('socket.io');
// const web=http.createServer((q,r)=>{r.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});r.end(fs.readFileSync(path.join(__dirname,'public','index.html')))});
// const io=new Server(web);
// const TEAMS=['CSK','RCB','SRH'],SIZE=9,PURSE=8000,TIMER=10000; // money is in lakhs: 100 = 1 cr
// const AR='All Rounder',BAT='Batting All Rounder',BOWL='Bowling All Rounder',WK='Wicket Keeper Batter',B='Batter',BW='Bowler';
// const A=[['Tharun',AR],['Balu',BAT],['Chanti',AR],['Sharath',BAT],['Ganesh',AR],['Shankar',BAT],['Nagesh',AR],['Venu',BOWL],['Negendra (Babai)',BAT],['Sudheer',BOWL]];
// const Bs=[['Ravi',WK],['Anil',AR],['Sandeep',BOWL],['Subbu',BOWL],['Summy',AR],['Yash',BW],['Kanna',B],['Bapuni',BW],['Mahesh',B],['Aravind',BOWL],['Anushman',BW],['Bumrah',BW],['Chintu',B],['Himesh',B],['Ravindra',BOWL],['Karunya',BW],['Suresh',B]];
// const rooms={};
// const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
// const shuffle=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);
// function player([name,role],cat){
//   const bats=role!==BW,bowls=role!==B&&role!==WK,up=cat==='A'?10:0;
//   const s={matches:rnd(12,48)};
//   if(bats){s.runs=rnd(150,600)+up*25;s['strike rate']=rnd(110,165)+up}
//   if(bowls){s.wickets=rnd(8,35)+up;s.economy=(rnd(58,95)-up)/10}
//   if(role===WK)s.dismissals=rnd(10,30);
//   return {name,role,cat,base:cat==='A'?200:100,rating:rnd(60,85)+up,stats:s};
// }
// const step=v=>v<500?25:v<1000?50:100;
// const nextPrice=r=>r.leader?r.bid+step(r.bid):r.cur.base;
// // highest bid allowed: keep enough money back to fill the remaining slots
// function maxBid(r,t){
//   const T=r.teams[t],need=SIZE-T.squad.length;
//   if(!need)return 0;
//   const cheap=[...r.queue,...r.unsold].map(p=>p.base).sort((a,b)=>a-b);
//   return T.purse-cheap.slice(0,need-1).reduce((a,b)=>a+b,0);
// }
// const canBid=(r,t)=>r.status==='bidding'&&r.leader!==t&&nextPrice(r)<=maxBid(r,t);
// function view(r){
//   return {code:r.code,solo:r.solo,phase:r.phase,status:r.status,humans:Object.keys(r.users),host:r.host,
//     teams:Object.fromEntries(TEAMS.map(t=>[t,{...r.teams[t],max:maxBid(r,t)}])),
//     cur:r.cur,bid:r.bid,leader:r.leader,next:r.cur?nextPrice(r):0,left:Math.max(0,r.ends-Date.now()),
//     upcoming:r.queue,unsold:r.unsold,logs:r.logs,round:r.round};
// }
// const send=r=>io.to(r.code).emit('state',view(r));
// function arm(r){
//   clearTimeout(r.timer);clearTimeout(r.bot);
//   r.ends=Date.now()+TIMER;
//   r.timer=setTimeout(()=>hammer(r),TIMER);
//   const bots=TEAMS.filter(t=>!r.users[t]&&canBid(r,t)&&nextPrice(r)<=r.values[t]);
//   if(bots.length)r.bot=setTimeout(()=>place(r,bots[rnd(0,bots.length-1)]),rnd(1500,6000));
// }
// function place(r,t){
//   if(!canBid(r,t))return;
//   r.bid=nextPrice(r);r.leader=t;arm(r);send(r);
// }
// function sell(r,p,t,price,how){
//   r.teams[t].squad.push({...p,price});r.teams[t].purse-=price;r.sold++;
//   r.logs.unshift({name:p.name,type:'sold',team:t,price,how,round:r.round});
// }
// function hammer(r){
//   clearTimeout(r.timer);clearTimeout(r.bot);
//   if(r.leader){sell(r,r.cur,r.leader,r.bid);r.status='sold'}
//   else{r.unsold.push(r.cur);r.logs.unshift({name:r.cur.name,type:'unsold',round:r.round});r.status='unsold'}
//   send(r);
//   r.timer=setTimeout(()=>next(r),3000);
// }
// function finish(r){r.phase='done';r.cur=null;r.status='done';send(r)}
// function next(r){
//   if(!r.queue.length){
//     if(!r.unsold.length)return finish(r);
//     if(r.round>1&&!r.sold){ // a whole re-auction with no sale: fill empty slots so the game can end
//       for(const p of r.unsold){
//         const t=TEAMS.filter(t=>r.teams[t].squad.length<SIZE).sort((a,b)=>r.teams[b].purse-r.teams[a].purse)[0];
//         if(t)sell(r,p,t,Math.min(p.base,r.teams[t].purse),'auto');
//       }
//       r.unsold=[];return finish(r);
//     }
//     r.queue=shuffle(r.unsold);r.unsold=[];r.round++;r.sold=0;
//   }
//   r.cur=r.queue.shift();r.bid=0;r.leader=null;r.status='bidding';
//   // what each AI team is willing to pay for this player
//   r.values=Object.fromEntries(TEAMS.map(t=>[t,Math.round((r.cur.rating-55)*(r.cur.cat==='A'?30:22)*(rnd(60,140)/100))]));
//   if(r.round>1)TEAMS.forEach(t=>r.values[t]=Math.max(r.values[t],r.cur.base));
//   arm(r);send(r);
// }
// function start(r){
//   r.phase='live';
//   r.queue=[...shuffle(A.map(p=>player(p,'A'))),...shuffle(Bs.map(p=>player(p,'B')))];
//   next(r);
// }
// const token=()=>Math.random().toString(36).slice(2,12);
// io.on('connection',s=>{
//   const enter=(r,t,cb)=>{s.join(r.code);s.data={code:r.code,team:t};cb({code:r.code,team:t,token:r.users[t]});send(r)};
//   s.on('create',({team,solo}={},cb)=>{
//     if(!TEAMS.includes(team)||typeof cb!=='function')return;
//     let code;do code=token().slice(0,5).toUpperCase();while(rooms[code]);
//     const r=rooms[code]={code,solo:!!solo,host:team,users:{[team]:token()},phase:'lobby',status:'lobby',queue:[],unsold:[],logs:[],round:1,sold:0,ends:0,
//       teams:Object.fromEntries(TEAMS.map(t=>[t,{purse:PURSE,squad:[]}]))};
//     setTimeout(()=>{clearTimeout(r.timer);clearTimeout(r.bot);delete rooms[code]},6*3600e3);
//     enter(r,team,cb);
//     if(solo)start(r);
//   });
//   s.on('join',({team,code}={},cb)=>{
//     if(typeof cb!=='function')return;
//     const r=rooms[String(code).toUpperCase()];
//     if(!r||r.solo)return cb({error:'Room not found. Check the code.'});
//     if(r.phase!=='lobby')return cb({error:'This auction has already started.'});
//     if(!TEAMS.includes(team)||r.users[team])return cb({error:'That team is taken. Pick another team.'});
//     r.users[team]=token();enter(r,team,cb);
//   });
//   s.on('rejoin',({code,token:k}={},cb)=>{
//     const r=rooms[code],t=r&&TEAMS.find(t=>r.users[t]===k);
//     if(typeof cb!=='function')return;
//     t?enter(r,t,cb):cb({error:'gone'});
//   });
//   s.on('start',()=>{const r=rooms[s.data.code];if(r&&r.phase==='lobby'&&s.data.team===r.host)start(r)});
//   s.on('bid',price=>{const r=rooms[s.data.code];if(r&&r.phase==='live'&&price===nextPrice(r))place(r,s.data.team)});
// });
// web.listen(process.env.PORT||3000,()=>console.log('TBPL running: http://localhost:'+(process.env.PORT||3000)));

const http=require('http'),fs=require('fs'),path=require('path');
const {Server}=require('socket.io');
const web=http.createServer((q,r)=>{r.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});r.end(fs.readFileSync(path.join(__dirname,'public','index.html')))});
const io=new Server(web);
// settings for each mode: team names, players per team, purse, players left out
const MODES={3:{teams:['CSK','RCB','SRH'],size:9,purse:6000,skip:[]},5:{teams:['CSK','RCB','SRH','MI','KKR'],size:5,purse:4000,skip:['Sudheer','Suresh']}};
const TIMER=10000; // money is in lakhs: 100 = 1 cr
const AR='All Rounder',BAT='Batting All Rounder',BOWL='Bowling All Rounder',WK='Wicket Keeper Batter',B='Batter',BW='Bowler';
const A=[['Tharun',AR],['Balu',BAT],['Chanti',AR],['Sharath',BAT],['Ganesh',AR],['Shankar',BAT],['Nagesh',AR],['Venu',BOWL],['Negendra (Babai)',BAT],['Sudheer',BOWL]];
const Bs=[['Ravi',WK],['Anil',AR],['Sandeep',BOWL],['Subbu',BOWL],['Summy',AR],['Yash',BW],['Kanna',B],['Bapuni',BW],['Mahesh',B],['Aravind',BOWL],['Anushman',BW],['Bumrah',BW],['Chintu',B],['Himesh',B],['Ravindra',BOWL],['Karunya',BW],['Suresh',B]];
const rooms={};
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const shuffle=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);
function player([name,role],cat){
  const bats=role!==BW,bowls=role!==B&&role!==WK,up=cat==='A'?10:0;
  const s={matches:rnd(12,48)};
  if(bats){s.runs=rnd(150,600)+up*25;s['strike rate']=rnd(110,165)+up}
  if(bowls){s.wickets=rnd(8,35)+up;s.economy=(rnd(58,95)-up)/10}
  if(role===WK)s.dismissals=rnd(10,30);
  return {name,role,cat,base:cat==='A'?200:100,rating:rnd(60,85)+up,stats:s};
}
const step=v=>v<500?25:v<1000?50:100;
const nextPrice=r=>r.leader?r.bid+step(r.bid):r.cur.base;
// highest bid allowed: keep enough money back to fill the remaining slots
function maxBid(r,t){
  const T=r.teams[t],need=r.size-T.squad.length;
  if(!need)return 0;
  const cheap=[...r.queue,...r.unsold].map(p=>p.base).sort((a,b)=>a-b);
  return T.purse-cheap.slice(0,need-1).reduce((a,b)=>a+b,0);
}
const canBid=(r,t)=>r.status==='bidding'&&r.leader!==t&&nextPrice(r)<=maxBid(r,t);
function view(r){
  return {code:r.code,solo:r.solo,phase:r.phase,status:r.status,humans:Object.keys(r.users),host:r.host,
    size:r.size,teams:Object.fromEntries(Object.keys(r.teams).map(t=>[t,{...r.teams[t],max:maxBid(r,t)}])),
    cur:r.cur,bid:r.bid,leader:r.leader,next:r.cur?nextPrice(r):0,left:Math.max(0,r.ends-Date.now()),
    upcoming:r.queue,unsold:r.unsold,logs:r.logs,round:r.round};
}
const send=r=>io.to(r.code).emit('state',view(r));
function arm(r){
  clearTimeout(r.timer);clearTimeout(r.bot);
  r.ends=Date.now()+TIMER;
  r.timer=setTimeout(()=>hammer(r),TIMER);
  const bots=Object.keys(r.teams).filter(t=>!r.users[t]&&canBid(r,t)&&nextPrice(r)<=r.values[t]);
  if(bots.length)r.bot=setTimeout(()=>place(r,bots[rnd(0,bots.length-1)]),rnd(1500,6000));
}
function place(r,t){
  if(!canBid(r,t))return;
  r.bid=nextPrice(r);r.leader=t;arm(r);send(r);
}
function sell(r,p,t,price,how){
  r.teams[t].squad.push({...p,price});r.teams[t].purse-=price;r.sold++;
  r.logs.unshift({name:p.name,type:'sold',team:t,price,how,round:r.round});
}
function hammer(r){
  clearTimeout(r.timer);clearTimeout(r.bot);
  if(r.leader){sell(r,r.cur,r.leader,r.bid);r.status='sold'}
  else{r.unsold.push(r.cur);r.logs.unshift({name:r.cur.name,type:'unsold',round:r.round});r.status='unsold'}
  send(r);
  r.timer=setTimeout(()=>next(r),3000);
}
function finish(r){r.phase='done';r.cur=null;r.status='done';send(r)}
function next(r){
  if(!r.queue.length){
    if(!r.unsold.length)return finish(r);
    if(r.round>1&&!r.sold){ // a whole re-auction with no sale: fill empty slots so the game can end
      for(const p of r.unsold){
        const t=Object.keys(r.teams).filter(t=>r.teams[t].squad.length<r.size).sort((a,b)=>r.teams[b].purse-r.teams[a].purse)[0];
        if(t)sell(r,p,t,Math.min(p.base,r.teams[t].purse),'auto');
      }
      r.unsold=[];return finish(r);
    }
    r.queue=shuffle(r.unsold);r.unsold=[];r.round++;r.sold=0;
  }
  r.cur=r.queue.shift();r.bid=0;r.leader=null;r.status='bidding';
  // what each AI team is willing to pay for this player
  r.values=Object.fromEntries(Object.keys(r.teams).map(t=>[t,Math.round((r.cur.rating-55)*(r.cur.cat==='A'?30:22)*(rnd(60,140)/100))]));
  if(r.round>1)Object.keys(r.teams).forEach(t=>r.values[t]=Math.max(r.values[t],r.cur.base));
  arm(r);send(r);
}
function start(r){
  r.phase='live';
  const pool=(list,cat)=>shuffle(list.filter(p=>!r.skip.includes(p[0])).map(p=>player(p,cat)));
  r.queue=[...pool(A,'A'),...pool(Bs,'B')];
  next(r);
}
const token=()=>Math.random().toString(36).slice(2,12);
io.on('connection',s=>{
  const enter=(r,t,cb)=>{s.join(r.code);s.data={code:r.code,team:t};cb({code:r.code,team:t,token:r.users[t]});send(r)};
  s.on('create',({team,solo,mode}={},cb)=>{
    const M=MODES[mode]||MODES[3];
    if(!M.teams.includes(team)||typeof cb!=='function')return;
    let code;do code=token().slice(0,5).toUpperCase();while(rooms[code]);
    const r=rooms[code]={code,size:M.size,skip:M.skip,solo:!!solo,host:team,users:{[team]:token()},phase:'lobby',status:'lobby',queue:[],unsold:[],logs:[],round:1,sold:0,ends:0,
      teams:Object.fromEntries(M.teams.map(t=>[t,{purse:M.purse,squad:[]}]))};
    setTimeout(()=>{clearTimeout(r.timer);clearTimeout(r.bot);delete rooms[code]},6*3600e3);
    enter(r,team,cb);
    if(solo)start(r);
  });
  s.on('join',({team,code}={},cb)=>{
    if(typeof cb!=='function')return;
    const r=rooms[String(code).toUpperCase()];
    if(!r||r.solo)return cb({error:'Room not found. Check the code.'});
    if(r.phase!=='lobby')return cb({error:'This auction has already started.'});
    if(!r.teams[team]||r.users[team])return cb({error:'That team is not free in this room. Pick another team.'});
    r.users[team]=token();enter(r,team,cb);
  });
  s.on('rejoin',({code,token:k}={},cb)=>{
    const r=rooms[code],t=r&&Object.keys(r.teams).find(t=>r.users[t]===k);
    if(typeof cb!=='function')return;
    t?enter(r,t,cb):cb({error:'gone'});
  });
  s.on('start',()=>{const r=rooms[s.data.code];if(r&&r.phase==='lobby'&&s.data.team===r.host)start(r)});
  s.on('bid',price=>{const r=rooms[s.data.code];if(r&&r.phase==='live'&&price===nextPrice(r))place(r,s.data.team)});
});
web.listen(process.env.PORT||3000,()=>console.log('TBPL running: http://localhost:'+(process.env.PORT||3000)));