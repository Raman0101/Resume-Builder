# Resume & Portfolio Builder

A complete MERN-based Resume and Portfolio Builder web application using only free and open-source tools, frameworks, and hosting platforms.

## 🌟 Features

- **User Authentication**: Secure JWT-based authentication with bcrypt password hashing
- **Resume Builder**: Structured form inputs with multiple LaTeX templates
- **PDF Generation**: Generate professional PDF resumes using LaTeX in Docker sandbox
- **Portfolio Generator**: Automatically create personalized portfolio websites
- **Image Upload**: Free Cloudinary integration for profile pictures and assets
- **Responsive Design**: Modern UI with Tailwind CSS
- **Free Hosting**: Deploy on Vercel, Render.com, and MongoDB Atlas free tiers

## 🛠️ Tech Stack

### Frontend
- React.js with Vite
- Tailwind CSS
- React Router DOM
- Axios
- React Hook Form
- React Icons

### Backend
- Node.js + Express.js
- MongoDB Atlas (Free Tier)
- JWT Authentication
- bcrypt for password hashing
- Multer for file uploads
- LaTeX compilation with Docker

### Hosting (100% Free)
- Frontend: Vercel
- Backend: Render.com
- Database: MongoDB Atlas
- Storage: Cloudinary Free Plan

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- Docker (for LaTeX compilation)
- MongoDB Atlas account
- Cloudinary account

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd resume-portfolio-builder
```

2. Install all dependencies:
```bash
npm run install-all
```

3. Set up environment variables:
```bash
# Copy server environment file
cp server/.env.example server/.env

# Edit server/.env with your credentials
```

4. Start the development server:
```bash
npm run dev
```

The application will be available at:
- Frontend: http://localhost:5173
- Backend: http://localhost:5000

## 📁 Project Structure

```
resume-portfolio-builder/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── api/           # API service functions
│   │   └── styles/        # CSS and Tailwind config
│   └── package.json
├── server/                 # Express backend
│   ├── controllers/       # Route controllers
│   ├── models/           # MongoDB models
│   ├── routes/           # API routes
│   ├── services/         # Business logic
│   ├── templates/        # LaTeX templates
│   └── uploads/          # File uploads
├── docker/               # Docker configuration
└── public/               # Static files
```

## 🔧 Configuration

### Environment Variables

Create `server/.env` with the following variables:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/resume-builder
JWT_SECRET=your-super-secret-jwt-key
CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name
CLOUDINARY_API_KEY=your-cloudinary-api-key
CLOUDINARY_API_SECRET=your-cloudinary-api-secret
FRONTEND_URL=http://localhost:5173
```

### MongoDB Atlas Setup

1. Create a free MongoDB Atlas account
2. Create a new cluster
3. Create a database user
4. Whitelist your IP address
5. Get your connection string

### Cloudinary Setup

1. Create a free Cloudinary account
2. Get your cloud name, API key, and API secret
3. Add them to your environment variables

## 🚀 Deployment

### Frontend (Vercel)

1. Connect your GitHub repository to Vercel
2. Set build command: `cd client && npm run build`
3. Set output directory: `client/dist`
4. Deploy automatically on push

### Backend (Render.com)

1. Connect your GitHub repository to Render
2. Create a new Web Service
3. Set build command: `cd server && npm install`
4. Set start command: `cd server && npm start`
5. Add environment variables

### Database (MongoDB Atlas)

1. Create a production cluster
2. Update connection string in production environment
3. Configure network access for Render.com IPs

## 📝 API Documentation

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Resumes
- `GET /api/resumes` - Get user's resumes
- `POST /api/resumes` - Create new resume
- `PUT /api/resumes/:id` - Update resume
- `DELETE /api/resumes/:id` - Delete resume
- `POST /api/resumes/:id/generate` - Generate PDF

### Portfolio
- `GET /api/portfolio/:username` - Get portfolio
- `POST /api/portfolio` - Create/update portfolio
- `GET /api/portfolio/:username/preview` - Preview portfolio

### Templates
- `GET /api/templates` - List available templates

## 🎨 LaTeX Templates

The application includes multiple free LaTeX templates:
- Modern CV
- Awesome CV
- Simple Resume
- Professional CV

Templates are stored in `server/templates/` and can be customized.

## 🔒 Security Features

- JWT token authentication
- Password hashing with bcrypt
- Input validation and sanitization
- CORS configuration
- LaTeX compilation in Docker sandbox
- HTTPS enforcement in production

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- LaTeX community for free templates
- Vercel, Render.com, and MongoDB Atlas for free hosting
- Cloudinary for free image hosting
- All open-source contributors

## 📞 Support

For support, please open an issue on GitHub or contact the development team.

---

**Note**: This application uses only free and open-source resources. No paid APIs or commercial dependencies are required.

