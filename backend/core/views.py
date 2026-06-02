"""
Views for School Portal API.
"""

from rest_framework import viewsets, status, generics
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import get_user_model
from django_filters.rest_framework import DjangoFilterBackend
from drf_spectacular.utils import extend_schema, OpenApiParameter

from .models import Subject, ClassSession, NewsPost, ChangeRequest
from .serializers import (
    CustomTokenObtainPairSerializer,
    UserSerializer,
    SubjectSerializer,
    ClassSessionSerializer,
    ClassSessionUpdateSerializer,
    AssignStudentsSerializer,
    NewsPostSerializer,
    ChangeRequestSerializer,
    ChangeRequestUpdateSerializer,
)
from .permissions import (
    IsAdmin,
    IsAdminOrReadOnly,
    SessionPermission,
    ChangeRequestPermission,
)

User = get_user_model()


# Authentication Views
class LoginView(TokenObtainPairView):
    """Login endpoint that returns JWT tokens and user info."""
    
    serializer_class = CustomTokenObtainPairSerializer
    permission_classes = [AllowAny]
    
    @extend_schema(
        tags=['Auth'],
        summary='Login with email and password',
        description='Returns access token, refresh token, and user information'
    )
    def post(self, request, *args, **kwargs):
        return super().post(request, *args, **kwargs)


class RefreshTokenView(TokenRefreshView):
    """Refresh access token endpoint."""
    
    @extend_schema(tags=['Auth'], summary='Refresh access token')
    def post(self, request, *args, **kwargs):
        return super().post(request, *args, **kwargs)


class LogoutView(generics.GenericAPIView):
    """Logout endpoint that blacklists the refresh token."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(tags=['Auth'], summary='Logout and blacklist refresh token')
    def post(self, request):
        try:
            refresh_token = request.data.get('refresh')
            if refresh_token:
                token = RefreshToken(refresh_token)
                token.blacklist()
            return Response({'detail': 'Successfully logged out.'}, status=status.HTTP_200_OK)
        except Exception:
            return Response({'detail': 'Logout successful.'}, status=status.HTTP_200_OK)


# User Views
class UserViewSet(viewsets.ModelViewSet):
    """ViewSet for managing users (Admin only)."""
    
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [IsAdmin]
    
    def get_queryset(self):
        queryset = User.objects.all()
        role = self.request.query_params.get('role')
        if role:
            queryset = queryset.filter(role=role.upper())
        return queryset
    
    @extend_schema(
        tags=['Users'],
        parameters=[
            OpenApiParameter(
                name='role',
                description='Filter by role (ADMIN, TEACHER, STUDENT)',
                required=False,
                type=str
            )
        ]
    )
    def list(self, request, *args, **kwargs):
        return super().list(request, *args, **kwargs)
    
    @extend_schema(tags=['Users'])
    def create(self, request, *args, **kwargs):
        return super().create(request, *args, **kwargs)
    
    @extend_schema(tags=['Users'])
    def retrieve(self, request, *args, **kwargs):
        return super().retrieve(request, *args, **kwargs)
    
    @extend_schema(tags=['Users'])
    def update(self, request, *args, **kwargs):
        return super().update(request, *args, **kwargs)
    
    @extend_schema(tags=['Users'])
    def partial_update(self, request, *args, **kwargs):
        return super().partial_update(request, *args, **kwargs)
    
    @extend_schema(tags=['Users'])
    def destroy(self, request, *args, **kwargs):
        return super().destroy(request, *args, **kwargs)


class CurrentUserView(generics.RetrieveAPIView):
    """Get current authenticated user info."""
    
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]
    
    @extend_schema(tags=['Users'], summary='Get current user information')
    def get(self, request, *args, **kwargs):
        serializer = self.get_serializer(request.user)
        return Response(serializer.data)


# Subject Views
class SubjectViewSet(viewsets.ModelViewSet):
    """ViewSet for managing subjects."""
    
    queryset = Subject.objects.all()
    serializer_class = SubjectSerializer
    permission_classes = [IsAdminOrReadOnly]
    
    @extend_schema(tags=['Subjects'])
    def list(self, request, *args, **kwargs):
        return super().list(request, *args, **kwargs)
    
    @extend_schema(tags=['Subjects'])
    def create(self, request, *args, **kwargs):
        return super().create(request, *args, **kwargs)
    
    @extend_schema(tags=['Subjects'])
    def retrieve(self, request, *args, **kwargs):
        return super().retrieve(request, *args, **kwargs)
    
    @extend_schema(tags=['Subjects'])
    def update(self, request, *args, **kwargs):
        return super().update(request, *args, **kwargs)
    
    @extend_schema(tags=['Subjects'])
    def partial_update(self, request, *args, **kwargs):
        return super().partial_update(request, *args, **kwargs)
    
    @extend_schema(tags=['Subjects'])
    def destroy(self, request, *args, **kwargs):
        return super().destroy(request, *args, **kwargs)


# Session/Schedule Views
class SessionViewSet(viewsets.ModelViewSet):
    """ViewSet for managing class sessions/schedules."""
    
    serializer_class = ClassSessionSerializer
    permission_classes = [SessionPermission]
    
    def get_queryset(self):
        user = self.request.user
        queryset = ClassSession.objects.select_related('subject', 'teacher').prefetch_related('students')
        
        # Filter based on user role
        if user.role == 'TEACHER':
            queryset = queryset.filter(teacher=user)
        elif user.role == 'STUDENT':
            queryset = queryset.filter(students=user)
        # Admin sees all
        
        # Apply additional filters
        day = self.request.query_params.get('day')
        if day:
            queryset = queryset.filter(day_of_week=day.upper())
        
        teacher_id = self.request.query_params.get('teacher_id')
        if teacher_id and user.role == 'ADMIN':
            queryset = queryset.filter(teacher_id=teacher_id)
        
        student_id = self.request.query_params.get('student_id')
        if student_id and user.role == 'ADMIN':
            queryset = queryset.filter(students__id=student_id)
        
        subject_id = self.request.query_params.get('subject')
        if subject_id:
            queryset = queryset.filter(subject_id=subject_id)
        
        return queryset.distinct()
    
    def get_serializer_class(self):
        if self.action in ['update', 'partial_update'] and self.request.user.role == 'TEACHER':
            return ClassSessionUpdateSerializer
        return ClassSessionSerializer
    
    @extend_schema(
        tags=['Sessions'],
        parameters=[
            OpenApiParameter(name='day', description='Filter by day (MON, TUE, etc.)', required=False, type=str),
            OpenApiParameter(name='teacher_id', description='Filter by teacher ID', required=False, type=int),
            OpenApiParameter(name='student_id', description='Filter by student ID', required=False, type=int),
            OpenApiParameter(name='subject', description='Filter by subject ID', required=False, type=int),
        ]
    )
    def list(self, request, *args, **kwargs):
        return super().list(request, *args, **kwargs)
    
    @extend_schema(tags=['Sessions'])
    def create(self, request, *args, **kwargs):
        if request.user.role != 'ADMIN':
            return Response(
                {'detail': 'Only admins can create sessions.'},
                status=status.HTTP_403_FORBIDDEN
            )
        return super().create(request, *args, **kwargs)
    
    @extend_schema(tags=['Sessions'])
    def retrieve(self, request, *args, **kwargs):
        return super().retrieve(request, *args, **kwargs)
    
    @extend_schema(tags=['Sessions'])
    def update(self, request, *args, **kwargs):
        return super().update(request, *args, **kwargs)
    
    @extend_schema(tags=['Sessions'])
    def partial_update(self, request, *args, **kwargs):
        return super().partial_update(request, *args, **kwargs)
    
    @extend_schema(tags=['Sessions'])
    def destroy(self, request, *args, **kwargs):
        if request.user.role != 'ADMIN':
            return Response(
                {'detail': 'Only admins can delete sessions.'},
                status=status.HTTP_403_FORBIDDEN
            )
        return super().destroy(request, *args, **kwargs)
    
    @extend_schema(tags=['Sessions'], request=AssignStudentsSerializer)
    @action(detail=True, methods=['post'], url_path='assign-students')
    def assign_students(self, request, pk=None):
        """Assign students to a session (Admin only)."""
        if request.user.role != 'ADMIN':
            return Response(
                {'detail': 'Only admins can assign students.'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        session = self.get_object()
        serializer = AssignStudentsSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        student_ids = serializer.validated_data['student_ids']
        students = User.objects.filter(id__in=student_ids, role=User.Role.STUDENT)
        session.students.add(*students)
        
        return Response(
            ClassSessionSerializer(session).data,
            status=status.HTTP_200_OK
        )
    
    @extend_schema(tags=['Sessions'], request=AssignStudentsSerializer)
    @action(detail=True, methods=['post'], url_path='unassign-students')
    def unassign_students(self, request, pk=None):
        """Remove students from a session (Admin only)."""
        if request.user.role != 'ADMIN':
            return Response(
                {'detail': 'Only admins can unassign students.'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        session = self.get_object()
        serializer = AssignStudentsSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        student_ids = serializer.validated_data['student_ids']
        students = User.objects.filter(id__in=student_ids)
        session.students.remove(*students)
        
        return Response(
            ClassSessionSerializer(session).data,
            status=status.HTTP_200_OK
        )


# News Views
class NewsViewSet(viewsets.ModelViewSet):
    """ViewSet for managing news posts."""
    
    queryset = NewsPost.objects.select_related('author', 'related_session')
    serializer_class = NewsPostSerializer
    permission_classes = [IsAdminOrReadOnly]
    
    @extend_schema(tags=['News'])
    def list(self, request, *args, **kwargs):
        return super().list(request, *args, **kwargs)
    
    @extend_schema(tags=['News'])
    def create(self, request, *args, **kwargs):
        return super().create(request, *args, **kwargs)
    
    @extend_schema(tags=['News'])
    def retrieve(self, request, *args, **kwargs):
        return super().retrieve(request, *args, **kwargs)
    
    @extend_schema(tags=['News'])
    def update(self, request, *args, **kwargs):
        return super().update(request, *args, **kwargs)
    
    @extend_schema(tags=['News'])
    def partial_update(self, request, *args, **kwargs):
        return super().partial_update(request, *args, **kwargs)
    
    @extend_schema(tags=['News'])
    def destroy(self, request, *args, **kwargs):
        return super().destroy(request, *args, **kwargs)


# Change Request Views
class ChangeRequestViewSet(viewsets.ModelViewSet):
    """ViewSet for managing change requests."""
    
    serializer_class = ChangeRequestSerializer
    permission_classes = [ChangeRequestPermission]
    
    def get_queryset(self):
        user = self.request.user
        queryset = ChangeRequest.objects.select_related('teacher', 'session')
        
        if user.role == 'TEACHER':
            queryset = queryset.filter(teacher=user)
        # Admin sees all
        
        return queryset
    
    def get_serializer_class(self):
        if self.action in ['update', 'partial_update'] and self.request.user.role == 'ADMIN':
            return ChangeRequestUpdateSerializer
        return ChangeRequestSerializer
    
    @extend_schema(tags=['Change Requests'])
    def list(self, request, *args, **kwargs):
        return super().list(request, *args, **kwargs)
    
    @extend_schema(tags=['Change Requests'])
    def create(self, request, *args, **kwargs):
        if request.user.role != 'TEACHER':
            return Response(
                {'detail': 'Only teachers can create change requests.'},
                status=status.HTTP_403_FORBIDDEN
            )
        return super().create(request, *args, **kwargs)
    
    @extend_schema(tags=['Change Requests'])
    def retrieve(self, request, *args, **kwargs):
        return super().retrieve(request, *args, **kwargs)
    
    @extend_schema(tags=['Change Requests'])
    def update(self, request, *args, **kwargs):
        if request.user.role != 'ADMIN':
            return Response(
                {'detail': 'Only admins can update change request status.'},
                status=status.HTTP_403_FORBIDDEN
            )
        return super().update(request, *args, **kwargs)
    
    @extend_schema(tags=['Change Requests'])
    def partial_update(self, request, *args, **kwargs):
        if request.user.role != 'ADMIN':
            return Response(
                {'detail': 'Only admins can update change request status.'},
                status=status.HTTP_403_FORBIDDEN
            )
        return super().partial_update(request, *args, **kwargs)
    
    @extend_schema(tags=['Change Requests'])
    def destroy(self, request, *args, **kwargs):
        if request.user.role != 'ADMIN':
            return Response(
                {'detail': 'Only admins can delete change requests.'},
                status=status.HTTP_403_FORBIDDEN
            )
        return super().destroy(request, *args, **kwargs)
