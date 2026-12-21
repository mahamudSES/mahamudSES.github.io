import { readFile, writeFile, mkdir } from 'node:fs/promises';

// Both endpoints expose public information. No personal-profile tokens are required.
const cache = '.cache/social-profiles.json';
let records = {};
try { records = JSON.parse(await readFile(cache, 'utf8')); } catch {}
const trim = (value, max = 110) => typeof value === 'string' ? value.trim().slice(0,max) : '';
async function getJSON(url, headers = {}) {
  const response = await fetch(url, {headers:{Accept:'application/json',...headers}, signal:AbortSignal.timeout(15000)});
  if (!response.ok) throw Error('HTTP ' + response.status);
  return response.json();
}
async function github() {
  const user = await getJSON('https://api.github.com/users/mahamudSES', {
    'User-Agent':'mahamudSES-portfolio',
    ...(process.env.GITHUB_TOKEN ? {Authorization:'Bearer ' + process.env.GITHUB_TOKEN} : {})
  });
  if (user.login?.toLowerCase() !== 'mahamudses') throw Error('Unexpected GitHub identity');
  return {
    name:trim(user.name), detail:trim(user.bio), avatar:trim(user.avatar_url,350),
    repositories:user.public_repos, followers:user.followers, fetchedAt:new Date().toISOString()
  };
}
async function orcid() {
  const record = await getJSON('https://pub.orcid.org/v3.0/0009-0005-8158-8452/record');
  if (record['orcid-identifier']?.path !== '0009-0005-8158-8452') throw Error('Unexpected ORCID identity');
  const personName = record.person?.name;
  const name = personName?.['credit-name']?.value || [personName?.['given-names']?.value,personName?.['family-name']?.value].filter(Boolean).join(' ');
  const works = record['activities-summary']?.works?.group;
  return {name:trim(name),works:Array.isArray(works)?works.length:undefined,fetchedAt:new Date().toISOString()};
}
await Promise.all(Object.entries({github,orcid}).map(async ([key,read])=>{
  try { records[key] = await read(); console.log(key + ' synced'); }
  catch (error) { console.warn(key + ' unavailable; keeping last successful public snapshot if any. ' + error.message); }
}));
await mkdir('.cache',{recursive:true});
await writeFile(cache, JSON.stringify(records,null,2)+'\n');
await writeFile('public/social-profiles.json', JSON.stringify(records,null,2)+'\n');
