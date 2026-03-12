# BillShare

A premium Splitwise clone for sharing and splitting bills with friends. Built with a React + Vite frontend and a Supabase backend.

## System Architecture

```mermaid
graph TD
    Client[React + Vite App]
    subgraph Supabase [Supabase Backend]
        Auth[Supabase Auth]
        DB[(PostgreSQL)]
        API[PostgREST API]
    end
    
    Client -->|Authenticates| Auth
    Client -->|Fetches/Updates Data| API
    API -->|Queries/Mutations| DB
    Auth -->|User Signup Trigger| DB
    
    Algorithm[Debt Simplification Algorithm]
    Client -->|Processes Transactions| Algorithm
```

## Relational Data Schema

```mermaid
erDiagram
    USERS ||--o{ PROFILES : "has"
    PROFILES {
        uuid id PK
        string full_name
        string avatar_url
        timestamp created_at
    }
    
    PROFILES ||--o{ GROUPS : "creates"
    GROUPS {
        uuid id PK
        string name
        uuid created_by FK
        timestamp created_at
    }
    
    PROFILES }|--|{ GROUP_MEMBERS : "joins"
    GROUPS ||--o{ GROUP_MEMBERS : "has"
    GROUP_MEMBERS {
        uuid group_id PK, FK
        uuid user_id PK, FK
        timestamp joined_at
    }
    
    PROFILES ||--o{ EXPENSES : "pays"
    GROUPS ||--o{ EXPENSES : "contains"
    EXPENSES {
        uuid id PK
        uuid group_id FK
        uuid paid_by FK
        string description
        numeric amount
        timestamp created_at
    }
    
    PROFILES ||--o{ EXPENSE_SPLITS : "owes"
    EXPENSES ||--o{ EXPENSE_SPLITS : "divided into"
    EXPENSE_SPLITS {
        uuid id PK
        uuid expense_id FK
        uuid user_id FK
        numeric amount_owed
    }
    
    PROFILES ||--o{ SETTLEMENTS : "pays"
    PROFILES ||--o{ SETTLEMENTS : "receives"
    GROUPS ||--o{ SETTLEMENTS : "records"
    SETTLEMENTS {
        uuid id PK
        uuid group_id FK
        uuid paid_by FK
        uuid paid_to FK
        numeric amount
        timestamp created_at
    }
```

## Development

Currently, the project uses a local Dockerized Supabase backend. To get started:

1. \`npm install\`
2. \`npx supabase start\`
3. \`npm run dev\`
