from django.urls import path, include
from health.admin import admin_site

urlpatterns = [
    path('', include('health.urls')),
    path('admin/', admin_site.urls),
    path('o/', include('oauth2_provider.urls', namespace='oauth2_provider')),
]