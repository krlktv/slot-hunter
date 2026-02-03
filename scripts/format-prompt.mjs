import { execSync } from 'child_process';
import * as readline from 'readline';

let list;
try {
  list = execSync('npx prettier --list-different .', {
    encoding: 'utf-8',
    stdio: ['pipe', 'pipe', 'pipe'],
  });
} catch (e) {
  list = e.stdout || '';
}
const files = list.trim() ? list.trim().split('\n') : [];
if (files.length === 0) {
  console.log('All files are formatted.');
  process.exit(0);
}
console.log('Files needing formatting:\n' + files.join('\n'));
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
rl.question(`Format ${files.length} file(s)? (y/n) `, (answer) => {
  rl.close();
  if (answer.toLowerCase() === 'y' || answer.toLowerCase() === 'yes') {
    execSync('npx prettier --write .', { stdio: 'inherit' });
    console.log('Done.');
  } else {
    console.log('Skipped.');
    process.exit(1);
  }
});
