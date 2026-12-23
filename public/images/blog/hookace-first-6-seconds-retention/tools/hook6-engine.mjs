
const SIGNALS = [
  // [id, 名稱, regex, 權重, 適用秒數範圍, 建議文字(負向才有)]
  ['contrast','反差／對比',/但|卻|竟然|沒想到|其實|一模一樣|差了|差別|反而|vs|VS|居然/g, 7,[1,6]],
  ['number','具體數字',/[0-9０-９]+(\.[0-9]+)?|[一二兩三四五六七八九十百千]+[萬億倍](?!別)|[一二兩三四五六七八九十百]+(%|成|天|秒|元)/g, 5,[1,6]],
  ['question','提問',/？|\?|為什麼|怎麼|你知道|是不是|憑什麼/g, 5,[1,4]],
  ['you','直呼觀眾「你」',/你/g, 3,[1,6]],
  ['gap','好奇缺口',/秘密|真相|沒人|不會告訴|關鍵|原因|祕密|內幕|隱藏/g, 7,[1,6]],
  ['warn','警告／損失',/千萬別|不要再|別再|錯了|踩雷|後悔|小心|危險|浪費/g, 6,[1,6]],
  ['result','結果先行',/結果|成功|賺|漲|爆|觀看|翻倍|省下/g, 4,[1,6]],
  ['promise','承諾推進',/教你|方法|步驟|第一|三個|秘訣|原因是|因為|關鍵在|看到最後|怎麼做/g, 4,[3,6]],
  ['greet','寒暄開場',/大家好|哈囉|嗨|歡迎|我是|今天要|今天跟|跟大家|分享一個|首先|在開始之前|話說/g, -9,[1,3],
    '前 3 秒在寒暄或自我介紹，觀眾還不知道為什麼要留下。把結論、數字或反差搬到第一句。'],
  ['filler','贅詞',/然後|就是|那個|其實呢|嗯|呃|基本上/g, -3,[1,6],
    '贅詞拖慢資訊密度，剪掉。'],
];
const BASE = [0.80,0.88,0.92,0.94,0.95,0.96]; // 無訊號時每秒的保留比例

// 依語速把每個字元標上「第幾秒」：中文一字一單位、英數字串一單位、標點不佔時間
function timeline(text, rate){
  const clean = text.replace(/\s+/g,' ').trim();
  const secOf = new Array(clean.length);
  const re=/[A-Za-z0-9]+|[\s\S]/g; let m, count=0;
  while((m=re.exec(clean))){
    const isUnit = !/^[\s，。、！？,.!?；;：:「」"'…—]$/.test(m[0]);
    const sec = Math.floor(count/rate)+1;
    for(let k=0;k<m[0].length;k++) secOf[m.index+k]=sec;
    if(isUnit) count++;
  }
  const secs=['','','','','',''];
  for(let i=0;i<clean.length;i++) if(secOf[i]<=6) secs[secOf[i]-1]+=clean[i];
  return {clean, secOf, secs, seconds:count/rate};
}
function analyze(text, rate){
  const {clean, secOf, secs, seconds} = timeline(text, rate);
  // 在全文比對訊號，再歸到訊號開頭所在的那一秒（避免詞被秒界切斷）
  const hitsBySec=[[],[],[],[],[],[]];
  for(const sig of SIGNALS){
    const [id,name,re,w,[lo,hi],tip]=sig;
    for(const m of clean.matchAll(re)){
      const sec=secOf[m.index];
      if(sec>=lo && sec<=hi && sec<=6 && !hitsBySec[sec-1].some(h=>h.id===id)) hitsBySec[sec-1].push({id,name,w,tip,word:m[0]});
    }
  }
  let r=100, curve=[100], rows=[], seen={}, problems=[], strengths=[];
  secs.forEach((seg,i)=>{
    const sec=i+1, hits=hitsBySec[i];
    let adj=0;
    for(const {id,name,w,tip} of hits){
      const decay = seen[id] ? 0.4 : 1; // 同一訊號重複出現，效果遞減
      adj += w*decay; seen[id]=true;
      if(w<0 && tip && !problems.includes(tip)) problems.push(tip);
      if(w>0 && sec<=2 && !strengths.includes(name)) strengths.push(name);
    }
    if(seg && !hits.some(h=>h.w>0) && sec>=3) adj -= 2; // 這一秒沒有新的鉤子
    let keep = Math.min(0.995, Math.max(0.55, BASE[i] + adj/100));
    if(!seg) keep = 1; // 腳本已結束，不再估算
    r = r*keep; curve.push(r);
    rows.push({sec,seg,hits,keep});
  });
  const firstPos = rows.findIndex(x=>x.hits.some(h=>h.w>0));
  if(firstPos<0) problems.push('前 6 秒找不到任何鉤子訊號（反差、數字、提問、好奇缺口、警告）。');
  else if(firstPos>=2) problems.push(`第一個鉤子出現在第 ${firstPos+1} 秒，太晚。第 1–2 秒就要給觀眾留下來的理由。`);
  if(!rows.slice(2).some(x=>x.hits.some(h=>['promise','gap','result','number'].includes(h.id))))
    problems.push('第 3–6 秒沒有推進開場承諾（方法、原因、結果），容易在第 4–6 秒流失。');
  if(seconds<6) problems.push(`腳本約 ${seconds.toFixed(1)} 秒，不足 6 秒的部分不估算。`);
  const score = Math.round(Math.max(0, Math.min(100, (curve[6]-35)/(80-35)*100)));
  return {rows,curve,score,problems,strengths,seconds};
}


export {SIGNALS,BASE,timeline,analyze};
