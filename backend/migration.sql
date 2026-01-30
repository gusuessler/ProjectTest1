-- Migration script to add invite_only column and class_participants table

-- Add invite_only column to yoga_classes table
ALTER TABLE yoga_classes 
ADD COLUMN IF NOT EXISTS invite_only BOOLEAN DEFAULT false;

-- Create class_participants join table if it doesn't exist
CREATE TABLE IF NOT EXISTS class_participants (
    class_id BIGINT NOT NULL,
    user_username VARCHAR(255) NOT NULL,
    PRIMARY KEY (class_id, user_username),
    FOREIGN KEY (class_id) REFERENCES yoga_classes(id) ON DELETE CASCADE,
    FOREIGN KEY (user_username) REFERENCES users(username) ON DELETE CASCADE
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_class_participants_class_id ON class_participants(class_id);
CREATE INDEX IF NOT EXISTS idx_class_participants_user_username ON class_participants(user_username);
