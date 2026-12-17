// Run from the project root with Node 20+. Never distribute the private key.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { createHash, createPublicKey, sign } from 'node:crypto'
import { homedir } from 'node:os'
import { join } from 'node:path'

const read=name=>readFileSync(name)
const key=read(process.env.GPTKIT_SIGNING_KEY || join(homedir(),'.gptkit','release-private.pem'))
const spki=createPublicKey(key).export({type:'spki',format:'der'}).toString('base64')
if(!read('catalog.js').toString().includes("const publicKey='"+spki+"'"))throw Error('Unexpected signing key')
const {version,homepage_url}=JSON.parse(read('manifest.json'))
if(!/^\d+\.\d+\.\d+$/.test(version)||homepage_url!=='https://github.com/yunwuee/gptkit')throw Error('Invalid release')
const files={}
const paths=[...readdirSync('.').filter(n=>/^[a-z][a-z0-9-]*\.(js|css|html)$/.test(n)),
 'manifest.json', ...[16,24,32,48,128].map(n=>'icons/'+n+'.png')]
for(const name of paths.sort()){
 const bytes=read(name)
 if(!name.endsWith('.png')&&bytes.includes(13))throw Error('Use LF line endings for '+name)
 files[name]={size:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')}
}
const payload={format:1,repo:'yunwuee/gptkit',version,files}
const signature=sign('sha256',Buffer.from(JSON.stringify(payload)),{key,dsaEncoding:'ieee-p1363'}).toString('base64')
writeFileSync('update.json',JSON.stringify({payload,signature},null,2)+'\n')
console.log('Signed GPTKit',version,paths.length,'runtime files')
