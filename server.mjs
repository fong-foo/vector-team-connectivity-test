import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';

const html=readFileSync(new URL('./index.html',import.meta.url));
const health=JSON.stringify({status:'ok',id:'vector-connect-20261207-v1'});
const port=Number(process.env.PORT||5196);
if(!Number.isInteger(port)||port<0||port>65535)throw new Error('端口配置无效');
const server=createServer((request,response)=>{
  response.setHeader('cache-control','no-store');
  response.setHeader('x-content-type-options','nosniff');
  response.setHeader('referrer-policy','no-referrer');
  response.setHeader('x-robots-tag','noindex, nofollow');
  if(!['GET','HEAD'].includes(request.method)){
    response.writeHead(405,{'allow':'GET, HEAD'});response.end();return;
  }
  let path;try{path=new URL(request.url,'http://probe.invalid').pathname;}catch{response.writeHead(400);response.end();return;}
  const body=path==='/'?html:path==='/health.json'?health:null;
  if(body===null){response.writeHead(404);response.end();return;}
  response.setHeader('content-type',path==='/'?'text/html; charset=utf-8':'application/json; charset=utf-8');
  response.writeHead(200);response.end(request.method==='HEAD'?undefined:body);
});
server.listen(port,process.env.HOST||'0.0.0.0',()=>console.log('访问测试服务已启动，端口 '+server.address().port));
process.on('SIGTERM',()=>server.close());
process.on('SIGINT',()=>server.close());
