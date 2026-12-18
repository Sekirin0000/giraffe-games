const $ = id => document.getElementById(id)
const svg = body => '<svg aria-hidden="true" viewBox="0 0 80 80">'+body+'</svg>'
function giraffe(i){
  const fur=i?'#57b5da':'#ffb62c', spot=i?'#216681':'#aa5625'
  return svg(`<g stroke="#392e26" stroke-width="3" stroke-linejoin="round" fill="${fur}">
    <path d="M29 26L24 10M51 26L56 10" stroke-width="5"/>
    <circle cx="24" cy="9" r="5" fill="${spot}"/><circle cx="56" cy="9" r="5" fill="${spot}"/>
    <path d="M24 29Q15 16 3 21Q4 39 22 38M56 29Q65 16 77 21Q76 39 58 38"/>
    <rect x="16" y="18" width="48" height="54" rx="21"/>
    <path fill="${spot}" stroke="none" d="M32 21Q40 39 48 21Q40 18 32 21M18 39q15 6 0 12M62 39q-15 6 0 12"/>
    <rect x="13" y="47" width="54" height="27" rx="14" fill="#ffe3b4"/>
    <circle cx="29" cy="39" r="2"/><circle cx="51" cy="39" r="2"/>
    <path d="M27 56v3M53 56v3M35 64q5 5 10 0" fill="none" stroke-linecap="round"/></g>`)
}
function leaves(n){
  return svg([[],[-5],[-35,33],[-54,0,54]][n].map((a,j)=>
    `<g transform="rotate(${a} 36 54)"><path fill="${['#32724b','#72a447','#498d53'][j]}" d="M36 54Q11 36 36 10Q60 36 36 54"/><path stroke="#f9f2bc" stroke-width="2" d="M36 55V26"/></g>`).join(''))+'<small>'+n+'</small>'
}
function moves(s,i){
  const from=s.pos[i], result=[]
  for(const d of [-5,5,-1,1]){
    for(let k=1;k<=2;k++){
      const p=from+d*k
      if(!s.cells[p] || (Math.abs(d)===1 && Math.floor(from/5)!==Math.floor(p/5))) break
      result.push(p)
    }
  }
  return result
}
function play(s,p){
  const i=s.turn
  s.score[i]+=s.cells[p]
  s.cells[p]=0
  s.pos[i]=p
  s.turn=1-i
  s.pass=!moves(s,s.turn).length
  if(s.pass) s.turn=i
  s.over=s.pass && !moves(s,i).length
}
function evaluate(s,depth){
  const diff=s.score[1]-s.score[0]
  if(s.over) return Math.sign(diff)*100+diff
  if(!depth) return diff+.35*(moves(s,1).length-moves(s,0).length)
  const scores=moves(s,s.turn).map(p=>forecast(s,p,depth-1))
  return s.turn?Math.max(...scores):Math.min(...scores)
}
function forecast(s,p,depth){
  const next={turn:s.turn,pos:s.pos.slice(),score:s.score.slice(),cells:s.cells.slice()}
  play(next,p)
  return evaluate(next,depth)
}
let state,computer,timer
function start(cpu){
  clearTimeout(timer)
  computer=cpu
  $('solo').setAttribute('aria-pressed',cpu)
  $('duo').setAttribute('aria-pressed',!cpu)
  const half=Array.from({length:11},()=>1+Math.floor(Math.random()*3))
  state={pos:[20,4],score:[0,0],turn:0,cells:[...half,3,...half.reverse()]}
  state.cells.splice(4,0,0)
  state.cells.splice(20,0,0)
  render()
}
function render(){
  const s=state,i=s.turn,names=computer?['あなた','CPU']:['黄キリン','青キリン']
  const ai=computer && i===1 && !s.over
  ;['left','right'].forEach((id,j)=>{
    $(id).innerHTML=giraffe(j)+names[j]+'<strong>'+s.score[j]+'</strong>'
    $(id).classList.toggle('active',!s.over && i===j)
  })
  const diff=s.score[0]-s.score[1]
  $('status').textContent=s.over?(diff?names[diff>0?0:1]+'の勝ち！':'引き分け！'):
    (s.pass?names[1-i]+'はパス。':'')+(ai?'CPUが考え中…':names[i]+'の番。黄緑のマスを選ぼう')
  const choices=moves(s,i)
  $('board').replaceChildren(...s.cells.map((n,p)=>{
    const b=document.createElement('button'),j=s.pos.indexOf(p)
    b.disabled=ai || !choices.includes(p)
    b.className=j>=0?(j?'piece blue':'piece'):!n?'gone':b.disabled?'':'move'
    b.innerHTML=j>=0?giraffe(j):n?leaves(n):'·'
    b.setAttribute('aria-label',Math.floor(p/5+1)+'行'+(p%5+1)+'列 '+(j>=0?names[j]:n?n+'点':'通行不可'))
    b.onclick=()=>{play(s,p);render()}
    return b
  }))
  if(ai) timer=setTimeout(()=>{
    const best=choices.map(p=>({p,value:forecast(s,p,3)})).sort((a,b)=>b.value-a.value)[0]
    play(s,best.p)
    render()
  },650)
}
$('help').onclick=()=>$('rules').showModal()
$('again').onclick=()=>start(computer)
$('solo').onclick=()=>{if(!computer) start(true)}
$('duo').onclick=()=>{if(computer) start(false)}
start(true)
