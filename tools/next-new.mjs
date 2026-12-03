// ホームページの作品一覧（index.html）が変わったら、おすすめの一覧（next/next.json）の「最新作」だけをすぐ作りなおす
// （1時間ごとの自動実行（nasubi-stats）は遅れたり飛ばされたりするため。「いま1位・2位」はそのまま残す）
import fs from 'fs';
const EX = new Set(['furoya-no-onna', 'kiku-lemon']); // nasubi-stats の tools/next.mjs と同じ
const html = fs.readFileSync('index.html', 'utf8');
const i = html.indexOf('const GAMES = ['), j = html.indexOf('\n];', i);
if (i < 0 || j < 0) throw new Error('ホームページの作品の一覧が読めない');
const GAMES = new Function('return ' + html.slice(i + 'const GAMES = '.length, j + 2))();
const info = {};
for (const x of GAMES) {
  const m = /nasubi-no-oniwa\.(?:github\.io|com)\/([a-z0-9-]+)\//.exec(x.url || ''); if (!m) continue;
  const g = m[1]; if (EX.has(g)) continue;
  const n = {}; for (const l of ['en', 'zh', 'ko']) if (x[l] && x[l].name) n[l] = x[l].name;
  info[g] = { g, name: x.name, n, img: x.image || '' };
  if (/nasubi-no-oniwa\.com\//.test(x.url)) info[g].u = x.url;
}
const order = GAMES.map(x => (/nasubi-no-oniwa\.(?:github\.io|com)\/([a-z0-9-]+)\//.exec(x.url || '') || [])[1]);
const nw = order.filter((g, k) => g && info[g] && GAMES[k].badge === 'NEW').map(g => info[g]).slice(0, 8);
const cur = JSON.parse(fs.readFileSync('next/next.json', 'utf8'));
if (JSON.stringify(cur.new) === JSON.stringify(nw)) { console.log('最新作は変わっていない'); process.exit(0); }
cur.new = nw; fs.writeFileSync('next/next.json', JSON.stringify(cur));
fs.writeFileSync(process.env.GITHUB_OUTPUT || '/dev/null', 'changed=1\n', { flag: 'a' });
console.log('最新作を作りなおした：', nw.map(x => x.g).join('・'));
