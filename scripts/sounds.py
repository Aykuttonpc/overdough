"""Music and effects of the game; everything is synthesized here, no outside recordings.
Usage: python3 scripts/sounds.py [music|effects]"""
import os
import sys

import numpy as np

import studio as S
from studio import SR, Song, clock, edges, effect, glide, hiss, layer, polish, voice

RATE = 24000
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "sounds")
LADDER = [67, 69, 72, 74, 76, 79, 81, 84]


def notes(inst, *list_):
    return [(at, inst(n, long), g) for at, n, long, g in list_]


def slide(points, length, shape=(1,), decay=0.):
    return edges(voice(glide(points, length), shape) * np.exp(-decay * clock(length)), .008, .05)


def shake(x, rate, depth=.4):
    return x * (1 + depth * np.sin(S.TAU * rate * np.arange(len(x)) / SR))


def say(points, length, low, high, rough=0.):
    """A cartoon voice: a buzzing throat through one wide mouth."""
    x = S.filt(slide(points, length, (1, .9, .8, .6, .5, .4, .3, .2)), low, high)
    return shake(x, rough, .5) if rough else x


def kitchen():
    """A greedy little funk: the tuba waddles, the clavinet pokes back, and the marimba tune climbs out of the bowl."""
    s = Song(116, 64, swing=.56)
    roots = [36, 36, 41, 36, 36, 36, 43, 36, 41, 41, 36, 45, 38, 43, 36, 43]
    tune = [[(0, 72), (.5, 72), (1, 75), (1.5, 76), (2.5, 79)], [(0, 81), (.5, 79), (1.5, 76), (2, 72)], [(0, 77), (.5, 77), (1, 80), (1.5, 81), (2.5, 84)], [(0, 79), (1, 76), (1.5, 74), (2, 72)]]
    lift = [[(0, 81), (1, 84), (1.5, 86), (2.5, 84)], [(0, 81), (1, 80), (1.5, 81), (2, 77)], [(0, 79), (1, 84), (1.5, 88), (2.5, 84)], [(0, 85), (1, 81), (2, 79)],
            [(0, 81), (.5, 84), (1.5, 86), (2.5, 89)], [(0, 88), (.5, 86), (1.5, 83), (2.5, 79)], [(0, 84), (.5, 88), (1, 91), (2, 88)], [(0, 86), (.5, 85), (1, 84), (1.5, 83), (2, 82), (2.5, 81), (3, 80), (3.5, 79)]]
    for bar, root in enumerate(roots):
        at = bar * 4
        for beat, up, vel in ((0, 0, 1), (.75, 0, .6), (1.5, 7, .8), (2, 12, .9), (3, 10, .8), (3.5, 7, .7)):
            s.add("bass", S.tuba(root + up - (12 if root + up > 50 else 0), .24), at + beat, vel)
            s.add("bass", S.finger(root + up, .2), at + beat, vel * .7)
        for beat in range(4):
            s.add("drums", S.kick(.17, 52, 95) if beat in (0, 2) else S.snare(), at + beat, .9)
            s.add("tops", S.hat(), at + beat + .5, .8, .25)
            s.add("tops", S.shaker(), at + beat + .25, .35, -.3)
        s.add("drums", S.kick(.14, 55, 90), at + 2.5, .6)
        if bar % 2:
            s.add("tops", S.clap(), at + 3, .7, .1)
        for beat in (.5, 1.25, 2.5, 3.25):
            s.chord("chords", S.clav, [root + 22, root + 28, root + 31], at + beat, .13, .9, -.3, .004, .3)
        if bar < 8:
            for beat, n in tune[bar % 4]:
                s.add("lead", S.marimba(n, .4), at + beat, 1, .1)
                if bar > 3:
                    s.add("horns", S.bone(n - 12, .2), at + beat, .8, .35)
            if bar % 4 == 1:
                s.add("horns", S.plunger(60, .2), at + 3, 1, -.4)
                s.add("horns", S.plunger(63, .3), at + 3.5, 1, -.4)
        else:
            for beat, n in lift[bar - 8]:
                s.add("lead", S.marimba(n, .4), at + beat, .9, .1)
                s.add("shine", S.vibes(n, .5), at + beat, .7, -.1)
                s.add("horns", S.horn(n - 12, .28), at + beat, .8, .35)
    return s.mix({"drums": (-21, .07, 45, 8000), "tops": (-31, .08, 1200, 9500), "bass": (-18, .03, 45, 2200), "chords": (-27, .08, 300, 4500),
                  "lead": (-19, .16, 250, 6500), "horns": (-25, .16, 180, 4200), "shine": (-28, .25, 300, 6500)}, -16, delay={"shine": (.375, .15)})


def wet(points, length, seed=1):
    """Something soft being squashed: a sliding tone with a sticky breath on top."""
    r = np.random.default_rng(seed).uniform(.9, 1.1)
    return layer((0, slide([(t, f * r) for t, f in points], length, (1, .35, .12), 5), 1), (0, hiss(length, 300, 2600, 16), .35))


def belch(points, length, seed=0):
    return shake(say(points, length, 110, 1000), 30 + seed * 4, .7)


def sounds():
    out = {f"note{i + 1}": polish(layer((0, wet([(0, 420), (.03, 620), (.1, 240)], .11, i), .7), (.01, S.marimba(n, .3), .9)), .46, .04) for i, n in enumerate(LADDER)}
    return out | {
        "tap": polish(layer((0, S.block(74, .05), 1), (0, wet([(0, 500), (.05, 300)], .06), .4)), .34),
        "boing1": polish(wet([(0, 190), (.05, 330), (.12, 200), (.2, 270), (.28, 210)], .3, 1), .5, .03),
        "boing2": polish(wet([(0, 230), (.05, 400), (.12, 240), (.2, 320), (.28, 250)], .3, 2), .5, .03),
        "boing3": polish(wet([(0, 160), (.05, 280), (.12, 170), (.2, 225), (.28, 180)], .3, 3), .5, .03),
        "gold": polish(layer(*notes(S.glock, *[(i * .045, n, .4, .9) for i, n in enumerate((84, 88, 91, 96))]), (0, S.marimba(72, .3), .6)), .6, .14),
        "close": polish(layer((0, slide([(0, 500), (.12, 1500)], .13, (1, .3), 4), .4), *notes(S.keys, (.05, 88, .2, .8), (.11, 93, .4, 1)), (.05, S.snap(), .6)), .6, .1),
        "spill1": polish(layer((0, S.kick(.2, 40, 110), .9), (0, wet([(0, 300), (.3, 70)], .32, 4), .9), (.02, hiss(.3, 200, 1800, 9), .7)), .8, .04),
        "spill2": polish(layer((0, S.kick(.2, 42, 120), .9), (0, wet([(0, 360), (.28, 80)], .32, 5), .9), (.05, hiss(.28, 250, 2000, 9), .7)), .8, .04),
        "gas": polish(layer((0, shake(say([(0, 120), (.2, 95), (.45, 60)], .48, 90, 900), 38, .8), 1), (0, hiss(.4, 400, 2500, 6), .3)), .75, .04),
        "hop": polish(slide([(0, 300), (.25, 900), (.5, 420)], .5, (1, .25), 2), .4, .08),
        "gulp": polish(layer((0, S.crash(.3), .12), (0, hiss(.05, 600, 5000, 40), .8), (.09, hiss(.05, 600, 4000, 40), .6), (.18, slide([(0, 420), (.09, 130), (.2, 300)], .22, (1, .4), 3), 1), (.18, S.kick(.18, 45, 120), .8)), .8, .05),
        "burp1": polish(belch([(0, 90), (.08, 130), (.34, 75)], .38), .65, .05),
        "burp2": polish(belch([(0, 120), (.1, 170), (.26, 100)], .3, 1), .65, .05),
        "coins": polish(layer(*[(i * .04, S.shaker(), .7) for i in range(6)], *notes(S.vibes, *[(i * .05, n, .3, .8) for i, n in enumerate((72, 76, 79, 84, 88))])), .5, .1),
        "place": polish(layer(*notes(S.horn, *[(i * .1, n, .18, .8) for i, n in enumerate((60, 64, 67))], (.3, 72, .8, 1), (.3, 76, .8, .7)), (.3, S.tuba(36, .8), .7), (.3, S.crash(1.1), .4), (.3, S.kick(), .8), (.3, S.clap(), .5)), .8, .14),
        "held": polish(layer(*notes(S.bone, (0, 67, .13, .8), (.13, 67, .13, .8), (.26, 72, .6, 1)), *notes(S.vibes, (.26, 84, .6, .8), (.34, 88, .6, .8)), (.26, S.clap(), .7), (.26, S.crash(.9), .3)), .75, .12),
        "lost": polish(layer(*notes(S.plunger, (0, 60, .22, .9), (.22, 59, .22, .9), (.44, 58, .22, .9), (.66, 53, .6, 1)), *notes(S.tuba, (0, 41, .2, .6), (.44, 39, .2, .6), (.66, 36, .5, .8))), .65, .1),
        "start": polish(layer((0, slide([(0, 200), (.2, 700)], .2, (1, .3), 2), .6), *notes(S.marimba, (.05, 72, .2, .8), (.12, 79, .3, 1)), (.12, S.kick(.12, 70, 130), .7)), .5, .05),
        "wrong": polish(layer(*notes(S.tuba, (0, 41, .1, 1), (.1, 38, .16, 1))), .45),
        "buy": polish(layer(*notes(S.keys, *[(i * .08, n, .25, .85) for i, n in enumerate((72, 76, 79, 84, 88))]), (.32, S.clap(), .6), (.32, S.crash(.8), .3)), .6, .12),
    }


def main(what):
    os.makedirs(OUT, exist_ok=True)
    if what != "effects":
        # AAC adds silence at the seams, so the loop stays as WAV and only effects are packed.
        S.write(os.path.join(OUT, "music.wav"), kitchen(), RATE)
    if what != "music":
        for name, x in sounds().items():
            effect(OUT, name, x)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "all")
