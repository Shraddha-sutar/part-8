require('dotenv').config()

const express = require('express')
const http = require('http')
const cors = require('cors')
const mongoose = require('mongoose')
const jwt = require('jsonwebtoken')

const { ApolloServer } = require('@apollo/server')
const { expressMiddleware } = require('@apollo/server/express4')
const { ApolloServerPluginDrainHttpServer } = require('@apollo/server/plugin/drainHttpServer')
const { makeExecutableSchema } = require('@graphql-tools/schema')

const { WebSocketServer } = require('ws')
const { useServer } = require('graphql-ws/lib/use/ws')

const typeDefs = require('./schemas/typeDefs')
const resolvers = require('./schemas/resolvers')
const { MONGODB_URI, JWT_SECRET, PORT } = require('./utils/config')
const User = require('./models/user')

// -------- MongoDB connection --------
console.log('Connecting to', MONGODB_URI)

mongoose.connect(MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch((err) => console.log('MongoDB error:', err))


// ============ START SERVER ==============
const start = async () => {
  const app = express()
  const httpServer = http.createServer(app)

  // GraphQL schema
  const schema = makeExecutableSchema({
    typeDefs,
    resolvers
  })

  // ---------- WebSocket Server for Subscriptions ----------
  const wsServer = new WebSocketServer({
    server: httpServer,
    path: '/graphql',
  })

  const serverCleanup = useServer(
    {
      schema,
      context: async (ctx, msg, args) => {
        // OPTIONAL AUTH FOR SUBSCRIPTIONS
        // const token = ctx.connectionParams?.authorization?.replace('Bearer ', '')
        return {}
      }
    },
    wsServer
  )

  // ---------- Apollo Server (Queries + Mutations) ----------
  const server = new ApolloServer({
    schema,
    plugins: [
      ApolloServerPluginDrainHttpServer({ httpServer }),
      {
        async serverWillStart() {
          return {
            async drainServer() {
              await serverCleanup.dispose()
            }
          }
        }
      }
    ]
  })

  await server.start()

  // ---------- Express Middleware ----------
  app.use(
    '/graphql',
    cors(),
    express.json(),
    expressMiddleware(server, {
      context: async ({ req }) => {
        const auth = req.headers.authorization || null

        if (auth && auth.toLowerCase().startsWith('bearer ')) {
          try {
            const decodedToken = jwt.verify(auth.substring(7), JWT_SECRET)
            const currentUser = await User.findById(decodedToken.id)
            return { currentUser }
          } catch (err) {
            console.log('JWT Error:', err.message)
          }
        }

        return {}
      }
    })
  )

  // -------- Start HTTP + WebSocket Server --------
  httpServer.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}/graphql`)
    console.log(`📡 Subscriptions ready at ws://localhost:${PORT}/graphql`)
  })
}

start()
