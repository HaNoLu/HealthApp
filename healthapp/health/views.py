from datetime import timedelta
from django.conf import settings
from django.core.mail import send_mail
from django.db.models import Sum
from django.db.models.functions import TruncMonth, TruncWeek
from django.utils import timezone
from rest_framework import generics, status, viewsets, permissions, mixins
from rest_framework.decorators import action
from rest_framework.exceptions import ValidationError, PermissionDenied
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .models import (
    WorkoutSession, WorkoutPlan, WorkoutItem, Exercise,
    User, DailyHealthStat, Reminder, HealthProfile, Feedback, DailyHealthLog
)
from .serializer import (
    WorkoutPlanSerializer, WorkoutSessionSerializer, WorkoutItemSerializer,
    ExerciseSerializer, UserSerializer, DailyHealthLogSerializer,
    DailyHealthStatSerializer, ReminderSerializer, HealthProfileSerializer,
    FeedbackSerializer
)
from .perms import FeedbackOwner


class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.filter(is_active=True)
    serializer_class = UserSerializer

    def get_permissions(self):
        if self.action in ['current_user', 'select_coach', 'get_my_students']:
            return [IsAuthenticated()]
        return [permissions.AllowAny()]

    @action(methods=['get'], detail=False, url_path='current-user')
    def current_user(self, request):
        return Response(UserSerializer(request.user).data)

    @action(methods=['get'], detail=False, url_path='experts')
    def get_experts(self, request):
        experts = User.objects.filter(role='EXPERT', is_active=True)
        return Response(UserSerializer(experts, many=True).data)

    @action(methods=['post'], detail=False, url_path='select-coach')
    def select_coach(self, request):
        coach_id = request.data.get('coach_id')
        if coach_id in [None, "", "null"]:
            request.user.coach = None
            request.user.save()
            return Response({"message": "Đã hủy kết nối thành công"})
        try:
            coach = User.objects.get(id=coach_id, role='EXPERT', is_active=True)
            request.user.coach = coach
            request.user.save()
            return Response({"message": f"Đã kết nối thành công với chuyên gia {coach.username}"})
        except User.DoesNotExist:
            return Response({"error": "Chuyên gia không tồn tại"}, status=404)

    @action(methods=['get'], detail=False, url_path='my-students')
    def get_my_students(self, request):
        if request.user.role != 'EXPERT':
            return Response({"error": "Chỉ chuyên gia mới có quyền này"}, status=403)
        students = User.objects.filter(coach=request.user)
        return Response(UserSerializer(students, many=True).data)


class HealthProfileViewSet(viewsets.ModelViewSet):
    serializer_class = HealthProfileSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        student_id = self.request.query_params.get('student_id')
        if student_id and self.request.user.role == 'EXPERT':
            return HealthProfile.objects.filter(user_id=student_id, user__coach=self.request.user)
        return HealthProfile.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        if HealthProfile.objects.filter(user=self.request.user).exists():
            raise ValidationError("Hồ sơ sức khỏe đã tồn tại.")
        serializer.save(user=self.request.user)

    @action(detail=False, methods=['post'], url_path='update-profile')
    def update_profile(self, request):
        profile, _ = HealthProfile.objects.update_or_create(
            user=request.user,
            defaults=request.data
        )
        return Response(HealthProfileSerializer(profile).data)

    @action(methods=['get'], detail=False, url_path='meal-suggestions')
    def meal_suggestions(self, request):
        profile = self.get_queryset().first()
        if not profile:
            return Response({"error": "Vui lòng tạo hồ sơ sức khỏe trước"}, status=400)
        goal = (profile.goal or "").lower()
        if "giảm cân" in goal:
            suggestion = {"title": "Low Carb", "meals": ["Trứng luộc", "Salad gà", "Cá hấp"]}
        elif "tăng cơ" in goal:
            suggestion = {"title": "High Protein", "meals": ["Bò bít tết", "Pasta hải sản"]}
        else:
            suggestion = {"title": "Duy trì", "meals": ["Ngũ cốc", "Cơm gạo lứt"]}
        return Response(suggestion)


class DailyHealthStatViewSet(viewsets.ModelViewSet):
    serializer_class = DailyHealthStatSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        student_id = self.request.query_params.get('student_id')
        if student_id and user.role == 'EXPERT':
            return DailyHealthStat.objects.filter(user_id=student_id, user__coach=user).order_by('-date')
        if user.role == 'EXPERT':
            return DailyHealthStat.objects.filter(user__coach=user).order_by('-date')
        return DailyHealthStat.objects.filter(user=user).order_by('-date')

    def create(self, request, *args, **kwargs):
        stat_date = request.data.get('date', timezone.now().date())
        instance = DailyHealthStat.objects.filter(user=request.user, date=stat_date).first()
        if instance:
            serializer = self.get_serializer(instance, data=request.data, partial=True)
            serializer.is_valid(raise_exception=True)
            serializer.save()
            self.check_heart_rate(instance)
            return Response(serializer.data)
        return super().create(request, *args, **kwargs)

    def perform_create(self, serializer):
        instance = serializer.save(user=self.request.user)
        self.check_heart_rate(instance)

    def check_heart_rate(self, instance):
        if instance.heart_rate and (instance.heart_rate > 100 or instance.heart_rate < 60):
            coach = instance.user.coach
            if coach and coach.email:
                try:
                    send_mail(
                        f"⚠️ CẢNH BÁO: {instance.user.username}",
                        f"Nhịp tim bất thường: {instance.heart_rate} BPM ngày {instance.date}.",
                        settings.EMAIL_HOST_USER, [coach.email]
                    )
                except Exception as e:
                    print(f"Lỗi gửi mail: {e}")

    @action(methods=['get'], detail=False, url_path='weekly-stats')
    def weekly_stats(self, request):
        student_id = request.query_params.get('student_id')
        target_user = request.user
        if student_id and request.user.role == 'EXPERT':
            try:
                target_user = User.objects.get(id=student_id, coach=request.user)
            except User.DoesNotExist:
                return Response({"error": "Học viên không tồn tại"}, status=404)

        last_week = timezone.now().date() - timedelta(days=7)
        stats = DailyHealthStat.objects.filter(user=target_user, date__gte=last_week
                                               ).values('date').annotate(total_steps=Sum('steps'),
                                                                         total_water=Sum('water_intake')).order_by(
            'date')
        return Response(stats)

    @action(methods=['get'], detail=False, url_path='yearly-stats')
    def yearly_stats(self, request):
        student_id = request.query_params.get('student_id')
        target_user = request.user
        if student_id and request.user.role == 'EXPERT':
            try:
                target_user = User.objects.get(id=student_id, coach=request.user)
            except User.DoesNotExist:
                return Response({"error": "Học viên không tồn tại"}, status=404)

        stats = DailyHealthStat.objects.filter(user=target_user) \
            .annotate(month=TruncMonth('date')) \
            .values('month') \
            .annotate(total_steps=Sum('steps'), total_water=Sum('water_intake')) \
            .order_by('-month')
        return Response(stats)


class WorkoutPlanView(viewsets.ModelViewSet):
    queryset = WorkoutPlan.objects.all()
    serializer_class = WorkoutPlanSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        student_id = self.request.query_params.get('student_id')
        if student_id and self.request.user.role == 'EXPERT':
            return WorkoutPlan.objects.filter(user_id=student_id, user__coach=self.request.user)
        return WorkoutPlan.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        student_id = self.request.data.get('student_id')
        if student_id and self.request.user.role == 'EXPERT':
            serializer.save(user_id=student_id)
        else:
            serializer.save(user=self.request.user)

    @action(methods=['get'], detail=True)
    def sessions(self, request, pk=None):
        sessions = self.get_object().sessions.all()
        return Response(WorkoutSessionSerializer(sessions, many=True).data)


class ExerciseView(viewsets.ModelViewSet):
    queryset = Exercise.objects.all()
    serializer_class = ExerciseSerializer
    permission_classes = [IsAuthenticated]


class WorkoutSessionView(viewsets.ModelViewSet):
    serializer_class = WorkoutSessionSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return WorkoutSession.objects.filter(plan__user=self.request.user)

    @action(methods=['get', 'post'], detail=True)
    def feedback(self, request, pk=None):
        session = self.get_object()
        if request.method == 'POST':
            serializer = FeedbackSerializer(
                data={'session': pk, 'content': request.data.get('content'), 'user': request.user.id})
            serializer.is_valid(raise_exception=True)
            serializer.save()
            return Response(serializer.data, status=201)
        return Response(FeedbackSerializer(session.feedback_set.all(), many=True).data)


class DailyHealthLogView(viewsets.ModelViewSet):
    serializer_class = DailyHealthLogSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return DailyHealthLog.objects.filter(user=self.request.user)

    def sync_profile(self, instance):
        profile = HealthProfile.objects.filter(user=self.request.user).first()
        if profile:
            if instance.weight_log: profile.weight = instance.weight_log
            if instance.height_log: profile.height = instance.height_log
            profile.save()

    def perform_create(self, serializer):
        session = serializer.validated_data.get('session')
        if session and session.plan.user != self.request.user:
            raise PermissionDenied("Không có quyền ghi nhật ký cho người khác.")
        instance = serializer.save(user=self.request.user)
        self.sync_profile(instance)


class StatsView(viewsets.ViewSet):
    permission_classes = [IsAuthenticated]

    @action(methods=['get'], detail=False)
    def summary(self, request):
        period = request.query_params.get('period', 'month')
        trunc = TruncWeek('date') if period == 'week' else TruncMonth('date')
        data = WorkoutSession.objects.filter(plan__user=request.user, is_complete=True
                                             ).annotate(p=trunc).values('p'
                                                                        ).annotate(cal=Sum('items__calories'),
                                                                                   dur=Sum('items__duration'))
        return Response(data)


class ReminderViewSet(viewsets.ModelViewSet):
    serializer_class = ReminderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self): return Reminder.objects.filter(user=self.request.user)

    def perform_create(self, serializer): serializer.save(user=self.request.user)


class FeedbackView(viewsets.ModelViewSet):
    queryset = Feedback.objects.all()
    serializer_class = FeedbackSerializer
    permission_classes = [FeedbackOwner]