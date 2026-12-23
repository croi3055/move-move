import { readFile, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
const [, , input, output] = process.argv;
const config = input === "-" ? {} : JSON.parse(await readFile(input,"utf8"));
const presets = {none:[], week:[..."一二三四五六日"].map(x=>"周"+x), body:["肩背","手臂","核心","臀腿","全身"],
  type:["有氧","力量","瑜伽","普拉提","拉伸"],time:["不足15分钟","15至不足30分钟","30至不足45分钟","45分钟及以上"]};
// Embed the same parser in the offline page for later additions.
function duration(title, fallback) {
  const match=String(title).normalize("NFKC").match(/(?<![\d.])(\d{1,3}(?:\.\d+)?)\s*(?:分钟|min(?:ute)?s?(?![a-z]))/i);
  return Math.round(Number(match?.[1])*60) || (Number.isFinite(+fallback) && +fallback>0 ? Math.round(+fallback) : 0);
}
function timeTag(seconds, labels){
  return seconds>0 && labels?.[[900,1800,2700,Infinity].findIndex(limit=>seconds<limit)] || "";
}
const preset = config.preset || "none";
const theme = config.theme ?? "island";
if (!["island","paper","night"].includes(theme)) throw Error("未知主题");
if (!Object.hasOwn(presets,preset)) throw Error("未知分类");
const tags = presets[preset];
const items = [];
let budget = 12000000;
async function cover(src) {
  if (!src || budget <= 0) return "";
  try {
    const url = new URL(src);
    if (!/^i\d+\.hdslb\.com$/.test(url.hostname) || url.port || url.username || url.password || !url.pathname.startsWith("/bfs/")) return "";
    url.protocol = "https:";
    const res = await fetch(url,{redirect:"error",signal:AbortSignal.timeout(6500),headers:{Referer:"https://www.bilibili.com/"}});
    const type = res.headers.get("content-type");
    if (!res.ok || !/^image\/(jpeg|png|webp)$/.test(type)) throw Error();
    const chunks = [];
    let size = 0;
    for await (const chunk of res.body) {
      size += chunk.length;
      if (size > Math.min(budget,2000000)) throw Error();
      chunks.push(chunk);
    }
    budget -= size;
    return "data:"+type+";base64,"+Buffer.concat(chunks).toString("base64");
  } catch { console.warn("封面未嵌入"); return ""; }
}
for (const item of config.items || []) {
  const url = new URL(item.url);
  if (!/^https?:$/.test(url.protocol) || url.username || url.password) throw Error("无效内容链接");
  const seconds = duration(item.title,item.seconds);
  const selected = preset === "time" && seconds > 0
    ? [timeTag(seconds,tags)]
    : tags.filter(t=>item.tags?.includes(t)).slice(0,3);
  items.push({title:String(item.title || url.hostname),url:url.href,author:String(item.author || ""),seconds,
    tags:selected, image:await cover(item.cover)});
}
const css = await readFile(new URL("../style.css",import.meta.url),"utf8");
const themes = await readFile(new URL("../assets/themes.css",import.meta.url),"utf8");
const template = (await readFile(new URL("../assets/template.html",import.meta.url),"utf8"))
  .replace("BASE_STYLE",()=>css).replace("THEME_STYLE",()=>themes).replace("THEME_ID",theme);
const seed = {id:randomUUID(),name:String(config.name ?? "").trim() || "我的跟练视频",tags,items,timeLabels:preset==="time"?tags.slice():null};
const html = template.replace("TIME_HELPERS",()=>duration+"\n"+timeTag).replace("SEED_DATA",()=>JSON.stringify(seed).replaceAll("<","\\u003c"));
await writeFile(output,html,{flag:"wx"});
console.log("内容",items.length,"未分类",items.filter(x=>!x.tags.length).length,"嵌入封面",items.filter(x=>x.image).length);
