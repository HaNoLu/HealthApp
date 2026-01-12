from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views
r = DefaultRouter()
r.register('workoutplan', views.WorkoutPlanView, basename='workoutplan')
r.register('exercise', views.ExerciseView, basename='workoutitem')
r.register('profile', views.HealthProfileViewSet, basename='profile')
r.register('user', views.UserViewSet, basename='user')
r.register('session', views.WorkoutSessionView, basename='session')
r.register('healthlog', views.DailyHealthLogView, basename='healthlog')
r.register('stats', views.StatsView, basename='stats')
r.register('healthstats', views.DailyHealthStatViewSet, basename='healthstats')
r.register('reminder', views.ReminderViewSet, basename='reminder')


urlpatterns = [
    path('', include(r.urls)),
]