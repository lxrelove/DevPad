/* DevPad Settings */
(() => {
  const defaults={theme:'dark',terminalTheme:'dark',fontSize:14,tabSize:4,wordWrap:false,minimap:false,lineNumbers:true};
  let settings={...defaults,...JSON.parse(localStorage.getItem('devpad.settings')||'{}')};
  const panel=document.createElement('div');panel.id='settingsPanel';
  panel.innerHTML=`<div class="settingsCard"><h2>Settings</h2>
  <label>Editor theme <select id="setTheme"><option>dark</option><option>midnight</option><option>forest</option><option>light</option></select></label>
  <label>Terminal theme <select id="setTerminalTheme"><option>dark</option><option>midnight</option><option>forest</option><option>light</option></select></label>
  <label>Font size <input id="setFont" type="range" min="11" max="22"></label>
  <label>Tab size <select id="setTab"><option>2</option><option>4</option><option>8</option></select></label>
  <label><input id="setWrap" type="checkbox"> Word wrap</label>
  <label><input id="setMinimap" type="checkbox"> Minimap</label>
  <label><input id="setLines" type="checkbox"> Line numbers</label>
  <button id="settingsClose">Close</button></div>`;
  document.body.appendChild(panel);
  const apply=()=>{
    localStorage.setItem('devpad.settings',JSON.stringify(settings));
    document.documentElement.dataset.theme=settings.theme;
    document.documentElement.dataset.terminalTheme=settings.terminalTheme;
    const ed=document.getElementById('editor'),hl=document.getElementById('highlight');
    [ed,hl].forEach(el=>{if(el){el.style.fontSize=settings.fontSize+'px';el.style.tabSize=settings.tabSize;el.style.whiteSpace=settings.wordWrap?'pre-wrap':'pre';el.style.overflowWrap=settings.wordWrap?'anywhere':'normal';}});
    document.body.classList.toggle('showMinimap',settings.minimap);
    const gutter=document.getElementById('gutter');if(gutter)gutter.style.display=settings.lineNumbers?'block':'none';
  };
  const sync=()=>{setTheme.value=settings.theme;setTerminalTheme.value=settings.terminalTheme;setFont.value=settings.fontSize;setTab.value=settings.tabSize;setWrap.checked=settings.wordWrap;setMinimap.checked=settings.minimap;setLines.checked=settings.lineNumbers;};
  panel.addEventListener('change',()=>{settings={theme:setTheme.value,terminalTheme:setTerminalTheme.value,fontSize:+setFont.value,tabSize:+setTab.value,wordWrap:setWrap.checked,minimap:setMinimap.checked,lineNumbers:setLines.checked};apply();});
  settingsClose.onclick=()=>panel.classList.remove('open');
  const btn=document.createElement('button');btn.textContent='⚙';btn.title='Settings';btn.className='secondary';
  btn.onclick=()=>{sync();panel.classList.add('open');};
  document.querySelector('header')?.appendChild(btn);
  sync();apply();
})();
