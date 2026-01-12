from django.db.models import fields
from .models import WorkoutPlan, WorkoutItem, Exercise, WorkoutSession, DailyHealthLog,DailyHealthStat,Reminder
from .models import WorkoutPlan, WorkoutItem, Exercise, WorkoutSession, DailyHealthLog, Feedback
from rest_framework import serializers


from .models import HealthProfile, User,WorkoutPlan, WorkoutItem, Exercise, WorkoutSession
from rest_framework import serializers
from .models import User, HealthProfile, DailyHealthStat

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'first_name', 'last_name', 'username', 'password', 'email', 'role']
        extra_kwargs = {'password': {'write_only': True}}

    def create(self, validated_data):
        password = validated_data.pop('password', None)
        user = User.objects.create(**validated_data)
        if password:
            user.set_password(password)
            user.save()
        return user

class HealthProfileSerializer(serializers.ModelSerializer):
    bmi = serializers.ReadOnlyField()
    class Meta:
        model = HealthProfile
        fields = ['id', 'user', 'height', 'weight', 'age', 'goal', 'bmi', 'created_at']
        read_only_fields = ['user', 'created_at', 'bmi']
        extra_kwargs = {
            'height': {'required': True, 'allow_null': False},
            'weight': {'required': True, 'allow_null': False},
            'age': {'required': True, 'allow_null': False},
        }

class DailyHealthStatSerializer(serializers.ModelSerializer):
    heart_rate_status = serializers.SerializerMethodField()

    class Meta:
        model = DailyHealthStat
        fields = ['id', 'date', 'steps', 'water_intake', 'heart_rate', 'heart_rate_status']
        read_only_fields = ['user']

    def get_heart_rate_status(self, obj):
        if not obj.heart_rate:
            return "no_data"
        if obj.heart_rate < 60:
            return "low"
        elif obj.heart_rate > 100:
            return "high"
        return "normal"
class WorkoutPlanSerializer(serializers.ModelSerializer):
    class Meta:
        model = WorkoutPlan
        fields = ['id','name','description','start_date','end_date']

class ExerciseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Exercise
        fields = '__all__'


class WorkoutItemSerializer(serializers.ModelSerializer):

    class Meta:
        model = WorkoutItem
        fields = ['id', 'exercise', 'sets', 'reps', 'duration', 'calories']

    def validate(self, data):
        exercise = data.get('exercise')
        if exercise.type == "CARDIO":
            if not data['duration']:
                raise serializers.ValidationError("Cardio must have a duration")
            data['reps'] = None
            data['sets'] = None

        elif exercise.type == "GYM":
            sets = data.get('sets')
            reps = data.get('reps')
            duration = sets * reps * 5
            data['duration'] = duration
        return data

class WorkoutSessionSerializer(serializers.ModelSerializer):
    items = WorkoutItemSerializer(many=True)

    class Meta:
        model = WorkoutSession
        fields = ['id', 'name', 'plan', 'date', 'items']

    def create(self, validated_data):
        items_data = validated_data.pop('items')
        session = WorkoutSession.objects.create(**validated_data)
        for item in items_data:
            WorkoutItem.objects.create(session=session, **item)
        return session

class DailyHealthLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = DailyHealthLog
        fields = '__all__'
        read_only_fields = ['user']
class FeedbackSerializer(serializers.ModelSerializer):

    class Meta:
        model = Feedback
        fields = ['id','content','session', 'img']
        extra_kwargs = {'session': {'write_only': True}}

class ReminderSerializer(serializers.ModelSerializer):
    class Meta:
        model = Reminder
        fields = ['id', 'title',  'time', 'message','is_active']
        read_only_fields = ['user']



