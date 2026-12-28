/* DevPad v0.7.1 alpha — editor serio: temi, minimappa, scorciatoie. */
(() => {
  const themes = {
    dark: { bg:'#0d1117', panel:'#161b22', text:'#e6edf3', accent:'#238636' },
    midnight: { bg:'#070b1d', panel:'#101736', text:'#e8ecff', accent:'#7c3aed' },
    forest: { bg:'#071711', panel:'#10251b', text:'#e6fff2', accent:'#16a34a' },
    light: { bg:'#f6f8fa', panel:'#ffffff', text:'#1f2328', accent:'#0969da' }
  };
  const applyTheme = name => {
    const t = themes[name] || themes.dark;
    document.documentElement.style.setProperty('--devpad-bg', t.bg);
    document.documentElement.style.setProperty('--devpad-panel', t.panel);
    document.documentElement.style.setProperty('--devpad-text', t.text);
    document.documentElement.style.setProperty('--devpad-accent', t.accent);
    document.body.dataset.theme = name;
    try { localStorage.setItem('devpad.theme', name); } catch (e) {}
  };
  const header = document.querySelector('header');
  if (header && !document.getElementById('themeSelect')) {
    const sel = document.createElement('select');
    sel.id = 'themeSelect'; sel.className = 'secondary'; sel.setAttribute('aria-label', 'Editor theme');
    sel.innerHTML = Object.keys(themes).map(n => '<option value="' + n + '">Theme ' + n + '</option>').join('');
    sel.value = localStorage.getItem('devpad.theme') || 'dark';
    sel.onchange = () => applyTheme(sel.value);
    header.appendChild(sel); applyTheme(sel.value);
  }
  const wrap = document.getElementById('editorWrap'), editor = document.getElementById('editor');
  if (wrap && editor && !document.getElementById('minimap')) {
    const map = document.createElement('canvas'); map.id = 'minimap'; map.width = 90; map.height = 600;
    map.title = 'Minimap — tap to jump in file'; wrap.appendChild(map);
    const draw = () => {
      const ctx = map.getContext('2d'); ctx.clearRect(0,0,map.width,map.height);
      ctx.fillStyle = getComputedStyle(document.body).backgroundColor; ctx.fillRect(0,0,map.width,map.height);
      const lines = editor.value.split('\n'), step = Math.max(1, Math.floor(lines.length / 180));
      lines.forEach((line,i) => { if (i % step) return; const y = i / Math.max(1,lines.length) * map.height; ctx.fillStyle = line.trim().startsWith('#') || line.trim().startsWith('//') ? '#8b949e' : '#58a6ff'; ctx.fillRect(4,y,Math.min(82,4+line.length*1.4),2); });
      const ratio = editor.scrollTop / Math.max(1, editor.scrollHeight - editor.clientHeight);
      ctx.strokeStyle = '#f0883e'; ctx.strokeRect(1, ratio * (map.height-60), 88, 60);
    };
    editor.addEventListener('input', draw); editor.addEventListener('scroll', draw);
    map.addEventListener('pointerdown', e => { const r = map.getBoundingClientRect(); editor.scrollTop = (e.clientY-r.top)/r.height * editor.scrollHeight; draw(); });
    setTimeout(draw, 300);
  }
  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b') { e.preventDefault(); if(window.toggleExplorer)window.toggleExplorer(); else document.body.classList.toggle(window.innerWidth<=980?'showSide':'hideSide'); }
    if ((e.metaKey || e.ctrlKey) && e.key === '\\') { e.preventDefault(); document.querySelector('.preview')?.classList.toggle('expanded'); }
  });
})();

(() => {
  const toggleSidebar=()=>{if(window.toggleExplorer)window.toggleExplorer();else document.body.classList.toggle(window.innerWidth<=980?'showSide':'hideSide');};
  const menu=document.getElementById('menuBtn'); if(menu) menu.onclick=toggleSidebar;
  const bind=(id,fn)=>{const el=document.getElementById(id); if(el) el.onclick=fn;};
  bind('activityExplorer',toggleSidebar);
  bind('activitySearch',()=>document.getElementById('findBtn')?.click());
  bind('activityRun',()=>document.getElementById('runBtn')?.click());
  bind('activityPreview',()=>{if(window.togglePreview)window.togglePreview();else document.body.classList.toggle('hidePreview');});
  bind('activityHelp',()=>document.getElementById('helpBtn')?.click());
})();

(() => {
  /* JES command area: Python/JES REPL sharing the environment loaded by
     Run (window.DevPadRuntime in core.js), plus a few shell commands. */
  const input=document.getElementById('terminalInput'), out=document.getElementById('output');
  if(!input||!out)return;
  const print=t=>{out.textContent+=(out.textContent&&!out.textContent.endsWith('\n')?'\n':'')+t+'\n';out.scrollTop=out.scrollHeight;};
  const HELP=[
    'Terminal = JES command area (built-in Python/JES interpreter).',
    'Run loads the active file; its functions and variables stay here, e.g. show(coolPic())',
    'Type Python/JES directly: 1+2 · pic = makeEmptyPicture(200, 200) · show(pic)',
    'Blocks: def/for/if/while open a ... prompt; empty line runs the block.',
    'Shell: help · ls · cat <file> · run · clear'
  ].join('\n');
  let pending=null;
  const history=[];let historyIndex=-1;
  const setPlaceholder=()=>{input.placeholder=pending?'...  (empty line to run the block)':'Python/JES command, e.g. show(coolPic()) · help';};
  setPlaceholder();
  const files=()=>{const r=window.DevPadRuntime;return (r&&r.getFiles&&r.getFiles())||window.files||[];};
  const execute=code=>{
    const runtime=window.DevPadRuntime;
    if(!runtime){print('Error: Python/JES runtime not ready yet.');return;}
    try{
      const result=runtime.exec(code);
      if(result&&result.hasValue&&result.value!==null&&result.value!==undefined)print(runtime.formatValue(result.value));
      const pic=runtime.getLastPic&&runtime.getLastPic();
      if(pic&&runtime.ensureImagePreview)runtime.ensureImagePreview(pic);
    }catch(e){
      const msg=e&&e.message?e.message:String(e);
      print('Error: '+msg);
      if(/is not defined/.test(msg))print('Hint: press Run to load the file first, then call its functions here.');
    }
  };
  document.getElementById('terminalToggle')?.addEventListener('click',()=>document.body.classList.toggle('terminalOpen'));
  input.addEventListener('keydown',e=>{
    if(e.key==='ArrowUp'||e.key==='ArrowDown'){
      if(!history.length)return;
      e.preventDefault();
      historyIndex=e.key==='ArrowUp'?Math.max(0,historyIndex<0?history.length-1:historyIndex-1):Math.min(history.length,historyIndex+1);
      input.value=historyIndex<history.length?history[historyIndex]:'';
      return;
    }
    if(e.key!=='Enter')return;
    e.preventDefault();
    const raw=input.value;input.value='';historyIndex=-1;
    document.body.classList.add('terminalOpen');
    if(pending){
      print('... '+raw);
      if(!raw.trim()){const code=pending.join('\n');pending=null;setPlaceholder();execute(code);}
      else pending.push(raw);
      return;
    }
    const cmd=raw.trim();
    if(!cmd)return;
    history.push(cmd);
    print('>>> '+cmd);
    const parts=cmd.split(/\s+/),name=parts[0],args=parts.slice(1);
    if(name==='help'&&args.length===0)print(HELP);
    else if(name==='ls'&&args.length===0)print(files().map(f=>f.name).join('  ')||'No files');
    else if(name==='cat'){const f=files().find(x=>x.name===args.join(' '));print(f?f.content:'File not found: '+args.join(' '));}
    else if(name==='run'&&args.length===0)document.getElementById('runBtn')?.click();
    else if(name==='clear'&&args.length===0)out.textContent='';
    else if(/^(def|for|while|if|elif|else|try|with|class)\b/.test(cmd)&&/:\s*$/.test(cmd)){pending=[raw];setPlaceholder();}
    else execute(cmd);
  });
})();

document.getElementById('output')?.addEventListener('click',()=>document.body.classList.toggle('terminalOpen'));

document.getElementById('siteConsoleHead')?.addEventListener('click',()=>document.body.classList.toggle('siteConsoleOpen'));
