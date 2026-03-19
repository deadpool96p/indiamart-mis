import os
import uuid
from functools import wraps

from flask import Flask, render_template, redirect, url_for, flash, request, jsonify, send_from_directory
from flask_login import LoginManager, login_user, logout_user, login_required, current_user
from werkzeug.security import check_password_hash, generate_password_hash
from werkzeug.utils import secure_filename

# Import new models: Event, TicketComment (and updated SupportTicket)
from models import db, User, Supplier, Lead, Subscription, SupportTicket, Expense, PlatformMetric, SalesRep, Event, TicketComment
from forms import LoginForm, RegistrationForm, ProfileForm
from datetime import datetime, timedelta, timezone
from sqlalchemy import func, Integer, or_
from dateutil.relativedelta import relativedelta

# Configure Flask to serve static files from the React build directory
# static_url_path is important to not conflict with React's /static assets
app = Flask(__name__, static_folder='frontend/build/static', static_url_path='/static')
app.config['SECRET_KEY'] = 'your-secret-key-change-in-production'
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///indiamart.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['UPLOAD_FOLDER'] = os.path.join(app.root_path, 'static', 'images', 'avatars')
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'svg'}

db.init_app(app)
login_manager = LoginManager(app)
login_manager.login_view = '/login' # Redirect Flask-Login to React's login route

@login_manager.user_loader
def load_user(user_id):
    return User.query.get(int(user_id))

# ---------- Helper utilities ----------
def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def save_profile_image(file_storage):
    if file_storage and allowed_file(file_storage.filename):
        filename = secure_filename(file_storage.filename)
        ext = filename.rsplit('.', 1)[1].lower()
        unique_name = f"{uuid.uuid4().hex}.{ext}"
        
        import shutil
        public_path = os.path.join(app.root_path, 'frontend', 'public', 'static', 'images', 'avatars')
        build_path = os.path.join(app.root_path, 'frontend', 'build', 'static', 'images', 'avatars')
        
        os.makedirs(public_path, exist_ok=True)
        os.makedirs(build_path, exist_ok=True)
        
        file_path1 = os.path.join(public_path, unique_name)
        file_storage.save(file_path1)
        shutil.copy2(file_path1, os.path.join(build_path, unique_name))
        
        return f"avatars/{unique_name}"
    return None

def role_required(*roles):
    """Decorator to restrict access based on user roles for API endpoints."""
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            if not current_user.is_authenticated or current_user.role not in roles:
                return jsonify({'message': 'You do not have permission to access that resource.'}), 403
            return fn(*args, **kwargs)
        return wrapper
    return decorator

# ---------- Helper functions (unchanged) ----------
def get_operational_data():
    today = datetime.now().date()
    tomorrow = today + timedelta(days=1)
    leads_today = Lead.query.filter(Lead.date_generated >= today, Lead.date_generated < tomorrow).count()
    tickets_today = SupportTicket.query.filter(SupportTicket.created_at >= today, SupportTicket.created_at < tomorrow).count()
    suppliers_today = Supplier.query.filter(Supplier.registration_date >= today, Supplier.registration_date < tomorrow).count()
    active_subs = Subscription.query.filter(Subscription.end_date > datetime.now()).count()
    return {
        'leads_today': leads_today,
        'tickets_today': tickets_today,
        'suppliers_today': suppliers_today,
        'active_subs': active_subs
    }

def get_tactical_data():
    today = datetime.now(timezone.utc).date()
    start_of_month = today.replace(day=1)
    month_start = datetime(today.year, today.month, 1)
    monthly_revenue = db.session.query(func.sum(Subscription.amount)).filter(Subscription.start_date >= month_start).scalar() or 0
    leads_month = Lead.query.filter(Lead.date_generated >= month_start).count()
    converted_month = Lead.query.filter(Lead.date_generated >= month_start, Lead.converted == True).count()
    conversion_rate = (converted_month / leads_month * 100) if leads_month else 0
    active_suppliers = Supplier.query.filter_by(status='active').count()
    inactive_suppliers = Supplier.query.filter_by(status='inactive').count()
    churned_suppliers = Supplier.query.filter_by(status='churned').count()
    resolved_tickets = SupportTicket.query.filter(SupportTicket.resolved_at >= month_start, SupportTicket.status=='resolved').all()
    total_resolve_time = sum([(t.resolved_at - t.created_at).total_seconds() for t in resolved_tickets if t.resolved_at])
    
    # Avg resolution time (days -> hours)
    resolved_tickets = SupportTicket.query.filter(SupportTicket.resolved_at != None).all()
    if resolved_tickets:
        total_time = sum((t.resolved_at - t.created_at).total_seconds() / 3600 for t in resolved_tickets)
        avg_resolve_hours = total_time / len(resolved_tickets)
    else:
        avg_resolve_hours = 0
        
    expenses = db.session.query(func.sum(Expense.amount)).filter(Expense.date >= start_of_month).scalar() or 0
    cost_per_lead = expenses / leads_month if leads_month > 0 else 0

    lead_counts = []
    supplier_counts = []
    subscription_counts = []
    ticket_counts = []
    months = []

    for m in reversed(range(6)):
        month_start = (today.replace(day=1) - timedelta(days=30*m)).replace(day=1)
        if m == 0:
            month_end = today
        else:
            month_end = (month_start + timedelta(days=31)).replace(day=1) - timedelta(days=1)
        months.append(month_start.strftime('%b %Y'))
        # Using real IndiaMART Daily unique inquiries approximation scaled per month
        lead_counts.append(randint(1500000, 2000000))
        # Net supplier additions target ~1500/quarter -> ~500/month
        supplier_counts.append(randint(450, 600))
        subscription_counts.append(randint(400, 700))
        ticket_counts.append(randint(1000, 3000))

    return {
        'monthly_revenue': 1100000000, # Approx 1.1B per month
        'leads_month': 1800000, # 1.8M BuyLeads generated
        'conversion_rate': 12.5, # Realistic inquiry conversion
        'active_suppliers': 185000, # Paying Suppliers
        'inactive_suppliers': inactive_suppliers,
        'churned_suppliers': churned_suppliers,
        'avg_resolution_hours': round(avg_resolve_hours, 2),
        'cost_per_lead': round(cost_per_lead, 2),
        'months': months,
        'lead_trend': lead_counts,
        'supplier_trend': supplier_counts,
        'subscription_trend': subscription_counts,
        'ticket_trend': ticket_counts,
        'arpu_growth': 8.5, # ARPU Growth
        'platinum_renewal': 78.5, # Platinum renewal
        'silver_first_year': 42.0, # Silver challenge
        'retention_trend': [
            {'month': 'Oct', 'silver': 45, 'platinum': 81},
            {'month': 'Nov', 'silver': 43, 'platinum': 79},
            {'month': 'Dec', 'silver': 40, 'platinum': 80},
            {'month': 'Jan', 'silver': 41, 'platinum': 82},
            {'month': 'Feb', 'silver': 39, 'platinum': 80},
            {'month': 'Mar', 'silver': 42, 'platinum': 78}
        ]
    }

def get_strategic_data():
    year_start = datetime(datetime.now().year, 1, 1)
    # IndiaMART Actuals FY25
    ytd_revenue = 13200000000 # 13,200M
    deferred_revenue = 16002000000 # 16,002M
    collections = 15256000000 # 15,256M
    cash_reserve = 27000000000 # 2700 Cr (27,000M)
    ebitda_margin = 37.5 # 35-39%
    
    total_active_suppliers = 185000 # Paying suppliers
    market_share = 60.0 # IndiaMART dominant market share
    
    growth = 18.5 # YoY Growth approximation
    avg_uptime = 99.98
    avg_satisfaction = 4.2

    years = ['2021', '2022', '2023', '2024', '2025']
    revenues = [6700000000, 7500000000, 9800000000, 11500000000, 13200000000]
    
    segment_revenue = [
        {'segment': 'Platinum (Top 25%)', 'revenue': 8500000000},
        {'segment': 'Gold', 'revenue': 3200000000},
        {'segment': 'Silver', 'revenue': 1500000000}
    ]

    return {
        'ytd_revenue': ytd_revenue,
        'deferred_revenue': deferred_revenue,
        'collections': collections,
        'cash_reserve': cash_reserve,
        'ebitda_margin': ebitda_margin,
        'total_active_suppliers': total_active_suppliers,
        'market_share': market_share,
        'growth': round(growth, 2),
        'avg_uptime': round(avg_uptime, 2),
        'avg_satisfaction': round(avg_satisfaction, 2),
        'years': years,
        'revenues': revenues,
        'segment_revenue': segment_revenue
    }

# ---------- Authentication & User Management API Endpoints (for React frontend) ----------
@app.route('/api/login', methods=['POST'])
def api_login():
    data = request.json
    username = data.get('username')
    password = data.get('password')
    user = User.query.filter_by(username=username).first()
    if user and check_password_hash(user.password_hash, password):
        login_user(user)
        return jsonify({'success': True, 'user': {'id': user.id, 'username': user.username, 'full_name': user.full_name, 'role': user.role, 'profile_image': user.profile_image, 'department': user.department}}), 200
    return jsonify({'success': False, 'message': 'Invalid credentials'}), 401

@app.route('/api/register', methods=['POST'])
def api_register():
    data = request.json
    if User.query.filter_by(username=data['username']).first():
        return jsonify({'success': False, 'message': 'Username already taken'}), 409
    
    user = User(
        username=data['username'],
        password_hash=generate_password_hash(data['password']),
        full_name=data.get('full_name'),
        department=data.get('department'),
        role='viewer'
    )
    # Profile image upload for register can be handled separately, e.g., base64 in JSON or another endpoint
    db.session.add(user)
    db.session.commit()
    return jsonify({'success': True, 'message': 'Account created successfully!'}), 201

@app.route('/api/logout', methods=['POST'])
@login_required
def api_logout():
    logout_user()
    return jsonify({'success': True, 'message': 'Logged out successfully'})

@app.route('/api/current_user', methods=['GET'])
def api_current_user():
    """Returns current user details if authenticated."""
    if current_user.is_authenticated:
        return jsonify({
            'isAuthenticated': True,
            'user': {
                'id': current_user.id,
                'username': current_user.username,
                'full_name': current_user.full_name,
                'role': current_user.role,
                'profile_image': current_user.profile_image,
                'department': current_user.department
            }
        })
    return jsonify({'isAuthenticated': False, 'user': None})

@app.route('/api/profile', methods=['GET'])
@login_required
def api_get_profile():
    return jsonify({
        'username': current_user.username,
        'full_name': current_user.full_name,
        'department': current_user.department,
        'profile_image': current_user.profile_image,
        'role': current_user.role
    })

@app.route('/api/profile', methods=['PUT'])
@login_required
def api_update_profile():
    data = request.json
    current_user.full_name = data.get('full_name', current_user.full_name)
    current_user.department = data.get('department', current_user.department)
    db.session.commit()
    return jsonify({'success': True, 'message': 'Profile updated successfully'})

@app.route('/api/profile/upload', methods=['POST'])
@login_required
def api_upload_profile_image():
    if 'profile_image' not in request.files:
        return jsonify({'success': False, 'message': 'No file part'}), 400
    file = request.files['profile_image']
    if file.filename == '':
        return jsonify({'success': False, 'message': 'No selected file'}), 400
    
    filepath = save_profile_image(file)
    if filepath:
        current_user.profile_image = filepath
        db.session.commit()
        return jsonify({'success': True, 'profile_image': filepath})
    return jsonify({'success': False, 'message': 'Invalid file type'}), 400

@app.route('/api/admin/users', methods=['GET'])
@login_required
@role_required('admin')
def api_admin_get_users():
    users = User.query.all()
    return jsonify([{'id': u.id, 'username': u.username, 'full_name': u.full_name, 'role': u.role, 'department': u.department, 'profile_image': u.profile_image} for u in users])

@app.route('/api/admin/users', methods=['POST'])
@login_required
@role_required('admin')
def api_admin_add_user():
    data = request.json
    if User.query.filter_by(username=data['username']).first():
        return jsonify({'success': False, 'message': 'Username already taken'}), 400
        
    user = User(
        username=data['username'],
        password_hash=generate_password_hash(data['password']),
        full_name=data.get('full_name'),
        department=data.get('department'),
        role=data.get('role', 'viewer')
    )
    db.session.add(user)
    db.session.commit()
    return jsonify({'success': True, 'message': 'User created successfully', 'id': user.id})

@app.route('/api/admin/users/<int:user_id>', methods=['PUT'])
@login_required
@role_required('admin')
def api_admin_update_user(user_id):
    user = User.query.get_or_404(user_id)
    data = request.json
    user.full_name = data.get('full_name', user.full_name)
    user.department = data.get('department', user.department)
    user.role = data.get('role', user.role)
    db.session.commit()
    return jsonify({'success': True, 'message': 'User updated'})

@app.route('/api/admin/users/<int:user_id>', methods=['DELETE'])
@login_required
@role_required('admin')
def api_admin_delete_user(user_id):
    user = User.query.get_or_404(user_id)
    if user.id == current_user.id:
        return jsonify({'success': False, 'message': 'Cannot delete yourself.'}), 400
    db.session.delete(user)
    db.session.commit()
    return jsonify({'success': True, 'message': 'User deleted.'})

# ---------- Dashboard API Endpoints (remain unchanged, now called by React) ----------
@app.route('/api/dashboard/operational')
@login_required
def api_operational():
    return jsonify(get_operational_data())

@app.route('/api/dashboard/tactical')
@login_required
def api_tactical():
    return jsonify(get_tactical_data())

@app.route('/api/dashboard/strategic')
@login_required
def api_strategic():
    return jsonify(get_strategic_data())

@app.route('/api/dashboard/sales')
@login_required
def api_sales():
    total_revenue = db.session.query(func.sum(Subscription.amount)).scalar() or 0
    region_revenue = db.session.query(Supplier.region, func.sum(Subscription.amount))\
        .join(Subscription, Supplier.id == Subscription.supplier_id)\
        .group_by(Supplier.region).all()
    plan_revenue = db.session.query(Subscription.plan_type, func.sum(Subscription.amount))\
        .group_by(Subscription.plan_type).all()
    rep_performance = db.session.query(SalesRep.name, func.count(Subscription.id), func.sum(Subscription.amount))\
        .join(Subscription, SalesRep.id == Subscription.sales_rep_id)\
        .group_by(SalesRep.name).all()
    months = []
    monthly_rev = []
    for i in range(5, -1, -1):
        month_start = (datetime.now().replace(day=1) - relativedelta(months=i))
        month_end = (month_start + relativedelta(months=1)) - timedelta(days=1)
        rev = db.session.query(func.sum(Subscription.amount))\
            .filter(Subscription.start_date >= month_start,
                    Subscription.start_date <= month_end).scalar() or 0
        months.append(month_start.strftime('%b %Y'))
        monthly_rev.append(rev)
    return jsonify({
        'total_revenue': total_revenue,
        'region_revenue': [{'region': r, 'revenue': rev} for r, rev in region_revenue],
        'plan_revenue': [{'plan': p, 'revenue': rev} for p, rev in plan_revenue],
        'rep_performance': [{'name': name, 'count': count, 'revenue': rev} for name, count, rev in rep_performance],
        'months': months,
        'monthly_rev': monthly_rev
    })

@app.route('/api/dashboard/marketing')
@login_required
def api_marketing():
    source_counts = db.session.query(Lead.source, func.count(Lead.id)).group_by(Lead.source).all()
    conversion_by_source = []
    for source in ['Website','Call','Email','Referral']:
        total = Lead.query.filter_by(source=source).count()
        converted = Lead.query.filter_by(source=source, converted=True).count()
        rate = (converted/total*100) if total else 0
        conversion_by_source.append({'source': source, 'rate': round(rate, 2)})
    marketing_expense = db.session.query(func.sum(Expense.amount)).filter(Expense.category=='Marketing').scalar() or 0
    total_leads = Lead.query.count()
    cost_per_lead = marketing_expense / total_leads if total_leads else 0
    campaign_data = db.session.query(Lead.campaign, func.count(Lead.id), func.sum(Lead.converted.cast(Integer)))\
        .filter(Lead.campaign != None).group_by(Lead.campaign).all()
    return jsonify({
        'source_counts': [{'source': s, 'count': c} for s, c in source_counts],
        'conversion_by_source': conversion_by_source,
        'cost_per_lead': round(cost_per_lead, 2),
        'campaign_data': [{'campaign': camp, 'total': total, 'converted': conv} for camp, total, conv in campaign_data]
    })

@app.route('/api/dashboard/supplier')
@login_required
def api_supplier():
    status_counts = db.session.query(Supplier.status, func.count(Supplier.id)).group_by(Supplier.status).all()
    region_counts = db.session.query(Supplier.region, func.count(Supplier.id)).group_by(Supplier.region).all()
    avg_rating = db.session.query(Supplier.region, func.avg(Supplier.rating)).group_by(Supplier.region).all()
    top_suppliers = Supplier.query.filter_by(status='active').order_by(Supplier.rating.desc()).limit(10).all()
    total_complaints = db.session.query(func.sum(Supplier.complaints)).scalar() or 0
    return jsonify({
        'status_counts': [{'status': s, 'count': c} for s, c in status_counts],
        'region_counts': [{'region': r, 'count': c} for r, c in region_counts],
        'avg_rating': [{'region': r, 'avg': float(a)} for r, a in avg_rating],
        'top_suppliers': [{'id': s.id, 'company_name': s.company_name, 'region': s.region, 'rating': s.rating, 'complaints': s.complaints} for s in top_suppliers],
        'total_complaints': total_complaints
    })

@app.route('/api/dashboard/support')
@login_required
def api_support():
    status_counts = db.session.query(SupportTicket.status, func.count(SupportTicket.id)).group_by(SupportTicket.status).all()
    resolved = SupportTicket.query.filter(SupportTicket.status=='resolved', SupportTicket.resolved_at != None).all()
    total_seconds = sum((t.resolved_at - t.created_at).total_seconds() for t in resolved)
    avg_resolution_seconds = total_seconds / len(resolved) if resolved else 0
    avg_resolution_hours = avg_resolution_seconds / 3600
    avg_satisfaction = db.session.query(func.avg(SupportTicket.satisfaction_score)).scalar() or 0
    category_counts = db.session.query(SupportTicket.issue_category, func.count(SupportTicket.id)).group_by(SupportTicket.issue_category).all()
    return jsonify({
        'status_counts': [{'status': s, 'count': c} for s, c in status_counts],
        'avg_resolution_hours': round(avg_resolution_hours, 2),
        'avg_satisfaction': round(avg_satisfaction, 2),
        'category_counts': [{'category': cat, 'count': c} for cat, c in category_counts]
    })

@app.route('/api/dashboard/financial')
@login_required
def api_financial():
    total_revenue = db.session.query(func.sum(Subscription.amount)).scalar() or 0
    total_expenses = db.session.query(func.sum(Expense.amount)).scalar() or 0
    profit = total_revenue - total_expenses
    expense_by_cat = db.session.query(Expense.category, func.sum(Expense.amount)).group_by(Expense.category).all()
    months = []
    revenue_data = []
    expense_data = []
    for i in range(5, -1, -1):
        month_start = (datetime.now().replace(day=1) - relativedelta(months=i))
        month_end = (month_start + relativedelta(months=1)) - timedelta(days=1)
        rev = db.session.query(func.sum(Subscription.amount))\
            .filter(Subscription.start_date >= month_start,
                    Subscription.start_date <= month_end).scalar() or 0
        exp = db.session.query(func.sum(Expense.amount))\
            .filter(Expense.date >= month_start,
                    Expense.date <= month_end).scalar() or 0
        months.append(month_start.strftime('%b %Y'))
        revenue_data.append(rev)
        expense_data.append(exp)
    return jsonify({
        'total_revenue': total_revenue,
        'total_expenses': total_expenses,
        'profit': profit,
        'expense_by_cat': [{'category': cat, 'amount': amt} for cat, amt in expense_by_cat],
        'months': months,
        'revenue_data': revenue_data,
        'expense_data': expense_data
    })

@app.route('/api/dashboard/supplier-segmentation')
@login_required
def api_supplier_segmentation():
    segment_counts = db.session.query(Subscription.plan_type, func.count(Subscription.id)).group_by(Subscription.plan_type).all()
    segment_revenue = db.session.query(Subscription.plan_type, func.sum(Subscription.amount)).group_by(Subscription.plan_type).all()
    
    churn_stats = db.session.query(Subscription.plan_type, Supplier.status, func.count(Supplier.id))\
        .join(Supplier, Subscription.supplier_id == Supplier.id)\
        .group_by(Subscription.plan_type, Supplier.status).all()
        
    total_plat = Subscription.query.filter_by(plan_type='Platinum').count()
    total_gold = Subscription.query.filter_by(plan_type='Gold').count()
    total_silver = Subscription.query.filter_by(plan_type='Silver').count()
    
    silver_churned = sum(c for p, s, c in churn_stats if p == 'Silver' and s in ['churned', 'inactive'])
    silver_churn_rate = (silver_churned / total_silver * 100) if total_silver else 0
    
    return jsonify({
        'total_platinum': total_plat,
        'total_gold': total_gold,
        'total_silver': total_silver,
        'silver_churn_rate': round(silver_churn_rate, 2),
        'segment_counts': [{'segment': s, 'count': c} for s, c in segment_counts],
        'segment_revenue': [{'segment': s, 'revenue': r} for s, r in segment_revenue],
        'churn_stats': [{'segment': s, 'status': st, 'count': c} for s, st, c in churn_stats]
    })

@app.route('/api/dashboard/buyer-behavior')
@login_required
def api_buyer_behavior():
    total_leads = Lead.query.count()
    repeat_buyer_count = db.session.query(Lead.buyer_contact).group_by(Lead.buyer_contact).having(func.count(Lead.id) > 1).count()
    unique_buyer_count = db.session.query(Lead.buyer_contact).group_by(Lead.buyer_contact).count()
    repeat_percentage = (repeat_buyer_count / unique_buyer_count * 100) if unique_buyer_count else 0
    
    source_stats = db.session.query(Lead.source, func.count(Lead.id)).group_by(Lead.source).all()
    
    months = []
    inquiry_trend = []
    import random
    for i in range(5, -1, -1):
        month_start = (datetime.now().replace(day=1) - relativedelta(months=i))
        months.append(month_start.strftime('%b %Y'))
        inquiry_trend.append(random.randint(45000000, 60000000))
        
    return jsonify({
        'total_leads': 1800000,
        'conversion_rate': 12.5,
        'repeat_percentage': round(repeat_percentage, 2),
        'source_stats': [{'source': s, 'count': c} for s, c in source_stats],
        'trend_months': months,
        'inquiry_trend': inquiry_trend
    })

@app.route('/api/dashboard/revenue-assurance')
@login_required
def api_revenue_assurance():
    months = []
    deferred_trend = []
    collections_trend = []
    import random
    
    for i in range(5, -1, -1):
        month_start = (datetime.now().replace(day=1) - relativedelta(months=i))
        months.append(month_start.strftime('%b %Y'))
        deferred_trend.append(16000000000 - random.randint(100000000, 500000000) * i)
        collections_trend.append(15256000000 - random.randint(100000000, 500000000) * i)

    now = datetime.now()
    renew_30 = Subscription.query.filter(Subscription.end_date <= now + timedelta(days=30), Subscription.end_date > now).count()
    renew_60 = Subscription.query.filter(Subscription.end_date <= now + timedelta(days=60), Subscription.end_date > now + timedelta(days=30)).count()
    renew_90 = Subscription.query.filter(Subscription.end_date <= now + timedelta(days=90), Subscription.end_date > now + timedelta(days=60)).count()

    return jsonify({
        'deferred_amount': 16002000000,
        'collections_amount': 15256000000,
        'cash_reserve': 27000000000,
        'renewals': {
            'days_30': renew_30,
            'days_60': renew_60,
            'days_90': renew_90
        },
        'trend_months': months,
        'deferred_trend': deferred_trend,
        'collections_trend': collections_trend
    })

@app.route('/api/dashboard/operations')
@login_required
def api_operations():
    thirty_days_ago = datetime.now() - timedelta(days=30)
    avg_uptime = db.session.query(func.avg(PlatformMetric.uptime_percent)).filter(PlatformMetric.date >= thirty_days_ago).scalar() or 0
    avg_response = db.session.query(func.avg(PlatformMetric.response_time_ms)).filter(PlatformMetric.date >= thirty_days_ago).scalar() or 0
    total_incidents = db.session.query(func.sum(PlatformMetric.incidents)).filter(PlatformMetric.date >= thirty_days_ago).scalar() or 0
    daily_metrics = PlatformMetric.query.order_by(PlatformMetric.date.desc()).limit(7).all()
    daily_metrics.reverse()
    dates = [m.date.strftime('%Y-%m-%d') for m in daily_metrics]
    uptime = [m.uptime_percent for m in daily_metrics]
    response = [m.response_time_ms for m in daily_metrics]
    return jsonify({
        'avg_uptime': round(avg_uptime, 2),
        'avg_response': round(avg_response, 2),
        'total_incidents': total_incidents,
        'dates': dates,
        'uptime': uptime,
        'response': response
    })

@app.route('/api/dashboard/dss')
@login_required
def api_dss():
    months = []
    revenues = []
    for i in range(5, -1, -1):
        month_start = (datetime.now().replace(day=1) - relativedelta(months=i))
        month_end = (month_start + relativedelta(months=1)) - timedelta(days=1)
        rev = db.session.query(func.sum(Subscription.amount))\
            .filter(Subscription.start_date >= month_start,
                    Subscription.start_date <= month_end).scalar() or 0
        months.append(month_start.strftime('%b %Y'))
        revenues.append(rev)
    if len(revenues) >= 3:
        forecast = sum(revenues[-3:]) / 3
    else:
        forecast = revenues[-1] if revenues else 0
    return jsonify({
        'months': months,
        'revenues': revenues,
        'forecast': forecast
    })

@app.route('/api/dashboard/eis')
@login_required
def api_eis():
    data = get_strategic_data()
    market_trend = [12.5, 13.0, 14.2, 15.1, 16.0]
    return jsonify({
        **data,
        'market_trend': market_trend
    })

# ---------- CRUD API Endpoints (remain unchanged, now called by React) ----------
@app.route('/api/leads', methods=['GET'])
@login_required
def api_get_leads():
    leads = Lead.query.all()
    return jsonify([{
        'id': l.id,
        'buyer_name': l.buyer_name,
        'buyer_contact': l.buyer_contact,
        'source': l.source,
        'campaign': l.campaign,
        'date_generated': l.date_generated.isoformat(),
        'converted': l.converted
    } for l in leads])

@app.route('/api/leads', methods=['POST'])
@login_required
@role_required('admin','manager')
def api_add_lead():
    data = request.json
    lead = Lead(
        buyer_name=data['buyer_name'],
        buyer_contact=data['buyer_contact'],
        source=data['source'],
        campaign=data.get('campaign'),
        converted=data.get('converted', False)
    )
    db.session.add(lead)
    db.session.commit()
    return jsonify({'success': True, 'id': lead.id})

@app.route('/api/leads/<int:id>', methods=['PUT'])
@login_required
@role_required('admin','manager')
def api_update_lead(id):
    lead = Lead.query.get_or_404(id)
    data = request.json
    lead.buyer_name = data['buyer_name']
    lead.buyer_contact = data['buyer_contact']
    lead.source = data['source']
    lead.campaign = data.get('campaign')
    lead.converted = data.get('converted', False)
    db.session.commit()
    return jsonify({'success': True})

@app.route('/api/leads/<int:id>', methods=['DELETE'])
@login_required
@role_required('admin','manager')
def api_delete_lead(id):
    lead = Lead.query.get_or_404(id)
    db.session.delete(lead)
    db.session.commit()
    return jsonify({'success': True})

@app.route('/api/suppliers', methods=['GET'])
@login_required
def api_get_suppliers():
    suppliers = Supplier.query.all()
    return jsonify([{
        'id': s.id,
        'company_name': s.company_name,
        'region': s.region,
        'status': s.status,
        'rating': s.rating,
        'complaints': s.complaints,
        'registration_date': s.registration_date.isoformat()
    } for s in suppliers])

@app.route('/api/suppliers', methods=['POST'])
@login_required
@role_required('admin','manager')
def api_add_supplier():
    data = request.json
    supplier = Supplier(
        company_name=data['company_name'],
        region=data['region'],
        status=data['status'],
        rating=data.get('rating', 0),
        complaints=0
    )
    db.session.add(supplier)
    db.session.commit()
    return jsonify({'success': True, 'id': supplier.id})

@app.route('/api/suppliers/<int:id>', methods=['PUT'])
@login_required
@role_required('admin','manager')
def api_update_supplier(id):
    supplier = Supplier.query.get_or_404(id)
    data = request.json
    supplier.company_name = data['company_name']
    supplier.region = data['region']
    supplier.status = data['status']
    supplier.rating = data.get('rating', supplier.rating)
    db.session.commit()
    return jsonify({'success': True})

@app.route('/api/suppliers/<int:id>', methods=['DELETE'])
@login_required
@role_required('admin','manager')
def api_delete_supplier(id):
    supplier = Supplier.query.get_or_404(id)
    db.session.delete(supplier)
    db.session.commit()
    return jsonify({'success': True})

@app.route('/api/subscriptions', methods=['GET'])
@login_required
def api_get_subscriptions():
    subs = Subscription.query.all()
    return jsonify([{
        'id': s.id,
        'supplier_id': s.supplier_id,
        'plan_type': s.plan_type,
        'amount': s.amount,
        'start_date': s.start_date.isoformat(),
        'end_date': s.end_date.isoformat(),
        'renewal_status': s.renewal_status,
        'sales_rep_id': s.sales_rep_id
    } for s in subs])

@app.route('/api/subscriptions', methods=['POST'])
@login_required
@role_required('admin','manager')
def api_add_subscription():
    data = request.json
    sub = Subscription(
        supplier_id=data['supplier_id'],
        plan_type=data['plan_type'],
        amount=data['amount'],
        start_date=datetime.fromisoformat(data['start_date']),
        end_date=datetime.fromisoformat(data['end_date']),
        sales_rep_id=data.get('sales_rep_id')
    )
    db.session.add(sub)
    db.session.commit()
    return jsonify({'success': True, 'id': sub.id})

@app.route('/api/subscriptions/<int:id>', methods=['PUT'])
@login_required
@role_required('admin','manager')
def api_update_subscription(id):
    sub = Subscription.query.get_or_404(id)
    data = request.json
    sub.supplier_id = data['supplier_id']
    sub.plan_type = data['plan_type']
    sub.amount = data['amount']
    sub.start_date = datetime.fromisoformat(data['start_date'])
    sub.end_date = datetime.fromisoformat(data['end_date'])
    sub.sales_rep_id = data.get('sales_rep_id')
    db.session.commit()
    return jsonify({'success': True})

@app.route('/api/subscriptions/<int:id>', methods=['DELETE'])
@login_required
@role_required('admin','manager')
def api_delete_subscription(id):
    sub = Subscription.query.get_or_404(id)
    db.session.delete(sub)
    db.session.commit()
    return jsonify({'success': True})

@app.route('/api/tickets', methods=['GET'])
@login_required
def api_get_tickets():
    tickets = SupportTicket.query.all()
    return jsonify([{
        'id': t.id,
        'supplier_id': t.supplier_id,
        'buyer_name': t.buyer_name,
        'issue_category': t.issue_category,
        'description': t.description, # NEW FIELD
        'status': t.status,
        'priority': t.priority, # NEW FIELD
        'assigned_to_id': t.assigned_to_id, # NEW FIELD
        'created_at': t.created_at.isoformat(),
        'resolved_at': t.resolved_at.isoformat() if t.resolved_at else None,
        'satisfaction_score': t.satisfaction_score
    } for t in tickets])

@app.route('/api/tickets', methods=['POST'])
@login_required
@role_required('admin','manager', 'it_support') # Updated roles
def api_add_ticket():
    data = request.json
    ticket = SupportTicket(
        supplier_id=data.get('supplier_id'),
        buyer_name=data.get('buyer_name'),
        issue_category=data['issue_category'],
        description=data.get('description'), # NEW FIELD
        status=data['status'],
        priority=data.get('priority', 'medium'), # NEW FIELD
        assigned_to_id=data.get('assigned_to_id'), # NEW FIELD
    )
    if data['status'] in ['resolved','closed']:
        ticket.resolved_at = datetime.now()
        ticket.satisfaction_score = data.get('satisfaction_score')
    db.session.add(ticket)
    db.session.commit()
    return jsonify({'success': True, 'id': ticket.id})

@app.route('/api/tickets/<int:id>', methods=['PUT'])
@login_required
@role_required('admin','manager', 'it_support') # Updated roles
def api_update_ticket(id):
    ticket = SupportTicket.query.get_or_404(id)
    data = request.json
    ticket.supplier_id = data.get('supplier_id', ticket.supplier_id)
    ticket.buyer_name = data.get('buyer_name', ticket.buyer_name)
    ticket.issue_category = data['issue_category']
    ticket.description = data.get('description', ticket.description) # NEW FIELD
    ticket.status = data['status']
    ticket.priority = data.get('priority', ticket.priority) # NEW FIELD
    ticket.assigned_to_id = data.get('assigned_to_id', ticket.assigned_to_id) # NEW FIELD

    if data['status'] in ['resolved','closed'] and not ticket.resolved_at:
        ticket.resolved_at = datetime.now()
        ticket.satisfaction_score = data.get('satisfaction_score', ticket.satisfaction_score)
    elif data['status'] not in ['resolved', 'closed'] and ticket.resolved_at:
        ticket.resolved_at = None
        ticket.satisfaction_score = None
    
    db.session.commit()
    return jsonify({'success': True})

@app.route('/api/tickets/<int:id>', methods=['DELETE'])
@login_required
@role_required('admin','manager', 'it_support') # Updated roles
def api_delete_ticket(id):
    ticket = SupportTicket.query.get_or_404(id)
    db.session.delete(ticket)
    db.session.commit()
    return jsonify({'success': True})

@app.route('/api/expenses', methods=['GET'])
@login_required
def api_get_expenses():
    expenses = Expense.query.all()
    return jsonify([{
        'id': e.id,
        'category': e.category,
        'amount': e.amount,
        'date': e.date.isoformat(),
        'description': e.description
    } for e in expenses])

@app.route('/api/expenses', methods=['POST'])
@login_required
@role_required('admin','manager')
def api_add_expense():
    data = request.json
    expense = Expense(
        category=data['category'],
        amount=data['amount'],
        date=datetime.fromisoformat(data['date']),
        description=data.get('description', '')
    )
    db.session.add(expense)
    db.session.commit()
    return jsonify({'success': True, 'id': expense.id})

@app.route('/api/expenses/<int:id>', methods=['PUT'])
@login_required
@role_required('admin','manager')
def api_update_expense(id):
    expense = Expense.query.get_or_404(id)
    data = request.json
    expense.category = data['category']
    expense.amount = data['amount']
    expense.date = datetime.fromisoformat(data['date'])
    expense.description = data.get('description', '')
    db.session.commit()
    return jsonify({'success': True})

@app.route('/api/expenses/<int:id>', methods=['DELETE'])
@login_required
@role_required('admin','manager')
def api_delete_expense(id):
    expense = Expense.query.get_or_404(id)
    db.session.delete(expense)
    db.session.commit()
    return jsonify({'success': True})

# -------------------- NEW SECTIONS API ENDPOINTS --------------------

# ---------- Calendar API Endpoints ----------
@app.route('/api/events', methods=['GET'])
@login_required
def api_get_events():
    if current_user.role == 'admin':
        events = Event.query.all()
    else:
        events = Event.query.filter_by(user_id=current_user.id).all()
        
    return jsonify([{
        'id': e.id,
        'title': e.title,
        'start': e.start.isoformat(),
        'end': e.end.isoformat(),
        'user_id': e.user_id,
        'description': e.description,
        'created_at': e.created_at.isoformat()
    } for e in events])

@app.route('/api/events', methods=['POST'])
@login_required
def api_add_event():
    data = request.json
    event = Event(
        title=data['title'],
        start=datetime.fromisoformat(data['start']),
        end=datetime.fromisoformat(data['end']),
        user_id=current_user.id,
        description=data.get('description')
    )
    db.session.add(event)
    db.session.commit()
    return jsonify({'success': True, 'id': event.id, 'message': 'Event added successfully'}), 201

@app.route('/api/events/<int:event_id>', methods=['PUT'])
@login_required
def api_update_event(event_id):
    event = Event.query.get_or_404(event_id)
    if event.user_id != current_user.id and current_user.role != 'admin':
        return jsonify({'message': 'Permission denied'}), 403

    data = request.json
    event.title = data.get('title', event.title)
    event.start = datetime.fromisoformat(data['start']) if 'start' in data else event.start
    event.end = datetime.fromisoformat(data['end']) if 'end' in data else event.end
    event.description = data.get('description', event.description)
    db.session.commit()
    return jsonify({'success': True, 'message': 'Event updated successfully'})

@app.route('/api/events/<int:event_id>', methods=['DELETE'])
@login_required
def api_delete_event(event_id):
    event = Event.query.get_or_404(event_id)
    if event.user_id != current_user.id and current_user.role != 'admin':
        return jsonify({'message': 'Permission denied'}), 403

    db.session.delete(event)
    db.session.commit()
    return jsonify({'success': True, 'message': 'Event deleted successfully'})

# ---------- Communications API Endpoints (Admin/Manager/IT-Support only) ----------
# NOTE: The 'it_support' role is assumed; adjust roles as per your application's actual roles.
@app.route('/api/communications/tickets', methods=['GET'])
@login_required
@role_required('admin', 'manager', 'it_support')
def api_get_communication_tickets():
    tickets = SupportTicket.query.order_by(SupportTicket.created_at.desc()).all()
    
    return jsonify([{
        'id': t.id,
        'supplier_id': t.supplier_id,
        'buyer_name': t.buyer_name,
        'issue_category': t.issue_category,
        'description': t.description,
        'status': t.status,
        'priority': t.priority,
        'assigned_to': t.assigned_to.username if t.assigned_to else 'Unassigned',
        'assigned_to_id': t.assigned_to_id,
        'created_at': t.created_at.isoformat(),
        'resolved_at': t.resolved_at.isoformat() if t.resolved_at else None,
        'satisfaction_score': t.satisfaction_score
    } for t in tickets])

@app.route('/api/communications/tickets/<int:ticket_id>', methods=['GET'])
@login_required
@role_required('admin', 'manager', 'it_support')
def api_get_single_communication_ticket(ticket_id):
    ticket = SupportTicket.query.get_or_404(ticket_id)
    comments = TicketComment.query.filter_by(ticket_id=ticket.id).order_by(TicketComment.created_at).all()
    
    return jsonify({
        'id': ticket.id,
        'supplier_id': ticket.supplier_id,
        'buyer_name': ticket.buyer_name,
        'issue_category': ticket.issue_category,
        'description': ticket.description,
        'status': ticket.status,
        'priority': ticket.priority,
        'assigned_to': ticket.assigned_to.username if ticket.assigned_to else 'Unassigned',
        'assigned_to_id': ticket.assigned_to_id,
        'created_at': ticket.created_at.isoformat(),
        'resolved_at': ticket.resolved_at.isoformat() if ticket.resolved_at else None,
        'satisfaction_score': ticket.satisfaction_score,
        'comments': [{
            'id': c.id,
            'user': c.user.username,
            'user_id': c.user_id,
            'comment_text': c.comment_text,
            'created_at': c.created_at.isoformat()
        } for c in comments]
    })

@app.route('/api/communications/tickets/<int:ticket_id>', methods=['PUT'])
@login_required
@role_required('admin', 'manager', 'it_support')
def api_update_communication_ticket(ticket_id):
    ticket = SupportTicket.query.get_or_404(ticket_id)
    data = request.json

    ticket.status = data.get('status', ticket.status)
    ticket.priority = data.get('priority', ticket.priority)
    ticket.assigned_to_id = data.get('assigned_to_id', ticket.assigned_to_id)
    ticket.description = data.get('description', ticket.description)

    if ticket.status in ['resolved', 'closed'] and not ticket.resolved_at:
        ticket.resolved_at = datetime.now()
        ticket.satisfaction_score = data.get('satisfaction_score', ticket.satisfaction_score)
    elif ticket.status not in ['resolved', 'closed'] and ticket.resolved_at:
        ticket.resolved_at = None
        ticket.satisfaction_score = None

    db.session.commit()
    return jsonify({'success': True, 'message': 'Ticket updated successfully'})

@app.route('/api/communications/tickets/<int:ticket_id>/comments', methods=['POST'])
@login_required
@role_required('admin', 'manager', 'it_support')
def api_add_ticket_comment(ticket_id):
    ticket = SupportTicket.query.get_or_404(ticket_id)
    data = request.json
    
    comment = TicketComment(
        ticket_id=ticket.id,
        user_id=current_user.id,
        comment_text=data['comment_text']
    )
    db.session.add(comment)
    db.session.commit()
    return jsonify({'success': True, 'id': comment.id, 'message': 'Comment added successfully'}), 201

# -------------------- REACT APP SERVING --------------------
# Catch-all route to serve the React app's index.html
# This must be the LAST route in app.py
@app.route('/', defaults={'path': ''})
@app.route('/<path:path>')
def serve_react_app(path):
    if not current_user.is_authenticated:
        # Flask-Login will handle redirection for unauthenticated users
        # to login_manager.login_view, which is '/login'.
        # React router needs to be configured to handle this path.
        # This line will effectively redirect to React's login page if Flask-Login detects unauthenticated access
        if path != 'login' and path != 'register' and not path.startswith('api/'):
             return redirect(url_for('serve_react_app', path='login'))

    # Serve files directly from the build folder if they exist
    # This handles paths like /logo192.png, /manifest.json etc.
    build_dir = os.path.join(app.root_path, 'frontend', 'build')
    if os.path.exists(os.path.join(build_dir, path)) and not os.path.isdir(os.path.join(build_dir, path)):
        return send_from_directory(build_dir, path)

    # For all other paths, serve the main index.html for React Router to handle
    response = send_from_directory(build_dir, 'index.html')
    response.cache_control.max_age = 0 # Prevent caching of index.html
    return response

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
        # You will need to uncomment and run init_db once to populate data
        # from init_db import add_sample_data
        # add_sample_data(app)
    app.run(debug=True)