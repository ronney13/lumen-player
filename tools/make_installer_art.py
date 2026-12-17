"""Gera as imagens dos instaladores (Inno Setup e WiX) do Lumen Player."""

import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "build"

BG_TOP = (10, 13, 20)
BG_BOTTOM = (20, 24, 38)
VIOLET = (139, 92, 246)
CYAN = (34, 211, 238)
TEXT = (238, 241, 247)
MUTED = (139, 147, 167)


def app_version() -> str:
    try:
        return str(json.loads((ROOT / "package.json").read_text(encoding="utf-8")).get("version", ""))
    except (OSError, ValueError):
        return ""


def font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont:
    name = "segoeuib.ttf" if bold else "segoeui.ttf"
    try:
        return ImageFont.truetype(str(Path("C:/Windows/Fonts") / name), size)
    except OSError:
        return ImageFont.load_default(size)


def lerp(a, b, t):
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))


def background(width: int, height: int) -> Image.Image:
    image = Image.new("RGB", (width, height), BG_TOP)
    pixels = image.load()
    for y in range(height):
        color = lerp(BG_TOP, BG_BOTTOM, y / max(1, height - 1))
        for x in range(width):
            pixels[x, y] = color
    return image.convert("RGBA")


def add_glow(image: Image.Image, center, radius, color, alpha=90):
    glow = Image.new("RGBA", image.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(glow)
    x, y = center
    draw.ellipse((x - radius, y - radius, x + radius, y + radius),
                 fill=(*color, alpha))
    glow = glow.filter(ImageFilter.GaussianBlur(radius * 0.55))
    image.alpha_composite(glow)


def wave_mark(image: Image.Image, center, height, gap_ratio=1.18, color=(255, 255, 255, 235)):
    draw = ImageDraw.Draw(image)
    heights = [0.42, 0.72, 1.0, 0.65, 0.38]
    bar_w = height * 0.13
    gap = bar_w * gap_ratio
    total = len(heights) * bar_w + (len(heights) - 1) * gap
    x = center[0] - total / 2
    for factor in heights:
        bar_h = height * factor
        y0 = center[1] - bar_h / 2
        draw.rounded_rectangle((x, y0, x + bar_w, y0 + bar_h),
                               radius=bar_w / 2, fill=color)
        x += bar_w + gap


def eq_bars(image: Image.Image, box, factors, radius=3):
    """Desenha um mini equalizador dentro de `box` (x0, y0, x1, y1)."""
    draw = ImageDraw.Draw(image)
    x0, y0, x1, y1 = box
    count = len(factors)
    gap = max(2, int((x1 - x0) * 0.035))
    bar_w = max(2, (x1 - x0 - gap * (count - 1)) // count)
    height = y1 - y0
    x = x0
    for i, factor in enumerate(factors):
        bar_h = max(4, int(height * factor))
        color = lerp(VIOLET, CYAN, i / max(1, count - 1)) + (215,)
        draw.rounded_rectangle((x, y1 - bar_h, x + bar_w, y1),
                               radius=min(radius, bar_w // 2), fill=color)
        x += bar_w + gap


def gradient_badge(size: int) -> Image.Image:
    badge = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    pixels = badge.load()
    for y in range(size):
        for x in range(size):
            t = (x + y) / (2 * (size - 1))
            pixels[x, y] = (*lerp(VIOLET, CYAN, t), 255)
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).rounded_rectangle(
        (0, 0, size - 1, size - 1), radius=int(size * 0.23), fill=255)
    out = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    out.paste(badge, (0, 0), mask)
    return out


def glass_card(image: Image.Image, box, radius=12, alpha=22):
    card = Image.new("RGBA", image.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(card)
    draw.rounded_rectangle(box, radius=radius, fill=(255, 255, 255, alpha),
                           outline=(255, 255, 255, 46), width=1)
    image.alpha_composite(card)


def wizard_large() -> Image.Image:
    width, height = 164, 314
    image = background(width, height)
    add_glow(image, (width * 0.9, height * 0.95), 130, VIOLET, 100)
    add_glow(image, (width * 0.02, height * 0.08), 90, CYAN, 48)

    badge = gradient_badge(62)
    image.alpha_composite(badge, (int(width / 2 - 31), 46))
    wave_mark(image, (width / 2, 77), 27)

    draw = ImageDraw.Draw(image)
    draw.text((width / 2, 138), "Lumen", font=font(26, bold=True),
              anchor="mm", fill=TEXT + (255,))
    draw.text((width / 2, 160), "PLAYER DE MÚSICA", font=font(10),
              anchor="mm", fill=MUTED + (255,))

    # cartão de vidro com mini equalizador
    card = (18, 188, width - 18, 244)
    glass_card(image, card, radius=12, alpha=20)
    eq_bars(image, (30, 198, width - 30, 234),
            [0.35, 0.6, 0.85, 0.55, 1.0, 0.5, 0.75, 0.4])

    draw = ImageDraw.Draw(image)
    draw.text((width / 2, 260), "MP3 · FLAC · WAV · OGG", font=font(9),
              anchor="mm", fill=MUTED + (255,))
    draw.text((width / 2, 274), "OPUS · M4A · AAC", font=font(9),
              anchor="mm", fill=MUTED + (255,))
    version = app_version()
    if version:
        draw.text((width / 2, 294), f"v{version}", font=font(9),
                  anchor="mm", fill=(110, 118, 138, 255))
    return image.convert("RGB")


def wizard_small() -> Image.Image:
    size = 55
    image = Image.new("RGBA", (size, size), BG_TOP + (255,))
    badge = gradient_badge(size - 6)
    image.alpha_composite(badge, (3, 3))
    wave_mark(image, (size / 2, size / 2 + 1), 24)
    return image.convert("RGB")


def banner() -> Image.Image:
    width, height = 493, 58
    image = background(width, height)
    add_glow(image, (width * 0.92, height * 0.1), 80, VIOLET, 70)
    badge = gradient_badge(30)
    image.alpha_composite(badge, (14, 14))
    wave_mark(image, (29, 30), 14)
    draw = ImageDraw.Draw(image)
    draw.text((54, height / 2), "Lumen Player", font=font(15, bold=True),
              anchor="lm", fill=TEXT + (255,))
    right = "player de música · Windows 11"
    version = app_version()
    if version:
        right = f"v{version} · {right}"
    draw.text((width - 14, height / 2), right,
              font=font(9), anchor="rm", fill=MUTED + (255,))
    return image.convert("RGB")


def dialog() -> Image.Image:
    width, height = 493, 312
    image = background(width, height)
    add_glow(image, (width * 0.5, height * 0.35), 190, VIOLET, 80)
    add_glow(image, (width * 0.15, height * 0.95), 120, CYAN, 35)
    badge = gradient_badge(92)
    image.alpha_composite(badge, (int(width / 2 - 46), 52))
    wave_mark(image, (width / 2, 99), 40)
    glass_card(image, (width // 2 - 120, 178, width // 2 + 120, 224), radius=10, alpha=16)
    eq_bars(image, (width // 2 - 104, 186, width // 2 + 104, 216),
            [0.3, 0.55, 0.8, 0.5, 1.0, 0.45, 0.7, 0.35, 0.6])
    draw = ImageDraw.Draw(image)
    draw.text((width / 2, 244), "Lumen Player", font=font(26, bold=True),
              anchor="mm", fill=TEXT + (255,))
    draw.text((width / 2, 272), "Música leve, bonita e rápida.",
              font=font(12), anchor="mm", fill=MUTED + (255,))
    version = app_version()
    if version:
        draw.text((width / 2, 292), f"v{version}", font=font(10),
                  anchor="mm", fill=(110, 118, 138, 255))
    return image.convert("RGB")


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for name, image in (
        ("wizard.bmp", wizard_large()),
        ("wizard_small.bmp", wizard_small()),
        ("banner.bmp", banner()),
        ("dialog.bmp", dialog()),
    ):
        path = OUT / name
        image.save(path)
        print(f"OK: {path}")


if __name__ == "__main__":
    main()
