const express = require('express');
const path = require('path');

const app = express();
const port = process.env.PORT || 3000;

app.get('/api/hello', (request, response) => {
  response.json({ message: 'Hello from the server' });
});

app.use(express.static(path.join(__dirname, 'public')));

app.listen(port, () => {
  console.log(`Museum of Dreams is running at http://localhost:${port}`);
});