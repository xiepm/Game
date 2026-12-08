'use strict';

// Interpret the observed balance, not a probability or a permanent trait.
// Near-balanced answers must not be described as an unwavering preference.
const wording = {
 EI: {
  balanced:'你的充电方式并不单一：既需要有人接住话，也需要不被打扰的空档。',
  E:['你更常在互动中恢复状态，但也会给自己留一点安静。','你很依赖交流找回活力，别把对方需要独处误读成疏远。'],
  I:['你更常靠独处整理状态，但并不排斥主动分享。','你明显需要独处来恢复状态，记得告诉对方何时会回来聊。']
 },
 SN: {
  balanced:'你既会看实际行动，也会看共同愿景；把两者放在一起，更容易判断承诺是否落地。',
  S:['你较擅长从日常细节经营关系，也愿意听听这些小事背后的意义。','你很看重具体行动，能把关心落实到生活；也给伴侣谈愿望的空间。'],
  N:['你较擅长发现共同的可能，也能回到眼前的小事上。','你很擅长为关系描绘方向，把愿景拆成下一步行动，会更有力量。']
 },
 TF: {
  balanced:'你会在讲道理与顾感受之间切换；争执时先说清此刻需要安慰还是解决办法。',
  T:['你通常先理清事情，也会顾及人的处境；先接住情绪，再谈办法会更顺。','你明显偏向先讲原则，容易过早进入评理；对方此刻可能只是想被听见。'],
  F:['你通常先顾及感受，也能讨论规则；照顾别人时，别把自己的底线省掉。','你明显偏向先照顾感受，容易延后难听却必要的话；有分歧也可以不让步。']
 },
 JP: {
  balanced:'你既能接受计划，也愿意临时调整；适合能一起分清“必须确定”和“可以随意”的人。',
  J:['你通常喜欢事先商量，也能给变化留空间；适合守约、变动时会主动沟通的人。','你明显偏爱提前确定，适合把时间和承诺说清的人；临时变动时先约好新的安排。'],
  P:['你通常喜欢留有余地，也能落实必要安排；适合愿意协商、不过度催定的人。','你明显偏爱保留选择，适合尊重弹性又敢于说出需要的人；别让对方一直等一个答复。']
 }
};

function preferenceNuance(axes) {
 return ['EI','SN','TF','JP'].map(axis => {
  const a=axes[axis], dominant=Math.max(a.leftCount,a.rightCount)/a.total;
  if(dominant<0.6)return wording[axis].balanced;
  const pole=a.leftCount>a.rightCount?a.left:a.right;
  return wording[axis][pole][dominant>=0.85?1:0];
 });
}
module.exports={preferenceNuance};
