from django.urls import path
from . import views

urlpatterns = [
    path('register/', views.register,      name='register'),
    path('login/',    views.login,          name='login'),
    path('refresh/',  views.refresh_token,  name='token_refresh'),
    path('profile/',  views.profile,        name='profile'),
    path('users/',    views.all_users,      name='all_users'),
]
