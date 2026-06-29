const express = require('express');
const cors = require('cors');
const { exec } = require('child_process');
const path = require('path');
const app = express();

app.use(cors());
app.use(express.json());

app.post('/api/get-download-link', (req, res) => {
    const { videoUrl, format } = req.body;

    if (!videoUrl) {
        return res.status(400).json({ error: "Video URL is required" });
    }

    const ytdlpPath = path.join(__dirname, 'yt-dlp');

    // Default download query
    let command = `"${ytdlpPath}" -g -f "best" "${videoUrl}"`;
    
    if (format === 'mp3') {
        command = `"${ytdlpPath}" -g -f "bestaudio" "${videoUrl}"`;
    }

    exec(command, (error, stdout, stderr) => {
        if (error) {
            console.error("yt-dlp error:", error);
            return res.status(500).json({ error: "Failed to fetch link. Try again." });
        }
        
        const directDownloadUrl = stdout.trim().split('\n')[0];
        res.json({ downloadUrl: directDownloadUrl });
    });
});

app.get('/', (req, res) => {
    res.send("Video Downloader API is running successfully!");
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
