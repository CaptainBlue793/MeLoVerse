<div align="center">

<img src="images/logo.svg" width="96" alt="MeLoVerse logo">

# MeLoVerse

**Pick a song. Get songs with similar lyrics.**

<a href="https://huggingface.co/spaces/Scarletta975/MeLoVerse"><b>▶ Try The Live Demo</b></a>

<sub>10,000 songs · Nothing to install · Works on a phone</sub>

</div>

<p align="center">
  <img src="images/screenshot.png" width="880" alt="MeLoVerse showing five songs with lyrics similar to The Dive by Culture Club, each with its album cover and artist">
</p>

## What It Does

Choose a song, and MeLoVerse finds the ones whose lyrics use the most similar words.

- **Matches words, not genres.** It ignores the artist, the style and your listening history.
- **Answers straight away.** Every pair of songs was compared in advance.
- **Shows album covers**, looked up as you browse.
- **Gives you 5 to 25 songs** at a time.

## Install

The live demo is a plain web page in the `web` folder. It holds only the 25 closest songs for each song,
so it needs no server. The steps below run the original Streamlit app, which works from the full scores.

You need Python 3.12, [Git LFS](https://git-lfs.com), about 1 GB of free space and an internet
connection. Then run:

```bash
git clone https://github.com/CaptainBlue793/MeLoVerse.git
cd MeLoVerse
git lfs pull                            # downloads the two large data files, about 810 MB
python -m pip install streamlit pandas spotipy
python -m streamlit run Meloverse.py    # opens MeLoVerse at http://localhost:8501
```

Album covers in the Streamlit app are optional. To show them, create a free app on the
[Spotify developer dashboard](https://developer.spotify.com/dashboard), then set its client ID and
secret in PowerShell before you start MeLoVerse:

```powershell
$env:SPOTIPY_CLIENT_ID = "your client ID"
$env:SPOTIPY_CLIENT_SECRET = "your client secret"
```

Never write the secret in a file that you share. Without it, every song gets the same placeholder cover.

## How It Works

<p align="center">
  <img src="images/diagrams/01-overview.svg" alt="How MeLoVerse works: a notebook turns the lyrics of 10,000 songs into TF-IDF numbers and compares every pair with cosine similarity; the songs and scores are saved as two files; when you pick a song, the app finds the closest ones, looks up their covers on Spotify and shows them in a grid. The live demo looks covers up on iTunes instead">
</p>

<p align="center"><sub>🟦 the songs and your choice · 🟩 processing · 🟧 saved files · 🟥 interface</sub></p>

1. **Sample.** 10,000 songs were picked at random from the 57,650 in the
   [Spotify Million Song Dataset](https://www.kaggle.com/datasets/notshrirang/spotify-million-song-dataset).
2. **Compare.** Each song's lyrics become a list of weighted words, using TF-IDF. Every song is then
   scored against every other by cosine similarity.
3. **Recommend.** The app looks up your song's scores and shows the highest ones.

### The Files

| File | What It Is |
|---|---|
| `web/` | The live demo. Every push to `main` updates it on Hugging Face |
| `Meloverse.py` | The Streamlit app |
| `Meloverse.ipynb` | The notebook that builds the two data files |
| `MusicSet.pkl` | The 10,000 songs and their lyrics |
| `music_similarity.pkl` | The score for every pair of songs, 800 MB |
| `spotify_millsongdata.csv` | The full dataset |

### Rebuild The Data

Run `Meloverse.ipynb` from start to end. It also needs `scikit-learn`, `spacy` and spaCy's
`en_core_web_sm` model. It saves the scores as `similarity.pkl`, so rename that file to
`music_similarity.pkl` for the app. The songs are sampled at random, so you'll get a different 10,000.

To update the live demo with the new data, run this in the `web` folder. It rewrites `songs.json`:

```bash
python build_songs.py ..
```

### Built With

Python, pandas, scikit-learn, Streamlit and Spotipy. The live demo is plain HTML, CSS and JavaScript, with
covers from the iTunes Search API.

## Good To Know

- Songs that match may sound nothing alike.
- Many well-known songs aren't in the sample.
- It compares words, not meaning. Two songs about the same thing in different words won't match.
- The notebook has a step that reduces words to their base form, but its result isn't used, so *cry* and
  *crying* count as different words.
- Some songs share a title. Choosing one always uses the first song with that title.
