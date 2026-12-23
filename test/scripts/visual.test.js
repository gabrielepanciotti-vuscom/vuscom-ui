import { PNG } from "pngjs";
import { compare, pending } from "../../scripts/lib/visual.mjs";

it("flags added, resized and changed blocks, ignoring equal images", () => {
  const a = new PNG({width:10,height:10,fill:true});
  const b = new PNG({width:10,height:10,fill:true});
  expect(compare(a,b).changed).toBe(false);
  expect(compare(null,b).changed).toBe(true);
  b.data.fill(255);
  b.data.fill(0,0,3);
  expect(compare(a,b).changed).toBe(true);
  expect(compare(a,new PNG({width:11,height:10,fill:true})).changed).toBe(true);
});
it("binds approval to tag, baseline, theme and image pair", () => {
  const row = {key:"dark/button",hash:"abc",changed:true};
  const report = {base:"v1",tag:"v2",rows:[row]};
  const approval = {...row,base:"v1",tag:"v2"};
  expect(pending(report,[approval])).toEqual([]);
  for (const field of ["tag","base","key","hash"])
    expect(pending(report,[{...approval,[field]:"other"}])).toEqual([row.key]);
});

it.runIf(process.env.VISUAL_SMOKE === "1")("captures Button in both themes", async () => {
  const {execFileSync} = await import("node:child_process");
  const {readFileSync} = await import("node:fs");
  execFileSync(process.execPath, ["scripts/visuale.mjs","--section","button"]);
  const report = JSON.parse(readFileSync("visuale/smoke/report.json"));
  expect(report.rows.map(r=>r.key).sort()).toEqual(["dark/button","light/button"]);
},120000);
