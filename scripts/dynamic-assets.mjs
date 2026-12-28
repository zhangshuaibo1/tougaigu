import { statSync } from 'node:fs';
import { join } from 'node:path';
import { FESTIVALS } from '../dist/dream-festivals.js';
import { CAST } from '../dist/dream-story.js';
import { PORTRAIT_MOODS } from '../dist/dream-story-portrait.js';
import { REWARD_ITEMS } from '../dist/play-rewards.js';

// 按游戏当前可选内容展开动态 URL。常规的 src、import 与 new URL 扫描不会看到这些路径。
export function verifyDynamicAssets(root) {
  const paths = new Set(['./assets/festival-hero-starlight.svg']);
  for (const { portrait } of Object.values(CAST)) paths.add(portrait);
  for (const [speaker, moods] of Object.entries(PORTRAIT_MOODS)) {
    for (const mood of moods) paths.add(CAST[speaker].portrait.replace(/\.svg$/, `-${mood}.svg`));
  }
  for (const festival of FESTIVALS) {
    paths.add(festival.portrait);
    paths.add(festival.npc.portrait);
    paths.add(`./assets/festival-item-${festival.id}.svg`);
  }
  for (const item of REWARD_ITEMS) paths.add(`./assets/reward-${item.id}.svg`);
  for (const url of paths) {
    const file = statSync(join(root,url), {throwIfNoEntry:false});
    if (!file?.isFile() || !file.size) throw new Error(`缺少游戏素材 ${url}`);
  }
  return paths;
}
