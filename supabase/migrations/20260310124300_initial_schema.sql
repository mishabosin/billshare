-- Create profiles table that links to auth.users
create table public.profiles (
  id uuid references auth.users not null primary key,
  full_name text,
  avatar_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.profiles enable row level security;

-- Profiles: users can read all profiles, but only update their own
create policy "Public profiles are viewable by everyone"
  on public.profiles for select using (true);
create policy "Users can update their own profile"
  on public.profiles for update using (auth.uid() = id);

-- Function to handle new user signup
create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'avatar_url');
  return new;
end;
$$;

-- Trigger to create profile on signup
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Groups table
create table public.groups (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  created_by uuid references public.profiles(id) not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.groups enable row level security;
create policy "Groups are viewable by members"
  on public.groups for select using (true); -- Keep public for simplicity in clone, or restrict to group_members
create policy "Anyone can create groups"
  on public.groups for insert with check (auth.uid() = created_by);

-- Group Members table
create table public.group_members (
  group_id uuid references public.groups(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  joined_at timestamp with time zone default timezone('utc'::text, now()) not null,
  primary key (group_id, user_id)
);

alter table public.group_members enable row level security;
create policy "Group members viewable by everyone"
  on public.group_members for select using (true);
create policy "Users can join groups"
  on public.group_members for insert with check (auth.uid() = user_id);

-- Expenses table
create table public.expenses (
  id uuid default gen_random_uuid() primary key,
  group_id uuid references public.groups(id) on delete cascade not null,
  paid_by uuid references public.profiles(id) not null,
  description text not null,
  amount numeric(10, 2) not null check (amount > 0),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.expenses enable row level security;
create policy "Expenses viewable by everyone"
  on public.expenses for select using (true);
create policy "Users can add expenses"
  on public.expenses for insert with check (auth.uid() is not null);

-- Expense Splits table (how the expense is divided among group members)
create table public.expense_splits (
  id uuid default gen_random_uuid() primary key,
  expense_id uuid references public.expenses(id) on delete cascade not null,
  user_id uuid references public.profiles(id) not null,
  amount_owed numeric(10, 2) not null check (amount_owed > 0)
);

alter table public.expense_splits enable row level security;
create policy "Splits viewable by everyone"
  on public.expense_splits for select using (true);
create policy "Users can add splits"
  on public.expense_splits for insert with check (auth.uid() is not null);

-- Settlements table (when someone pays someone back)
create table public.settlements (
  id uuid default gen_random_uuid() primary key,
  group_id uuid references public.groups(id) on delete cascade not null,
  paid_by uuid references public.profiles(id) not null,
  paid_to uuid references public.profiles(id) not null,
  amount numeric(10, 2) not null check (amount > 0),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.settlements enable row level security;
create policy "Settlements viewable by everyone"
  on public.settlements for select using (true);
create policy "Users can add settlements"
  on public.settlements for insert with check (auth.uid() = paid_by);
