from django.contrib.auth.models import User
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework import status
from rest_framework_simplejwt.tokens import RefreshToken
from .models import UserProfile
from .serializers import RegisterSerializer, UserProfileSerializer


def _token_response(user):
    """Return JWT tokens + user info."""
    refresh = RefreshToken.for_user(user)
    try:
        profile = user.profile
        role = profile.role
    except UserProfile.DoesNotExist:
        profile = UserProfile.objects.create(user=user, role='admin' if user.is_staff else 'user')
        role = profile.role

    return {
        'access':  str(refresh.access_token),
        'refresh': str(refresh),
        'user': {
            'id':       user.id,
            'username': user.username,
            'email':    user.email,
            'role':     role,
            'is_staff': user.is_staff,
        }
    }


@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    serializer = RegisterSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        return Response(_token_response(user), status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([AllowAny])
def login(request):
    from django.contrib.auth import authenticate
    username = request.data.get('username', '').strip()
    password = request.data.get('password', '').strip()

    if not username or not password:
        return Response({'error': 'Username and password are required.'}, status=status.HTTP_400_BAD_REQUEST)

    user = authenticate(username=username, password=password)
    if not user:
        return Response({'error': 'Invalid username or password.'}, status=status.HTTP_401_UNAUTHORIZED)

    return Response(_token_response(user))


@api_view(['POST'])
@permission_classes([AllowAny])
def refresh_token(request):
    from rest_framework_simplejwt.views import TokenRefreshView
    return TokenRefreshView.as_view()(request._request)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def profile(request):
    try:
        prof = request.user.profile
    except UserProfile.DoesNotExist:
        prof = UserProfile.objects.create(
            user=request.user,
            role='admin' if request.user.is_staff else 'user'
        )
    serializer = UserProfileSerializer(prof)
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def all_users(request):
    """Admin-only: list all users."""
    try:
        if not request.user.profile.is_admin:
            return Response({'error': 'Admin access required.'}, status=status.HTTP_403_FORBIDDEN)
    except UserProfile.DoesNotExist:
        return Response({'error': 'Admin access required.'}, status=status.HTTP_403_FORBIDDEN)

    users = User.objects.select_related('profile').all().order_by('-date_joined')
    data = []
    for u in users:
        try:
            role = u.profile.role
        except UserProfile.DoesNotExist:
            role = 'admin' if u.is_staff else 'user'
        data.append({
            'id':           u.id,
            'username':     u.username,
            'email':        u.email,
            'role':         role,
            'is_staff':     u.is_staff,
            'date_joined':  u.date_joined.strftime('%Y-%m-%d %H:%M'),
            'total_posts':  u.posts.filter(is_active=True).count(),
            'total_comments': u.comments.filter(is_active=True).count(),
        })
    return Response({'users': data, 'total': len(data)})
