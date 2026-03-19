from flask_wtf import FlaskForm
from flask_wtf.file import FileField, FileAllowed
from wtforms import StringField, PasswordField, FloatField, IntegerField, SelectField, DateField, BooleanField, SubmitField
from wtforms.validators import DataRequired, Optional, NumberRange, Email, Length

class LoginForm(FlaskForm):
    username = StringField('Username', validators=[DataRequired(), Length(min=3, max=80)])
    password = PasswordField('Password', validators=[DataRequired()])
    submit = SubmitField('Sign In')

class LeadForm(FlaskForm):
    buyer_name = StringField('Buyer Name', validators=[DataRequired()])
    buyer_contact = StringField('Contact Email', validators=[DataRequired(), Email()])
    source = SelectField('Source', choices=[('organic','Organic'),('paid','Paid'),('referral','Referral')])
    campaign = StringField('Campaign (optional)')
    converted = BooleanField('Converted?')
    submit = SubmitField('Add Lead')

class SupplierForm(FlaskForm):
    company_name = StringField('Company Name', validators=[DataRequired()])
    region = SelectField('Region', choices=[('North','North'),('South','South'),('East','East'),('West','West')])
    status = SelectField('Status', choices=[('active','Active'),('inactive','Inactive'),('churned','Churned')])
    rating = FloatField('Rating (1-5)', validators=[Optional(), NumberRange(min=1,max=5)])
    submit = SubmitField('Add Supplier')

class SubscriptionForm(FlaskForm):
    supplier_id = IntegerField('Supplier ID', validators=[DataRequired()])
    plan_type = SelectField('Plan', choices=[('basic','Basic'),('premium','Premium')])
    amount = FloatField('Amount (₹)', validators=[DataRequired()])
    start_date = DateField('Start Date', format='%Y-%m-%d', validators=[DataRequired()])
    end_date = DateField('End Date', format='%Y-%m-%d', validators=[DataRequired()])
    sales_rep_id = IntegerField('Sales Rep ID (optional)', validators=[Optional()])
    submit = SubmitField('Add Subscription')

class TicketForm(FlaskForm):
    supplier_id = IntegerField('Supplier ID (optional)', validators=[Optional()])
    buyer_name = StringField('Buyer Name', validators=[Optional()])
    issue_category = SelectField('Category', choices=[('payment','Payment'),('listing','Listing'),('login','Login'),('complaint','Complaint')])
    status = SelectField('Status', choices=[('open','Open'),('in-progress','In Progress'),('resolved','Resolved')])
    satisfaction_score = IntegerField('Satisfaction (1-5)', validators=[Optional(), NumberRange(min=1,max=5)])
    submit = SubmitField('Add Ticket')

class ExpenseForm(FlaskForm):
    category = SelectField('Category', choices=[('Marketing','Marketing'),('Salaries','Salaries'),('Infrastructure','Infrastructure'),('R&D','R&D')])
    amount = FloatField('Amount', validators=[DataRequired()])
    date = DateField('Date', format='%Y-%m-%d', validators=[DataRequired()])
    description = StringField('Description')
    submit = SubmitField('Add Expense')


class RegistrationForm(FlaskForm):
    username = StringField('Username', validators=[DataRequired(), Length(min=3, max=80)])
    password = PasswordField('Password', validators=[DataRequired(), Length(min=6)])
    full_name = StringField('Full Name')
    department = StringField('Department')
    profile_image = FileField('Profile Image', validators=[FileAllowed(['jpg','jpeg','png','gif','svg'], 'Images only')])
    submit = SubmitField('Register')


class ProfileForm(FlaskForm):
    full_name = StringField('Full Name')
    department = StringField('Department')
    profile_image = FileField('Profile Image', validators=[FileAllowed(['jpg','jpeg','png','gif','svg'], 'Images only')])
    submit = SubmitField('Save Changes')