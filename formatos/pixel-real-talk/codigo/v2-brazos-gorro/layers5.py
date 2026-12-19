"""EP05 layers: room, laptop, body (no right arm) + Santa hat, right-arm poses, sprites.
Logical 120x214, x9 -> 1080x1926 (cropped 1920)."""
from PIL import Image, ImageDraw, ImageFilter
import json, os
W, H, S = 120, 214, 9
OUT = '/home/claude/v5/public/'
os.makedirs(OUT, exist_ok=True)
C = {"wall": "#1c1630", "wall2": "#171228", "floor": "#110d1b", "floor2": "#0d0a15", "neon": "#e8ff00", "neon2": "#9aa800", "neon3": "#4d5400",
     "white": "#f2f2f0", "gray": "#8a8a82", "dark": "#0a0810", "skin": "#b0704a", "skin2": "#93593a", "skin3": "#c98a62", "beard": "#2a1c13", "beard2": "#3a281b",
     "cap": "#141416", "cap2": "#26262b", "capbrim": "#0b0b0d", "hood": "#17171b", "hood2": "#24242a", "hood3": "#0f0f12", "lip": "#7a3d2c", "teeth": "#f4f1ea",
     "eyew": "#f4f1ea", "pupil": "#1a0f08", "chair": "#2a2342", "chair2": "#221c36", "metal": "#2c2c34", "screen": "#1b0f1a",
     "red": "#d6262b", "red2": "#a3161d", "red3": "#ff4a4f", "fur": "#f4f1ea", "fur2": "#cfc9bd"}


def up(img): return img.resize((W * S, H * S), Image.NEAREST).crop((0, 0, 1080, 1920))
def canvas(c=(0, 0, 0, 0)):
    im = Image.new("RGBA", (W, H), c); return im, ImageDraw.Draw(im)
def mk(d): return lambda x, y, w, h, c: d.rectangle([x, y, x + w - 1, y + h - 1], fill=C.get(c, c))
def outline(ch):
    alpha = ch.split()[3]; grown = alpha.filter(ImageFilter.MaxFilter(3))
    o = Image.new("RGBA", (W, H), C["dark"]); o.putalpha(grown); o.alpha_composite(ch); return o


# ---------- room (same as series) ----------
bg, d = canvas(C["wall"]); R = mk(d)
for y in range(0, 150, 6): R(0, y, W, 3, "wall2")
R(0, 150, W, H - 150, "floor")
for x in range(0, W, 10): R(x, 150, 1, H - 150, "floor2")
R(0, 18, W, 1, "neon"); R(0, 19, W, 1, "neon3")
for (x, y) in [(0, 0), (1, 1), (2, 2), (1, 3), (0, 4)]: R(10 + x, 30 + y, 1, 1, "neon")
R(15, 34, 4, 1, "neon")
hexmask = ["..###..", ".#####.", "#######", "#######", ".#####.", "..###.."]
for (ox, oy, c) in [(86, 28, "neon"), (94, 28, "neon2"), (102, 28, "neon"), (90, 34, "neon"), (98, 34, "#3a3a46"), (106, 34, "neon2"), (94, 40, "neon")]:
    for j, row in enumerate(hexmask):
        for i, chh in enumerate(row):
            if chh == "#": R(ox + i, oy + j, 1, 1, c)
R(6, 52, 28, 1, "metal")
for i, (h, c) in enumerate([(8, "neon"), (10, "white"), (7, "gray"), (9, "neon2"), (10, "#3a3a46"), (8, "white")]): R(8 + i * 4, 52 - h, 3, h, c)
R(3, 84, 34, 22, "dark"); R(4, 85, 32, 20, "screen"); R(4, 85, 32, 2, "#2b1a29")
for i, (w, c) in enumerate([(14, "neon"), (22, "gray"), (12, "neon"), (18, "white"), (4, "neon")]): R(6, 89 + i * 3, w, 1, c)
R(18, 106, 4, 5, "metal"); R(12, 111, 16, 1, "metal")
R(0, 112, W, 3, "#2a2433"); R(0, 115, W, 1, "dark")
R(36, 66, 48, 86, "chair"); R(38, 68, 44, 82, "chair2"); R(59, 70, 2, 78, "neon2"); R(36, 66, 48, 1, "#3a3260")
# christmas touch: tiny string of lights along the neon line
for i, x in enumerate(range(4, W, 9)):
    R(x, 20 + (i % 2), 2, 2, ["#ff3b3b", "#3bff7a", "#ffd23b", "#3b9bff"][i % 4])
up(bg).convert("RGB").save(OUT + "room.png")

# ---------- laptop ----------
lp, d = canvas(); R = mk(d)
LX, LY = 93, 88
R(LX, LY, 24, 19, "#08080b"); R(LX + 1, LY + 1, 22, 17, "#101016"); R(LX + 11, LY, 2, 1, "#2c2c34")
R(LX - 3, LY + 19, 30, 3, "#2a2a33"); R(LX - 3, LY + 19, 30, 1, "#3a3a46"); R(LX - 4, LY + 22, 32, 1, "#0a0810"); R(LX + 9, LY + 20, 6, 1, "#4a4a55")
up(lp).save(OUT + "laptop.png")
SCR = dict(x=(LX + 1) * S, y=(LY + 1) * S, w=22 * S, h=17 * S)


def screen(name, fn):
    im = Image.new("RGBA", (22, 17), (0, 0, 0, 255)); dd = ImageDraw.Draw(im)
    fn(lambda x, y, w, h, c: dd.rectangle([x, y, x + w - 1, y + h - 1], fill=c))
    im.resize((22 * S, 17 * S), Image.NEAREST).save(OUT + f"scr_{name}.png")
def s_term(R):
    R(0, 0, 22, 17, "#120a12")
    for i, (w, c) in enumerate([(9, "#e8ff00"), (14, "#8a8a82"), (6, "#e8ff00"), (12, "#f2f2f0"), (3, "#e8ff00")]): R(1, 2 + i * 3, w, 1, c)
def s_vault(R):
    R(0, 0, 22, 17, "#0b1324"); R(0, 0, 22, 2, "#14203a")
    R(8, 4, 6, 7, "#175ddc"); R(9, 11, 4, 1, "#175ddc"); R(10, 12, 2, 1, "#175ddc"); R(9, 5, 2, 5, "#4f8cff")
    R(3, 14, 16, 1, "#2a3a5c")
screen("term", s_term); screen("vault", s_vault)


# ---------- character body (right arm removed) ----------
def santa_hat(P):
    # red cone sitting on the cap, tip drooping to the right, fur band + pom
    P(49, 46, 22, 7, "red"); P(49, 46, 4, 7, "red2")
    P(52, 41, 17, 5, "red"); P(52, 41, 3, 5, "red2")
    P(56, 37, 13, 4, "red"); P(63, 37, 4, 1, "red3")
    P(64, 34, 9, 3, "red"); P(70, 35, 5, 4, "red"); P(73, 38, 3, 4, "red2")
    P(72, 42, 6, 5, "fur"); P(73, 41, 4, 1, "fur"); P(72, 46, 6, 1, "fur2")
    P(45, 52, 30, 5, "fur"); P(45, 56, 30, 1, "fur2"); P(47, 52, 2, 4, "fur2"); P(58, 52, 1, 1, "fur2"); P(67, 53, 1, 1, "fur2")


def body(mouth="closed", eyes="open"):
    ch, d = canvas(); P = mk(d)
    P(36, 100, 48, 50, "hood"); P(38, 97, 44, 4, "hood"); P(41, 95, 38, 3, "hood")
    P(36, 100, 4, 50, "hood3"); P(80, 100, 4, 50, "hood3"); P(44, 104, 8, 30, "hood2"); P(52, 95, 16, 4, "hood3")
    P(55, 99, 1, 9, "neon"); P(65, 99, 1, 9, "neon"); P(55, 108, 1, 1, "neon2"); P(65, 108, 1, 1, "neon2"); P(70, 101, 2, 2, "metal")
    # left arm (viewer-left) down
    P(30, 102, 8, 30, "hood"); P(30, 102, 2, 30, "hood3"); P(31, 132, 8, 6, "skin"); P(31, 137, 8, 1, "skin2")
    P(54, 90, 12, 6, "skin2")
    P(47, 66, 26, 26, "skin"); P(48, 92, 24, 1, "skin"); P(47, 66, 2, 26, "skin2"); P(71, 66, 2, 26, "skin2"); P(50, 66, 6, 3, "skin3")
    P(45, 74, 2, 6, "skin2"); P(73, 74, 2, 6, "skin2")
    P(47, 80, 26, 12, "beard"); P(48, 92, 24, 2, "beard"); P(47, 72, 2, 9, "beard"); P(71, 72, 2, 9, "beard"); P(50, 81, 20, 1, "beard2")
    P(52, 81, 16, 3, "skin"); P(53, 82, 14, 2, "beard")
    if mouth == "open":
        P(55, 86, 10, 5, "lip"); P(56, 86, 8, 1, "teeth"); P(56, 87, 8, 3, "#3a1810"); P(57, 89, 6, 1, "#8a3b2a")
    elif mouth == "mid":
        P(55, 86, 10, 3, "lip"); P(56, 86, 8, 1, "teeth"); P(56, 87, 8, 1, "#3a1810")
    elif mouth == "o":
        P(57, 85, 6, 5, "lip"); P(58, 86, 4, 3, "#3a1810")
    else:
        P(55, 86, 10, 2, "lip"); P(56, 86, 8, 1, "teeth"); P(54, 85, 1, 1, "lip"); P(65, 85, 1, 1, "lip")
    P(58, 77, 4, 3, "skin2"); P(58, 79, 4, 1, "beard")
    for ex in (51, 63):
        if eyes == "open":
            P(ex, 73, 6, 4, "eyew"); P(ex + 2, 73, 3, 4, "pupil"); P(ex + 3, 73, 1, 1, "white"); P(ex, 71, 6, 1, "beard"); P(ex, 72, 6, 1, "skin2")
        elif eyes == "wide":
            P(ex, 72, 6, 5, "eyew"); P(ex + 2, 73, 2, 3, "pupil"); P(ex + 2, 73, 1, 1, "white"); P(ex, 69, 6, 1, "beard"); P(ex, 70, 6, 2, "skin")
        else:
            P(ex, 75, 6, 1, "pupil"); P(ex, 71, 6, 1, "beard"); P(ex, 72, 6, 1, "skin2")
    P(46, 58, 28, 10, "cap"); P(48, 55, 24, 3, "cap"); P(51, 53, 18, 2, "cap"); P(46, 58, 3, 10, "cap2")
    P(44, 67, 32, 3, "capbrim"); P(46, 70, 28, 1, "capbrim")
    for (x, y) in [(54, 58), (55, 58), (56, 58), (55, 59), (55, 60), (55, 61), (54, 62), (55, 62), (56, 62), (59, 58), (58, 59), (60, 59), (58, 60), (59, 60), (60, 60), (58, 61), (60, 61), (58, 62), (60, 62)]:
        P(x, y, 1, 1, "white")
    santa_hat(P)
    return outline(ch)


for m in ("closed", "mid", "open", "o"):
    for e in ("open", "blink", "wide"):
        up(body(m, e)).save(OUT + f"body_{m}_{e}.png")


# ---------- right arm poses (viewer-right) ----------
def arm(pose):
    ch, d = canvas(); P = mk(d)
    if pose == "down":
        P(82, 102, 8, 30, "hood"); P(88, 102, 2, 30, "hood3"); P(81, 132, 8, 6, "skin"); P(81, 137, 8, 1, "skin2")
    elif pose == "mid":
        P(82, 102, 8, 16, "hood"); P(88, 102, 2, 16, "hood3")
        P(86, 110, 8, 8, "hood"); P(90, 104, 7, 8, "hood"); P(92, 104, 2, 8, "hood3")
        P(91, 96, 7, 8, "skin"); P(91, 103, 7, 1, "skin2"); P(97, 97, 1, 5, "skin2")
    elif pose in ("up", "wave"):
        dx = 2 if pose == "wave" else 0
        P(82, 102, 8, 14, "hood"); P(88, 104, 2, 12, "hood3"); P(84, 92, 7, 12, "hood")
        P(84 + dx, 84, 8, 9, "skin"); P(84 + dx, 92, 8, 1, "skin2"); P(91 + dx, 85, 1, 7, "skin2")
        P(84 + dx, 82, 2, 3, "skin"); P(87 + dx, 81, 2, 3, "skin"); P(90 + dx, 82, 2, 3, "skin"); P(82 + dx, 87, 2, 3, "skin")
    elif pose == "point":
        P(82, 102, 8, 14, "hood"); P(88, 104, 2, 12, "hood3")
        P(86, 96, 7, 9, "hood"); P(90, 92, 6, 7, "hood")
        P(93, 86, 7, 7, "skin"); P(93, 92, 7, 1, "skin2")
        for i in range(5): P(99 + i, 85 - i, 2, 2, "skin")
        P(95, 85, 4, 1, "skin2")
    return outline(ch)


for p in ("down", "mid", "up", "wave", "point"):
    up(arm(p)).save(OUT + f"arm_{p}.png")


# ---------- sprites ----------
def sprite(name, rows, pal, scale=9):
    h = len(rows); w = max(len(r) for r in rows)
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    for y, r in enumerate(rows):
        for x, c in enumerate(r):
            if c in pal: im.putpixel((x, y), Image.new("RGBA", (1, 1), pal[c]).getpixel((0, 0)))
    im.resize((w * scale, h * scale), Image.NEAREST).save(OUT + f"sp_{name}.png")
    return (w * scale, h * scale)


K = "#0a0810"
sizes = {}
sizes["note"] = sprite("note", [
    "##########..",
    "#wwwwwwwww#.",
    "#wnnnnnwww##",
    "#wwwwwwwwww#",
    "#wgggggggww#",
    "#wwwwwwwwww#",
    "#wgggggwwww#",
    "#wwwwwwwwww#",
    "#wggggggggw#",
    "#wwwwwwwwww#",
    "#wgggwwwwww#",
    "#wwwwwwwwww#",
    "############",
], {"#": K, "w": "#f2f2f0", "n": "#e8ff00", "g": "#8a8a82"})
sizes["lock"] = sprite("lock", [
    "...####...",
    "..#gggg#..",
    ".#g#..#g#.",
    ".#g#..#g#.",
    ".#g#..#g#.",
    "##########",
    "#nnnnnnnn#",
    "#nnnn#nnn#",
    "#nnn###nn#",
    "#nnnn#nnn#",
    "#nnnn#nnn#",
    "#nnnnnnnn#",
    "##########",
], {"#": K, "g": "#b8b8b0", "n": "#e8ff00"})
sizes["lock_open"] = sprite("lock_open", [
    "...####.....",
    "..#gggg#....",
    ".#g#..#g#...",
    ".#g#..#g#...",
    ".#g#........",
    ".#g#........",
    "##########..",
    "#nnnnnnnn#..",
    "#nnnn#nnn#..",
    "#nnn###nn#..",
    "#nnnn#nnn#..",
    "#nnnnnnnn#..",
    "##########..",
], {"#": K, "g": "#b8b8b0", "n": "#e8ff00"})
sizes["lock_broken"] = sprite("lock_broken", [
    "..####......",
    ".#gggg#.....",
    "#g#..#g#....",
    "#g#...#.....",
    "#g#.........",
    "#####.#####.",
    "#rrr#.#rrr#.",
    "#rrr##.#rr#.",
    "#rr#..#.rr#.",
    "#rrr#.#rrr#.",
    "#rrr#.#rrr#.",
    "#####.#####.",
], {"#": K, "g": "#8a8a82", "r": "#ff3b3b"})
key_rows = [
    ".####.........",
    "#kkkk#........",
    "#k##k#########",
    "#k##kkkkkkkkk#",
    "#kkkk###k#k#k#",
    ".####...#.#.#.",
]
sizes["key"] = sprite("key", key_rows, {"#": K, "k": "#b8b8b0"})
sizes["key_master"] = sprite("key_master", key_rows, {"#": K, "k": "#e8ff00"})
sizes["ext"] = sprite("ext", [
    "....##......",
    "...#pp#.....",
    "####pp####..",
    "#pppppppp#..",
    "#pppppppp###",
    "#ppppppppppp#",
    "#ppppppppppp#",
    "#pppppppp###",
    "#pppppppp#..",
    "##########..",
], {"#": K, "p": "#4f8cff"})
sizes["phone"] = sprite("phone", [
    ".##########.",
    "#kkkkkkkkkk#",
    "#kssssssssk#",
    "#kssssssssk#",
    "#kssbbbbssk#",
    "#ksbwwwwbsk#",
    "#ksbwwwwbsk#",
    "#kssbwwbssk#",
    "#ksssbbsssk#",
    "#kssssssssk#",
    "#kssssssssk#",
    "#kssssssssk#",
    "#kkkkkkkkkk#",
    "#kkkkwwkkkk#",
    ".##########.",
], {"#": K, "k": "#26262b", "s": "#0b1324", "b": "#175ddc", "w": "#4f8cff"})
sizes["pc"] = sprite("pc", [
    "################",
    "#kkkkkkkkkkkkkk#",
    "#kssssssssssssk#",
    "#ksssssbbsssssk#",
    "#kssssbwwbssssk#",
    "#kssssbwwbssssk#",
    "#ksssssbbsssssk#",
    "#kssssssssssssk#",
    "################",
    "......#kk#......",
    "....########....",
], {"#": K, "k": "#26262b", "s": "#0b1324", "b": "#175ddc", "w": "#4f8cff"})
sizes["warn"] = sprite("warn", [
    "......##......",
    ".....#rr#.....",
    ".....#rr#.....",
    "....#rrrr#....",
    "....#r##r#....",
    "...#rr##rr#...",
    "...#rr##rr#...",
    "..#rrr##rrr#..",
    "..#rrrrrrrr#..",
    ".#rrrr##rrrr#.",
    ".#rrrrrrrrrr#.",
    "##############",
], {"#": K, "r": "#ff3b3b"})
sizes["cart"] = sprite("cart", [
    "##............",
    ".#............",
    ".############.",
    ".#gggggggggg#.",
    "..#gggggggg#..",
    "..#gggggggg#..",
    "...########...",
    "...#......#...",
    "..###....###..",
    "..###....###..",
], {"#": K, "g": "#e8ff00"})
sizes["chest"] = sprite("chest", [
    "..############..",
    ".#bbbbbbbbbbbb#.",
    "#bbbbbbbbbbbbbb#",
    "#nnnnnnnnnnnnnn#",
    "#bbbbbbnnbbbbbb#",
    "################",
    "#bbbbbn##nbbbbb#",
    "#bbbbbn#nnbbbbb#",
    "#bbbbbnnnnbbbbb#",
    "#nnnnnnnnnnnnnn#",
    "#bbbbbbbbbbbbbb#",
    "################",
], {"#": K, "b": "#6b3f24", "n": "#e8ff00"})
sizes["shield"] = sprite("shield", [
    "############",
    "#bbbbbbbbbb#",
    "#bwwbbbbbbb#",
    "#bwwbbbbbbb#",
    "#bwwbbbbbbb#",
    "#bwwbbbbbbb#",
    ".#bwwbbbbb#.",
    ".#bbwbbbbb#.",
    "..#bbbbbb#..",
    "...#bbbb#...",
    "....####....",
], {"#": K, "b": "#175ddc", "w": "#4f8cff"})
json.dump({"screen": SCR, "sprites": sizes}, open(OUT + "meta.json", "w"))
print(SCR, sizes)
