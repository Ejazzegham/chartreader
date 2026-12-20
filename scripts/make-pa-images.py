"""Redraws the Price Action lesson 13-24 pictures into public/lesson-images/ (needs: pip install matplotlib pillow numpy).
Run from the project folder:  python3 scripts/make-pa-images.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pa_charts_a, pa_charts_b, pa_charts_c
for mod in (pa_charts_a, pa_charts_b, pa_charts_c):
    for fn in mod.CH.values():
        fn()
