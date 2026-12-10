# Renders the storefront icon for dsh-approval-notes (raster only: the awesome list rejects SVG).
from PIL import Image, ImageDraw

SCALE = 4
SIZE = 512 * SCALE


def lerp(a, b, t):
    return tuple(round(x + (y - x) * t) for x, y in zip(a, b))


def rounded_mask(size, radius):
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, size - 1, size - 1), radius=radius, fill=255)
    return mask


def build(size):
    top = (32, 38, 52)
    bottom = (20, 24, 34)
    gradient = Image.new("RGB", (size, size))
    draw = ImageDraw.Draw(gradient)
    for y in range(size):
        draw.line((0, y, size, y), fill=lerp(top, bottom, y / (size - 1)))

    canvas = Image.new("RGB", (size, size), (255, 255, 255))
    canvas.paste(gradient, (0, 0), rounded_mask(size, round(size * 0.25)))

    layer = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    pen = ImageDraw.Draw(layer)

    blue = (91, 140, 255)
    pale = (201, 212, 240)
    grey = (119, 128, 143)

    # The note card.
    pad_x = size * 0.20
    pad_y = size * 0.16
    card = (pad_x, pad_y, size - pad_x, size - pad_y)
    pen.rounded_rectangle(card, radius=round(size * 0.06), fill=(31, 36, 48, 255))

    # Blue rail down the left edge of the card.
    rail_w = size * 0.045
    pen.rounded_rectangle(
        (card[0] + size * 0.005, card[1] + size * 0.005, card[0] + rail_w, card[3] - size * 0.005),
        radius=round(rail_w / 2), fill=blue + (255,),
    )

    # Title rule and two faded body rules.
    x0 = card[0] + rail_w + size * 0.05
    x1 = card[2] - size * 0.06
    pen.rounded_rectangle((x0, card[1] + size * 0.075, x1, card[1] + size * 0.095),
                          radius=round(size * 0.01), fill=pale + (255,))
    for offset in (0.16, 0.21):
        pen.rounded_rectangle((x0, card[1] + size * offset, x1 - size * 0.06, card[1] + size * offset + size * 0.016),
                              radius=round(size * 0.008), fill=grey + (255,))

    # Check mark: the "approved" beat.
    w = max(3, round(size * 0.05))
    pen.line((x0 + size * 0.03, card[3] - size * 0.055,
              x0 + size * 0.065, card[3] - size * 0.022), fill=blue + (255,), width=w)
    pen.line((x0 + size * 0.065, card[3] - size * 0.022,
              x0 + size * 0.13, card[3] - size * 0.085), fill=blue + (255,), width=w)

    return Image.alpha_composite(canvas.convert("RGBA"), layer).convert("RGB")


image = build(SIZE)
for target, name in ((512, "icon-512.png"), (180, "icon-180.png")):
    image.resize((target, target), Image.LANCZOS).save(name, "PNG", optimize=True)
    print("wrote", name, target)
