import { createClient } from '@supabase/supabase-js'

// Ці дані візьми в Project Settings -> API у себе в кабінеті Supabase
const supabaseUrl = 'https://cfdidcezhubvrafydcvi.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNmZGlkY2V6aHVidnJhZnlkY3ZpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ0NTE0ODYsImV4cCI6MjA5MDAyNzQ4Nn0.M9dq3jdgXLS-nljj9BwBknz-PvmuMjkO3VxwLW6TKl4'

export const supabase = createClient(supabaseUrl, supabaseKey)