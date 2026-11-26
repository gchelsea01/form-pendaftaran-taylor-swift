import supabase from '../db.js'

// READ ALL - Mengambil semua users
export async function getUsers(request, response) {
    const { data, error } = await supabase
        .from('users')
        .select('id, name, email, email_verified_at, created_at, updated_at')

    if (error) {
        return response.status(500).json({ error: error.message })
    }

    return response.json(data)
}

// CREATE - Menambahkan user
export async function createUser(request, response) {
    const { data, error } = await supabase
        .from('users')
        .insert(request.body)
        .select('id, name, email')

    if (error) {
        return response.status(400).json({ error: error.message })
    }

    return response.status(201).json(data)
}

// READ ONE - Mengambil user berdasarkan ID
export async function getUserById(request, response) {
    const { id } = request.params

    const { data, error } = await supabase
        .from('users')
        .select('id, name, email, email_verified_at, created_at, updated_at')
        .eq('id', id)
        .maybeSingle()

    if (error) {
        return response.status(500).json({ error: error.message })
    }

    if (!data) {
        return response.status(404).json({ error: 'User not found' })
    }

    return response.json(data)
}

// UPDATE - Mengubah user berdasarkan ID
export async function updateUser(request, response) {
    const { id } = request.params

    const { data, error } = await supabase
        .from('users')
        .update(request.body)
        .eq('id', id)
        .select('id, name, email')
        .maybeSingle()

    if (error) {
        return response.status(400).json({ error: error.message })
    }

    if (!data) {
        return response.status(404).json({ error: 'User not found' })
    }

    return response.json(data)
}

// DELETE - Menghapus user berdasarkan ID
export async function deleteUser(request, response) {
    const { id } = request.params

    const { data, error } = await supabase
        .from('users')
        .delete()
        .eq('id', id)
        .select('id, name, email')
        .maybeSingle()

    if (error) {
        return response.status(400).json({ error: error.message })
    }

    if (!data) {
        return response.status(404).json({ error: 'User not found' })
    }

    return response.json(data)
}
