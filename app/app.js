var histData=[], histOpen=false, currentMode='hh';
var isPopout = window.location.search.toLowerCase().indexOf('popout=1') >= 0;

// ── Mode switch ───────────────────────────────────────────────
document.getElementById('btnHH').addEventListener('click',function(){setMode('hh');});
document.getElementById('btnRG').addEventListener('click',function(){setMode('rg');});
document.getElementById('btnDT').addEventListener('click',function(){setMode('dt');});

function setMode(m){
  currentMode=m;
  var hh=m==='hh', rg=m==='rg', dt=m==='dt';
  document.getElementById('btnHH').className='mtbtn '+(hh?'on':'off');
  document.getElementById('btnRG').className='mtbtn '+(rg?'on':'off');
  document.getElementById('btnDT').className='mtbtn '+(dt?'on':'off');
  document.getElementById('scrHH').className='screen'+(hh?'':' hidden');
  document.getElementById('scrRG').className='screen'+(rg?'':' hidden');
  document.getElementById('scrDT').className='screen'+(dt?'':' hidden');
  document.getElementById('gridHH').className='grid'+(hh?'':' hidden');
  document.getElementById('gridRG').className='grid'+(rg?'':' hidden');
  document.getElementById('gridDT').className='grid'+(dt?'':' hidden');
  document.getElementById('ttl1').textContent=hh?'HH:MM Time':(rg?'Standard':'Date & Time');
  document.getElementById('ttl2').textContent=hh?'Calculator':(rg?'Calculator':'Difference');
  var wrap=document.getElementById('wrap');
  var isOpen=wrap.classList.contains('open');
  wrap.className=(isOpen?'open ':'')+(rg?'green-mode':(dt?'date-mode':''));
  drawHistory();
}

// ── History tab ───────────────────────────────────────────────
document.getElementById('toggle-tab').addEventListener('click',function(){
  histOpen=!histOpen;
  var wrap=document.getElementById('wrap');
  var isGreen=wrap.classList.contains('green-mode');
  var isDate=wrap.classList.contains('date-mode');
  wrap.className=(histOpen?'open':'')+(isGreen?' green-mode':(isDate?' date-mode':''));
  document.getElementById('arrow').innerHTML=histOpen?'&#9664;':'&#9654;';
  sizeWindow();
});
// ── Window size (installed app): size the window to fit the fixed-size app ────
// The calculator is a fixed size (see CSS). As an installed app we resize the OS
// window to hug it — narrow when history is closed, wider when it's open. In a
// browser tab window.resizeTo is ignored and the CSS just centers the app, so it
// still looks right either way.
function sizeWindow(){
  try{
    var cw = histOpen ? 782 : 462;   // calc(432) + tab(30) [+ history(320)]
    var ch = 752;                    // room for the 720px-tall app
    var dw = window.outerWidth - window.innerWidth;
    var dh = window.outerHeight - window.innerHeight;
    if(!isFinite(dw)||dw<0)dw=0;
    if(!isFinite(dh)||dh<0)dh=0;
    window.resizeTo(cw+dw, ch+dh);
  }catch(e){}
}
document.getElementById('clrBtn').addEventListener('click',function(){
  histData=histData.filter(function(e){return e.mode!==currentMode;});saveHistory();drawHistory();
});

function drawHistory(){
  var cnt=document.getElementById('hcnt'), list=document.getElementById('hl');
  var filtered=histData.filter(function(e){return e.mode===currentMode;});
  cnt.textContent=filtered.length+(filtered.length===1?' entry':' entries');
  if(!filtered.length){
    list.innerHTML='<div style="color:#555;font-size:11px;padding:8px 4px;">No calculations yet</div>';
    return;
  }
  list.innerHTML=filtered.map(function(e){
    if(e.mode==='dt'){
      return '<div class="he"><div class="he-mode">📅 DATE</div><div class="he-expr">'+e.expr+'</div><div class="he-res blue">= '+e.result+'</div><div class="he-dec">'+e.sub+(e.ts?' · '+e.ts:'')+'</div></div>';
    } else if(e.mode==='hh'){
      return '<div class="he"><div class="he-mode">⏱ HH:MM</div><div class="he-expr">'+e.expr+'</div><div class="he-res orange">= '+hFmt(e.result)+'</div><div class="he-dec">'+((e.result/60).toFixed(4))+' hrs · '+Math.round(e.result)+' mins'+(e.ts?' · '+e.ts:'')+'</div></div>';
    } else {
      return '<div class="he"><div class="he-mode">🖩 CALC</div><div class="he-expr">'+e.expr+'</div><div class="he-res green">= '+e.resultStr+'</div>'+(e.ts?'<div class="he-dec">'+e.ts+'</div>':'')+'</div>';
    }
  }).join('');
}

// ── HH:MM logic ───────────────────────────────────────────────
var hCur='',hPOp=null,hPMin=null,hJust=false,hRun='';
var hSym={add:'+',sub:'−',mul:'×',div:'÷'};
function hFmt(m){var s=m<0?'-':'';var a=Math.abs(m);return s+Math.floor(a/60)+':'+String(Math.round(a%60)).padStart(2,'0');}
function hToMins(s){
  if(!s)return null;
  if(s.indexOf(':')>=0){var p=s.split(':');return(parseInt(p[0])||0)*60+(parseInt(p[1])||0);}
  if(s.indexOf('.')>=0){var v=parseFloat(s);return isNaN(v)?null:v*60;}
  var v=parseInt(s);return isNaN(v)?null:v;
}
function hSetSec(m){
  var d=document.getElementById('hDec'),n=document.getElementById('hMin'),hm=document.getElementById('hHM');
  if(m===null){d.textContent='—';d.className='s-val dim';n.textContent='—';n.className='s-val dim';if(hm){hm.textContent='—';hm.className='s-val dim';}}
  else{d.textContent=(m/60).toFixed(4);d.className='s-val';n.textContent=Math.round(m);n.className='s-val';if(hm){hm.textContent=hFmt(m);hm.className='s-val';}}
}
function hDraw(){
  var disp=document.getElementById('hDisp'),expr=document.getElementById('hExpr');
  if(hCur!==''){
    disp.textContent=hCur;
    expr.textContent=(hRun&&hPOp)?hRun+' '+hSym[hPOp]:(hPOp&&hPMin!==null?hFmt(hPMin)+' '+hSym[hPOp]:'');
    hSetSec(hToMins(hCur));
  } else if(hPMin!==null){
    disp.textContent=hFmt(hPMin);expr.textContent=hRun||'';hSetSec(hPMin);
  } else {
    disp.textContent='0:00';expr.textContent='';hSetSec(null);
  }
}
function hNum(v){
  if(hJust){hCur='';hJust=false;}
  if(v===':'){if(hCur.indexOf(':')<0&&hCur.indexOf('.')<0)hCur+=':';}
  else if(v==='.'){if(hCur.indexOf('.')<0&&hCur.indexOf(':')<0)hCur+='.';}
  else hCur+=v;
  if(hCur.length>10)hCur=hCur.slice(0,10);
  hDraw();
}
function hCalc(a,op,b){
  if(op==='add')return a+b;if(op==='sub')return a-b;
  if(op==='mul')return Math.round(a*b*10000)/10000;
  if(op==='div')return b===0?a:Math.round((a/b)*10000)/10000;
  return a;
}
function hOpFn(op){
  ['add','sub','mul','div'].forEach(function(x){document.getElementById('h'+x.charAt(0).toUpperCase()+x.slice(1)).classList.remove('lit');});
  document.getElementById('h'+op.charAt(0).toUpperCase()+op.slice(1)).classList.add('lit');
  if(hCur!==''){
    var m=hToMins(hCur);
    if(m!==null){
      var lbl=hCur.indexOf('.')>=0?hCur:hFmt(m);
      if(hPOp!==null&&hPMin!==null){hRun=(hRun||hFmt(hPMin))+' '+hSym[hPOp]+' '+lbl;hPMin=hCalc(hPMin,hPOp,m);}
      else{hPMin=m;hRun=lbl;}
    }
    hCur='';
  }
  hPOp=op;hJust=false;hDraw();
}
function hEq(){
  if(!hCur||hPOp===null||hPMin===null)return;
  var b=hToMins(hCur);if(b===null)return;
  var bLbl=hCur.indexOf('.')>=0?hCur:hFmt(b);
  var res=hCalc(hPMin,hPOp,b);
  var full=(hRun||hFmt(hPMin))+' '+hSym[hPOp]+' '+bLbl;
  histData.unshift({mode:'hh',expr:full,result:res,ts:new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})});
  if(histData.length>50)histData.pop();
  hPMin=res;hPOp=null;hRun='';hCur='';hJust=true;
  ['add','sub','mul','div'].forEach(function(x){document.getElementById('h'+x.charAt(0).toUpperCase()+x.slice(1)).classList.remove('lit');});
  saveHistory();drawHistory();hDraw();
}
function hAC(){
  hCur='';hPOp=null;hPMin=null;hJust=false;hRun='';
  ['add','sub','mul','div'].forEach(function(x){document.getElementById('h'+x.charAt(0).toUpperCase()+x.slice(1)).classList.remove('lit');});
  hDraw();
}
function hDel(){if(hCur.length>0){hCur=hCur.slice(0,-1);hDraw();}}

document.getElementById('gridHH').addEventListener('click',function(e){
  var btn=e.target.closest('button');if(!btn)return;
  var t=btn.textContent.trim();
  if(btn.classList.contains('ac')){hAC();return;}
  if(btn.classList.contains('dl')){hDel();return;}
  if(btn.classList.contains('eq')){hEq();return;}
  if(btn.id==='hDiv'){hOpFn('div');return;}
  if(btn.id==='hMul'){hOpFn('mul');return;}
  if(btn.id==='hSub'){hOpFn('sub');return;}
  if(btn.id==='hAdd'){hOpFn('add');return;}
  hNum(t);
});

// ── Regular Calc ──────────────────────────────────────────────
var rCur='',rPend=null,rPOp=null,rJust=false,rExpr='',rRun='';
var rSym={'/':'÷','*':'×','-':'−','+':'+'};
function rDraw(){
  var v=rCur!==''?rCur:(rPend!==null?String(rPend):'0');
  document.getElementById('rDisp').textContent=v;
  document.getElementById('rExpr').textContent=rExpr;
}
function rNum(v){
  if(rJust){rCur='';rJust=false;}
  if(v==='.'&&rCur.indexOf('.')>=0)return;
  if(v==='00'&&rCur==='')return;
  if(v!=='.'&&v!=='00'&&rCur==='0')rCur='';
  rCur+=v;
  if(rCur.length>14)rCur=rCur.slice(0,14);
  rDraw();
}
function rCalc(a,op,b){
  if(op==='+')return a+b;if(op==='-')return a-b;
  if(op==='*')return a*b;if(op==='/')return b===0?a:a/b;
  return a;
}
function rFmtN(n){return String(Math.round(n*1e10)/1e10);}
function rOp(op){
  ['rDiv','rMul','rSub','rAdd'].forEach(function(x){document.getElementById(x).classList.remove('lit');});
  var ids={'/':'rDiv','*':'rMul','-':'rSub','+':'rAdd'};
  document.getElementById(ids[op]).classList.add('lit');
  if(rCur!==''){
    var val=parseFloat(rCur);
    if(rPOp!==null&&rPend!==null){
      rRun=(rRun||rFmtN(rPend))+' '+rSym[rPOp]+' '+rCur;
      var res=rCalc(rPend,rPOp,val);rPend=res;rExpr=rRun+' '+rSym[op];
    } else {
      rPend=val;rRun=rCur;rExpr=rCur+' '+rSym[op];
    }
    rCur='';
  } else if(rPend!==null){rExpr=(rRun||rFmtN(rPend))+' '+rSym[op];}
  rPOp=op;rJust=false;rDraw();
}
function rEq(){
  if(rPOp===null||rPend===null)return;
  var b=rCur!==''?parseFloat(rCur):rPend;
  var bLbl=rCur!==''?rCur:rFmtN(rPend);
  var res=rCalc(rPend,rPOp,b);
  var fullExpr=(rRun||rFmtN(rPend))+' '+rSym[rPOp]+' '+bLbl;
  var resStr=rFmtN(res);
  histData.unshift({mode:'rg',expr:fullExpr,resultStr:resStr,ts:new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})});
  if(histData.length>50)histData.pop();
  rExpr=fullExpr+' =';
  rCur=resStr;rPend=null;rPOp=null;rJust=true;rRun='';
  ['rDiv','rMul','rSub','rAdd'].forEach(function(x){document.getElementById(x).classList.remove('lit');});
  saveHistory();drawHistory();rDraw();
}
function rAC(){
  rCur='';rPend=null;rPOp=null;rJust=false;rExpr='';rRun='';
  ['rDiv','rMul','rSub','rAdd'].forEach(function(x){document.getElementById(x).classList.remove('lit');});
  rDraw();
}
function rDel(){if(rCur.length>0){rCur=rCur.slice(0,-1);rDraw();}}
function rPM(){if(rCur!==''){rCur=rCur.charAt(0)==='-'?rCur.slice(1):'-'+rCur;rDraw();}}

document.getElementById('gridRG').addEventListener('click',function(e){
  var btn=e.target.closest('button');if(!btn)return;
  var t=btn.textContent.trim();
  if(btn.classList.contains('ac')){rAC();return;}
  if(btn.classList.contains('dl')){rDel();return;}
  if(btn.classList.contains('eq')){rEq();return;}
  if(btn.id==='rDiv'){rOp('/');return;}
  if(btn.id==='rMul'){rOp('*');return;}
  if(btn.id==='rSub'){rOp('-');return;}
  if(btn.id==='rAdd'){rOp('+');return;}
  if(t==='+/−'){rPM();return;}
  rNum(t);
});

// ── 24-hour time input formatting ────────────────────────────
// ── 24-hour time input: click HH or MM to select & retype ──────
// Tracks which segment (hh|mm|none) is active per input
var _timeSeg = {};

function selectSegment(el, seg) {
  // seg: 'hh' or 'mm'
  _timeSeg[el.id] = seg;
  el.focus();
  var start = seg === 'hh' ? 0 : 3;
  var end   = seg === 'hh' ? 2 : 5;
  // Use setTimeout so browser doesn't override the selection
  setTimeout(function(){ el.setSelectionRange(start, end); }, 0);
}

function setupTimeInput(id){
  var el = document.getElementById(id);
  _timeSeg[id] = 'none';
  var _buf = ''; // digit buffer while segment is active

  el.addEventListener('click', function(){
    var pos = this.selectionStart;
    var seg = pos <= 2 ? 'hh' : 'mm';
    _buf = '';
    selectSegment(this, seg);
  });

  el.addEventListener('focus', function(){
    // On tab-in, highlight HH by default
    if(_timeSeg[id] === 'none'){
      _buf = '';
      selectSegment(this, 'hh');
    }
  });

  el.addEventListener('blur', function(){
    _timeSeg[id] = 'none';
    _buf = '';
    // Normalise on blur
    var v = this.value.trim();
    if(!v){ this.value='00:00'; this.classList.remove('invalid'); return; }
    var m = v.match(/^(\d{1,2}):(\d{2})$/);
    if(m){
      var h=parseInt(m[1]), mn=parseInt(m[2]);
      if(h<=23 && mn<=59){
        this.value = String(h).padStart(2,'0')+':'+String(mn).padStart(2,'0');
        this.classList.remove('invalid');
      } else { this.classList.add('invalid'); }
    } else { this.classList.add('invalid'); }
  });

  el.addEventListener('keydown', function(e){
    var seg = _timeSeg[id];
    var parts = this.value.split(':');
    var hh = parseInt(parts[0])||0;
    var mm = parseInt(parts[1])||0;

    if(e.key === 'Tab'){
      // Tab between segments before leaving field
      if(seg === 'hh' && !e.shiftKey){
        e.preventDefault();
        _buf = '';
        selectSegment(this, 'mm');
        return;
      }
      if(seg === 'mm' && e.shiftKey){
        e.preventDefault();
        _buf = '';
        selectSegment(this, 'hh');
        return;
      }
      _timeSeg[id] = 'none'; _buf = '';
      return;
    }

    if(e.key === 'Enter'){ this.blur(); return; }

    if(e.key === 'ArrowLeft'  && seg === 'mm'){ e.preventDefault(); _buf=''; selectSegment(this,'hh'); return; }
    if(e.key === 'ArrowRight' && seg === 'hh'){ e.preventDefault(); _buf=''; selectSegment(this,'mm'); return; }

    if(e.key === 'ArrowUp' || e.key === 'ArrowDown'){
      e.preventDefault();
      var delta = e.key === 'ArrowUp' ? 1 : -1;
      if(seg === 'hh'){ hh = (hh + delta + 24) % 24; }
      else            { mm = (mm + delta + 60) % 60; }
      this.value = String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0');
      this.classList.remove('invalid');
      selectSegment(this, seg);
      return;
    }

    if(e.key === 'Backspace'){
      e.preventDefault();
      if(seg === 'hh'){ hh = 0; this.value = '00:'+String(mm).padStart(2,'0'); selectSegment(this,'hh'); }
      else            { mm = 0; this.value = String(hh).padStart(2,'0')+':00'; selectSegment(this,'mm'); }
      _buf = '';
      return;
    }

    // Digit entry
    if(e.key >= '0' && e.key <= '9'){
      e.preventDefault();
      _buf += e.key;
      if(seg === 'hh'){
        var v = parseInt(_buf);
        if(_buf.length === 1){
          // First digit: if >2 it can't be tens digit, so treat as full value and jump
          hh = v;
          this.value = String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0');
          if(v > 2){ _buf=''; selectSegment(this,'mm'); } // auto-advance
          else { selectSegment(this,'hh'); }
        } else {
          // Second digit
          hh = Math.min(parseInt(_buf), 23);
          this.value = String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0');
          _buf = '';
          selectSegment(this,'mm'); // auto-advance
        }
      } else {
        var v = parseInt(_buf);
        if(_buf.length === 1){
          mm = v;
          this.value = String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0');
          if(v > 5){ _buf=''; selectSegment(this,'mm'); } // can't be tens, commit
          else { selectSegment(this,'mm'); }
        } else {
          mm = Math.min(parseInt(_buf), 59);
          this.value = String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0');
          _buf = '';
          selectSegment(this,'mm');
        }
      }
      validateTime(this);
      return;
    }

    // Block all other keys
    e.preventDefault();
  });

  // Prevent mouse from moving caret after click (we handle it)
  el.addEventListener('mouseup', function(e){ e.preventDefault(); });
  el.addEventListener('selectstart', function(e){ e.preventDefault(); });
}

function validateTime(el){
  var m = el.value.match(/^(\d{1,2}):(\d{2})$/);
  if(m){ var h=parseInt(m[1]),mn=parseInt(m[2]); el.classList.toggle('invalid',!(h<=23&&mn<=59)); }
  else el.classList.toggle('invalid', el.value.length > 0);
}
// ── DATE time pickers: HH (00-23) + MM (00-59) — ordered dropdown + manual typing ──
function getTimeVal(prefix){
  var h=document.getElementById(prefix+'H').value.replace(/[^0-9]/g,'');
  var m=document.getElementById(prefix+'M').value.replace(/[^0-9]/g,'');
  var hi=h===''?0:parseInt(h,10);
  var mi=m===''?0:parseInt(m,10);
  if(hi>23||mi>59) return null;
  return String(hi).padStart(2,'0')+':'+String(mi).padStart(2,'0');
}
function dtBuildPop(id,max){
  var pop=document.getElementById(id+'_pop'); if(!pop) return;
  var h='';
  for(var i=0;i<=max;i++){ var s=String(i).padStart(2,'0'); h+='<li data-v="'+s+'">'+s+'</li>'; }
  pop.innerHTML=h;
}
function dtClosePops(except){
  var all=document.querySelectorAll('.dt-pop');
  for(var i=0;i<all.length;i++){ if(all[i]!==except) all[i].classList.remove('open'); }
}
function dtOpenPop(id){
  var pop=document.getElementById(id+'_pop'), el=document.getElementById(id);
  if(!pop||!el) return;
  dtClosePops(pop);
  pop.classList.add('open');
  var cur=el.value.replace(/[^0-9]/g,''); cur=cur===''?'':String(parseInt(cur,10)).padStart(2,'0');
  var items=pop.querySelectorAll('li'), selLi=null;
  for(var i=0;i<items.length;i++){ var on=items[i].getAttribute('data-v')===cur; items[i].classList.toggle('sel',on); if(on) selLi=items[i]; }
  if(selLi){ pop.scrollTop = Math.max(0, selLi.offsetTop - pop.clientHeight/2 + selLi.clientHeight/2); }
}
function dtSegValid(prefix){
  var box=document.getElementById(prefix+'Box'); if(!box) return;
  var h=document.getElementById(prefix+'H').value.replace(/[^0-9]/g,'');
  var m=document.getElementById(prefix+'M').value.replace(/[^0-9]/g,'');
  box.classList.toggle('invalid',(h!==''&&parseInt(h,10)>23)||(m!==''&&parseInt(m,10)>59));
}
function dtMaybeRecalc(){
  if(document.getElementById('dtFrom').value && document.getElementById('dtTo').value) dtCalculate();
}
function dtSetupSeg(id,max,nextId,prefix){
  var el=document.getElementById(id); if(!el) return;
  dtBuildPop(id,max);
  var pop=document.getElementById(id+'_pop');
  el.addEventListener('focus',function(){ this.select(); dtOpenPop(id); });
  el.addEventListener('click',function(){ dtOpenPop(id); });
  el.addEventListener('input',function(){
    var v=this.value.replace(/[^0-9]/g,'').slice(0,2);
    this.value=v;
    if(v.length===2){
      if(parseInt(v,10)>max){ this.value=String(max).padStart(2,'0'); }
      dtSegValid(prefix); dtMaybeRecalc();
      if(pop) pop.classList.remove('open');
      if(nextId){ var nx=document.getElementById(nextId); if(nx){ nx.focus(); nx.select(); } }
      return;
    }
    dtSegValid(prefix); dtMaybeRecalc();
  });
  el.addEventListener('keydown',function(e){
    if(e.key==='Escape'){ if(pop) pop.classList.remove('open'); }
    else if(e.key==='ArrowDown'||e.key==='ArrowUp'){ e.preventDefault(); dtOpenPop(id); }
    else if(e.key==='Enter'){ if(pop) pop.classList.remove('open'); this.blur(); }
  });
  el.addEventListener('blur',function(){
    var v=this.value.replace(/[^0-9]/g,'');
    var n=v===''?0:Math.min(parseInt(v,10)||0,max);
    this.value=String(n).padStart(2,'0');
    dtSegValid(prefix); dtMaybeRecalc();
  });
  if(pop){
    pop.addEventListener('mousedown',function(e){
      var li=e.target.closest('li'); if(!li) return;
      e.preventDefault();
      el.value=li.getAttribute('data-v');
      dtSegValid(prefix); dtMaybeRecalc();
      pop.classList.remove('open');
      if(nextId){ var nx=document.getElementById(nextId); if(nx){ nx.focus(); } }
    });
  }
}
document.addEventListener('mousedown',function(e){ if(!e.target.closest('.dt-seg-wrap')) dtClosePops(null); });
dtSetupSeg('dtFromH',23,'dtFromM','dtFrom');
dtSetupSeg('dtFromM',59,null,'dtFrom');
dtSetupSeg('dtToH',23,'dtToM','dtTo');
dtSetupSeg('dtToM',59,null,'dtTo');

// ── Date Calculator ───────────────────────────────────────────
function dtCalculate(){
  var fromDate=document.getElementById('dtFrom').value;
  var fromTime=getTimeVal('dtFrom');
  var toDate=document.getElementById('dtTo').value;
  var toTime=getTimeVal('dtTo');
  var res=document.getElementById('dtResult');
  var breakdown=document.getElementById('dtBreakdown');
  if(!fromDate||!toDate){res.textContent='Enter both dates';breakdown.textContent='';return;}
  if(fromTime===null||toTime===null){res.textContent='Invalid time \u2014 use HH:MM (00:00\u201323:59)';breakdown.textContent='';return;}
  var from=new Date(fromDate+'T'+fromTime+':00');
  var to=new Date(toDate+'T'+toTime+':00');
  var diffMs=to-from;
  var sign=diffMs<0?'-':'';
  var absDiff=Math.abs(diffMs);
  var totalMins=Math.floor(absDiff/60000);
  var totalHrs=(absDiff/3600000).toFixed(4);
  var days=Math.floor(absDiff/86400000);
  var remMs=absDiff%86400000;
  var hours=Math.floor(remMs/3600000);
  var mins=Math.floor((remMs%3600000)/60000);
  if(diffMs===0){res.textContent='Same date & time';breakdown.textContent='0 hours · 0 minutes';return;}
  var parts=[];
  if(days>0)parts.push(days+' day'+(days!==1?'s':''));
  if(hours>0)parts.push(hours+' hr'+(hours!==1?'s':''));
  if(mins>0)parts.push(mins+' min'+(mins!==1?'s':''));
  if(parts.length===0)parts.push('less than 1 min');
  res.textContent=(diffMs<0?'− ':'')+parts.join(' · ');
  var hhmm=Math.floor(totalMins/60)+':'+String(totalMins%60).padStart(2,'0');
  breakdown.innerHTML=sign+hhmm+' Hours&nbsp;·&nbsp;'+sign+totalHrs+' Total Hours&nbsp;·&nbsp;'+sign+totalMins+' Total Minutes'+(diffMs<0?'<br><span style="color:#f88">⚠ To is earlier than From</span>':'');
  var label=fromDate+' '+fromTime+' → '+toDate+' '+toTime;
  histData.unshift({mode:'dt',expr:label,result:(diffMs<0?'− ':'')+parts.join(' · '),sub:sign+totalHrs+'h · '+sign+totalMins+' mins',ts:new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})});
  if(histData.length>50)histData.pop();
  saveHistory();drawHistory();
}
function dtClear(){
  document.getElementById('dtFrom').value='';
  document.getElementById('dtTo').value='';
  document.getElementById('dtFromH').value='00';
  document.getElementById('dtFromM').value='00';
  document.getElementById('dtToH').value='00';
  document.getElementById('dtToM').value='00';
  document.getElementById('dtFromBox').classList.remove('invalid');
  document.getElementById('dtToBox').classList.remove('invalid');
  document.getElementById('dtResult').textContent='Select your date and time to calculate';
  document.getElementById('dtBreakdown').textContent='';
}
document.getElementById('dtCalc').addEventListener('click',dtCalculate);
document.getElementById('dtClear').addEventListener('click',dtClear);
['dtFrom','dtTo'].forEach(function(id){
  document.getElementById(id).addEventListener('change',function(){
    if(document.getElementById('dtFrom').value&&document.getElementById('dtTo').value) dtCalculate();
  });
});

// ── Keyboard ──────────────────────────────────────────────────
window.addEventListener('keydown',function(e){
  if(currentMode==='dt'){
    if(e.key==='Enter'||e.code==='NumpadEnter'){
      // blur any focused time input first so value is committed, then calculate
      if(document.activeElement) document.activeElement.blur();
      dtCalculate();
    }
    return;
  }
  var hh=currentMode==='hh';
  var k=e.key;
  if(k>='0'&&k<='9'){if(hh)hNum(k);else rNum(k);}
  else if(e.code&&e.code.match(/^Numpad[0-9]$/)){var d=e.code.slice(-1);if(hh)hNum(d);else rNum(d);}
  else if(k==='.'||e.code==='NumpadDecimal'){e.preventDefault();if(hh)hNum(':');else rNum('.');}
  else if(k===':'){if(hh)hNum(':');}
  else if(k==='+'||e.code==='NumpadAdd'){if(hh)hOpFn('add');else rOp('+');}
  else if(k==='-'||e.code==='NumpadSubtract'){if(hh)hOpFn('sub');else rOp('-');}
  else if(k==='*'||e.code==='NumpadMultiply'){if(hh)hOpFn('mul');else rOp('*');}
  else if(k==='/'||e.code==='NumpadDivide'){e.preventDefault();if(hh)hOpFn('div');else rOp('/');}
  else if(k==='Enter'||e.code==='NumpadEnter'||k==='='){e.preventDefault();if(hh)hEq();else rEq();}
  else if(k==='Backspace'){if(hh)hDel();else rDel();}
  else if(k==='Escape'){if(hh)hAC();else rAC();}
});

// ── Storage (localStorage — persists between sessions) ────────
function saveHistory(){
  try{ localStorage.setItem('tricacl_hist', JSON.stringify(histData)); }catch(e){}
}
function loadAndInit(){
  try{
    var raw=localStorage.getItem('tricacl_hist');
    if(raw){ var parsed=JSON.parse(raw); if(Array.isArray(parsed)) histData=parsed; }
  }catch(e){}
  var urlMode=new URLSearchParams(window.location.search).get('mode')||'hh';
  setMode(urlMode);hDraw();rDraw();drawHistory();
}
loadAndInit();

// ── Standalone window setup (PWA / Microsoft Store app) ───────
// The whole app is its own window, so it always uses the full-window layout
// and the separate "Pop out" button is redundant — hide it.
document.body.classList.add('popout-mode');
document.documentElement.classList.add('popout-html');
document.body.style.width = '';
document.documentElement.style.width = '';
histOpen = false;
document.getElementById('wrap').className = '';
document.getElementById('arrow').innerHTML = '&#9654;';
var _pob=document.querySelector('.popout-btn');
if(_pob) _pob.style.display='none';
// Size the app window to fit the calculator on launch (installed app only).
sizeWindow();

// History list height handled purely by CSS

// Native Chrome scrollbar handles history scrolling — no JS needed
