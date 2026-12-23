const {readFile}=require('node:fs/promises');
const {repository}=require('../backend/store.cjs');
const {renderInvite,siteURL}=require('../backend/service.cjs');
let template;
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
 if(req.method!=='GET'&&req.method!=='HEAD')return res.status(405).end();
 const id=req.query.id;if(typeof id!=='string'||! /^[\w-]{1,80}$/.test(id))return res.status(404).send('Không tìm thấy thiệp mời.');
 try{const guest=await (await repository(process.env)).recipient(id);
  // An earlier /?guest= link still opens the invitation after its guest leaves the list, just without a name.
  if(!guest)return req.query.guest?res.redirect(302,'/'):res.status(404).send('Không tìm thấy thiệp mời.');
  template=template||await readFile(process.cwd()+'/_site/index.html','utf8');const page=renderInvite(template,guest.name,siteURL(process.env)+'/invite/'+id+'/',guest.side);res.setHeader('Content-Type','text/html; charset=utf-8');return req.method==='HEAD'?res.status(200).end():res.status(200).send(page);}catch{return res.status(503).send('Thiệp đang tạm thời gián đoạn. Vui lòng thử lại sau.');}
};
