const mongoose = require('mongoose')
const bcrypt = require('bcrypt')
const User = require('../models/user')
const { MONGODB_URI } = require('./config')

mongoose.connect(MONGODB_URI)
  .then(() => console.log('Connected to MongoDB for user creation'))
  .catch(err => console.error(err))

const createUser = async () => {
  const username = 'shraddha'       // तुमचा default username
  const password = 'newpassword'    // default password
  const saltRounds = 10
  const passwordHash = await bcrypt.hash(password, saltRounds)

  const existingUser = await User.findOne({ username })
  if (existingUser) {
    console.log('User already exists')
    mongoose.connection.close()
    return
  }

  const user = new User({ username, passwordHash })
  await user.save()
  console.log(`User created: ${username}`)
  mongoose.connection.close()
}

createUser()
