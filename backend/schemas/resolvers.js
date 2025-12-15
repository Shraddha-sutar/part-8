const { UserInputError, AuthenticationError } = require('apollo-server')
const { PubSub } = require('graphql-subscriptions')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')

const Book = require('../models/book')
const Author = require('../models/author')
const User = require('../models/user')
const { JWT_SECRET } = require('../utils/config')

const pubsub = new PubSub()

const resolvers = {
  Query: {
    bookCount: () => Book.countDocuments(),
    authorCount: () => Author.countDocuments(),
    allBooks: async (root, args) => {
      let filter = {}
      if (args.author) {
        const author = await Author.findOne({ name: args.author })
        if (author) filter.author = author._id
      }
      if (args.genre) filter.genres = { $in: [args.genre] }
      return Book.find(filter).populate('author')
    },
    allAuthors: async () => {
      const authors = await Author.find({})
      const books = await Book.find({})
      return authors.map(a => {
        const count = books.filter(b => b.author.toString() === a._id.toString()).length
        return { ...a._doc, bookCount: count }
      })
    },
    me: (root, args, context) => context.currentUser,
    recommendedBooks: async (root, args, context) => {
      const user = context.currentUser
      if (!user) return []
      return Book.find({ genres: { $in: [user.favoriteGenre] } }).populate('author')
    }
  },

  Mutation: {
    addBook: async (root, args, context) => {
      const currentUser = context.currentUser
      if (!currentUser) throw new AuthenticationError('Not authenticated')

      let author = await Author.findOne({ name: args.author })
      if (!author) author = new Author({ name: args.author })

      const book = new Book({ ...args, author: author._id })
      try {
        await author.save()
        const savedBook = await book.save()
        const populatedBook = await savedBook.populate('author')
        pubsub.publish('BOOK_ADDED', { bookAdded: populatedBook })
        return populatedBook
      } catch (error) {
        throw new UserInputError(error.message, { invalidArgs: args })
      }
    },

    editAuthor: async (root, args, context) => {
      const currentUser = context.currentUser
      if (!currentUser) throw new AuthenticationError('Not authenticated')

      const author = await Author.findOne({ name: args.name })
      if (!author) return null
      author.born = args.setBornTo
      try {
        return await author.save()
      } catch (error) {
        throw new UserInputError(error.message, { invalidArgs: args })
      }
    },

    createUser: async (root, args) => {
      const passwordHash = await bcrypt.hash('secret', 10)
      const user = new User({ username: args.username, favoriteGenre: args.favoriteGenre, passwordHash })
      try {
        return await user.save()
      } catch (error) {
        throw new UserInputError(error.message, { invalidArgs: args })
      }
    },

    login: async (root, args) => {
      const user = await User.findOne({ username: args.username })
      if (!user) throw new UserInputError('Invalid credentials')
      const passwordCorrect = await bcrypt.compare(args.password, user.passwordHash)
      if (!passwordCorrect) throw new UserInputError('Invalid credentials')

      const userForToken = { username: user.username, id: user._id }
      return { value: jwt.sign(userForToken, JWT_SECRET) }
    },

    updatePassword: async (root, args) => {
      const { username, newPassword } = args
      const user = await User.findOne({ username })
      if (!user) throw new UserInputError('User not found')
      const passwordHash = await bcrypt.hash(newPassword, 10)
      user.passwordHash = passwordHash
      return await user.save()
    }
  },

  Subscription: {
    bookAdded: {
      subscribe: () => pubsub.asyncIterator(['BOOK_ADDED'])
    }
  }
}

module.exports = resolvers
