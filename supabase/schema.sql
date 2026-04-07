-- Enums
CREATE TYPE user_role AS ENUM ('requester', 'agent', 'admin');
CREATE TYPE ticket_priority AS ENUM ('low', 'medium', 'high', 'critical');
CREATE TYPE ticket_status AS ENUM ('new', 'open', 'in_progress', 'pending', 'resolved', 'closed');

-- Profiles
CREATE TABLE profiles (
    id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT,
    role user_role DEFAULT 'requester',
    avatar_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Categories
CREATE TABLE categories (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tickets
CREATE TABLE tickets (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    ticket_number TEXT UNIQUE NOT NULL, -- e.g. UMT-2026-001
    title TEXT NOT NULL,
    description TEXT,
    category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    priority ticket_priority DEFAULT 'low',
    status ticket_status DEFAULT 'new',
    requester_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    assignee_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    view_count INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    resolved_at TIMESTAMPTZ,
    closed_at TIMESTAMPTZ
);

-- Comments
CREATE TABLE comments (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    ticket_id UUID REFERENCES tickets(id) ON DELETE CASCADE NOT NULL,
    author_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    body TEXT NOT NULL,
    is_internal BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Attachments
CREATE TABLE attachments (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    ticket_id UUID REFERENCES tickets(id) ON DELETE CASCADE,
    comment_id UUID REFERENCES comments(id) ON DELETE CASCADE,
    file_url TEXT NOT NULL,
    file_name TEXT NOT NULL,
    file_type TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT must_belong_to_ticket_or_comment CHECK (ticket_id IS NOT NULL OR comment_id IS NOT NULL)
);

-- Knowledge Base Articles
CREATE TABLE kb_articles (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    author_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    view_count INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Row Level Security (RLS)

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE kb_articles ENABLE ROW LEVEL SECURITY;

-- Profiles Policies
CREATE POLICY "Public profiles are viewable by everyone."
ON profiles FOR SELECT USING (true);

CREATE POLICY "Users can insert their own profile."
ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile."
ON profiles FOR UPDATE USING (auth.uid() = id);

-- Categories Policies
CREATE POLICY "Categories are viewable by everyone."
ON categories FOR SELECT USING (true);

CREATE POLICY "Only admins can manage categories."
ON categories FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Tickets Policies
CREATE POLICY "Users can view their own tickets OR agents/admins can view all."
ON tickets FOR SELECT USING (
  auth.uid() = requester_id OR 
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('agent', 'admin'))
);

CREATE POLICY "Requesters can insert tickets."
ON tickets FOR INSERT WITH CHECK (auth.uid() = requester_id);

CREATE POLICY "Agents and admins can update any ticket, requesters can only update their own."
ON tickets FOR UPDATE USING (
  auth.uid() = requester_id OR 
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('agent', 'admin'))
);

-- Comments Policies
CREATE POLICY "Users can view comments on tickets they can view, but internal comments only for agents."
ON comments FOR SELECT USING (
  (NOT is_internal OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('agent', 'admin'))) AND
  EXISTS (
    SELECT 1 FROM tickets WHERE id = comments.ticket_id AND (
      tickets.requester_id = auth.uid() OR 
      EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('agent', 'admin'))
    )
  )
);

CREATE POLICY "Users can create comments on tickets they can view."
ON comments FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM tickets WHERE id = comments.ticket_id AND (
      tickets.requester_id = auth.uid() OR 
      EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('agent', 'admin'))
    )
  )
);

-- KB Articles Policies
CREATE POLICY "Everyone can view KB articles."
ON kb_articles FOR SELECT USING (true);

CREATE POLICY "Only admins and agents can manage KB articles."
ON kb_articles FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('agent', 'admin'))
);

-- Functions and Triggers
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (new.id, new.email, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'avatar_url');
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Trigger to auto-generate unique ticket_number
CREATE OR REPLACE FUNCTION generate_ticket_number()
RETURNS trigger AS $$
DECLARE
  next_id INT;
BEGIN
  -- We assume simple UM-YYYY-XXXX format.
  -- In a production setting, you'd use a sequence for XXXX.
  SELECT COUNT(*) + 1 INTO next_id FROM tickets;
  NEW.ticket_number := 'UMT-' || TO_CHAR(NOW(), 'YYYY') || '-' || LPAD(next_id::TEXT, 3, '0');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_generate_ticket_number
  BEFORE INSERT ON tickets
  FOR EACH ROW
  WHEN (NEW.ticket_number IS NULL)
  EXECUTE PROCEDURE generate_ticket_number();
