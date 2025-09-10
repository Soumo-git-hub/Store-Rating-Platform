# Store Rating Platform

Enterprise-grade full-stack web application providing comprehensive store rating and management capabilities with advanced role-based access control. Built using modern web technologies and industry best practices.

## 🚀 Core Capabilities

### **Multi-Tenant Architecture**
- **System Administrator**: Complete platform oversight and management
- **Store Owner**: Advanced analytics and customer feedback management  
- **End User**: Intuitive store discovery and rating experience

### **Core Features**
- **Authentication & Authorization**: JWT-based security with bcrypt encryption
- **Store Management**: Complete lifecycle management with owner assignment
- **Rating Engine**: Sophisticated 1-5 star rating system with single-user constraints
- **Search & Discovery**: Advanced multi-criteria search and filtering
- **Analytics Dashboard**: Real-time insights and performance metrics
- **Responsive Interface**: Cross-device compatibility with modern UX patterns

### **Administrative Suite**
- Advanced user and store management with enterprise-grade filtering
- Platform-wide analytics and business intelligence
- Granular role-based access control and permission management
- Comprehensive audit logging and activity monitoring

## 🛠 Technology Stack

- **Frontend**: Next.js 14, React 18, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes with middleware
- **Database**: MySQL with Prisma ORM
- **Authentication**: JWT tokens with secure session management
- **Validation**: Zod schemas for type-safe input validation
- **UI Components**: Custom components with Lucide React icons

## 📋 Prerequisites

- Node.js 18+ 
- npm or yarn package manager
- MySQL 8.0+
- Git for version control

## ⚡ Quick Start

### 1. Clone and Install
```bash
git clone https://github.com/Soumo-git-hub/Store-Rating-Platform.git
cd Store-Rating-Platform
npm install
```

### 2. Environment Setup
```bash
# Create environment file
cp .env.example .env.local

# Configure your environment variables
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
DATABASE_URL="mysql://username:password@localhost:3306/store_rating_platform"
NODE_ENV=development
```

### 3. Database Setup
```bash
# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate dev

# Seed the database with sample data
npm run db:seed
```

### 4. Start Development Server
```bash
npm run dev
```

Visit `http://localhost:3000` to access the application.

> **Note**: For detailed setup instructions, see [SETUP.md](./SETUP.md)

## 👥 Demo Accounts

### **System Administrator**
- **Email**: `admin@storerating.com`
- **Password**: `AdminPass@123`
- **Access**: Full platform management, user/store creation, analytics

### **Store Owner**
- **Email**: `john.smith@electromart.com`  
- **Password**: `StorePass@123`
- **Access**: Store analytics, customer feedback, rating insights

### **Normal User**
- **Email**: `alice.cooper@email.com`
- **Password**: `UserPass@123`
- **Access**: Store browsing, rating submission, profile management

## 📊 User Roles & Permissions

### **System Administrator**
- Create and manage users (Admin, Store Owner, Normal User)
- Create and manage stores with owner assignment
- View comprehensive platform analytics
- Access all user and store data with advanced filtering
- Monitor platform activity and performance metrics

### **Store Owner**
- View detailed store analytics and performance metrics
- Access customer feedback and rating distribution
- Monitor store rating trends and customer satisfaction
- Update personal profile and password

### **Normal User**
- Browse and search stores with advanced filtering
- Submit and modify store ratings (1-5 stars)
- View personal rating history and activity
- Update profile information and password

## 🔒 Security Features

- **Password Security**: bcrypt hashing with salt rounds
- **JWT Authentication**: Secure token-based session management
- **Input Validation**: Comprehensive validation using Zod schemas
- **SQL Injection Protection**: Prisma ORM with parameterized queries
- **XSS Protection**: React's built-in XSS protection
- **Role-based Access Control**: Granular permissions per user role

## 📝 Validation Rules

| Field | Validation Rules |
|-------|------------------|
| **Name** | 20-60 characters, required |
| **Email** | Valid email format, unique |
| **Password** | 8-16 characters, uppercase + special character required |
| **Address** | Maximum 400 characters, required |
| **Rating** | Integer between 1-5, required |

## 🗄 Database Schema

### **Users Table**
- `id`: Unique identifier (CUID)
- `name`: User's full name (20-60 chars)
- `email`: Unique email address
- `password`: Hashed password
- `address`: User's address (max 400 chars)
- `role`: ADMIN | STORE_OWNER | NORMAL_USER
- `createdAt` / `updatedAt`: Timestamps

### **Stores Table**
- `id`: Unique identifier (CUID)
- `name`: Store name
- `email`: Unique store email
- `address`: Store address
- `ownerId`: Foreign key to Users table
- `createdAt` / `updatedAt`: Timestamps

### **Ratings Table**
- `id`: Unique identifier (CUID)
- `value`: Rating value (1-5)
- `userId`: Foreign key to Users table
- `storeId`: Foreign key to Stores table
- `createdAt` / `updatedAt`: Timestamps
- **Unique Constraint**: One rating per user per store

## 🚀 Deployment

### **Production Build**
```bash
npm run build
npm start
```

### **Environment Variables**
```bash
# Required for production
JWT_SECRET=your-production-secret-key
DATABASE_URL=your-production-database-url
NODE_ENV=production
```

## 📁 Project Structure

```
store-rating-platform/
├── app/                    # Next.js app directory
│   ├── admin/             # Admin-specific pages
│   ├── api/               # API routes
│   ├── auth/              # Authentication pages
│   ├── store-owner/       # Store owner pages
│   └── user/              # Normal user pages
├── components/            # Reusable React components
│   ├── layout/           # Layout components
│   ├── providers/        # Context providers
│   └── ui/               # UI components
├── lib/                  # Utility libraries
│   ├── auth.ts          # Authentication logic
│   └── prisma.ts        # Database client
├── prisma/              # Database schema and migrations
└── public/              # Static assets
```

## 🧪 Testing

```bash
# Run type checking
npm run type-check

# Run linting
npm run lint

# Run build verification
npm run build
```

## 📈 Performance Features

- **Server-Side Rendering**: Next.js SSR for optimal performance
- **Code Splitting**: Automatic code splitting for faster loads
- **Image Optimization**: Next.js built-in image optimization
- **Database Optimization**: Efficient queries with Prisma ORM
- **Caching**: Strategic caching for improved performance

## 🔧 Development

### **Available Scripts**
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run db:migrate   # Run database migrations
npm run db:generate  # Generate Prisma client
npm run db:seed      # Seed database with sample data
```

### **Code Quality**
- TypeScript for type safety
- ESLint for code linting
- Prettier for code formatting
- Consistent naming conventions
- Comprehensive error handling

## 📞 Support

For questions or issues regarding this project, please refer to the code documentation or contact the development team.

## 📄 License

This project is created as an assignment submission and is intended for educational purposes.

---

**Built with ❤️ using Next.js, React, TypeScript, and Prisma**