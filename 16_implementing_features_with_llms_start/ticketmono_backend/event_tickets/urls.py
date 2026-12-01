from rest_framework.routers import DefaultRouter

from .views import EventViewSet, MyEventViewSet, OrderViewSet

router = DefaultRouter()
router.register("events", EventViewSet, basename="event")
router.register("my-events", MyEventViewSet, basename="my-event")
router.register("orders", OrderViewSet, basename="order")

urlpatterns = router.urls
