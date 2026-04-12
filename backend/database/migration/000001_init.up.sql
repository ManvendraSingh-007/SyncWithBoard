-- 1. EXTENSIONS (Required for UUIDs)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. AUTOMATION: Trigger Function for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 3. USERS
CREATE TABLE IF NOT EXISTS users (
    user_id SERIAL PRIMARY KEY,
    username VARCHAR(50) NOT NULL,
    display_name VARCHAR(50),
    email VARCHAR(255) UNIQUE,
    password VARCHAR(255),
    avatar_url TEXT,
    is_guest BOOLEAN DEFAULT false,
    guest_id UUID,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. SESSIONS
CREATE TABLE IF NOT EXISTS sessions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    token VARCHAR(255) NOT NULL UNIQUE,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. ROOMS
CREATE TABLE IF NOT EXISTS rooms (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    password_hash VARCHAR(255),
    max_players INTEGER NOT NULL CHECK (max_players BETWEEN 2 AND 8),
    created_by INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    is_active BOOLEAN DEFAULT true,
    thumbnail_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. ROOM PLAYERS (Presence)
CREATE TABLE IF NOT EXISTS room_players (
    id SERIAL PRIMARY KEY,
    room_id UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_seen TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(room_id, user_id)
);

-- 7. DRAWING ACTIONS (Real-time replay data)
CREATE TABLE IF NOT EXISTS drawing_actions (
    id BIGSERIAL PRIMARY KEY,
    room_id UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(user_id),
    action_data JSONB NOT NULL, -- Stores brush strokes, shapes, colors
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 8. CANVAS STATES (Snapshots)
CREATE TABLE IF NOT EXISTS canvas_states (
    id SERIAL PRIMARY KEY,
    room_id UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
    image_data TEXT NOT NULL, -- Base64 or URL to S3
    version INTEGER DEFAULT 1,
    saved_by INTEGER NOT NULL REFERENCES users(user_id),
    saved_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 9. CHAT MESSAGES
CREATE TABLE IF NOT EXISTS room_messages (
    id SERIAL PRIMARY KEY,
    room_id UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(user_id),
    message TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 10. INDEXES
CREATE INDEX idx_users_email ON users(email) WHERE email IS NOT NULL;
CREATE INDEX idx_rooms_active ON rooms(is_active);
CREATE INDEX idx_drawing_actions_room ON drawing_actions(room_id);
CREATE INDEX idx_room_players_last_seen ON room_players(last_seen);
CREATE INDEX idx_room_messages_room ON room_messages(room_id);

-- 11. ATTACH TRIGGERS (Auto-update dates)
CREATE TRIGGER update_users_modtime BEFORE UPDATE ON users FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_rooms_modtime BEFORE UPDATE ON rooms FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
