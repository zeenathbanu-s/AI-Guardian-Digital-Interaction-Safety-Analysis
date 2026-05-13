from django.contrib.auth.models import User
from rest_framework import serializers
from .models import UserProfile


class RegisterSerializer(serializers.ModelSerializer):
    password  = serializers.CharField(write_only=True, min_length=6)
    password2 = serializers.CharField(write_only=True)
    role      = serializers.ChoiceField(choices=['admin', 'user'], default='user', write_only=True)

    class Meta:
        model  = User
        fields = ['username', 'email', 'password', 'password2', 'role']

    def validate(self, data):
        if data['password'] != data['password2']:
            raise serializers.ValidationError({'password': 'Passwords do not match.'})
        if User.objects.filter(username=data['username']).exists():
            raise serializers.ValidationError({'username': 'Username already taken.'})
        return data

    def create(self, validated_data):
        role = validated_data.pop('role', 'user')
        validated_data.pop('password2')
        user = User.objects.create_user(**validated_data)
        if role == 'admin':
            user.is_staff = True
            user.save()
        UserProfile.objects.create(user=user, role=role)
        return user


class UserProfileSerializer(serializers.ModelSerializer):
    username   = serializers.CharField(source='user.username', read_only=True)
    email      = serializers.CharField(source='user.email',    read_only=True)
    is_staff   = serializers.BooleanField(source='user.is_staff', read_only=True)
    date_joined = serializers.DateTimeField(source='user.date_joined', read_only=True)

    class Meta:
        model  = UserProfile
        fields = ['username', 'email', 'role', 'bio', 'avatar_url', 'is_staff', 'date_joined', 'created_at']
