from flask_sqlalchemy import SQLAlchemy
from flask_login import UserMixin
from datetime import datetime, timezone
db = SQLAlchemy()

class User(db.Model, UserMixin): # Changed inheritance order
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    password_hash = db.Column(db.String(120), nullable=False)  # store hashed password, changed length
    full_name = db.Column(db.String(120)) # Changed length
    department = db.Column(db.String(80)) # Changed length
    role = db.Column(db.String(80), default='viewer')  # roles: admin, manager, viewer, it_support # Changed length and added role
    profile_image = db.Column(db.String(255), default='avatars/default-avatar.svg') # Changed length

    def __repr__(self):
        return f'<User {self.username}>'

# NEW: Event Model for Calendar
class Event(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(120), nullable=False)
    start = db.Column(db.DateTime, nullable=False)
    end = db.Column(db.DateTime, nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    description = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    user = db.relationship('User', backref=db.backref('events', lazy=True))

    def __repr__(self):
        return f'<Event {self.title}>'
class SalesRep(db.Model):
    __tablename__ = 'sales_rep'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100))
    email = db.Column(db.String(100))
    region = db.Column(db.String(50))
    subscriptions = db.relationship('Subscription', backref='sales_rep', lazy=True)

class Supplier(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    company_name = db.Column(db.String(200), nullable=False)
    registration_date = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    status = db.Column(db.String(20), default='active')  # active, inactive, churned
    rating = db.Column(db.Float, default=0.0)
    complaints = db.Column(db.Integer, default=0)
    region = db.Column(db.String(50), default='Unknown')
    subscriptions = db.relationship('Subscription', backref='supplier', lazy=True)
    # Added relationship backref for SupportTicket
    support_tickets = db.relationship('SupportTicket', backref='supplier_rel', lazy=True) # Explicit backref to avoid clash

class Lead(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    buyer_name = db.Column(db.String(100))
    buyer_contact = db.Column(db.String(50))
    source = db.Column(db.String(50))  # organic, paid, referral
    date_generated = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    converted = db.Column(db.Boolean, default=False)
    campaign = db.Column(db.String(100), nullable=True)
    subscription_id = db.Column(db.Integer, db.ForeignKey('subscription.id'), nullable=True)

class Subscription(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    supplier_id = db.Column(db.Integer, db.ForeignKey('supplier.id'), nullable=False)
    plan_type = db.Column(db.String(50))
    start_date = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    end_date = db.Column(db.DateTime)
    amount = db.Column(db.Float)
    renewal_status = db.Column(db.String(20), default='active')
    sales_rep_id = db.Column(db.Integer, db.ForeignKey('sales_rep.id'), nullable=True)

# MODIFIED: SupportTicket Model for Communications Hub
class SupportTicket(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    supplier_id = db.Column(db.Integer, db.ForeignKey('supplier.id'), nullable=True)
    buyer_name = db.Column(db.String(100), nullable=False) # Changed to nullable=False
    issue_category = db.Column(db.String(50), nullable=False) # Changed length and to nullable=False
    description = db.Column(db.Text, nullable=True) # NEW FIELD
    status = db.Column(db.String(20), default='open', nullable=False) # open, pending, resolved, closed # Changed to nullable=False and updated comment
    priority = db.Column(db.String(20), default='medium', nullable=False) # NEW FIELD: low, medium, high, urgent
    assigned_to_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=True) # NEW FIELD
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc), nullable=False) # Changed to nullable=False
    resolved_at = db.Column(db.DateTime, nullable=True)
    satisfaction_score = db.Column(db.Integer, nullable=True) # 1-5

    # supplier = db.relationship('Supplier', backref='support_tickets', lazy=True) # Backref defined in Supplier model
    assigned_to = db.relationship('User', foreign_keys=[assigned_to_id], backref='assigned_tickets', lazy=True)

    def __repr__(self):
        return f'<SupportTicket {self.id} - {self.issue_category}>'

# NEW: TicketComment Model for Communications Hub
class TicketComment(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    ticket_id = db.Column(db.Integer, db.ForeignKey('support_ticket.id'), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False) # Commenting user
    comment_text = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    ticket = db.relationship('SupportTicket', backref=db.backref('comments', lazy=True))
    user = db.relationship('User', backref=db.backref('ticket_comments', lazy=True))

    def __repr__(self):
        return f'<TicketComment {self.id} on Ticket {self.ticket_id}>'

class Expense(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    category = db.Column(db.String(100))
    amount = db.Column(db.Float)
    date = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    description = db.Column(db.String(200))

class PlatformMetric(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    date = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    uptime_percent = db.Column(db.Float)
    response_time_ms = db.Column(db.Float)
    incidents = db.Column(db.Integer)
    data_usage_gb = db.Column(db.Float)
