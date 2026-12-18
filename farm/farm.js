const names=['こむぎ','あおば','ひなた','すみれ']
const tiles=['空き地','母屋','麦畑','果樹園','牧場','池'], icons=['＋','🏡','🌾','🍎','🐑','💧']
const cards=[['パン職人','収穫時、麦畑があれば食料＋２'],['庭師','果樹園１つにつき＋２点'],['羊飼い','羊１頭につき＋１点'],['製材所','伐採の木材＋２'],['石工','採石の石材＋２'],['直売所','出荷の得点＋３']]
const jobs=[
 ['🪵','伐採','木材＋４'],['🪨','採石','石材＋３'],['🥖','買い出し','食料＋５'],
 ['🌾','麦畑','木１・収穫２',2],['🍎','果樹園','木２ 石１',3],['💧','池','石２・隣接効果',5],
 ['🐑','牧場','木３・羊＋２',4],['🏡','家族を増やす','木３ 石２'],['📦','出荷','食料４ → ７点'],
 ['🎴','職業・設備','木１・１枚選ぶ'],['🧺','日雇い','木１ 食料２']]
const key='giraffeFarm1'
let g,pick=-1,view,timer,saved=true
function fresh(h,b){
 return {r:1,t:0,used:{},log:[],end:false,players:Array.from({length:h+b},(_,i)=>({
 name:names[i]+(i>=h?' CPU':''),cpu:i>=h,w:3,s:1,f:4,n:2,left:2,sheep:0,bonus:0,c:[],land:Array.from({length:12},(_,j)=>j===5?1:0)
 }))}
}
function begin(){
 const h=+humans.value,b=+bots.value
 if(h+b>4)return alert('合計４人まで選べます')
 setup.close();g=fresh(h,b);refresh()
}
const count=(p,k)=>p.land.filter(x=>x===k).length
const has=(p,k)=>p.c.includes(k)
const wet=(p,j)=>[j-4,j+4,j%4?j-1:-1,j%4<3?j+1:-1].some(x=>p.land[x]===5)
const water=p=>p.land.reduce((a,k,j)=>a+Number((k===2||k===3)&&wet(p,j)),0)
const crop=p=>count(p,2)*2+count(p,3)+water(p)+(has(p,0)&&count(p,2)?2:0)
const score=p=>p.bonus+p.n*3+p.c.length*2+p.sheep*(2+has(p,2))+Math.floor((p.w+p.s+p.f)/3)+water(p)+p.land.reduce((a,k)=>a+[0,0,2,4+2*has(p,1),2,1][k],0)
function options(p){
 const free=count(p,0)>0
 return [true,true,true,free&&p.w>=1,free&&p.w>=2&&p.s>=1,free&&p.s>=2,free&&p.w>=3,p.n<3&&p.w>=3&&p.s>=2,p.f>=4,p.w>=1&&p.c.length<cards.length,true].map((ok,j)=>ok&&g.used[j]===undefined)
}
function act(j,x){
 const p=g.players[g.t],tile=jobs[j][3]
 if(g.end||!options(p)[j]||(tile&&p.land[x]!==0)||(j===9&&(!cards[x]||has(p,x))))return
 if(tile)p.land[x]=tile
 switch(j){
 case 0:p.w+=4+2*has(p,3);break
 case 1:p.s+=3+2*has(p,4);break
 case 2:p.f+=5;break
 case 3:p.w--;break
 case 4:p.w-=2;p.s--;break
 case 5:p.s-=2;break
 case 6:p.w-=3;p.sheep+=2;break
 case 7:p.w-=3;p.s-=2;p.n++;break
 case 8:p.f-=4;p.bonus+=7+3*has(p,5);break
 case 9:p.w--;p.c.push(x);break
 case 10:p.w++;p.f+=2
 }
 if(j!==10)g.used[j]=g.t
 g.log.unshift('R'+g.r+'　'+p.name+'　'+(j===9?cards[x][0]:jobs[j][1]))
 p.left--
 const all=g.players
 if(all.some(q=>q.left)){
 do{g.t=(g.t+1)%all.length}while(!all[g.t].left)
 }else{
 if(g.r%2===0)for(const q of all){
 const food=crop(q)
 q.f+=food-2*q.n
 const loss=Math.max(0,-q.f*3)
 q.bonus-=loss;q.f=Math.max(0,q.f)
 const baby=q.sheep>=2&&q.sheep<count(q,4)*3
 if(baby)q.sheep++
 g.log.unshift('R'+g.r+'　'+q.name+' 収穫＋'+food+' 食費−'+2*q.n+(baby?' 羊＋１':'')+(loss?' 不足−'+loss+'点':''))
 }
 if(g.r===8)g.end=true
 else{g.t=g.r%all.length;g.r++;g.used={};all.forEach(q=>q.left=q.n)}
 }
 refresh()
}
function cpu(){
 const p=g.players[g.t],ok=options(p),need=p.n*2-crop(p)-p.f
 const values=[p.w<2?7:2,p.s<1?6:1,need>0?14:2,crop(p)<p.n*2?10:3,6,4,8, g.r<6?11:2,9,5,need>0?8:1]
 const best=(arr,fn)=>arr.sort((a,b)=>fn(b)-fn(a))[0]
 const j=best(values.map((_,i)=>i).filter(i=>ok[i]),i=>values[i]+Math.random()*.01)
 const x=j===9?best(cards.map((_,i)=>i).filter(i=>!has(p,i)),i=>[2,count(p,3)*2,p.sheep,1,1,3][i]):
 best(p.land.map((_,i)=>i).filter(i=>!p.land[i]),i=>{const q={...p,land:p.land.slice()};q.land[i]=jobs[j][3];return water(q)})
 act(j,x)
}
function refresh(){
 clearTimeout(timer);pick=-1;view=g.t
 try{localStorage.setItem(key,JSON.stringify(g))}catch{saved=false}
 draw()
 if(!g.end&&g.players[g.t].cpu)timer=setTimeout(cpu,850)
}
function choose(j){
 view=g.t
 if(jobs[j][3]||j===9){
 pick=pick===j?-1:j;draw()
 if(pick>=0)document.getElementById(j===9?'cards':'land').scrollIntoView({block:'nearest'})
 }else act(j)
}
function draw(){
 const all=g.players,p=all[view],turn=all[g.t],ok=options(turn),busy=g.end||turn.cpu
 const placing=pick>=0&&pick!==9
 const rank=[...all].sort((a,b)=>score(b)-score(a))
 const result=all.length===1?(score(p)>=60?'目標達成！':'目標まであと'+(60-score(p))+'点'):rank.filter(q=>score(q)===score(rank[0])).map(q=>q.name).join('・')+' の優勝！'
 app.innerHTML=`
 <div class="hero"><b>${g.end?result:'ラウンド '+g.r+' / 8　'+(g.r%2?'🌱 生育期':'🌾 収穫期')}</b><br>
 <span>${g.end?'最終結果　'+rank.map(q=>q.name+' '+score(q)+'点').join(' / '):turn.name+'の番　残り '+turn.left+' 手'+(turn.cpu?'　考え中…':all.length===1?'　目標 60点':'')}</span></div>
 <nav>${all.map((q,i)=>`<button class="${i===view?'current':''}" onclick="view=${i};pick=-1;draw()">${!g.end&&i===g.t?'▶ ':''}${q.name}　${score(q)}点</button>`).join('')}</nav>
 <div class="columns"><article>
 <div class="row"><h2 class="grow">${p.name}の農園</h2>家族 ${p.n}人　🐑 ${p.sheep}頭</div>
 <div class="stock"><span>🪵 木材 ${p.w}</span><span>🪨 石材 ${p.s}</span><span>🥖 食料 ${p.f}</span></div>
 <div id="land">${placing?'<div class="note">'+jobs[pick][1]+'を置く空き地を選択　<button onclick="choose(pick)">取消</button></div>':''}
 <div class="grid land">${p.land.map((k,i)=>`<button class="${k?'built':placing?'open':''}" ${placing&&!k?'onclick="act('+pick+','+i+')"':'disabled'}><i>${icons[k]}</i><small>${tiles[k]}${(k===2||k===3)&&wet(p,i)?' +1':''}</small></button>`).join('')}</div></div>
 ${g.end?'対局終了':`次の収穫　食料 ＋${crop(p)} ／ 消費 ${p.n*2}<small>${p.f+crop(p)<2*p.n?'⚠ 食料があと'+(2*p.n-p.f-crop(p))+'個必要です':'今のままなら食料は足ります'}</small>`}
 <div class="note">出荷・不足の累計　${p.bonus}点</div>
 ${p.c.map(i=>'<p>🎴 '+cards[i][0]+'<small>'+cards[i][1]+'</small></p>').join('')}
 </article><article>
 ${g.end?'<h2>おつかれさまでした！</h2><p>上の名前を押すと各農園を見られます。</p><button class="primary" onclick="setup.showModal()">もう一度遊ぶ</button>':`
 <div class="row"><h2 class="grow">村の仕事</h2><small>${turn.name} が選択</small></div>
 ${pick===9?`<div id="cards">１枚選んで獲得　<button onclick="choose(9)">取消</button><div class="grid">${cards.map(([a,b],i)=>has(turn,i)?'':`<button class="card" onclick="act(9,${i})">${a}<small>${b}</small></button>`).join('')}</div></div>`:''}
 <div class="grid jobs">${jobs.map(([icon,name,desc],j)=>`<button class="${pick===j?'chosen':''}" onclick="choose(${j})" ${busy||!ok[j]?'disabled':''}><i>${icon}</i>${name}<small>${g.used[j]!==undefined?all[g.used[j]].name+' 済':j===0&&has(turn,3)?'木材＋６':j===1&&has(turn,4)?'石材＋５':j===8&&has(turn,5)?'食料４ → 10点':desc}</small></button>`).join('')}</div>
 <small>各仕事は１ラウンドに１回。日雇いは何度でも使えます。</small>`}
 <div class="note">${g.log[0]||'まずは麦畑を選んで、空き地に置こう。'}</div>
 <small>${saved?'自動保存済み':'保存できません。ページを閉じると対局が失われます。'}</small>
 </article></div>
 <details><summary>対局の記録（${g.log.length}）</summary>${g.log.join('<br>')}</details>`
}
try{g=JSON.parse(localStorage.getItem(key))}catch{}
g ||= fresh(1,1)
refresh()
