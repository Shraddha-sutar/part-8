const jwt = require('jsonwebtoken')
const { JWT_SECRET } = require('./config')

// Create a token for user
const createToken = (user) => {
  const userForToken = {
    username: user.username,
    id: user._id
  }

  return jwt.sign(userForToken, JWT_SECRET, { expiresIn: '2h' })
}

// Verify JWT token
const verifyToken = (token) => {
  if (!token) return null

  try {
    // token is usually "Bearer <token>"
    const decoded = jwt.verify(token.replace('Bearer ', ''), JWT_SECRET)
    return decoded
  } catch (error) {
    return null
  }
}

module.exports = {
  createToken,
  verifyToken
}

