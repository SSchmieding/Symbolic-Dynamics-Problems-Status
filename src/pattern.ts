export function pattern() {
  let c = document.querySelector("canvas")!,
    ctx = c.getContext("2d")!,
    w = c.clientWidth,
    h = c.clientHeight;
  c.width = 2 * w;
  c.height = 2 * h;
  ctx.scale(2, 2);
  let a: number[] = Array.from({ length: 160 }, (_, i) =>
    [43, 70, 87, 111].includes(i) ? 1 : 0,
  );
  for (let y = 0; y < 42; y++) {
    a = a.map((v, i) => a[i - 1] ^ v ^ a[i + 1]);
    for (let x = 0; x < w / 9; x++) {
      let v = a[x + 38];
      ctx.fillStyle = v
        ? ["#2257cc", "#447ce4", "#8bb1f9", "#1745b8"][
            Math.floor((x + y) / 7) % 4
          ]
        : "#e4edfc";
      ctx.fillRect(x * 9, y * 9 - 58, 8, 8);
    }
  }
}
