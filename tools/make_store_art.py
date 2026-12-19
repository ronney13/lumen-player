"""Gera os materiais da loja (Google Play) do Lumen Player em docs/store/."""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "docs" / "store"

VIOLET = (139, 92, 246)
CYAN = (34, 211, 238)
BG_TOP = (10, 13, 20)
BG_BOTTOM = (20, 24, 38)
TEXT = (238, 241, 247)
MUTED = (139, 147, 167)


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
    draw.ellipse((x - radius, y - radius, x + radius, y + radius), fill=(*color, alpha))
    glow = glow.filter(ImageFilter.GaussianBlur(radius * 0.55))
    image.alpha_composite(glow)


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
        draw.rounded_rectangle((x, y0, x + bar_w, y0 + bar_h), radius=bar_w / 2, fill=color)
        x += bar_w + gap


def icon_512() -> Image.Image:
    source = Image.open(ROOT / "build" / "icon.png").convert("RGBA")
    return source.resize((512, 512), Image.LANCZOS)


def feature_graphic() -> Image.Image:
    width, height = 1024, 500
    image = background(width, height)
    add_glow(image, (width * 0.85, height * 0.15), 260, VIOLET, 110)
    add_glow(image, (width * 0.08, height * 0.95), 200, CYAN, 55)

    badge = gradient_badge(132)
    image.alpha_composite(badge, (90, int(height / 2 - 66)))
    wave_mark(image, (156, height / 2), 58)

    draw = ImageDraw.Draw(image)
    draw.text((262, height / 2 - 62), "Lumen Player", font=font(56, bold=True), fill=TEXT + (255,))
    draw.text((264, height / 2 + 10), "Música, rádios e podcasts",
              font=font(24), fill=MUTED + (255,))
    draw.text((264, height / 2 + 46), "Windows · Linux · macOS · Android",
              font=font(19), fill=(ll := lerp(VIOLET, CYAN, 0.5)) + (255,))
    draw.text((width - 30, height - 26), "github.com/ronney13/lumen-player",
              font=font(16), anchor="rm", fill=(110, 118, 138, 255))
    return image.convert("RGB")


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    icon_512().save(OUT / "icon-512.png")
    feature_graphic().save(OUT / "feature-graphic.png")
    shot = ROOT / "docs" / "screenshot.png"
    if shot.exists():
        Image.open(shot).convert("RGB").save(OUT / "screenshot-1.png")
    print("OK:", OUT)


if __name__ == "__main__":
    main()
