import datetime

from django.contrib.auth.models import AbstractUser
from django.db import models

class User(AbstractUser):
    class Role(models.TextChoices):
        USER = "USER", "Người dùng"
        EXPERT = "EXPERT", "Chuyên gia"
        ADMIN = "ADMIN", "Quản trị"
    role = models.CharField(
        max_length=10,
        choices=Role.choices,
        default=Role.USER,
        db_index=True
    )
    coach = models.ForeignKey("self", null=True, blank=True, on_delete=models.SET_NULL,
                              limit_choices_to={'role': Role.EXPERT}, related_name="students")
class HealthProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    height = models.FloatField(help_text="cm")
    weight = models.FloatField(help_text="kg")
    age = models.PositiveIntegerField()
    goal = models.CharField(max_length=100)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    @property
    def bmi(self):
        h = self.height / 100
        return round(self.weight / (h * h), 2)

class Reminder(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    title = models.CharField(max_length=255, default="Nhắc nhở")
    message = models.TextField(null=True, blank=True)
    type = models.CharField(max_length=20, default="GENERAL")
    time = models.TimeField()
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True, null=True)
class DailyHealthStat(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    date = models.DateField()
    steps = models.PositiveIntegerField(default=0)
    water_intake = models.FloatField(default=0)  # lít
    heart_rate = models.PositiveIntegerField(null=True, blank=True)
    class Meta:
        unique_together = ("user", "date")


class Exercise(models.Model):
    name = models.CharField(max_length=255, null=True)
    description = models.CharField(max_length=255, null=True)
    class Type(models.TextChoices):
        CARDIO = "CARDIO"
        GYM = "GYM"
    type = models.CharField(max_length=10, null=True, choices=Type.choices)


    def __str__(self):
        return self.name


class WorkoutPlan(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="plan")
    name = models.CharField(max_length=255, null=True)
    description = models.CharField(max_length=255, null=True)
    start_date = models.DateField(null=True, default=datetime.date.today)
    end_date = models.DateField(null=True)

    def __str__(self):
        return self.name

class WorkoutSession(models.Model):
    name = models.CharField(max_length=255, null=True)
    description = models.CharField(max_length=255, null=True)
    date = models.DateField()
    plan = models.ForeignKey(WorkoutPlan, on_delete=models.CASCADE, related_name='sessions')
    is_complete = models.BooleanField(default=False)

    def __str__(self):
        return self.name or f"Session {self.pk}"

class WorkoutItem(models.Model):
    session = models.ForeignKey(WorkoutSession, on_delete=models.CASCADE, related_name='items')
    exercise = models.ForeignKey(Exercise, on_delete=models.PROTECT)

    duration = models.IntegerField(null = True, help_text="phút")
    sets = models.IntegerField(null=True)
    reps = models.IntegerField(null=True)
    calories = models.FloatField(default=0)
    def save(self, *args, **kwargs):
        met = 5
        if self.exercise.type == "CARDIO":
            met = 8
        profile = self.session.plan.user.healthprofile
        if profile.weight:
            self.calories = round(met * profile.weight  * (self.duration/60),2)
        else:
            self.calories = 0
        super().save(*args, **kwargs)

class DailyHealthLog(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='health_logs')
    weight_log = models.FloatField(null=True, help_text="kg")
    height_log = models.FloatField(null=True, help_text="cm")
    heart_rate = models.FloatField(null=True)
    water_intake = models.FloatField(null=True, help_text="ml")
    steps = models.IntegerField(default=0)
    date = models.DateField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'date')

class Feedback(models.Model):
    content = models.CharField(max_length=255, null=True)
    img = models.CharField(max_length=255, null=True)
    session = models.ForeignKey(WorkoutSession, on_delete=models.CASCADE)
    create_at = models.DateTimeField(auto_now_add=True)