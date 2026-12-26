"""Make songs.json from MeLoVerse's two data files.

Usage: python build_songs.py FOLDER_WITH_THE_PKL_FILES
It keeps the 25 closest songs for each song, in the same order the Streamlit app shows them.
"""
import base64
import json
import pickle
import sys
from pathlib import Path

import numpy as np

KEEP = 25
folder = Path(sys.argv[1])
songs = pickle.loads((folder / "MusicSet.pkl").read_bytes())
with open(folder / "music_similarity.pkl", "rb") as file:
    scores = pickle.load(file)

closest = np.empty((len(songs), KEEP), dtype="<u2")
for i, row in enumerate(scores):
    closest[i] = np.argsort(-row, kind="stable")[1:KEEP + 1]

pairs = [[str(t).strip(), str(a).strip()] for t, a in zip(songs["song"], songs["artist"])]
data = {"songs": pairs, "matches": base64.b64encode(closest.tobytes()).decode()}
Path("songs.json").write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print(f"Wrote songs.json with {len(pairs)} songs")
