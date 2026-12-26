---
title: MeLoVerse
emoji: 🎙️
colorFrom: green
colorTo: pink
sdk: static
app_file: index.html
pinned: false
license: mit
short_description: Music Recommendation System
---

# MeLoVerse

**Pick a song. Get songs with similar lyrics.**

This is a plain web page, so it needs no server and never sleeps. The matches were worked out in
advance: `songs.json` holds the 25 closest songs for each of 10,000 songs, taken from the scores in
`music_similarity.pkl`. `build_songs.py` makes that file.

The Streamlit version and the notebook behind the scores are on
[GitHub](https://github.com/CaptainBlue793/MeLoVerse).

This Space is updated from the `web` folder there after every push, so make changes on GitHub, not here.
