from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import numpy as np
from sklearn.preprocessing import StandardScaler
from sklearn.decomposition import PCA

app = Flask(__name__)
CORS(app)

df = pd.read_csv("data/spotify.csv").dropna()


FEATURES = ["danceability", "energy", "loudness", "speechiness",
            "acousticness", "instrumentalness", "liveness", "valence", "tempo"]

scaler = StandardScaler()
X_scaled = scaler.fit_transform(df[FEATURES].values)


@app.route("/search")
def search():
    q = request.args.get("q", "").lower()
    if not q:
        return jsonify([])
    mask = df["track_name"].str.lower().str.contains(q, na=False) | \
           df["artists"].str.lower().str.contains(q, na=False)
    results = df[mask].head(10)[["track_name", "artists"]].to_dict(orient="records")
    return jsonify(results)


@app.route("/pca", methods=["POST"])
def pca_route():
    data = request.json
    song = data.get("song", "")
    n_components = int(data.get("components", 2))

    # Find selected song index
    mask = df["track_name"].str.lower() == song.lower()
    if not mask.any():
        mask = df["track_name"].str.lower().str.contains(song.lower(), na=False)
    if not mask.any():
        return jsonify({"error": "Song not found"}), 404

    selected_idx_in_df = mask.idxmax()

    # Sample 800 points + ensure selected song is included
    sample_size = 800
    other_idx = df.index[df.index != selected_idx_in_df].tolist()
    sampled_idx = np.random.choice(other_idx, min(sample_size, len(other_idx)), replace=False).tolist()
    sampled_idx.append(selected_idx_in_df)
    sampled_idx = sorted(sampled_idx)

    selected_pos = sampled_idx.index(selected_idx_in_df)

    X_sample = X_scaled[sampled_idx]
    df_sample = df.iloc[sampled_idx].reset_index(drop=True)

    pca = PCA(n_components=n_components)
    coords = pca.fit_transform(X_sample)
    explained = pca.explained_variance_ratio_.tolist()

    # Top 5 similar songs using Euclidean distance in PCA space
    selected_coord = coords[selected_pos]
    dists = np.linalg.norm(coords - selected_coord, axis=1)
    dists[selected_pos] = np.inf
    top5_idx = np.argsort(dists)[:5]
    similar = [
        {"track_name": df_sample.iloc[i]["track_name"],
         "artists": df_sample.iloc[i]["artists"],
         "genre": df_sample.iloc[i]["track_genre"],
         "distance": round(float(dists[i]), 4)}
        for i in top5_idx
    ]

    points = []
    for i, row in df_sample.iterrows():
        pt = {
            "x": float(coords[i][0]),
            "y": float(coords[i][1]),
            "label": row["track_name"],
            "artist": row["artists"],
            "genre": row["track_genre"],
            "selected": i == selected_pos
        }
        if n_components == 3:
            pt["z"] = float(coords[i][2])
        points.append(pt)

    return jsonify({
        "points": points,
        "explained_variance": explained,
        "selected_index": selected_pos,
        "similar_songs": similar
    })


if __name__ == "__main__":
    app.run(debug=True, port=5000)