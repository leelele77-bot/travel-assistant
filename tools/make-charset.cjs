// 生成字体子集所需字符表：GB2312 一级常用汉字（3755字）+ 应用固定文案 + 标点
// 用途：配合 subset-font 把站酷快乐体 TTF 子集化成小体积 woff2
const fs = require('fs');

let s = '';
// GB2312 一级汉字区（0xB0A1 - 0xD7F9）
for (let h = 0xB0; h <= 0xD7; h++) {
  const lo = h < 0xD7 ? 0xFF : 0xF9;
  for (let l = 0xA1; l <= lo; l++) {
    try {
      s += new TextDecoder('gb2312').decode(new Uint8Array([h, l]));
    } catch (e) { /* 忽略无效码位 */ }
  }
}
// 应用固定文案里出现的字符（含 GB2312 之外的「楽」等）
s += '楽Travel旅行程备忘记录指南记账设置新建编辑删除保存分享备份花费清单天气搜索导入导出关于取消确认添加照片拍照相册备注时间地点出行方式交通住宿餐饮门票购物其他飞机火车地铁公交打车自驾步行轮船护照签证转换插头药品手机充电器雨伞洗漱防晒衣物保险攻略东京京都大阪首尔曼谷新加坡香港澳门台湾日本韩国泰国马来西亚印尼越南·';
// ASCII + 常用标点
s += "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ，。！？、：；（）《》“”‘’—…·,.:;!?()%¥$&+-*/=#@~";

fs.writeFileSync('fonts/chars.txt', s, 'utf8');
console.log('字符数:', s.length);
