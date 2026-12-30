import katex from 'katex';

const escape = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;')
  .replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');

function math(value) {
  return value.split(/(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$|\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\])/g)
  .map((s, i) => {
    if (i % 2 === 0) return escape(s);
    const display = s.startsWith('$$') || s.startsWith('\\[');
    const n = display || s.startsWith('\\') ? 2 : 1;
    try {
      return katex.renderToString(s.slice(n,-n), {
        displayMode:display, trust:false, maxSize:12, throwOnError:true
      });
    } catch {
      return '<mark>' + escape(s) + '</mark>';
    }
  }).join('');
}

function documentRow(doc) {
  const url = '../../uploads/' + doc.path.split('/').map(encodeURIComponent).join('/');
  const ext = doc.path.split('.').pop().toUpperCase();
  const label = doc.kind === 'Supporting material' ? ext : doc.kind + ' · ' + ext;
  return '<div class="resource"><div><a target="_blank" rel="noopener noreferrer" href="'+escape(url)+'">'+escape(doc.title)+'</a><small>'+escape(label)+'</small></div><a download href="'+escape(url)+'">Download</a></div>';
}

export function renderProblem(p, styles) {
  const members = [...new Set([p.contact,...p.members.split('\n')].map(n => n.trim()).filter(Boolean))];
  const mail = 'mailto:'+encodeURIComponent(p.email).replace('%40','@')+'?subject='+encodeURIComponent('Working group: '+p.title)+'&body='+encodeURIComponent('Hello '+p.contact+',\n\nI’d like to join the working group for “'+p.title+'”. How can I contribute?');
  const section = (name,body,id='') => body ? '<section'+(id?' id="'+id+'"':'')+'><h2>'+name+'</h2>'+body+'</section>' : '';
  const text = s => s ? '<div class="math">'+math(s)+'</div>' : '';
  const links = p.links.map(l=>'<div class="resource"><a target="_blank" rel="noopener noreferrer" href="'+escape(l.url)+'">'+escape(l.label)+'</a><small>'+escape(l.type)+'</small></div>').join('');
  const roster = members.map(n=>'<li>'+escape(n)+(n===p.contact?' <small>Coordinator</small>':'')+'</li>').join('');
  const documents = p.documents.map(documentRow).join('');
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
    '<title>'+escape(p.title)+' · Symbolic Dynamics</title>'+styles+'</head><body>'+
    '<header><div class="wrap"><a class="brand" href="../../">Proof Index</a><nav><a href="../../#problems">Problems</a><a href="../../#groups">Working groups</a><a href="../../#about">About</a></nav></div></header>'+
    '<main class="wrap problem"><div class="topic">'+escape(p.topic)+'</div><h1>'+escape(p.title)+'</h1>'+
    '<div class="columns"><div>'+section('Statement',text(p.statement))+
    section('Background and references',text(p.background))+
    section('Proofs',links+text(p.notes),'proofs')+
    section('Documents',documents,links||p.notes?'documents':'proofs')+
    '</div><aside id="group"><h2>Working group</h2>'+
    (p.status?'<p class="progress">'+escape(p.status)+'</p>':'')+
    (roster?'<ul>'+roster+'</ul>':'<p>No members listed yet.</p>')+
    (p.email?'<p><a href="'+escape(mail)+'">Email '+escape(p.contact)+'</a><br><small>'+escape(p.email)+'</small></p>':'')+
    '</aside></div></main><footer class="wrap"><a href="../../">All problems</a><span>Symbolic Dynamics Proof Index</span></footer></body></html>';
}
