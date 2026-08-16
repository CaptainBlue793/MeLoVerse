# MeLoVerse 🎵

**Lyrics-based music recommendation system.** Pick a song, get songs that *sound like they're about the same thing* — matched on lyrical content, not genre tags or listening history.

🚀 **Live demo:** [huggingface.co/spaces/Scarletta975/MeLoVerse](https://huggingface.co/spaces/Scarletta975/MeLoVerse)

---

## How it works

MeLoVerse is a content-based recommender built on song lyrics:

1. **Data** — 10,000 songs sampled from the [Spotify Million Song Dataset](https://www.kaggle.com/datasets/notshrirang/spotify-million-song-dataset).
2. **Preprocessing** — lowercase, strip newlines, then lemmatize every token with spaCy (`en_core_web_sm`).
3. **Vectorize** — TF-IDF over the cleaned lyrics, with English stop words removed.
4. **Similarity** — cosine similarity across the full TF-IDF matrix, giving a 10,000 × 10,000 song-to-song score matrix.
5. **Recommend** — for the selected song, return the top-N nearest neighbours by cosine score.
6. **Album art** — each recommendation is looked up through the Spotify Web API (`spotipy`) to fetch its cover image, with a fallback placeholder if no match is found.

The heavy work happens once in the notebook; the app just loads two pickles and serves results instantly.

## Repo layout

| File | What it is |
|------|-----------|
| `Meloverse.ipynb` | Model build — cleaning, lemmatization, TF-IDF, cosine similarity, pickle export |
| `Meloverse.py` | Streamlit app — song picker, recommendation grid, Spotify poster fetching |
| `MusicSet.pkl` | Preprocessed song dataframe (Git LFS) |
| `music_similarity.pkl` | Precomputed cosine similarity matrix (Git LFS) |
| `spotify_millsongdata.csv` | Raw dataset (Git LFS) |
| `config.toml` | Streamlit dark theme |
| `font.css` | Custom font styling |

## Running it locally

```bash
git clone https://github.com/CaptainBlue793/MeLoVerse.git
cd MeLoVerse
git lfs pull                      # the .pkl and .csv files are LFS-tracked

pip install streamlit pandas scikit-learn spacy spotipy
python -m spacy download en_core_web_sm

streamlit run Meloverse.py
```

To use your own Spotify credentials, create an app at the
[Spotify Developer Dashboard](https://developer.spotify.com/dashboard) and set the client ID / secret in
`Meloverse.py` (or better: read them from environment variables).

Want to rebuild the model from scratch, or swap in a different dataset? Run `Meloverse.ipynb` end to end — it
regenerates both pickle files.

## Notes & limitations

- Recommendations are **purely lyrical**. Two songs with similar words will match even if their sound is nothing alike.
- The dataset is a 10k random sample, so plenty of well-known songs simply aren't in the dropdown.
- TF-IDF is bag-of-words: it captures vocabulary overlap, not meaning or word order.

## Tech stack

Python · pandas · scikit-learn · spaCy · Streamlit · Spotipy
