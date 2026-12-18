import cors from 'cors'
import express from 'express'
import supabase from './src/db.js'
import userRoutes from './src/routes/userRoutes.js'

const app = express()
const port = process.env.PORT || 3000
const clients = new Set()

app.use(cors())
app.use(express.json())

app.get('/', (request, response) => {
    response.json({
        message: 'User API is running',
        users: '/api/users',
    })
})

app.use('/api/users', userRoutes)

app.get('/events', (request, response) => {
    response.set({
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
        'X-Accel-Buffering': 'no',
    })
    response.flushHeaders()
    response.write('event: connected\ndata: {}\n\n')
    clients.add(response)

    const heartbeat = setInterval(() => {
        response.write(': keep-alive\n\n')
    }, 25000)

    response.on('close', () => {
        clearInterval(heartbeat)
        clients.delete(response)
    })
})

function broadcastTicketAvailability(ticketType) {
    if (!ticketType || typeof ticketType.slug !== 'string') {
        return
    }

    const update = JSON.stringify({
        slug: ticketType.slug,
        quota: Number(ticketType.quota),
        sold: Number(ticketType.sold),
    })
    const event = `event: ticket-availability\ndata: ${update}\n\n`

    for (const client of clients) {
        if (client.destroyed) {
            clients.delete(client)
            continue
        }

        client.write(event)
    }
}

supabase
    .channel('realtime-concert-ticket-types')
    .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'concert_ticket_types' },
        (payload) => {
            broadcastTicketAvailability(payload.new)
        }
    )
    .subscribe((status, error) => {
        if (status === 'SUBSCRIBED') {
            console.info('Supabase ticket availability updates are connected')
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
            console.error('Supabase ticket availability updates failed:', error || status)
        }
    })

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`)
})
