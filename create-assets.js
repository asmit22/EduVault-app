const fs = require('fs')

// Minimal 1x1 white PNG in base64
const whitePng = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwADhQGAWjR9awAAAABJRU5ErkJggg==',
  'base64'
)

if (!fs.existsSync('assets')) fs.mkdirSync('assets')

fs.writeFileSync('assets/icon.png', whitePng)
fs.writeFileSync('assets/splash.png', whitePng)
fs.writeFileSync('assets/adaptive-icon.png', whitePng)

console.log('Assets created!')