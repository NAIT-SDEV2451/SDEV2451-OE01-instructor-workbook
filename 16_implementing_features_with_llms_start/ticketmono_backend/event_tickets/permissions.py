from rest_framework.permissions import BasePermission

from core.models import CustomUser


class IsEventOrganizer(BasePermission):
    def has_permission(self, request, view):
        return request.user.role == CustomUser.ROLE_EVENT_ORGANIZER
