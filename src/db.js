import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config()

if (!process.env.SUPABASE_URL || !process.env.SUPABASE_KEY) {
    throw new Error('SUPABASE_URL and SUPABASE_KEY must be set')
}

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_KEY, {
    realtime: {
        params: {
            eventsPerSecond: 10,
        },
    },

}
)

export default supabase
