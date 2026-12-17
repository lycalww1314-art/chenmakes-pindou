const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const PORT=process.env.PORT||8080, DATA=process.env.DATA_DIR||path.join(__dirname,'data');
fs.mkdirSync(DATA,{recursive:true});
const KF=path.join(DATA,'keys.json');
let keys={}; try{keys=JSON.parse(fs.readFileSync(KF))}catch{}
const save=()=>fs.writeFileSync(KF,JSON.stringify(keys,null,2));
const DUR={day:864e5,week:7*864e5,forever:Infinity};
function send(res,code,obj){res.writeHead(code,{'Content-Type':'application/json'});res.end(JSON.stringify(obj))}
function body(req){return new Promise(r=>{let d='';req.on('data',c=>d+=c);req.on('end',()=>{try{r(JSON.parse(d||'{}'))}catch{r({})}})})}
http.createServer(async(req,res)=>{
 const u=new URL(req.url,'http://x');
 if(u.pathname==='/health')return send(res,200,{status:'healthy'});
 if(u.pathname==='/api/activate'&&req.method==='POST'){const{key,device}=await body(req);const k=keys[(key||'').trim().toUpperCase()];
  if(!k)return send(res,400,{ok:false,msg:'卡密不存在，检查有没有抄错'});
  if(k.device&&k.device!==device)return send(res,400,{ok:false,msg:'此卡已绑其他设备，换手机联系卖家重置'});
  if(!k.activatedAt){k.activatedAt=Date.now();k.device=device;save()}
  const exp=k.type==='forever'?null:k.activatedAt+DUR[k.type];
  if(exp&&Date.now()>exp)return send(res,400,{ok:false,msg:'卡密已过期'});
  return send(res,200,{ok:true,type:k.type,expiresAt:exp});}
 if(u.pathname==='/api/admin/generate'&&req.method==='POST'){
  if(req.headers['x-admin-token']!==process.env.ADMIN_TOKEN||!process.env.ADMIN_TOKEN)return send(res,403,{ok:false,msg:'forbidden'});
  const{type='day',count=10}=await body(req);const out=[];
  for(let i=0;i<Math.min(count,200);i++){const code='CM-'+type.toUpperCase()+'-'+crypto.randomBytes(4).toString('hex').toUpperCase();
   keys[code]={type,createdAt:Date.now()};out.push(code)}
  save();return send(res,200,{ok:true,keys:out});}
 let f=u.pathname==='/'?'index.html':u.pathname.slice(1);
 f=path.join(__dirname,'public',path.normalize(f));
 if(!f.startsWith(path.join(__dirname,'public'))||!fs.existsSync(f)){res.writeHead(404);return res.end('not found')}
 res.writeHead(200,{'Content-Type':f.endsWith('.html')?'text/html;charset=utf-8':'application/octet-stream'});
 fs.createReadStream(f).pipe(res);
}).listen(PORT,'0.0.0.0',()=>console.log('chenmakes pindou on',PORT));
