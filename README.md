# Parking Management Information System (MIS)

A comprehensive, modern parking management system built with React, Vite, and Tailwind CSS. Features strict Role-Based Access Control (RBAC) and a professional, scalable architecture.

## 🚀 Features

### Core Functionality
- **User Management**: Complete user lifecycle with role-based access
- **Card Management**: Parking card creation, assignment, and tracking
- **Session Management**: Real-time parking session tracking
- **Zone Management**: Parking zone configuration and monitoring
- **Gate Management**: Entry/exit gate control and monitoring
- **Payment Processing**: Integrated payment management
- **Reporting & Analytics**: Comprehensive reporting system
- **Audit Logging**: Complete system audit trail

### Security & Access Control
- **Strict RBAC**: Role-based access control with granular permissions
- **Authentication**: JWT-based authentication with refresh tokens
- **Authorization**: Permission-based route protection
- **Session Management**: Secure session handling
- **Audit Trail**: Complete user action logging

### User Roles
- **Admin**: Full system access and management
- **Operator**: Card and session management, limited user access
- **Viewer**: Read-only access to system data

## 🏗️ Architecture

### Frontend Structure
```
src/
├── components/          # Reusable UI components
│   ├── common/         # Common components (ProtectedRoute, etc.)
│   └── layout/         # Layout components (Sidebar, Header, Layout)
├── constants/          # Application constants and configurations
├── hooks/              # Custom React hooks
├── pages/              # Page components
│   ├── auth/           # Authentication pages
│   └── dashboard/      # Dashboard and main pages
├── services/           # API and business logic services
├── utils/              # Utility functions and helpers
└── types/              # TypeScript type definitions
```

### Key Components

#### Authentication & Authorization
- **RBAC System**: Comprehensive role-based access control
- **Protected Routes**: Permission-based route protection
- **Auth Provider**: React context for authentication state
- **Token Management**: JWT token handling with refresh

#### Layout & Navigation
- **Responsive Sidebar**: Collapsible navigation with permission filtering
- **Header**: User menu, notifications, and system status
- **Layout**: Main application layout wrapper

#### Services
- **API Service**: HTTP client with authentication and error handling
- **Auth Service**: Authentication and session management
- **RBAC Service**: Permission checking and role management

## 🛠️ Technology Stack

- **React 18**: Modern React with hooks
- **Vite**: Fast build tool and development server
- **React Router**: Client-side routing
- **Tailwind CSS**: Utility-first CSS framework
- **JavaScript**: Modern ES6+ features

## 📦 Installation

### Prerequisites
- Node.js 16+ 
- npm or yarn

### Setup Instructions

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd parkingMIS
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Open in browser**
   ```
   http://localhost:5173
   ```

## 🔧 Configuration

### Environment Variables
Create a `.env` file in the root directory:

```env
VITE_API_BASE_URL=http://localhost:3000/api
VITE_APP_NAME=Parking MIS
VITE_APP_VERSION=1.0.0
```

### API Configuration
The system is configured to work with a RESTful API backend. Update the API endpoints in `src/constants/index.js` to match your backend.

## 👥 User Roles & Permissions

### Admin Role
- Full system access
- User management (CRUD)
- System configuration
- Audit log access
- All permissions

### Operator Role
- Card management (create, read, update, assign)
- Session management (create, read, update)
- Payment processing
- Zone and gate read access
- Reports access

### Viewer Role
- Read-only access to all data
- Reports viewing
- No modification permissions

## 🔐 Security Features

### Authentication
- JWT-based authentication
- Automatic token refresh
- Secure token storage
- Session timeout handling

### Authorization
- Role-based access control
- Permission-based route protection
- Component-level permission checks
- API endpoint protection

### Data Protection
- Input validation
- XSS protection
- CSRF protection
- Secure HTTP headers

## 📊 Dashboard Features

### Real-time Statistics
- Total parking cards
- Active sessions
- Revenue tracking
- Occupancy rates
- Zone and gate counts

### Quick Actions
- Create new cards
- Start parking sessions
- Generate reports
- Access system settings

### Recent Activity
- Latest parking sessions
- Recent transactions
- System notifications

## 🚀 Development

### Available Scripts
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint
```

### Code Structure
- **Components**: Reusable UI components
- **Hooks**: Custom React hooks for business logic
- **Services**: API and business logic services
- **Utils**: Helper functions and utilities
- **Constants**: Application constants and configurations

### Best Practices
- Component-based architecture
- Custom hooks for logic reuse
- Service layer for API calls
- Consistent error handling
- Responsive design
- Accessibility compliance

## 🧪 Testing

### Unit Testing
```bash
npm run test
```

### E2E Testing
```bash
npm run test:e2e
```

## 📦 Build & Deployment

### Production Build
```bash
npm run build
```

### Deployment
The built files are in the `dist/` directory and can be deployed to any static hosting service.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation

## 🔄 Version History

- **v1.0.0**: Initial release with core functionality
- **v1.1.0**: Added advanced RBAC and security features
- **v1.2.0**: Enhanced dashboard and reporting capabilities

---

**Built with ❤️ for modern parking management**
