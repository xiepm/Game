'use strict';
const indicators=[
 {axis:'EI',name:'亲密充电',left:'热闹充电',right:'独处回电',hint:'靠互动恢复精神，还是靠安静找回状态'},
 {axis:'SN',name:'心动视角',left:'细节感知',right:'可能想象',hint:'先看眼前的细节，还是先想未来的可能'},
 {axis:'TF',name:'关系判断',left:'讲理优先',right:'感受优先',hint:'先理清原则，还是先照顾具体感受'},
 {axis:'JP',name:'相处节奏',left:'提前安排',right:'随性调整',hint:'有计划更安心，还是留余地更自在'}
];
const colors={ISTJ:'#876123',ISFJ:'#AD5148',INFJ:'#7253A5',INTJ:'#455E98',ISTP:'#456A89',ISFP:'#9C5283',INFP:'#A54971',INTP:'#77538F',ESTP:'#286B94',ESFP:'#AC407A',ENFP:'#824490',ENTP:'#A34083',ESTJ:'#57713D',ESFJ:'#AB5341',ENFJ:'#8A4E9E',ENTJ:'#2C6480'};
// Original game recommendations; scores describe our rubric, not success odds.
function rankPartners(code,profiles){
 if(!profiles[code])return [];
 const items=Object.values(profiles).map(p=>{
  const vision=code[1]===p.code[1],rhythm=code[3]===p.code[3],balance=code[2]!==p.code[2];
  const score=(vision?3:0)+(rhythm?3:0)+(balance?2:1)+1;
  const reason=(vision?'看待生活的角度接近':'一个盯细节，一个看可能')+'，'+(rhythm?'日常节奏更容易对上':'需要商量计划与临时变化')+'。'+(balance?'理由与感受可以互相补位，但别把差异当成谁更正确。':'判断事情的语言相近，也要防止一起忽略另一面。')+(code[0]===p.code[0]?'亲密充电方式相近，也要保留各自的安排。':'一个靠互动回电，一个靠独处恢复，给彼此留出空间。');
  return {id:p.code,name:p.name,color:colors[p.code],score,reason};
 }).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id));
 const scores=[...new Set(items.map(p=>p.score))];
 return items.map(p=>({...p,rank:scores.indexOf(p.score)+1,tied:items.filter(o=>o.score===p.score).length>1}));
}
module.exports={indicators,colors,rankPartners};
