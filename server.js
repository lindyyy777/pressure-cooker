const express = require('express');
const bodyParser = require('body-parser');
const app = express();
const PORT = process.env.PORT || 3000;

let scores = [];

app.use(express.static('public'));
app.use(bodyParser.json());

app.post('/submit', (req, res) => {
  const { name, duration } = req.body;
  if (typeof name !== 'string' || typeof duration !== 'number' || !isFinite(duration) || duration <= 0) {
    return res.status(400).send('Invalid');
  }
  const trimmed = name.trim().slice(0, 40) || 'Anonymous';
  scores.push({ name: trimmed, duration, time: Date.now() });
  scores.sort((a, b) => b.duration - a.duration);
  scores = scores.slice(0, 10); // keep top 10
  res.status(200).json({ ok: true });
});

app.get('/leaderboard', (req, res) => {
  res.json(scores);
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
