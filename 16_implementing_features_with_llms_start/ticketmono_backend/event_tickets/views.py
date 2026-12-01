from decimal import Decimal

from django.db.models import Count, Sum
from django.db.models.functions import Coalesce
from rest_framework import mixins, status, viewsets
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .models import Event, Order, Ticket, TicketTier
from .permissions import IsEventOrganizer
from .serializers import (
    CreateNewOrderSerializer,
    EventListReadOnlySerializer,
    MyEventSerializer,
    OrderDetailSerializer,
    OrderSerializer,
)


class EventViewSet(viewsets.ModelViewSet):
    queryset = Event.objects.select_related("venue", "organizer").prefetch_related(
        "ticket_tiers"
    )
    permission_classes = (IsAuthenticated,)

    def get_serializer_class(self):
        if self.action == "list":
            return EventListReadOnlySerializer
        return EventListReadOnlySerializer


class MyEventViewSet(mixins.ListModelMixin, viewsets.GenericViewSet):
    serializer_class = MyEventSerializer
    permission_classes = (IsAuthenticated, IsEventOrganizer)

    def get_queryset(self):
        # Tickets are only created when an order is placed, so every ticket counts as sold.
        return (
            Event.objects.filter(organizer=self.request.user)
            .select_related("venue")
            .annotate(
                tickets_sold=Count("ticket_tiers__tickets"),
                revenue=Coalesce(Sum("ticket_tiers__tickets__tier__price"), Decimal("0")),
            )
            .order_by("date_time")
        )


class OrderViewSet(viewsets.ModelViewSet):
    permission_classes = (IsAuthenticated,)

    def get_serializer_class(self):
        if self.action == "retrieve":
            return OrderDetailSerializer
        return OrderSerializer

    def get_queryset(self):
        return Order.objects.filter(customer=self.request.user)

    def create(self, request, *args, **kwargs):
        serializer = CreateNewOrderSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        tickets = []
        for item in serializer.validated_data["items"]:
            tier = TicketTier.objects.get(id=item["ticket_tier_id"])
            for _ in range(item["quantity"]):
                tickets.append(Ticket.objects.create(tier=tier))

        order = Order.objects.create(customer=request.user)
        order.tickets.set(tickets)

        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)
