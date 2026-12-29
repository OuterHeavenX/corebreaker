// Optional art export. Requires sharp only when updating the SVG master.
const sharp=require('sharp')
const fs=require('node:fs')
async function render(){
 const icons=[]
 for(const n of [180,192,512]){
 const src='./frontiers-'+n+'.png'
 await sharp('public/icon.svg',{density:288}).resize(n,n).removeAlpha().png({palette:true,quality:97}).toFile('public/'+src)
 if(n===192||n===512)icons.push({src,sizes:n+'x'+n,type:'image/png',purpose:'any'})
 }
 await sharp('public/icon.svg',{density:288}).resize(452,452).extend({top:30,bottom:30,left:30,right:30,background:'#040b20'}).removeAlpha().png({palette:true,quality:97}).toFile('public/frontiers-mask.png')
 icons.push({src:'./frontiers-mask.png',sizes:'512x512',type:'image/png',purpose:'maskable'})
 const path='public/manifest.webmanifest'
 const manifest=JSON.parse(fs.readFileSync(path,'utf8'))
 fs.writeFileSync(path,JSON.stringify({...manifest,icons},null,2)+'\n')
}
render().catch(e=>{console.error(e);process.exitCode=1})
