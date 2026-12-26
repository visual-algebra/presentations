// Keep the distributable independent of HTTP, CDNs, and the workspace path.
const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname, file), 'utf8');
const scripts = [];
// Update asset URLs whenever a shipped script or stylesheet changes.
const source=read('index.html');
const versioned=source.replace(/(href|src)="([\w.-]+\.(?:js|css))(?:\?v=[a-f0-9]+)?"/g,(_,attr,file)=>{
  const version=require('node:crypto').createHash('sha256').update(read(file)).digest('hex').slice(0,12);
  return attr+'="'+file+'?v='+version+'"';
});
if(versioned!==source)fs.writeFileSync(path.join(__dirname,'index.html'),versioned);
const page = versioned.replace(/\?v=[a-f0-9]{12}"/g,'"')
  .replace(/^.* data-goatcounter="[^"]+"[^\n]*\n/gm, '')
  .replace(/<link rel="stylesheet" href="([^"]+)">/g, (_,file) => {
    const css = read(file).replace(/url\("(fonts\/[^"]+\.woff2)"\)/g, (_,font) =>
      'url("data:font/woff2;base64,'+fs.readFileSync(path.join(__dirname,font)).toString('base64')+'")');
    return '<style>\n/* KaTeX fonts\n'+read('fonts/LICENSE')+'*/\n'+css+'\n</style>';
  })
  .replace(/^[ \t]*<script defer src="([^"]+)"><\/script>\n?/gm, (_,file) => {
    scripts.push('<script>\n'+read(file)+'\n</script>');return '';
  })
  .replace('</body>',()=>scripts.join('\n')+'\n</body>');
fs.mkdirSync(path.join(__dirname,'dist'),{recursive:true});
fs.writeFileSync(path.join(__dirname,'dist','Group presentations.html'),page);
