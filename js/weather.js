// ============ 天气模块 ============
// 数据源优先级：和风天气（设置里填了密钥时）→ Open-Meteo（免费免注册）→ 过期缓存 → 提示不可用
// 天气结果缓存在本地数据库，30 分钟内重复查看不重新请求

import { dbGet, dbPut } from './db.js';
import { weekdayCN } from './utils.js';

const TTL = 30 * 60 * 1000; // 缓存有效期：30分钟

// Open-Meteo 的天气码 → 中文
const WMO_TEXT = {
  0: '晴', 1: '基本晴朗', 2: '多云', 3: '阴',
  45: '雾', 48: '雾凇',
  51: '毛毛雨', 53: '毛毛雨', 55: '浓毛毛雨', 56: '冻毛毛雨', 57: '强冻毛毛雨',
  61: '小雨', 63: '中雨', 65: '大雨', 66: '冻雨', 67: '强冻雨',
  71: '小雪', 73: '中雪', 75: '大雪', 77: '雪粒',
  80: '小阵雨', 81: '阵雨', 82: '强阵雨', 85: '小阵雪', 86: '强阵雪',
  95: '雷阵雨', 96: '雷阵雨伴冰雹', 99: '强雷暴',
};

// 获取某城市的天气。
// 成功返回 { provider, city, temp, text, daily:[{date,week,text,max,min}], stale, updatedAt }
// 失败返回 null
export async function getWeather(city) {
  if (!city) return null;
  const cacheKey = city + '_weather';
  const cached = await dbGet('weatherCache', cacheKey);

  // 1. 缓存没过期就直接用
  if (cached && Date.now() - cached.fetchedAt < TTL) {
    return { ...cached.data, stale: false, updatedAt: cached.fetchedAt };
  }

  // 2. 尝试拉取最新天气
  const keySetting = await dbGet('settings', 'qweatherKey');
  const key = (keySetting && keySetting.value) || '';
  let result = null;
  if (key) {
    try { result = await fetchQWeather(city, key); }
    catch (e) { console.warn('和风天气获取失败，改用 Open-Meteo', e); }
  }
  if (!result) {
    try { result = await fetchOpenMeteo(city); }
    catch (e) { console.warn('Open-Meteo 获取失败', e); }
  }
  if (result) {
    await dbPut('weatherCache', { id: cacheKey, city, fetchedAt: Date.now(), data: result });
    return { ...result, stale: false, updatedAt: Date.now() };
  }

  // 3. 拉取失败但有过期缓存 → 用旧数据并标注离线
  if (cached) {
    return { ...cached.data, stale: true, updatedAt: cached.fetchedAt };
  }

  return null;
}

// ---------- 数据源1：和风天气（国内城市准确度高，需在设置里填免费密钥） ----------
async function fetchQWeather(city, key) {
  // 城市名 → 城市ID
  const geoRes = await fetch(
    `https://geoapi.qweather.com/v2/city/lookup?location=${encodeURIComponent(city)}&key=${encodeURIComponent(key)}&number=1`);
  if (!geoRes.ok) throw new Error('geo ' + geoRes.status);
  const geo = await geoRes.json();
  const loc = geo.location && geo.location[0];
  if (geo.code !== '200' || !loc) throw new Error('城市未找到');

  // 实时天气
  const nowRes = await fetch(
    `https://devapi.qweather.com/v7/weather/now?location=${loc.id}&key=${encodeURIComponent(key)}`);
  const now = await nowRes.json();
  if (now.code !== '200') throw new Error('now ' + now.code);

  // 未来几天预报（7天没有权限就退到3天）
  let daily = null;
  try {
    const d7Res = await fetch(
      `https://devapi.qweather.com/v7/weather/7d?location=${loc.id}&key=${encodeURIComponent(key)}`);
    const d7 = await d7Res.json();
    if (d7.code === '200') daily = d7.daily;
  } catch (e) { /* 忽略，走3天 */ }
  if (!daily) {
    const d3Res = await fetch(
      `https://devapi.qweather.com/v7/weather/3d?location=${loc.id}&key=${encodeURIComponent(key)}`);
    const d3 = await d3Res.json();
    if (d3.code === '200') daily = d3.daily;
  }

  return {
    provider: 'qweather',
    city: loc.name || city,
    temp: now.now.temp,
    text: now.now.text,
    daily: (daily || []).map(d => ({
      date: d.fxDate, week: weekdayCN(d.fxDate),
      text: d.textDay, max: d.tempMax, min: d.tempMin,
    })),
  };
}

// ---------- 数据源2：Open-Meteo（免费、无需注册、全球覆盖） ----------
async function fetchOpenMeteo(city) {
  // 城市名 → 经纬度（中文名可能命中同名小地方，选人口最多的结果）
  const geoRes = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=5&language=zh&format=json`);
  if (!geoRes.ok) throw new Error('geo ' + geoRes.status);
  const geo = await geoRes.json();
  if (!geo.results || !geo.results.length) throw new Error('城市未找到');
  const best = geo.results.slice().sort((a, b) => (b.population || 0) - (a.population || 0))[0];

  // 当前天气 + 7天预报
  const wRes = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${best.latitude}&longitude=${best.longitude}` +
    '&current=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min' +
    '&timezone=auto&forecast_days=7');
  if (!wRes.ok) throw new Error('weather ' + wRes.status);
  const w = await wRes.json();
  if (!w.current) throw new Error('天气数据异常');

  const days = (w.daily && w.daily.time || []).map((t, i) => ({
    date: t,
    week: weekdayCN(t),
    text: WMO_TEXT[w.daily.weather_code[i]] || '—',
    max: Math.round(w.daily.temperature_2m_max[i]),
    min: Math.round(w.daily.temperature_2m_min[i]),
  }));

  return {
    provider: 'open-meteo',
    city: best.name || city,
    temp: Math.round(w.current.temperature_2m),
    text: WMO_TEXT[w.current.weather_code] || '—',
    daily: days,
  };
}
