import fs from 'node:fs';

const runNumber = Number(process.env.GITHUB_RUN_NUMBER);
if (!Number.isSafeInteger(runNumber) || runNumber < 1) {
  throw new Error('Invalid GITHUB_RUN_NUMBER: ' + process.env.GITHUB_RUN_NUMBER);
}
const versionName = ((100 + runNumber) / 100).toFixed(2);
const versionCode = 1000 + runNumber;
if (!Number.isSafeInteger(versionCode)) throw new Error('versionCode is outside the safe integer range');
if (!process.env.GITHUB_OUTPUT) throw new Error('GITHUB_OUTPUT is not available');
fs.appendFileSync(process.env.GITHUB_OUTPUT, 'version_name=' + versionName + '\nversion_code=' + versionCode + '\n');
console.log('Building ' + versionName + ' (' + versionCode + ') from GITHUB_RUN_NUMBER=' + runNumber);
