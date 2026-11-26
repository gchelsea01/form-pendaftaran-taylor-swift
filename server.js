import express from 'express'
import userRoutes from './src/routes/userRoutes.js'

const app = express()
const port = process.env.PORT || 3000

app.use(express.json())

app.get('/', (request, response) => {
    response.json({
        message: 'User API is running',
        users: '/api/users',
    })
})

app.use('/api/users', userRoutes)

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`)
})
