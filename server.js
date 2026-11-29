
const express = require('express');
const path = require('path');

const app = express();

app.use(express.json({ limit: '30mb' }));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.post('/api/sticker', async (req, res) => {
  const { imagen, audio } = req.body;

  if (!imagen || !audio) {
    return res.status(400).json({
      error: 'Selecciona imagen y audio'
    });
  }

  if (
    !process.env.WA_URL ||
    !process.env.WA_API_KEY ||
    !process.env.WA_CHAT_ID
  ) {
    return res.status(503).json({
      error: 'WhatsApp no conectado'
    });
  }

  try {
    const respuesta = await fetch(
      process.env.WA_URL +
      '/api/messages/sendSticker',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': process.env.WA_API_KEY
        },
        body: JSON.stringify({
          to: process.env.WA_CHAT_ID,
          input: imagen,
          job: {
            audio: audio,
            author: 'Sticker Audio',
            pack: 'Mis stickers'
          }
        })
      }
    );

    if (!respuesta.ok) {
      throw new Error('Error al enviar sticker');
    }

    res.json({
      ok: true,
      mensaje: 'Sticker enviado'
    });

  } catch (error) {
    res.status(500).json({
      error: error.message
    });
  }
});

app.listen(process.env.PORT || 3000, '0.0.0.0');
