# IndiaMART MIS – Management Information System

## Description
A comprehensive, authentic MIS for IndiaMART, India's largest B2B marketplace. Built to reflect real business metrics, it provides dashboards for operational, tactical, and strategic insights, plus modules for sales, marketing, supplier management, support, finance, and more. Includes multi‑user roles (Admin, Manager, Viewer), profile management, theme customization, and a modern React+TypeScript frontend.

## Features
- **Authentic IndiaMART metrics:** paying suppliers, deferred revenue, ARPU, churn rates, etc.
- **Three‑level dashboards:** Operational, Tactical, Strategic
- **Functional dashboards:** Sales, Marketing, Supplier, Support, Financial, Operations, DSS, EIS
- **Full CRUD operations:** Leads, Suppliers, Subscriptions, Tickets, Expenses
- **Multi‑user roles with RBAC:** Admin, Manager, Viewer
- **Profile management:** Avatar upload and user details update
- **Theme system:** Default, Dark, High Contrast, Ocean, Forest, Sunset, Lavender
- **Responsive design:** Built iteratively with Tailwind CSS
- **Integrated modules:** Calendar and Communications (IT) Support Center

## Technology Stack
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Chart.js (react-chartjs-2), React Big Calendar
- **Backend:** Flask, Flask-SQLAlchemy, Flask-Login, Flask-WTF
- **Database:** SQLite (development), can be adapted for PostgreSQL/MySQL
- **Authentication:** Session‑based with Flask-Login

## Prerequisites
- Python 3.9+
- Node.js 18+ and npm
- Git

## Installation & Running

### Backend Setup:
```bash
cd "MIS PROJECT"
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python init_db.py  # Initialize database with sample data
python app.py      # Start Flask server on http://localhost:5000
```

### Frontend Setup (in a separate terminal):
```bash
cd frontend
npm install
npm run dev      # Start Vite dev server on http://localhost:5173
```

### Access the Application:
Open `http://localhost:5000` (or the Vite URL through `http://localhost:5173` proxy) in your browser.

**Default Login Credentials:**
- Admin: `admin` / `adminpass` (or `admin123` depending on setup)
- Manager: `manager` / `managerpass` (or `manager123`)
- Viewer: `viewer` / `viewerpass` (or `viewer123`)

### Building for Production:
```bash
cd frontend
npm run build
# The build files will be in frontend/dist or frontend/build
# Ensure Flask serves these static files (already configured in app.py)
```

## Environment Variables
- `SECRET_KEY` – Flask secret key (set in app.py or via .env)
- `DATABASE_URL` – optional, defaults to SQLite local file

## Screenshots
*(Add screenshots of your application here)*

## GitHub Repository
This authentic MIS project is maintained and publicly viewable at: 
👉 [https://github.com/deadpool96p/indiamart-mis](https://github.com/deadpool96p/indiamart-mis)

## Contributing
We welcome contributions. Feel free to open issues or submit pull requests with improvements. 

## License
MIT License.
