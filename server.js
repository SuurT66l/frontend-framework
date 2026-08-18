const express = require('express')
const app = express()

// Serve all files from the project root (framework/, example/, etc.)
app.use(express.static('.'))

// For any route that isn't a real file, return the app's HTML
app.get('*', (req, res) => {
    res.sendFile(__dirname + '/example/index.html')
})

app.listen(3000, () => console.log('Running at http://localhost:3000'))
