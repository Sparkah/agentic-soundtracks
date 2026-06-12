from PIL import Image, ImageDraw, ImageFont
F = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"
BG = (12, 14, 22, 255)
INK = (232, 236, 248, 255); NEON = (255, 92, 168, 255); CYAN = (70, 230, 255, 255)
DIM = (139, 147, 176, 255); LIME = (125, 255, 138, 255)

def card(lines, path):
    im = Image.new("RGBA", (1280, 720), BG)
    d = ImageDraw.Draw(im)
    total = sum(size + gap for _, _, size, gap in lines)
    y = (720 - total) // 2
    for text, color, size, gap in lines:
        f = ImageFont.truetype(F, size)
        w = d.textlength(text, font=f)
        d.text(((1280 - w) / 2, y), text, font=f, fill=color)
        y += size + gap
    im.convert("RGB").save(path)

card([
    ("Soundtracks as Code", NEON, 72, 28),
    ("a music engine for LLM-built games", INK, 36, 24),
    ("Bandlings is the playable proof", CYAN, 32, 28),
    ("Built in London  -  12 June 2026", DIM, 26, 0),
], "/tmp/hackathon_video/title.png")

card([
    ("LLM agents can ship games with original music by default", INK, 34, 22),
    ("Bandlings turns generation into gameplay", NEON, 40, 38),
    ("demo-built-in-london.vercel.app", CYAN, 30, 14),
    ("game-factory.tech/p/bandlings", CYAN, 30, 0),
], "/tmp/hackathon_video/close.png")

# transparent caption strip for the demo-page segment
im = Image.new("RGBA", (1280, 720), (0, 0, 0, 0))
d = ImageDraw.Draw(im)
f = ImageFont.truetype(F, 30)
txt = "Doom-like genome - minor key, faster tempo, saw/square synths"
w = d.textlength(txt, font=f)
d.rectangle([(1280 - w) / 2 - 18, 720 - 66, (1280 + w) / 2 + 18, 720 - 14], fill=(12, 14, 22, 200))
d.text(((1280 - w) / 2, 720 - 58), txt, font=f, fill=INK)
im.save("/tmp/hackathon_video/cap_page.png")

# transparent right-side caption block for the fresh gameplay segment
im = Image.new("RGBA", (1280, 720), (0, 0, 0, 0))
d = ImageDraw.Draw(im)
rows = [
    ("Real gameplay", LIME, 54, 115),
    ("hatch a monster", INK, 34, 215),
    ("a new voice joins", INK, 34, 275),
    ("merge twins", INK, 34, 335),
    ("the song gains a lane", CYAN, 34, 395),
]
for text, color, size, y in rows:
    f = ImageFont.truetype(F, size)
    d.text((560, y), text, font=f, fill=color)
im.save("/tmp/hackathon_video/cap_gameplay.png")

# transparent right-side caption block for the bandlings segment
im = Image.new("RGBA", (1280, 720), (0, 0, 0, 0))
d = ImageDraw.Draw(im)
rows = [
    ("The product use", LIME, 54, 120),
    ("your collection IS the band", INK, 34, 215),
    ("tier = instrument lane", INK, 34, 275),
    ("merge a monster, upgrade the song", INK, 34, 335),
    ("every player hears their own track", CYAN, 34, 395),
]
for text, color, size, y in rows:
    f = ImageFont.truetype(F, size)
    d.text((560, y), text, font=f, fill=color)
im.save("/tmp/hackathon_video/cap_band.png")
print("cards done")
