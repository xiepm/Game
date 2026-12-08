'use strict';
// Row-major positions in the user's original 4 × 4 illustration sheet.
const codes=['ISTJ','ISFJ','INFJ','INTJ','ISTP','ISFP','INFP','INTP','ESTP','ESFP','ENFP','ENTP','ESTJ','ESFJ','ENFJ','ENTJ'];
const frames=Object.fromEntries(codes.map((code,i)=>[code,{column:i%4,row:Math.floor(i/4)}]));
function tint(hex,amount=0.94){
 return '#'+[1,3,5].map(i=>Math.round(parseInt(hex.slice(i,i+2),16)*(1-amount)+255*amount).toString(16).padStart(2,'0')).join('');
}
module.exports={src:'personality/cards.jpg',frames,aspect:1.5,tint};
