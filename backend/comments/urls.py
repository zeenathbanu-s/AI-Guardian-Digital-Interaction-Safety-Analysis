from django.urls import path
from . import views

urlpatterns = [
    path('<int:post_id>/', views.comments_list, name='comments_list'),
    path('create/', views.create_comment, name='create_comment'),
    path('moderation-stats/', views.moderation_stats, name='moderation_stats'),
]