import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";

export function compare(before, after) {
  const width = Math.max(before?.width || 0, after?.width || 0);
  const height = Math.max(before?.height || 0, after?.height || 0);
  const canvas = () => new PNG({ width, height, fill: true });
  function pad(image) {
    const output = canvas();
    if (image) PNG.bitblt(image, output, 0, 0, image.width, image.height, 0, 0);
    return output.data;
  }
  const diff = canvas();
  const pixels = pixelmatch(pad(before), pad(after), diff.data, width, height, { threshold: 0.1 });
  const resized = before?.width !== after?.width || before?.height !== after?.height;
  return { diff, pixels, changed: resized || pixels > width * height * 0.001 };
}

export function pending(report, approvals) {
  return report.rows.filter(row => row.changed && !approvals.some(a =>
    a.tag === report.tag && a.base === report.base && a.key === row.key && a.hash === row.hash
  )).map(row => row.key);
}
