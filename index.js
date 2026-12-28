const express = require('express');
const cors = require('cors');
const { Innertube } = require('youtubei.js');

const app = express();
app.use(cors());

let yt;
(async () => {
  yt = await Innertube.create();
})();

app.get('/', (req, res) => {
  res.send('Server musik berjalan dengan baik!');
});

app.get('/api/stream', async (req, res) => {
  const query = req.query.q;
  if (!query) return res.status(400).json({ error: 'Judul lagu kosong' });

  try {
    if (!yt) yt = await Innertube.create();
    const search = await yt.music.search(query, { type: 'song' });
    const firstResult = search.results[0];

    if (!firstResult || !firstResult.id) {
      return res.status(404).json({ error: 'Lagu tidak ditemukan' });
    }

    const info = await yt.getStreamingData(firstResult.id, {
      type: 'audio',
      quality: 'best'
    });

    res.json({ audioUrl: info.url });
  } catch (err) {
    res.status(500).json({ error: 'Gagal mengekstrak audio', detail: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server berjalan di port ${PORT}`));
