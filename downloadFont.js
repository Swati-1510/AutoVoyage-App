const fs = require('fs');
const { Readable } = require('stream');
const { finished } = require('stream/promises');

async function downloadFile() {
    const url = 'https://raw.githubusercontent.com/googlefonts/PlayfairDisplay/main/fonts/ttf/PlayfairDisplay-Regular.ttf';
    const res = await fetch(url);
    const fileStream = fs.createWriteStream('./assets/fonts/PlayfairDisplay-Regular.ttf', { flags: 'w' });
    await finished(Readable.fromWeb(res.body).pipe(fileStream));
    console.log('Font downloaded successfully!');
}

downloadFile().catch(console.error);
