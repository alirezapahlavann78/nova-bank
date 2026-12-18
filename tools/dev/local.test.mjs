import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {parseEnv,validateLocal,createLocalEnv} from './local.mjs';
const api={DATABASE_URL:'postgresql://nova:nova@localhost:5432/nova_bank?schema=public',NODE_ENV:'development',PORT:'3000',API_PREFIX:'/api/v1',JWT_SECRET:'a'.repeat(64),REFRESH_TOKEN_SECRET:'b'.repeat(64)};
const mobile={EXPO_PUBLIC_API_URL:'http://localhost:3000/api/v1'};
test('local-only database/env gate rejects remote/prod/wrong db before migrations',()=>{
 assert.doesNotThrow(()=>validateLocal(api,mobile));
 for(const DATABASE_URL of ['postgresql://nova:pw@production.example/nova_bank','postgresql://nova:pw@localhost/other','postgresql://other:pw@localhost/nova_bank']) assert.throws(()=>validateLocal({...api,DATABASE_URL},mobile));
 assert.throws(()=>validateLocal({...api,NODE_ENV:'production'},mobile));
 assert.throws(()=>validateLocal(api,{EXPO_PUBLIC_API_URL:'https://example.com'}));
 assert.throws(()=>validateLocal({...api,JWT_SECRET:'change-me-in-production-32-chars-minimum'},mobile));
});
test('dotenv handles quotes and comments without executing input',()=>{
 assert.deepEqual(parseEnv('# Comment\nPORT=3000 # local\nJWT_SECRET="a=b"\n'),{PORT:'3000',JWT_SECRET:'a=b'});
});
test('setup creates independent random secrets but never overwrites existing env',()=>{
 const root=mkdtempSync(path.join(tmpdir(),'nova-launch-'));
 try{
 mkdirSync(path.join(root,'apps/api'),{recursive:true});mkdirSync(path.join(root,'apps/mobile'),{recursive:true});
 writeFileSync(path.join(root,'.env.example'),'JWT_SECRET=placeholder\nREFRESH_TOKEN_SECRET=placeholder\n');
 createLocalEnv(root);const content=readFileSync(path.join(root,'apps/api/.env'),'utf8');const config=parseEnv(content);
 assert.equal(config.JWT_SECRET.length,64);assert.notEqual(config.JWT_SECRET,config.REFRESH_TOKEN_SECRET);
 createLocalEnv(root);assert.equal(readFileSync(path.join(root,'apps/api/.env'),'utf8'),content);
 assert.equal(parseEnv(readFileSync(path.join(root,'apps/mobile/.env'),'utf8')).EXPO_PUBLIC_API_URL,mobile.EXPO_PUBLIC_API_URL);
 }finally{rmSync(root,{recursive:true,force:true});}
});
