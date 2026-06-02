"""
Custom permissions for School Portal API.
"""

from rest_framework import permissions


class IsAdmin(permissions.BasePermission):
    """Permission class for admin-only access."""
    
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'ADMIN'


class IsTeacher(permissions.BasePermission):
    """Permission class for teacher-only access."""
    
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'TEACHER'


class IsStudent(permissions.BasePermission):
    """Permission class for student-only access."""
    
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'STUDENT'


class IsAdminOrReadOnly(permissions.BasePermission):
    """Permission class allowing admin full access, others read-only."""
    
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return request.user.is_authenticated
        return request.user.is_authenticated and request.user.role == 'ADMIN'


class IsOwnerTeacherOrAdmin(permissions.BasePermission):
    """Permission for teachers to access their own resources, or admin access."""
    
    def has_object_permission(self, request, view, obj):
        if request.user.role == 'ADMIN':
            return True
        if request.user.role == 'TEACHER':
            # Check if teacher owns the resource
            if hasattr(obj, 'teacher'):
                return obj.teacher == request.user
            if hasattr(obj, 'teacher_id'):
                return obj.teacher_id == request.user.id
        return False


class SessionPermission(permissions.BasePermission):
    """Custom permission for session/schedule management."""
    
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        
        # Admin can do anything
        if request.user.role == 'ADMIN':
            return True
        
        # Teachers and students can read
        if request.method in permissions.SAFE_METHODS:
            return True
        
        # Teachers can update (limited fields in serializer)
        if request.user.role == 'TEACHER' and request.method in ['PUT', 'PATCH']:
            return True
        
        return False
    
    def has_object_permission(self, request, view, obj):
        if request.user.role == 'ADMIN':
            return True
        
        if request.user.role == 'TEACHER':
            # Teachers can only access their own sessions
            return obj.teacher == request.user
        
        if request.user.role == 'STUDENT':
            # Students can only read sessions they're enrolled in
            return request.method in permissions.SAFE_METHODS and request.user in obj.students.all()
        
        return False


class ChangeRequestPermission(permissions.BasePermission):
    """Custom permission for change requests."""
    
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        
        if request.user.role == 'ADMIN':
            return True
        
        if request.user.role == 'TEACHER':
            # Teachers can create and view change requests
            if request.method in permissions.SAFE_METHODS or request.method == 'POST':
                return True
        
        return False
    
    def has_object_permission(self, request, view, obj):
        if request.user.role == 'ADMIN':
            return True
        
        if request.user.role == 'TEACHER':
            # Teachers can only view their own requests
            return obj.teacher == request.user and request.method in permissions.SAFE_METHODS
        
        return False
