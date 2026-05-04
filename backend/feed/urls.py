from django.urls import path
from . import views

urlpatterns = [
    path('', views.social_feed, name='social_feed'),
    path('user/<str:username>/', views.user_moderation_profile, name='user_moderation_profile'),
]