# 🍽️ Maison Doré – Full Stack Restaurant Management System

A modern, enterprise-style Restaurant Management System built with **Next.js 16**, **React 19**, **TypeScript**, **Prisma**, **Supabase**, and **PostgreSQL**.

The project provides a complete digital solution for restaurant operations, including a customer-facing website, authentication, reservation management, contact management, dynamic menu system, and an expanding admin dashboard.

---

## 🚀 Features

### 🌐 Customer Website

* Responsive modern UI
* Home, About, Gallery, Menu, Reviews, Offers
* Reservation Booking
* Contact Form
* User Authentication
* Account Management
* Dynamic Menu
* Individual Dish Pages
* Shopping Cart (Client-side)

### 🔐 Authentication

* User Registration
* Login
* Forgot Password
* Reset Password
* Protected Routes
* Role-Based Access Control (RBAC)

### 🗄️ Database

Powered by Prisma + PostgreSQL.

Core entities include:

* Users
* Profiles
* Reservations
* Contact Messages
* Menu Categories
* Menu Items
* Offers
* Reviews
* Newsletter
* Orders
* Order Items
* Payments
* Audit Logs

### ⚙️ Admin Features

* Reservation Management
* Contact Management
* Offers Management
* Protected Admin Routes
* Audit Logging
* Server Actions

---

# 🛠️ Tech Stack

## Frontend

* Next.js 16 (App Router)
* React 19
* TypeScript
* Tailwind CSS v4
* shadcn/ui

## Backend

* Next.js Server Actions
* Prisma ORM
* PostgreSQL
* Supabase Authentication
* Supabase Storage

## Validation & Forms

* React Hook Form
* Zod

---

# 📂 Project Structure

```text
app/
actions/
components/
hooks/
lib/
prisma/
public/
supabase/
types/
```

---

# 🏗️ Architecture

```text
Client UI
      │
      ▼
Next.js App Router
      │
      ▼
Server Actions
      │
      ▼
Business Logic
      │
      ▼
Prisma ORM
      │
      ▼
PostgreSQL (Supabase)
```

---

# 🔒 Security

* Role-Based Access Control (RBAC)
* Supabase Authentication
* Server-side Authorization
* Zod Validation
* Prisma ORM
* Audit Logging
* Protected Admin Routes
* Row Level Security (RLS)

---

# 📊 Current Progress

| Module               | Status        |
| -------------------- | ------------- |
| Requirements         | ✅ Complete    |
| UI/UX Design         | ✅ Complete    |
| Frontend Development | ✅ Complete    |
| Database Design      | ✅ Complete    |
| Supabase Integration | ✅ Complete    |
| Authentication       | ✅ Complete    |
| Reservation Module   | ✅ Complete    |
| Contact Module       | ✅ Complete    |
| Dynamic Menu         | ✅ Complete    |
| Offers Management    | ✅ Complete    |
| Shopping Cart        | ✅ Client-side |
| Online Ordering      | 🚧 Planned    |
| Payment Integration  | 🚧 Planned    |
| Order Management     | 🚧 Planned    |
| Reviews Backend      | 🚧 Planned    |
| Newsletter Backend   | 🚧 Planned    |
| Admin Dashboard      | 🚧 Planned    |
| SEO & Optimization   | 🚧 Planned    |
| Automated Testing    | 🚧 Planned    |

---

# ⚡ Getting Started

## Clone Repository

```bash
git clone <repository-url>

cd restaurant-management
```

## Install Dependencies

```bash
npm install
```

## Configure Environment

Create a `.env.local` file:

```env
DATABASE_URL=

DIRECT_URL=

NEXT_PUBLIC_SUPABASE_URL=

NEXT_PUBLIC_SUPABASE_ANON_KEY=

SUPABASE_SERVICE_ROLE_KEY=
```

## Generate Prisma Client

```bash
npx prisma generate
```

## Seed Database

```bash
npx prisma db seed
```

## Run Development Server

```bash
npm run dev
```

---

# 📦 Available Scripts

```bash
npm run dev
npm run build
npm run start
npm run lint
npx prisma generate
npx prisma migrate dev
npx prisma db seed
```

---

# 🎯 Roadmap

### ✅ Completed

* Authentication
* Reservation Backend
* Contact Backend
* Dynamic Menu
* Offers Management

### 🚧 Upcoming

* Online Ordering
* Checkout Flow
* Payment Gateway Integration
* Order Tracking
* Reviews Backend
* Newsletter Backend
* Complete Admin Dashboard
* Analytics Dashboard
* SEO Enhancements
* Automated Testing
* Production Deployment

---

# 🤝 Contributing

Contributions, suggestions, and improvements are welcome. Feel free to fork the repository, open issues, or submit pull requests.

---

# 📄 License

This project is created for educational, learning, and portfolio purposes.

---

## 👨‍💻 Developed By

**Sangamithran S**

Full Stack Developer | AI Enthusiast | Engineering Student

Building scalable, production-ready web applications using modern technologies.
