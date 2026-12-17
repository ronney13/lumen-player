"""Gera o ícone do Lumen Player (build/icon.ico) com PIL."""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
OUT_ICO = ROOT / "build" / "icon.ico"
OUT_PNG = ROOT / "build" / "icon.png"

SIZE = 1024
VIOLET = (139, 92, 246)
CYAN = (34, 211, 238)


def lerp(a: tuple[int, int, int], b: tuple[int, int, int], t: float) -> tuple[int, int, int]:
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))


def main() -> None:
    # fundo: quadrado arredondado com gradiente diagonal
    gradient = Image.new("RGBA", (SIZE, SIZE))
    pixels = gradient.load()
    for y in range(SIZE):
        for x in range(SIZE):
            t = (x + y) / (2 * (SIZE - 1))
            r, g, b = lerp(VIOLET, CYAN, t)
            pixels[x, y] = (r, g, b, 255)

    mask = Image.new("L", (SIZE, SIZE), 0)
    draw_mask = ImageDraw.Draw(mask)
    radius = int(SIZE * 0.23)
    draw_mask.rounded_rectangle((0, 0, SIZE - 1, SIZE - 1), radius=radius, fill=255)
    icon = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    icon.paste(gradient, (0, 0), mask)

    # brilho suave no canto superior esquerdo
    glow = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse((-SIZE * 0.25, -SIZE * 0.35, SIZE * 0.7, SIZE * 0.55),
               fill=(255, 255, 255, 46))
    glow = glow.filter(ImageFilter.GaussianBlur(SIZE * 0.09))
    icon.alpha_composite(Image.composite(glow, Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0)), mask))

    # marca: barras de onda sonora
    draw = ImageDraw.Draw(icon)
    bar_w = int(SIZE * 0.062)
    gap = int(SIZE * 0.075)
    heights = [0.24, 0.42, 0.60, 0.38, 0.22]
    total_w = len(heights) * bar_w + (len(heights) - 1) * gap
    x = (SIZE - total_w) / 2
    for h in heights:
        bar_h = SIZE * h
        y0 = (SIZE - bar_h) / 2
        draw.rounded_rectangle(
            (x, y0, x + bar_w, y0 + bar_h),
            radius=bar_w / 2,
            fill=(255, 255, 255, 235),
        )
        x += bar_w + gap

    OUT_ICO.parent.mkdir(parents=True, exist_ok=True)
    icon.save(OUT_PNG)
    icon.save(
        OUT_ICO,
        sizes=[(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)],
    )
    print(f"OK: {OUT_ICO} e {OUT_PNG}")


if __name__ == "__main__":
    main()
