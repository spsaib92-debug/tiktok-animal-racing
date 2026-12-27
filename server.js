
const express = require("express");
const { TikTokLiveConnection } = require("tiktok-live-connector");

const app = express();
app.use(express.static("."));

const PORT = process.env.PORT || 3000;
const USERNAME = "spsaib0";

let connection = null;
let lastGifts = [];

app.get("/gifts", (req, res) => {
  res.json(lastGifts);
});

app.get("/status", (req, res) => {
  res.json({ connected: !!connection });
});

app.get("/connect", async (req, res) => {
  try {
    if (connection) {
      return res.json({ message: "Already connected" });
    }

    connection = new TikTokLiveConnection(USERNAME);
    await connection.connect();

    connection.on("gift", (data) => {
      if (data.repeatEnd || !data.giftId) {
        const gift = {
          username: data.uniqueId || "TikTok viewer",
          giftName: data.giftDetails?.giftName || "LIVE Gift",
          giftId: data.giftId,
          repeatCount: data.repeatCount || 1
        };

        lastGifts.unshift(gift);
        lastGifts = lastGifts.slice(0, 30);
      }
    });

    res.json({ message: "TikTok LIVE connection started" });
  } catch (error) {
    connection = null;
    res.status(500).json({ error: error.message });
  }
});

app.get("/", (req, res) => {
  res.sendFile(__dirname + "/index.html");
});

app.listen(PORT, () => {
  console.log("Animal Racing server running on " + PORT);
});
