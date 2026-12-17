"""Gera as imagens dos instaladores (Inno Setup e WiX) do Lumen Player."""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "build"

BG_TOP = (10, 13, 20)
BG_BOTTOM = (18, 22, 34)
VIOLET = (139, 92, 246)
CYAN = (34, 211, 238)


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


def wizard_large() -> Image.Image:
    width, height = 164, 314
    image = background(width, height)
    add_glow(image, (width * 0.85, height * 0.92), 130, VIOLET, 95)
    add_glow(image, (width * 0.05, height * 0.1), 90, CYAN, 45)

    badge = gradient_badge(58)
    image.alpha_composite(badge, (int(width / 2 - 29), 58))
    wave_mark(image, (width / 2, 87), 26)

    draw = ImageDraw.Draw(image)
    title = font(25, bold=True)
    subtitle = font(12)
    small = font(10)
    draw.text((width / 2, 150), "Lumen", font=title, anchor="mm", fill=(238, 241, 247, 255))
    draw.text((width / 2, 174), "PLAYER DE MÚSICA", font=small, anchor="mm", fill=(139, 147, 167, 255))
    draw.text((width / 2, 262), "MP3 · FLAC · WAV · OGG", font=subtitle, anchor="mm", fill=(120, 128, 148, 255))
    draw.text((width / 2, 280), "OPUS · M4A · AAC", font=subtitle, anchor="mm", fill=(120, 128, 148, 255))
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
              anchor="lm", fill=(238, 241, 247, 255))
    draw.text((width - 14, height / 2), "player de música para Windows 11",
              font=font(9), anchor="rm", fill=(139, 147, 167, 255))
    return image.convert("RGB")


def dialog() -> Image.Image:
    width, height = 493, 312
    image = background(width, height)
    add_glow(image, (width * 0.5, height * 0.35), 190, VIOLET, 80)
    add_glow(image, (width * 0.15, height * 0.95), 120, CYAN, 35)
    badge = gradient_badge(92)
    image.alpha_composite(badge, (int(width / 2 - 46), 62))
    wave_mark(image, (width / 2, 109), 40)
    draw = ImageDraw.Draw(image)
    draw.text((width / 2, 196), "Lumen Player", font=font(26, bold=True),
              anchor="mm", fill=(238, 241, 247, 255))
    draw.text((width / 2, 226), "Música leve, bonita e rápida.",
              font=font(12), anchor="mm", fill=(139, 147, 167, 255))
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
