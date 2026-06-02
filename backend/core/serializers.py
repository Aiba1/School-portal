"""
Serializers for School Portal API.
"""

from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from django.contrib.auth import get_user_model
from .models import Subject, ClassSession, NewsPost, ChangeRequest

User = get_user_model()


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    """Custom JWT token serializer that includes user info."""
    
    username_field = 'email'
    
    def validate(self, attrs):
        data = super().validate(attrs)
        # Add user info to response
        data['user'] = {
            'id': self.user.id,
            'email': self.user.email,
            'full_name': self.user.full_name,
            'role': self.user.role,
        }
        return data


class UserSerializer(serializers.ModelSerializer):
    """Serializer for User model."""
    
    password = serializers.CharField(write_only=True, required=False, min_length=6)
    
    class Meta:
        model = User
        fields = ['id', 'email', 'full_name', 'role', 'password', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']
    
    def create(self, validated_data):
        password = validated_data.pop('password', None)
        user = User(**validated_data)
        if password:
            user.set_password(password)
        user.save()
        return user
    
    def update(self, instance, validated_data):
        password = validated_data.pop('password', None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        if password:
            instance.set_password(password)
        instance.save()
        return instance


class UserBasicSerializer(serializers.ModelSerializer):
    """Basic user serializer for nested representations."""
    
    class Meta:
        model = User
        fields = ['id', 'email', 'full_name', 'role']


class SubjectSerializer(serializers.ModelSerializer):
    """Serializer for Subject model."""
    
    class Meta:
        model = Subject
        fields = ['id', 'name']


class ClassSessionSerializer(serializers.ModelSerializer):
    """Serializer for ClassSession model."""
    
    teacher_info = UserBasicSerializer(source='teacher', read_only=True)
    subject_info = SubjectSerializer(source='subject', read_only=True)
    students_info = UserBasicSerializer(source='students', many=True, read_only=True)
    day_display = serializers.CharField(source='get_day_of_week_display', read_only=True)
    type_display = serializers.CharField(source='get_session_type_display', read_only=True)
    
    class Meta:
        model = ClassSession
        fields = [
            'id', 'class_name', 'subject', 'subject_info', 'teacher', 'teacher_info',
            'day_of_week', 'day_display', 'start_time', 'end_time', 'room',
            'session_type', 'type_display', 'students', 'students_info',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
    
    def validate(self, data):
        start_time = data.get('start_time')
        end_time = data.get('end_time')
        
        if start_time and end_time and start_time >= end_time:
            raise serializers.ValidationError({
                'end_time': 'End time must be after start time.'
            })
        
        # Validate teacher role
        teacher = data.get('teacher')
        if teacher and teacher.role != User.Role.TEACHER:
            raise serializers.ValidationError({
                'teacher': 'Selected user must be a teacher.'
            })
        
        return data


class ClassSessionUpdateSerializer(serializers.ModelSerializer):
    """Serializer for updating ClassSession (limited fields for teachers)."""
    
    class Meta:
        model = ClassSession
        fields = ['session_type']


class AssignStudentsSerializer(serializers.Serializer):
    """Serializer for assigning/unassigning students to a session."""
    
    student_ids = serializers.ListField(
        child=serializers.IntegerField(),
        allow_empty=False
    )
    
    def validate_student_ids(self, value):
        students = User.objects.filter(id__in=value, role=User.Role.STUDENT)
        if students.count() != len(value):
            raise serializers.ValidationError(
                'Some student IDs are invalid or users are not students.'
            )
        return value


class NewsPostSerializer(serializers.ModelSerializer):
    """Serializer for NewsPost model."""
    
    author_info = UserBasicSerializer(source='author', read_only=True)
    related_session_info = ClassSessionSerializer(source='related_session', read_only=True)
    
    class Meta:
        model = NewsPost
        fields = [
            'id', 'title', 'content', 'author', 'author_info',
            'related_session', 'related_session_info', 'created_at'
        ]
        read_only_fields = ['id', 'author', 'created_at']
    
    def create(self, validated_data):
        validated_data['author'] = self.context['request'].user
        return super().create(validated_data)


class ChangeRequestSerializer(serializers.ModelSerializer):
    """Serializer for ChangeRequest model."""
    
    teacher_info = UserBasicSerializer(source='teacher', read_only=True)
    session_info = ClassSessionSerializer(source='session', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    
    class Meta:
        model = ChangeRequest
        fields = [
            'id', 'teacher', 'teacher_info', 'session', 'session_info',
            'request_text', 'status', 'status_display', 'admin_comment',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'teacher', 'status', 'admin_comment', 'created_at', 'updated_at']
    
    def create(self, validated_data):
        validated_data['teacher'] = self.context['request'].user
        return super().create(validated_data)


class ChangeRequestUpdateSerializer(serializers.ModelSerializer):
    """Serializer for admin to update change request status."""
    
    class Meta:
        model = ChangeRequest
        fields = ['status', 'admin_comment']
