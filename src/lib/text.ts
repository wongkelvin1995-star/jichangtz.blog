/** 取开头的完整句子，总长不超过 max；第一句就超长时整句保留，不在句子中间截断 */
function leadSentences(text: string, max: number): string {
  const sentences = text.match(/[^。！？]+[。！？]?/g) ?? [text];
  let out = '';
  for (const s of sentences) {
    if (out && out.length + s.length > max) break;
    out += s;
  }
  return out.trim();
}

/** 场景页（视频 / AI / 游戏）表格里的边界说明：摘自品牌档案，“专项档案记录”是品牌页的栏目名，在场景页改称品牌档案 */
export function scenarioNote(text: string, max = 130): string {
  return leadSentences(text.replace(/“专项档案记录”中/g, '品牌档案里').replace(/“专项档案记录”/g, '品牌档案'), max);
}
