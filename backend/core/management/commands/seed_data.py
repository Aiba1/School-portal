"""
Management command to seed database with demo data.
"""

from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from core.models import Subject, ClassSession, NewsPost

User = get_user_model()


class Command(BaseCommand):
    help = 'Seed database with demo data'

    def handle(self, *args, **options):
        self.stdout.write('Seeding database...')
        
        # Create demo users
        self.create_users()
        
        # Create subjects
        self.create_subjects()
        
        # Create sessions
        self.create_sessions()
        
        # Create news posts
        self.create_news()
        
        self.stdout.write(self.style.SUCCESS('Database seeded successfully!'))

    def create_users(self):
        self.stdout.write('Creating users...')
        
        # Admin
        admin, created = User.objects.get_or_create(
            email='admin@school.com',
            defaults={
                'full_name': 'Admin User',
                'role': User.Role.ADMIN,
                'is_staff': True,
                'is_superuser': True,
            }
        )
        if created:
            admin.set_password('admin123')
            admin.save()
            self.stdout.write(f'  Created admin: {admin.email}')
        
        # Teachers
        teachers_data = [
            {'email': 'john@school.com', 'full_name': 'John Teacher', 'password': 'teacher123'},
            {'email': 'mary@school.com', 'full_name': 'Mary Smith', 'password': 'teacher123'},
            {'email': 'david@school.com', 'full_name': 'David Brown', 'password': 'teacher123'},
        ]
        
        for t_data in teachers_data:
            teacher, created = User.objects.get_or_create(
                email=t_data['email'],
                defaults={
                    'full_name': t_data['full_name'],
                    'role': User.Role.TEACHER,
                }
            )
            if created:
                teacher.set_password(t_data['password'])
                teacher.save()
                self.stdout.write(f'  Created teacher: {teacher.email}')
        
        # Students
        students_data = [
            {'email': 'sarah@school.com', 'full_name': 'Sarah Johnson', 'password': 'student123'},
            {'email': 'mike@school.com', 'full_name': 'Mike Williams', 'password': 'student123'},
            {'email': 'emma@school.com', 'full_name': 'Emma Davis', 'password': 'student123'},
            {'email': 'james@school.com', 'full_name': 'James Wilson', 'password': 'student123'},
            {'email': 'olivia@school.com', 'full_name': 'Olivia Martinez', 'password': 'student123'},
        ]
        
        for s_data in students_data:
            student, created = User.objects.get_or_create(
                email=s_data['email'],
                defaults={
                    'full_name': s_data['full_name'],
                    'role': User.Role.STUDENT,
                }
            )
            if created:
                student.set_password(s_data['password'])
                student.save()
                self.stdout.write(f'  Created student: {student.email}')

    def create_subjects(self):
        self.stdout.write('Creating subjects...')
        
        subjects = ['Mathematics', 'English', 'Physics', 'Chemistry', 'Computer Science', 'History', 'Biology']
        
        for subject_name in subjects:
            subject, created = Subject.objects.get_or_create(name=subject_name)
            if created:
                self.stdout.write(f'  Created subject: {subject.name}')

    def create_sessions(self):
        self.stdout.write('Creating sessions...')
        
        john = User.objects.get(email='john@school.com')
        mary = User.objects.get(email='mary@school.com')
        david = User.objects.get(email='david@school.com')
        
        math = Subject.objects.get(name='Mathematics')
        english = Subject.objects.get(name='English')
        physics = Subject.objects.get(name='Physics')
        cs = Subject.objects.get(name='Computer Science')
        history = Subject.objects.get(name='History')
        
        students = list(User.objects.filter(role=User.Role.STUDENT))
        
        sessions_data = [
            {
                'class_name': 'Advanced Mathematics',
                'subject': math,
                'teacher': john,
                'day_of_week': 'MON',
                'start_time': '09:00',
                'end_time': '10:30',
                'room': 'Room 101',
                'session_type': 'LECTURE',
                'students': students[:3],
            },
            {
                'class_name': 'Mathematics Practice',
                'subject': math,
                'teacher': john,
                'day_of_week': 'WED',
                'start_time': '14:00',
                'end_time': '15:30',
                'room': 'Room 101',
                'session_type': 'PRACTICE',
                'students': students[:3],
            },
            {
                'class_name': 'English Literature',
                'subject': english,
                'teacher': mary,
                'day_of_week': 'TUE',
                'start_time': '10:00',
                'end_time': '11:30',
                'room': 'Room 202',
                'session_type': 'LECTURE',
                'students': students[1:4],
            },
            {
                'class_name': 'Creative Writing Workshop',
                'subject': english,
                'teacher': mary,
                'day_of_week': 'THU',
                'start_time': '13:00',
                'end_time': '14:30',
                'room': 'Room 202',
                'session_type': 'PRACTICE',
                'students': students[1:4],
            },
            {
                'class_name': 'Physics Fundamentals',
                'subject': physics,
                'teacher': david,
                'day_of_week': 'MON',
                'start_time': '11:00',
                'end_time': '12:30',
                'room': 'Lab 301',
                'session_type': 'LECTURE',
                'students': students[2:],
            },
            {
                'class_name': 'Physics Laboratory',
                'subject': physics,
                'teacher': david,
                'day_of_week': 'FRI',
                'start_time': '09:00',
                'end_time': '11:00',
                'room': 'Lab 301',
                'session_type': 'PRACTICE',
                'students': students[2:],
            },
            {
                'class_name': 'Introduction to Programming',
                'subject': cs,
                'teacher': john,
                'day_of_week': 'TUE',
                'start_time': '14:00',
                'end_time': '15:30',
                'room': 'Computer Lab',
                'session_type': 'LECTURE',
                'students': students,
            },
            {
                'class_name': 'Programming Practice',
                'subject': cs,
                'teacher': john,
                'day_of_week': 'THU',
                'start_time': '09:00',
                'end_time': '10:30',
                'room': 'Computer Lab',
                'session_type': 'PRACTICE',
                'students': students,
            },
            {
                'class_name': 'World History',
                'subject': history,
                'teacher': mary,
                'day_of_week': 'FRI',
                'start_time': '11:00',
                'end_time': '12:30',
                'room': 'Room 105',
                'session_type': 'LECTURE',
                'students': students[:4],
            },
        ]
        
        for session_data in sessions_data:
            students_list = session_data.pop('students')
            session, created = ClassSession.objects.get_or_create(
                class_name=session_data['class_name'],
                day_of_week=session_data['day_of_week'],
                defaults=session_data
            )
            if created:
                session.students.set(students_list)
                self.stdout.write(f'  Created session: {session.class_name}')

    def create_news(self):
        self.stdout.write('Creating news posts...')
        
        admin = User.objects.get(email='admin@school.com')
        
        news_data = [
            {
                'title': 'Welcome to the New Semester!',
                'content': 'We are excited to welcome all students and teachers to the new semester. Please check your schedules and make sure to attend all your classes. If you have any questions, please contact the administration office.',
                'author': admin,
            },
            {
                'title': 'Physics Lab Schedule Update',
                'content': 'Please note that the Physics Laboratory session on Friday has been moved to Lab 301. All students enrolled in Physics should take note of this change.',
                'author': admin,
            },
            {
                'title': 'Programming Competition Announcement',
                'content': 'We are hosting a programming competition next month! All students enrolled in Computer Science are encouraged to participate. Registration starts next week.',
                'author': admin,
            },
            {
                'title': 'Library Hours Extended',
                'content': 'The school library will now be open until 8 PM on weekdays to support students with their studies. Take advantage of this extended time for research and study.',
                'author': admin,
            },
            {
                'title': 'Important: Mid-term Exam Schedule',
                'content': 'Mid-term examinations will be held in week 8. The detailed schedule will be posted next week. Please prepare accordingly and contact your teachers if you have any concerns.',
                'author': admin,
            },
        ]
        
        for n_data in news_data:
            news, created = NewsPost.objects.get_or_create(
                title=n_data['title'],
                defaults=n_data
            )
            if created:
                self.stdout.write(f'  Created news: {news.title}')
