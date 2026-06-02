"""
Tests for School Portal API.
"""

from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase, APIClient
from rest_framework import status
from .models import Subject, ClassSession, NewsPost, ChangeRequest

User = get_user_model()


class UserModelTest(TestCase):
    """Tests for User model."""
    
    def test_create_user(self):
        """Test creating a regular user."""
        user = User.objects.create_user(
            email='test@example.com',
            password='testpass123',
            full_name='Test User',
            role=User.Role.STUDENT
        )
        self.assertEqual(user.email, 'test@example.com')
        self.assertEqual(user.role, User.Role.STUDENT)
        self.assertTrue(user.check_password('testpass123'))
    
    def test_create_superuser(self):
        """Test creating a superuser."""
        admin = User.objects.create_superuser(
            email='admin@example.com',
            password='adminpass123',
            full_name='Admin User'
        )
        self.assertEqual(admin.role, User.Role.ADMIN)
        self.assertTrue(admin.is_staff)
        self.assertTrue(admin.is_superuser)


class AuthAPITest(APITestCase):
    """Tests for authentication endpoints."""
    
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            email='test@example.com',
            password='testpass123',
            full_name='Test User',
            role=User.Role.STUDENT
        )
    
    def test_login_success(self):
        """Test successful login."""
        response = self.client.post('/api/auth/login/', {
            'email': 'test@example.com',
            'password': 'testpass123'
        })
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('access', response.data)
        self.assertIn('refresh', response.data)
        self.assertIn('user', response.data)
    
    def test_login_wrong_password(self):
        """Test login with wrong password."""
        response = self.client.post('/api/auth/login/', {
            'email': 'test@example.com',
            'password': 'wrongpass'
        })
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)


class UserPermissionTest(APITestCase):
    """Tests for user management permissions."""
    
    def setUp(self):
        self.admin = User.objects.create_user(
            email='admin@example.com',
            password='admin123',
            full_name='Admin User',
            role=User.Role.ADMIN
        )
        self.teacher = User.objects.create_user(
            email='teacher@example.com',
            password='teacher123',
            full_name='Teacher User',
            role=User.Role.TEACHER
        )
        self.student = User.objects.create_user(
            email='student@example.com',
            password='student123',
            full_name='Student User',
            role=User.Role.STUDENT
        )
    
    def test_admin_can_list_users(self):
        """Test admin can list all users."""
        self.client.force_authenticate(user=self.admin)
        response = self.client.get('/api/users/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
    
    def test_teacher_cannot_list_users(self):
        """Test teacher cannot list users."""
        self.client.force_authenticate(user=self.teacher)
        response = self.client.get('/api/users/')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
    
    def test_student_cannot_list_users(self):
        """Test student cannot list users."""
        self.client.force_authenticate(user=self.student)
        response = self.client.get('/api/users/')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
    
    def test_admin_can_create_user(self):
        """Test admin can create new user."""
        self.client.force_authenticate(user=self.admin)
        response = self.client.post('/api/users/', {
            'email': 'newuser@example.com',
            'password': 'newpass123',
            'full_name': 'New User',
            'role': 'STUDENT'
        })
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)


class SessionPermissionTest(APITestCase):
    """Tests for session/schedule permissions."""
    
    def setUp(self):
        self.admin = User.objects.create_user(
            email='admin@example.com',
            password='admin123',
            full_name='Admin User',
            role=User.Role.ADMIN
        )
        self.teacher = User.objects.create_user(
            email='teacher@example.com',
            password='teacher123',
            full_name='Teacher User',
            role=User.Role.TEACHER
        )
        self.student = User.objects.create_user(
            email='student@example.com',
            password='student123',
            full_name='Student User',
            role=User.Role.STUDENT
        )
        self.subject = Subject.objects.create(name='Math')
        self.session = ClassSession.objects.create(
            class_name='Test Class',
            subject=self.subject,
            teacher=self.teacher,
            day_of_week='MON',
            start_time='09:00',
            end_time='10:00',
            room='Room 101',
            session_type='LECTURE'
        )
        self.session.students.add(self.student)
    
    def test_admin_sees_all_sessions(self):
        """Test admin can see all sessions."""
        self.client.force_authenticate(user=self.admin)
        response = self.client.get('/api/sessions/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
    
    def test_teacher_sees_own_sessions(self):
        """Test teacher only sees their own sessions."""
        self.client.force_authenticate(user=self.teacher)
        response = self.client.get('/api/sessions/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        
        # Create another teacher with session
        other_teacher = User.objects.create_user(
            email='other@example.com',
            password='pass123',
            full_name='Other Teacher',
            role=User.Role.TEACHER
        )
        ClassSession.objects.create(
            class_name='Other Class',
            subject=self.subject,
            teacher=other_teacher,
            day_of_week='TUE',
            start_time='10:00',
            end_time='11:00',
            room='Room 102',
            session_type='LECTURE'
        )
        
        # Teacher should still only see 1 session
        response = self.client.get('/api/sessions/')
        self.assertEqual(len(response.data), 1)
    
    def test_student_sees_enrolled_sessions(self):
        """Test student only sees enrolled sessions."""
        self.client.force_authenticate(user=self.student)
        response = self.client.get('/api/sessions/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
    
    def test_admin_can_create_session(self):
        """Test admin can create session."""
        self.client.force_authenticate(user=self.admin)
        response = self.client.post('/api/sessions/', {
            'class_name': 'New Class',
            'subject': self.subject.id,
            'teacher': self.teacher.id,
            'day_of_week': 'FRI',
            'start_time': '14:00',
            'end_time': '15:00',
            'room': 'Room 201',
            'session_type': 'PRACTICE'
        })
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
    
    def test_teacher_cannot_create_session(self):
        """Test teacher cannot create session."""
        self.client.force_authenticate(user=self.teacher)
        response = self.client.post('/api/sessions/', {
            'class_name': 'New Class',
            'subject': self.subject.id,
            'teacher': self.teacher.id,
            'day_of_week': 'FRI',
            'start_time': '14:00',
            'end_time': '15:00',
            'room': 'Room 201',
            'session_type': 'PRACTICE'
        })
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)


class NewsPermissionTest(APITestCase):
    """Tests for news permissions."""
    
    def setUp(self):
        self.admin = User.objects.create_user(
            email='admin@example.com',
            password='admin123',
            full_name='Admin User',
            role=User.Role.ADMIN
        )
        self.student = User.objects.create_user(
            email='student@example.com',
            password='student123',
            full_name='Student User',
            role=User.Role.STUDENT
        )
        self.news = NewsPost.objects.create(
            title='Test News',
            content='Test content',
            author=self.admin
        )
    
    def test_all_users_can_read_news(self):
        """Test all authenticated users can read news."""
        self.client.force_authenticate(user=self.student)
        response = self.client.get('/api/news/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
    
    def test_admin_can_create_news(self):
        """Test admin can create news."""
        self.client.force_authenticate(user=self.admin)
        response = self.client.post('/api/news/', {
            'title': 'New Announcement',
            'content': 'Important update'
        })
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
    
    def test_student_cannot_create_news(self):
        """Test student cannot create news."""
        self.client.force_authenticate(user=self.student)
        response = self.client.post('/api/news/', {
            'title': 'New Announcement',
            'content': 'Important update'
        })
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
