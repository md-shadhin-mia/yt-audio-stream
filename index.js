const express = require('express');
const ytdlExec = require('youtube-dl-exec');
const ffmpeg = require('fluent-ffmpeg');
const app = express();

// Route to stream video from YouTube
app.get('/stream', (req, res) => {
    const videoUrl = req.query.url;

    if (!videoUrl) {
        return res.status(400).send('Please provide a YouTube URL.');
    }

    // Use youtube-dl-exec to get video info and stream directly
    ytdlExec(videoUrl, {
        format: 'bestvideo+bestaudio/best', // Choose best video and audio
        output: '-', // Output to stdout (no file created)
        quiet: true,
        dumpSingleJson: true
    })
    .then(output => {
        // Get the best video and audio URL
        const videoStream = output.formats.find(format => format.hasVideo && format.hasAudio);

        if (!videoStream) {
            return res.status(400).send('No suitable video format found.');
        }

        // Stream the video and audio using FFmpeg
        res.setHeader('Content-Type', 'video/mp4');
        res.setHeader('Content-Disposition', 'attachment; filename="video.mp4"');
        res.write(videoStream.url);
        res.end();
    })
    .catch(err => {
        console.error(err);
        res.status(500).send('Error streaming video.');
    });
});

// Start the server
app.listen(3001, () => {
    console.log('Server is running on http://localhost:3001');
});
