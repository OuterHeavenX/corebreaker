// Optional standalone review file. The deployable dist still uses hashed assets.
import {build} from 'esbuild';
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
const asset = ext=>'dist/assets/'+readdirSync('dist/assets').find(f=>f.startsWith('index-')&&f.endsWith(ext));
const js=(await build({entryPoints:[asset('.js')],write:false,format:'iife',bundle:true,minify:true})).outputFiles[0].text;
const page=readFileSync('dist/index.html','utf8').replace(/<link[^>]*>|<script[^>]*><\/script>/g,'')
.replace('</head>',()=>'<style>'+readFileSync(asset('.css'),'utf8')+'</style></head>')
.replace('</body>',()=>'<script>'+js.replaceAll('</script','<\\/script')+'</script></body>');
writeFileSync(process.argv[2],page);
