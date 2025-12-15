require('dotenv').config()
const mongoose = require('mongoose')
const bcrypt = require('bcrypt')
const User = require('./models/user')
const { MONGODB_URI } = require('./utils/config')

mongoose.connect(MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error(err))

const updatePassword = async () => {
  const passwordHash = await bcrypt.hash('newpassword', 10)  // नवा password
  await User.updateOne({ username: 'shraddha123' }, { passwordHash })
  console.log('Password updated successfully!')
  mongoose.connection.close()
}

updatePassword()
