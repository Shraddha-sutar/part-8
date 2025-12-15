require('dotenv').config()
const mongoose = require('mongoose')
const bcrypt = require('bcrypt')
const User = require('./models/user')
const { MONGODB_URI } = require('./utils/config')

mongoose.connect(MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error(err))

const createUser = async () => {
  const passwordHash = await bcrypt.hash('mypassword', 10) // तुमचा password
  const user = new User({
    username: 'shraddha123',   // तुमचा username
    favoriteGenre: 'fiction',  // optional
    passwordHash
  })
  await user.save()
  console.log('User created successfully!')
  mongoose.connection.close()
}

createUser()
