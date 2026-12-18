import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';
const require=createRequire(import.meta.url);
const read=file=>readFileSync(new URL(`../${file}`,import.meta.url),'utf8');
const url=source=>`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`;
const emit=source=>ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext}}).outputText;
const zod=JSON.stringify(pathToFileURL(require.resolve('zod')).href);
const m=await import(url(emit(read('utils/financialReports.ts')).replaceAll('"zod"',zod)));
// Production backend model supplies fixture; tests never import it into the mobile app.
const backend=await import(url(emit(readFileSync(new URL('../../api/src/reports/financial-report.ts',import.meta.url),'utf8')).replaceAll("'zod'",zod).replaceAll('"zod"',zod)));
const selection={from:'1405/09/23',to:'1405/09/23',currency:'IRT',granularity:'day'};
const raw=()=>backend.buildFinancialReport([],'owner',selection);
test('new typed server report parses complete context, empty money stays null',()=>{const report=m.parseFinancialReport(raw(),selection);assert.equal(report.overview.income,null);assert.equal(report.overview.status,'empty');});
test('mismatched currencies and stale selected range are rejected',()=>{
 for(const mutate of [r=>r.currency='USD',r=>r.overview.currency='USD',r=>r.comparison.currency='EUR',r=>r.period.from='1405/09/22',r=>r.truncated=true,r=>r.version=2]){const r=raw();mutate(r);assert.throws(()=>m.parseFinancialReport(r,selection));}
});
test('null/malformed/partial monetary data not converted to0; partial totals fail closed',()=>{
 for(const income of ['123',1.2,NaN,Infinity]){const r=raw();r.overview.income=income;assert.throws(()=>m.parseFinancialReport(r,selection));}
 const r=raw();r.overview.status='partial';r.overview.income=0;assert.throws(()=>m.parseFinancialReport(r,selection));
});
test('bank reference model strips any token/credentials and never claims connected',()=>{
 const id='11111111-1111-4111-8111-111111111111';const rows=m.parseBankReferences([{id,name:'بانک',nameEn:'Bank',accessToken:'private',refreshToken:'private',connected:true}]);
 assert.deepEqual(rows,[{id,name:'بانک',nameEn:'Bank'}]);assert.equal(Object.values(m.BANK_CONNECTION_CAPABILITIES).some(Boolean),false);
 assert.throws(()=>m.parseBankReferences([{id:'bad'}]));
});
test('report and bank services authenticated, bank catalogue GET-only and no legacy money fetch',async()=>{
 const apiUrl=url(emit(read('services/api.ts')));const service=await import(url(emit(read('services/financialReports.ts')).replaceAll('"./api"',JSON.stringify(apiUrl))));
 const old=globalThis.fetch,base=process.env.EXPO_PUBLIC_API_URL;const calls=[];process.env.EXPO_PUBLIC_API_URL='https://test.invalid/api/v1';
 globalThis.fetch=async(endpoint,options)=>{calls.push({endpoint,options});return {ok:true,status:200,json:async()=>({})};};
 try{await service.getFinancialReport('test-token',selection);await service.getBankReferences('test-token');assert.equal(calls[0].endpoint.includes('/reports/financial?'),true);assert.equal(calls[1].endpoint.endsWith('/banks'),true);assert.equal(calls.every(call=>call.options.method==='GET'&&call.options.headers.Authorization==='Bearer test-token'),true);}finally{globalThis.fetch=old;if(base===undefined)delete process.env.EXPO_PUBLIC_API_URL;else process.env.EXPO_PUBLIC_API_URL=base;}
});
test('canonical design/state lifecycle and server-scaled trend; no client sums',()=>{
 const screen=read('components/features/reports/ReportsScreen.tsx');assert.match(screen,/<InsightsState/);assert.match(screen,/point.incomeWidth/);assert.doesNotMatch(screen,/\.reduce\(|income\s*[-+]\s*.*expense/);
 const bank=read('components/features/reports/BankConnectionsScreen.tsx');assert.doesNotMatch(bank,/Input|postWithAuth|syncBank|accessToken/);
 assert.match(read('app/analytics/index.tsx'),/ReportsScreen/);assert.match(read('app/money/reports.tsx'),/ReportsScreen/);
});
