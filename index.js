const express = require('express');
const cors = require('cors');
const { Innertube, UniversalCache } = require('youtubei.js');

const app = express();
app.use(cors());

app.get('/', (req, res) => {
  res.send('Server musik berjalan dengan baik!');
});

app.get('/api/stream', async (req, res) => {
  const query = req.query.q;
  if (!query) return res.status(400).json({ error: 'Judul lagu kosong' });

  try {
    const yt = await Innertube.create({
      cache: new UniversalCache(false),
      generate_session_locally: true
    });

    const search = await yt.search(query + ' official audio', { type: 'video' });
    const firstResult = search.videos[0];

    if (!firstResult || !firstResult.id) {
      return res.status(404).json({ error: 'Lagu tidak ditemukan' });
    }

    const info = await yt.getBasicInfo(firstResult.id, 'ANDROID');
    const format = info.chooseFormat({ type: 'audio', quality: 'best' });

    if (!format || !format.decipher) {
      return res.status(500).json({ error: 'Format audio tidak tersedia' });
    }

    const audioUrl = await format.decipher(yt.session.player);
    res.json({ audioUrl });
  } catch (err) {
    res.status(500).json({ error: 'Gagal mengekstrak audio', detail: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server berjalan di port ${PORT}`));
