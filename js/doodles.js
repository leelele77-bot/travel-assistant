// ============ 插画库（原创扁平插画 · 无描边高级感） ============
// 用法：
//   1) app.js 启动时调用 injectDoodles() 把精灵注入页面
//   2) 任何页面用 doodle('plane', 64) 生成一个指定尺寸的插画引用
// 配色全部跟随 style.css 里的莫兰迪 CSS 变量

const DOODLES_SPRITE = `
<defs>
  <!-- 爱心（LOVE 品牌元素） -->
  <symbol id="doodle-heart" viewBox="0 0 64 64">
    <path d="M32,54 C12,40 8,26 16,18 C24,10 32,16 32,24 C32,16 40,10 48,18 C56,26 52,40 32,54 Z" fill="var(--heart)"/>
    <ellipse cx="24" cy="26" rx="5" ry="3" fill="#FFF" opacity=".35" transform="rotate(-25 24 26)"/>
  </symbol>
  <!-- 太阳脸吉祥物 -->
  <symbol id="doodle-sun" viewBox="0 0 64 64">
    <circle cx="32" cy="34" r="24" fill="var(--sun-soft)" opacity=".55"/>
    <circle cx="32" cy="34" r="16" fill="var(--sun)"/>
    <g fill="var(--sun)" opacity=".8">
      <rect x="29" y="4" width="6" height="10" rx="3"/>
      <rect x="29" y="54" width="6" height="10" rx="3"/>
      <rect x="4" y="31" width="10" height="6" rx="3"/>
      <rect x="50" y="31" width="10" height="6" rx="3"/>
      <rect x="10" y="14" width="9" height="6" rx="3" transform="rotate(-45 14 17)"/>
      <rect x="45" y="14" width="9" height="6" rx="3" transform="rotate(45 49 17)"/>
      <rect x="10" y="48" width="9" height="6" rx="3" transform="rotate(45 14 51)"/>
      <rect x="45" y="48" width="9" height="6" rx="3" transform="rotate(-45 49 51)"/>
    </g>
    <circle cx="27" cy="32" r="2.2" fill="var(--text)" opacity=".75"/>
    <circle cx="37" cy="32" r="2.2" fill="var(--text)" opacity=".75"/>
    <path d="M28,40 Q32,43 36,40" fill="none" stroke="var(--text)" stroke-width="2.2" stroke-linecap="round" opacity=".7"/>
    <circle cx="22" cy="38" r="3.5" fill="var(--heart)" opacity=".35"/>
    <circle cx="42" cy="39" r="3.5" fill="var(--heart)" opacity=".35"/>
  </symbol>
  <!-- 小飞机 -->
  <symbol id="doodle-plane" viewBox="0 0 64 64">
    <ellipse cx="32" cy="44" rx="22" ry="6" fill="var(--blue-soft)" opacity=".6"/>
    <path d="M8,32 Q30,20 54,30 Q32,40 8,32 Z" fill="#FFFFFF"/>
    <path d="M30,31 Q36,22 47,19 Q46,29 35,34 Z" fill="#FFFFFF"/>
    <path d="M47,30 L57,35 L56,41 Z" fill="var(--blue)"/>
    <circle cx="21" cy="31" r="2.2" fill="var(--text)" opacity=".75"/>
    <path d="M4,44 Q9,42 12,44 M7,48 Q11,46 13,48" stroke="var(--blue)" stroke-width="2.5" stroke-linecap="round" opacity=".6"/>
  </symbol>
  <!-- 行李箱 -->
  <symbol id="doodle-suitcase" viewBox="0 0 64 64">
    <ellipse cx="32" cy="55" rx="20" ry="5" fill="var(--pink-soft)" opacity=".7"/>
    <rect x="12" y="24" width="40" height="26" rx="9" fill="var(--pink)"/>
    <path d="M22,24 L22,18 Q22,13 32,13 Q42,13 42,18 L42,24" fill="none" stroke="#C48F8C" stroke-width="4" stroke-linecap="round"/>
    <path d="M16,33 L48,33" stroke="#FFF" stroke-width="2.5" opacity=".5"/>
    <circle cx="24" cy="52" r="3" fill="var(--sand)"/>
    <circle cx="40" cy="52" r="3" fill="var(--sand)"/>
    <circle cx="20" cy="30" r="5" fill="var(--sun)" transform="rotate(-10 20 30)"/>
    <rect x="33" y="27" width="13" height="8" rx="4" fill="var(--blue-soft)" transform="rotate(6 39 31)"/>
  </symbol>
  <!-- 地图图钉 -->
  <symbol id="doodle-pin" viewBox="0 0 64 64">
    <ellipse cx="32" cy="56" rx="14" ry="4" fill="var(--blue-soft)" opacity=".7"/>
    <path d="M32,54 Q18,40 20,27 A12,12 0 1 1 44,27 Q46,40 32,54 Z" fill="var(--blue)"/>
    <circle cx="32" cy="27" r="6" fill="#FFF" opacity=".85"/>
    <circle cx="32" cy="27" r="2.2" fill="var(--blue-deep)"/>
  </symbol>
  <!-- 相机 -->
  <symbol id="doodle-camera" viewBox="0 0 64 64">
    <ellipse cx="32" cy="52" rx="18" ry="4.5" fill="var(--sand-soft)" opacity=".8"/>
    <rect x="11" y="20" width="42" height="30" rx="8" fill="var(--sand)"/>
    <rect x="20" y="13" width="12" height="9" rx="3" fill="var(--sun-soft)"/>
    <circle cx="32" cy="35" r="10" fill="var(--blue)"/>
    <circle cx="32" cy="35" r="6" fill="var(--blue-soft)"/>
    <circle cx="30" cy="33" r="2" fill="var(--text)" opacity=".7"/>
    <circle cx="35" cy="33" r="2" fill="var(--text)" opacity=".7"/>
    <path d="M28.5,38.5 Q32,40.5 35.5,38.5" fill="none" stroke="var(--text)" stroke-width="1.8" stroke-linecap="round" opacity=".6"/>
    <circle cx="12" cy="16" r="4" fill="var(--lav)"/>
  </symbol>
  <!-- 铅笔 -->
  <symbol id="doodle-pencil" viewBox="0 0 64 64">
    <ellipse cx="32" cy="56" rx="16" ry="4" fill="var(--pink-soft)" opacity=".8"/>
    <g transform="rotate(45 32 30)">
      <rect x="24" y="10" width="8" height="26" fill="var(--lav)"/>
      <rect x="24" y="6" width="8" height="5" rx="2.5" fill="var(--pink-soft)"/>
      <path d="M24,36 L28,44 L32,36 Z" fill="var(--sand)"/>
      <path d="M28,44 L28,49" stroke="var(--text)" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>
    </g>
  </symbol>
  <!-- 摊开的书 -->
  <symbol id="doodle-book" viewBox="0 0 64 64">
    <ellipse cx="32" cy="52" rx="22" ry="4.5" fill="var(--lav-soft)" opacity=".8"/>
    <path d="M32,20 Q14,28 9,36 L9,54 Q14,45 32,38 Z" fill="#FFFFFF"/>
    <path d="M32,20 Q50,28 55,36 L55,54 Q50,45 32,38 Z" fill="var(--lav-soft)"/>
    <path d="M32,20 L32,38" stroke="var(--lav)" stroke-width="2.5" opacity=".7"/>
    <path d="M15,44 Q21,42 27,44 M15,49 Q21,47 27,49" stroke="var(--text)" stroke-width="2" stroke-linecap="round" opacity=".3"/>
    <path d="M37,44 Q43,42 49,44 M37,49 Q43,47 49,49" stroke="var(--text)" stroke-width="2" stroke-linecap="round" opacity=".3"/>
  </symbol>
  <!-- 零钱包 -->
  <symbol id="doodle-coin" viewBox="0 0 64 64">
    <ellipse cx="32" cy="56" rx="16" ry="4.5" fill="var(--pink-soft)" opacity=".8"/>
    <circle cx="24" cy="18" r="7.5" fill="var(--sun)"/>
    <text x="24" y="22" text-anchor="middle" font-family="-apple-system,'PingFang SC','Microsoft YaHei',sans-serif" font-size="9" font-weight="700" fill="var(--text)" opacity=".8">¥</text>
    <path d="M20,38 Q32,30 44,38 Q47,54 32,57 Q17,54 20,38 Z" fill="var(--pink)"/>
    <path d="M26,34 Q32,28 38,34" fill="none" stroke="var(--text)" stroke-width="2.5" stroke-linecap="round" opacity=".6"/>
    <circle cx="30" cy="46" r="1.8" fill="var(--text)" opacity=".7"/>
    <circle cx="35" cy="46" r="1.8" fill="var(--text)" opacity=".7"/>
    <path d="M29,51 Q32,53 35,51" fill="none" stroke="var(--text)" stroke-width="2" stroke-linecap="round" opacity=".5"/>
  </symbol>
  <!-- 太阳云（天气） -->
  <symbol id="doodle-suncloud" viewBox="0 0 64 64">
    <circle cx="22" cy="22" r="17" fill="var(--sun-soft)" opacity=".8"/>
    <circle cx="22" cy="24" r="9" fill="var(--sun)"/>
    <g fill="var(--sun)" opacity=".85">
      <rect x="19.5" y="6" width="5" height="8" rx="2.5"/>
      <rect x="19.5" y="34" width="5" height="8" rx="2.5"/>
      <rect x="7" y="21.5" width="8" height="5" rx="2.5"/>
      <rect x="29" y="21.5" width="8" height="5" rx="2.5"/>
    </g>
    <circle cx="19" cy="23" r="1.6" fill="var(--text)" opacity=".7"/>
    <circle cx="25" cy="23" r="1.6" fill="var(--text)" opacity=".7"/>
    <path d="M18,27.5 Q22,29.5 26,27.5" fill="none" stroke="var(--text)" stroke-width="1.8" stroke-linecap="round" opacity=".6"/>
    <path d="M26,44 Q26,35 34,34 Q36,27 44,28 Q53,29 53,38 Q59,39 58,46 Q58,52 50,52 L32,52 Q25,52 26,44 Z" fill="#FFFFFF"/>
  </symbol>
  <!-- 机票 -->
  <symbol id="doodle-ticket" viewBox="0 0 64 64">
    <ellipse cx="32" cy="52" rx="20" ry="4.5" fill="var(--sage-soft)" opacity=".9"/>
    <rect x="9" y="20" width="46" height="24" rx="5" fill="#FFFFFF"/>
    <path d="M24,20 L24,44" stroke="var(--sage)" stroke-width="2" stroke-dasharray="3 3"/>
    <circle cx="24" cy="14" r="3.5" fill="var(--sage-soft)"/>
    <circle cx="24" cy="50" r="3.5" fill="var(--sage-soft)"/>
    <path d="M45,34 C40,28 32,29 28,33 C36,33 40,36 45,34 Z" fill="var(--heart)"/>
    <path d="M12,41 Q16,38 20,41" stroke="var(--text)" stroke-width="1.8" stroke-linecap="round" opacity=".4"/>
    <path d="M12,45 Q16,42 20,45" stroke="var(--text)" stroke-width="1.8" stroke-linecap="round" opacity=".25"/>
  </symbol>
  <!-- 便签 -->
  <symbol id="doodle-note" viewBox="0 0 64 64">
    <ellipse cx="32" cy="54" rx="17" ry="4" fill="var(--sun-soft)" opacity=".9"/>
    <path d="M15,14 L45,14 Q49,14 49,18 L49,34 Q49,38 45,38 L42,38 L39,43 L36,38 L15,38 Q11,38 11,34 L11,18 Q11,14 15,14 Z" fill="var(--sun-soft)"/>
    <path d="M21,23 L43,23 M21,30 L43,30" stroke="var(--text)" stroke-width="2" stroke-linecap="round" opacity=".35"/>
  </symbol>
  <!-- 清单写字板 -->
  <symbol id="doodle-clipboard" viewBox="0 0 64 64">
    <ellipse cx="32" cy="56" rx="16" ry="4" fill="var(--sage-soft)" opacity=".9"/>
    <rect x="15" y="18" width="34" height="38" rx="6" fill="#FFFFFF"/>
    <rect x="25" y="10" width="14" height="12" rx="4" fill="var(--sage)"/>
    <path d="M22,28 L27,33 L34,26 M22,38 L27,43 L34,36" fill="none" stroke="var(--sage)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M22,48 L32,48" stroke="var(--sage)" stroke-width="3" stroke-linecap="round" opacity=".5"/>
  </symbol>
</defs>`;

let injected = false;

// 把精灵注入页面（只需调用一次）
export function injectDoodles() {
  if (injected) return;
  injected = true;
  const holder = document.createElement('div');
  holder.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  holder.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg">${DOODLES_SPRITE}</svg>`;
  document.body.appendChild(holder);
}

// 生成插画引用：doodle('plane', 64) → 一个 64px 的小飞机 svg
export function doodle(name, size) {
  return `<svg viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true"><use href="#doodle-${name}" xlink:href="#doodle-${name}"></use></svg>`;
}
