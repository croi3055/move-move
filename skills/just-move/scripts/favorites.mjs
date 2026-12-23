import { writeFile } from "node:fs/promises";
const [, , input, output] = process.argv;
const url = new URL(input);
const id = url.searchParams.get("fid");
if (url.hostname !== "space.bilibili.com" || !/^\d+$/.test(id)) throw Error("请提供含 fid 的 B 站空间收藏夹链接");
const items = new Map();
for (let page = 1; ; page++) {
  if (page > 100) throw Error("超过 2000 条，请分批整理");
  const api = new URL("https://api.bilibili.com/x/v3/fav/resource/list");
  api.search = new URLSearchParams({media_id:id, pn:page, ps:20, platform:"web"});
  const response = await fetch(api, {headers: {"User-Agent":"Mozilla/5.0", Referer:"https://space.bilibili.com/"}, signal:AbortSignal.timeout(12000)});
  if (!response.ok) throw Error("收藏夹请求失败 " + response.status);
  const {code, data} = await response.json();
  if (code !== 0 || !data?.info || Number(data.info.id) !== Number(id)) throw Error("无法读取公开收藏夹：" + code);
  const before = items.size;
  for (const m of data.medias || []) {
    if (!/^BV\w{10}$/.test(m.bvid) || m.title === "已失效视频") { console.warn("跳过无效条目"); continue; }
    items.set(m.bvid, {title:m.title, url:"https://www.bilibili.com/video/"+m.bvid+"/",
      author:m.upper?.name, seconds:m.duration, cover:m.cover, tags:[]});
  }
  if (!data.has_more) break;
  if (before === items.size) throw Error("分页未返回新内容，停止读取");
}
await writeFile(output, JSON.stringify([...items.values()], null, 2), {flag:"wx"});
console.log("读取条数",items.size);
