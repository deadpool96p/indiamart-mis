import os
from datetime import datetime, timedelta, timezone # Added timezone
from random import choice, randint, uniform # Added uniform for float generation
from werkzeug.security import generate_password_hash
from app import app, db
from models import User, Supplier, Lead, Subscription, SupportTicket, Expense, PlatformMetric, SalesRep, Event, TicketComment

def add_sample_data(app):
    with app.app_context():
        print("Ensuring database tables are created...")
        # db.drop_all() # Clear existing data for a clean run if needed - kept commented as in original, but moved to the top of function
        db.create_all()
        if not User.query.first():
            print("Adding sample users...\n")
            admin = User(username='admin', password_hash=generate_password_hash('adminpass'), full_name='Admin User', department='IT', role='admin')
            manager = User(username='manager', password_hash=generate_password_hash('managerpass'), full_name='Manager User', department='Sales', role='manager')
            viewer = User(username='viewer', password_hash=generate_password_hash('viewerpass'), full_name='Viewer User', department='Marketing', role='viewer')
            it_support = User(username='itsupport', password_hash=generate_password_hash('itpass'), full_name='IT Support', department='Support', role='it_support') # New role
            db.session.add_all([admin, manager, viewer, it_support])
            db.session.commit()
            print("Sample users added.\n")
        
        users = User.query.all() # Get all users including newly added

        if not Supplier.query.first():
            print("Adding sample suppliers...\n")
            for i in range(1, 31):
                days_ago = 0 if i <= 5 else randint(1, 730)
                supplier = Supplier(
                    company_name=f'Supplier {i}',
                    region=choice(['North', 'South', 'East', 'West']),
                    status=choice(['active', 'inactive', 'churned']),
                    rating=round(uniform(1.0, 5.0), 1),
                    complaints=randint(0, 5),
                    registration_date=datetime.now(timezone.utc).date() - timedelta(days=days_ago) 
                )
                db.session.add(supplier)
            db.session.commit()
            print("Sample suppliers added.\n")

        if not Lead.query.first():
            print("Adding sample leads...\n")
            for i in range(1, 61):
                days_ago = 0 if i <= 10 else randint(1, 365)
                lead = Lead(
                    buyer_name=f'Buyer {i}',
                    buyer_contact=f'98765432{str(i).zfill(2)}',
                    # Skew towards 70-75% Organic ('Website')
                    source=choice(['Website', 'Website', 'Website', 'Website', 'Website', 'Call', 'Email', 'Referral']),
                    campaign=choice(['Spring_Sale', 'Summer_Promo', None]),
                    date_generated=datetime.now(timezone.utc).date() - timedelta(days=days_ago), 
                    converted=choice([True, False, False])
                )
                db.session.add(lead)
            db.session.commit()
            print("Sample leads added.\n")

            # Ensure SalesRep model also has entries BEFORE creating subscriptions
        # Moved this block earlier to ensure SalesReps exist for Subscriptions
            if not SalesRep.query.first():
                
                print("Adding sample sales representatives...\n")
                for i in range(1, 6):
                    rep = SalesRep(
                        name=f'SalesRep {i}',
                        email=f'salesrep{i}@example.com',
                        region=choice(['North', 'South', 'East', 'West'])
                    )
                    db.session.add(rep)
                db.session.commit()
            print("Sample sales representatives added.\n")

                

        if not Subscription.query.first():
            print("Adding sample subscriptions...\n")
            suppliers = Supplier.query.all()

            # Now, retrieve sales reps AFTER ensuring they are created
            actual_sales_reps = SalesRep.query.all()

            if suppliers and actual_sales_reps:
                for i in range(1, 31):
                    start_date = datetime.now(timezone.utc) - timedelta(days=randint(0, 365)) # Used timezone.utc
                    end_date = start_date + timedelta(days=randint(30, 730))
                    
                    # Platinum 25%, Gold 25%, Silver 50%
                    p_type = choice(['Silver', 'Silver', 'Gold', 'Platinum'])
                    if p_type == 'Silver':
                         sub_amount = randint(5000, 15000)
                    elif p_type == 'Gold':
                         sub_amount = randint(18000, 35000)
                    else:
                         sub_amount = randint(50000, 120000)
                         
                    subscription = Subscription(
                        supplier_id=choice(suppliers).id,
                        plan_type=p_type,
                        amount=sub_amount,
                        start_date=start_date,
                        end_date=end_date,
                        renewal_status=choice(['active', 'pending', 'cancelled']),
                        sales_rep_id=choice(actual_sales_reps).id # Use actual SalesRep model
                    )
                    db.session.add(subscription)
                db.session.commit()
                print("Sample subscriptions added.\n")
            else:
                print("No suppliers or sales reps found to create subscriptions.\n")
        
        # New: Add sample Events
        if not Event.query.first() and users:
            print("Adding sample events...\n")
            today = datetime.now(timezone.utc).date() # Used timezone.utc
            for _ in range(20):
                user = choice(users)
                start_date_obj = today + timedelta(days=randint(-10, 30))
                start_time_obj = datetime.combine(start_date_obj, datetime.min.time(), tzinfo=timezone.utc) + timedelta(hours=randint(9,17), minutes=randint(0,59)) # Used timezone.utc
                end_time_obj = start_time_obj + timedelta(hours=randint(1,3))

                event = Event(
                    title=f"Event {_ + 1} for {user.username}",
                    start=start_time_obj,
                    end=end_time_obj,
                    user_id=user.id,
                    description=f"Description for event {_+1}."
                )
                db.session.add(event)
            db.session.commit()
            print("Sample events added.\n")
        elif not users:
            print("No users found to assign events to. Please create users first.\n")
        
        # Modified: Add/Update SupportTicket with new fields and comments
        # Check if any SupportTicket has 'description' set, implying it's already updated.
        # Otherwise, add/update with new fields
        existing_tickets_with_desc = SupportTicket.query.filter(SupportTicket.description != None).first()
        if not existing_tickets_with_desc and users:
            print("Adding sample support tickets with descriptions, priorities, assignments and comments...\n")

            support_users = [u for u in users if u.role in ['admin', 'manager', 'it_support']] # Users who can be assigned tickets

            for i in range(1, 31):
                days_ago = 0 if i <= 6 else randint(1, 60)
                created_at = datetime.now(timezone.utc) - timedelta(days=days_ago) 
                status = choice(['open', 'pending', 'resolved', 'closed'])
                resolved_at = created_at + timedelta(days=randint(1, 7)) if status in ['resolved', 'closed'] else None
                
                ticket = SupportTicket(
                    supplier_id=choice(Supplier.query.all()).id if Supplier.query.first() else None,
                    buyer_name=f'TicketBuyer {i}',
                    issue_category=choice(['Payment', 'Listing', 'Login', 'Product Categorization', 'Account Access']),
                    description=f"Detailed issue description for ticket {i}. This ticket pertains to a {choice(['critical', 'minor'])} {choice(['bug', 'query', 'request'])} reported by TicketBuyer {i}.",
                    status=status,
                    priority=choice(['low', 'medium', 'high', 'urgent']),
                    assigned_to_id=choice(support_users).id if support_users else None, # Assign to a support user if available
                    created_at=created_at,
                    resolved_at=resolved_at,
                    satisfaction_score=randint(1,5) if status == 'resolved' else None
                )
                db.session.add(ticket)
                db.session.flush() # Flush to get ticket.id for comments
                
                # Add some comments to each ticket
                num_comments = randint(0, 3)
                for c_idx in range(num_comments):
                    comment_user = choice(users)
                    comment_time = ticket.created_at + timedelta(hours=randint(1, 24 * (c_idx + 1)))
                    comment = TicketComment(
                        ticket_id=ticket.id,
                        user_id=comment_user.id,
                        comment_text=f"This is comment {c_idx+1} for ticket {ticket.id} from {comment_user.username}.",
                        created_at=comment_time
                    )
                    db.session.add(comment)
            db.session.commit()
            print("Sample support tickets updated with new fields and comments added.\n")
        elif not users:
            print("No users found to assign tickets or comments to.\n")
        else:
            print("SupportTickets already seem to have descriptions/comments.\n")
        
        if not Expense.query.first():
            print("Adding sample expenses...\n")
            for i in range(1, 21):
                expense = Expense(
                    category=choice(['Marketing', 'Operations', 'Support', 'Salaries', 'Rent']),
                    amount=randint(500, 50000),
                    date=datetime.now(timezone.utc).date() - timedelta(days=randint(0, 180)), # Used timezone.utc and .date()
                    description=f'Expense for {choice(["campaign", "software", "travel"])} {i}'
                )
                db.session.add(expense)
            db.session.commit()
            print("Sample expenses added.\n")

        if not PlatformMetric.query.first():
            print("Adding sample platform metrics...\n")
            for i in range(1, 31):
                metric_date = datetime.now(timezone.utc).date() - timedelta(days=i) # Used timezone.utc and .date()
                metric = PlatformMetric(
                    date=metric_date,
                    uptime_percent=round(uniform(95.0, 99.9), 1), # Use uniform for float
                    response_time_ms=randint(50, 500),
                    incidents=randint(0, 3)
                )
                db.session.add(metric)
            db.session.commit()
            print("Sample platform metrics added.\n")
            
        # The SalesRep creation was moved earlier, so this block is now redundant.
        # Keeping it removed as per suggestion to avoid duplicate creation logic.
        # if not SalesRep.query.first():
        #     print("Adding sample sales representatives (redundant if already added earlier)...\n")
        #     for i in range(1, 6):
        #         rep = SalesRep(
        #             name=f'SalesRep {i}',
        #             region=choice(['North', 'South', 'East', 'West']),
        #             quota_target=randint(50000, 200000),
        #             current_sales=randint(20000, 180000)
        #         )
        #         db.session.add(rep)
        #     db.session.commit()
        #     print("Sample sales representatives added.")


        print("All sample data added (if tables were empty).\n")

if __name__ == '__main__':
    with app.app_context(): # Added app.app_context() here
        # CAUTION: db.drop_all() will delete all data. Uncomment only for a fresh start.
        # db.drop_all()
        db.create_all()
        add_sample_data(app)

