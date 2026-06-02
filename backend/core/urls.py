"""
URL configuration for core app.
"""

from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    LoginView,
    RefreshTokenView,
    LogoutView,
    UserViewSet,
    CurrentUserView,
    SubjectViewSet,
    SessionViewSet,
    NewsViewSet,
    ChangeRequestViewSet,
)

router = DefaultRouter()
router.register(r'users', UserViewSet, basename='user')
router.register(r'subjects', SubjectViewSet, basename='subject')
router.register(r'sessions', SessionViewSet, basename='session')
router.register(r'news', NewsViewSet, basename='news')
router.register(r'change-requests', ChangeRequestViewSet, basename='change-request')

urlpatterns = [
    # Auth endpoints
    path('auth/login/', LoginView.as_view(), name='login'),
    path('auth/refresh/', RefreshTokenView.as_view(), name='token_refresh'),
    path('auth/logout/', LogoutView.as_view(), name='logout'),
    
    # Current user
    path('users/me/', CurrentUserView.as_view(), name='current-user'),
    
    # Router URLs
    path('', include(router.urls)),
]
