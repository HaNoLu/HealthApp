from django.contrib import admin
from .models import (
    User, HealthProfile, DailyHealthStat, DailyHealthLog,
    WorkoutPlan, WorkoutSession, WorkoutItem, Exercise,
    Reminder, Feedback
)

class WorkoutItemInline(admin.TabularInline):
    model = WorkoutItem
    extra = 1
    fields = ('exercise', 'sets', 'reps', 'duration', 'calories')
    readonly_fields = ('calories',)

class WorkoutSessionAdmin(admin.ModelAdmin):
    list_display = ['id', 'name', 'plan', 'date', 'is_complete']
    list_filter = ['date', 'is_complete']
    inlines = [WorkoutItemInline]

class HealthProfileAdmin(admin.ModelAdmin):
    list_display = ['user', 'height', 'weight', 'age', 'bmi', 'created_at']
    readonly_fields = ['bmi', 'created_at', 'updated_at']

class DailyHealthStatAdmin(admin.ModelAdmin):
    list_display = ['user', 'date', 'steps', 'water_intake', 'heart_rate']
    list_filter = ['date']

class HealthAdminSite(admin.AdminSite):
    site_header = 'HỆ THỐNG QUẢN LÝ SỨC KHỎE - HEALTH APP'
    site_title = 'Admin Portal'
    index_title = 'Bảng điều khiển quản trị'

admin_site = HealthAdminSite(name='myapp')
admin_site.register(User)
admin_site.register(HealthProfile, HealthProfileAdmin)
admin_site.register(DailyHealthStat, DailyHealthStatAdmin)
admin_site.register(DailyHealthLog)
admin_site.register(WorkoutPlan)
admin_site.register(WorkoutSession, WorkoutSessionAdmin)
admin_site.register(Exercise)
admin_site.register(Reminder)
admin_site.register(Feedback)