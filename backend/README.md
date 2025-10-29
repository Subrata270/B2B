# B2B Marketplace Backend (Minimal Scaffold)

This is a minimal backend scaffold to get the B2B marketplace started.

Features included in this scaffold:
- Express server (`main.js`)
- MongoDB (Mongoose) connection
- User register/login (JWT)
- Basic Business listing CRUD (protected routes)

Setup
1. Copy `.env.example` to `.env` and set `MONGO_URI` and `JWT_SECRET`.
2. Install dependencies: `npm install`
3. Start in dev mode: `npm run dev`

Endpoints
- `POST /api/auth/register` { name, email, password }
- `POST /api/auth/login` { email, password }
- `GET /api/businesses` list (supports `q`, `category`, `country`, `page`, `limit`)
- `POST /api/businesses` create (requires Authorization: Bearer <token>)

Next steps
- Add validation middleware
- Add file/image upload to Cloudinary or S3
- Add tests and CI
